import axios from "axios";
import { App, DatePicker, Form, Input, InputNumber, Popconfirm } from "antd";
import { Select } from "../../../../components/CustomAntdComponents/Select";
import Icon, { DeleteOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../../../components/CustomAntdComponents/Button";
import {
  usePromocode,
  useCreatePromocode,
  useUpdatePromocode,
  useDeletePromocode,
} from "../../../../../api/services/promocode.hooks";
import type { CreatePromocodeRequest } from "../../../../../api/services/promocode.type";
import { usePricingPlans } from "../../../../../api/services/pricing-plan.hooks";
import { Paths, PathGenerators } from "../../../../../router/paths";
import { formatPromocodeValueDisplay } from "../../utils/formatPromocodeValueDisplay";
import { isUnlimitedUsageLimit } from "../PromocodeUsageProgress/PromocodeUsageProgress";
import styles from "./index.module.css";

type PromoType = "free_plan" | "percent_discount" | "fixed_discount";
type DurationTab = 1 | 2 | 3 | "custom";
type BillingPeriod = "monthly" | "yearly" | "both";
type PlansMode = "all" | "select";

const TODAY = new Date();

const TagIconSvg = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path
      d="M10.7071 2.29289C10.3166 1.90237 9.68342 1.90237 9.29289 2.29289L2.29289 9.29289C1.90237 9.68342 1.90237 10.3166 2.29289 10.7071L9.29289 17.7071C9.68342 18.0976 10.3166 18.0976 10.7071 17.7071L17.7071 10.7071C18.0976 10.3166 18.0976 9.68342 17.7071 9.29289L10.7071 2.29289ZM6.5 8C6.22386 8 6 7.77614 6 7.5C6 7.22386 6.22386 7 6.5 7C6.77614 7 7 7.22386 7 7.5C7 7.77614 6.77614 8 6.5 8Z"
      stroke="#A4A7AE"
      strokeWidth="1.67"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ChevronRightSvg = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path
      d="M6 12L10 8L6 4"
      stroke="#A4A7AE"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CheckIconSvg = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
    <path
      d="M10 3L4.5 8.5L2 6"
      stroke="white"
      strokeWidth="1.67"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function RadioCard({
  selected,
  label,
  onClick,
}: {
  selected: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <div
      className={`${styles.radioCard} ${selected ? styles.radioCardSelected : ""}`}
      onClick={onClick}
    >
      <div
        className={`${styles.radioCircle} ${selected ? styles.radioCircleSelected : ""}`}
      />
      <span className={styles.radioCardLabel}>{label}</span>
    </div>
  );
}

function SegmentedTabs<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className={styles.segmentedTabs}>
      {options.map((opt) => (
        <div
          key={String(opt.value)}
          className={`${styles.segmentedTab} ${value === opt.value ? styles.segmentedTabActive : ""}`}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </div>
      ))}
    </div>
  );
}

function CheckboxField({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className={styles.checkboxRow} onClick={() => onChange(!checked)}>
      <div
        className={`${styles.checkbox} ${checked ? styles.checkboxChecked : ""}`}
      >
        {checked && <CheckIconSvg />}
      </div>
      <span className={styles.checkboxLabel}>{label}</span>
    </div>
  );
}

function FieldLabel({
  children,
  required,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <div className={styles.fieldLabel}>
      {children}
      {required && <span className={styles.required}> *</span>}
    </div>
  );
}

export default function PromocodesCreate() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [form] = Form.useForm();

  const [promoType, setPromoType] = useState<PromoType>("free_plan");
  const [durationTab, setDurationTab] = useState<DurationTab>(1);
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("both");
  const [unlimited, setUnlimited] = useState(false);
  const [validityIndefinite, setValidityIndefinite] = useState(false);
  const [plansMode, setPlansMode] = useState<PlansMode>("all");

  const startDateValue = Form.useWatch("start_date", form);
  const endDateValue = Form.useWatch("end_date", form);
  const discountValueWatch = Form.useWatch("discount_value", form) as
    | number
    | undefined;
  const billingCyclesCustomWatch = Form.useWatch(
    "billing_cycles_custom",
    form,
  ) as number | undefined;

  const { data: promoResponse, isLoading } = usePromocode(id ?? "");
  const { data: pricingPlans, isLoading: pricingPlansLoading } =
    usePricingPlans();
  const createMutation = useCreatePromocode();
  const updateMutation = useUpdatePromocode();
  const deleteMutation = useDeletePromocode();

  const promocode = promoResponse?.data;
  const isMutating = createMutation.isPending || updateMutation.isPending;

  const resolvedBillingCycles = useMemo(() => {
    if (durationTab === "custom") {
      return Math.max(1, Math.floor(billingCyclesCustomWatch ?? 1));
    }
    return Math.max(1, durationTab as number);
  }, [durationTab, billingCyclesCustomWatch]);

  const promocodeValuePreview = useMemo(() => {
    const discountForFormat =
      promoType === "free_plan"
        ? discountValueWatch != null && discountValueWatch > 0
          ? discountValueWatch
          : 100
        : (discountValueWatch ?? 0);
    return formatPromocodeValueDisplay(
      promoType,
      discountForFormat,
      resolvedBillingCycles,
      { durationUnit: "month" },
    );
  }, [promoType, discountValueWatch, resolvedBillingCycles]);

  const pricingPlanSelectOptions = useMemo(() => {
    if (!pricingPlans?.length) return [];
    return [...pricingPlans]
      .sort((a, b) => a.plan.position - b.plan.position)
      .map((item) => ({
        value: String(item.plan.id),
        label: item.plan.name,
      }));
  }, [pricingPlans]);

  useEffect(() => {
    if (isEdit && promocode) {
      const type: PromoType =
        promocode.type === "free_plan" ||
        promocode.type === "percent_discount" ||
        promocode.type === "fixed_discount"
          ? (promocode.type as PromoType)
          : "free_plan";
      setPromoType(type);

      const cycles = promocode.billing_cycles ?? 1;
      if (cycles === 1 || cycles === 2 || cycles === 3) {
        setDurationTab(cycles as 1 | 2 | 3);
      } else {
        setDurationTab("custom");
        form.setFieldValue("billing_cycles_custom", cycles);
      }

      setUnlimited(isUnlimitedUsageLimit(promocode.usage_limit));

      setPlansMode(
        promocode.pricing_plan_ids && promocode.pricing_plan_ids.length > 0
          ? "select"
          : "all",
      );

      setValidityIndefinite(!promocode.start_date && !promocode.end_date);

      form.setFieldsValue({
        code: promocode.code,
        title: promocode.title ?? promocode.description ?? "",
        is_active: promocode.is_active ? "active" : "inactive",
        discount_value: promocode.discount_value,
        usage_limit: isUnlimitedUsageLimit(promocode.usage_limit)
          ? undefined
          : promocode.usage_limit,
        start_date: promocode.start_date ? dayjs(promocode.start_date) : null,
        end_date: promocode.end_date ? dayjs(promocode.end_date) : null,
        pricing_plan_ids: (promocode.pricing_plan_ids ?? []).map(String),
      });
    }
  }, [isEdit, promocode, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      const billing_cycles: number =
        durationTab === "custom"
          ? (values.billing_cycles_custom ?? 1)
          : (durationTab as number);

      const payload: CreatePromocodeRequest = {
        code: values.code,
        type: promoType,
        discount_value:
          promoType === "percent_discount" || promoType === "fixed_discount"
            ? (values.discount_value ?? 0)
            : 0,
        billing_cycles,
        usage_limit: unlimited ? 0 : (values.usage_limit ?? null),
        is_active: values.is_active === "active",
        title: values.title ?? undefined,
        start_date:
          validityIndefinite || !values.start_date
            ? null
            : (values.start_date as dayjs.Dayjs).toISOString(),
        end_date:
          validityIndefinite || !values.end_date
            ? null
            : (values.end_date as dayjs.Dayjs).toISOString(),
        pricing_plan_ids:
          plansMode === "all"
            ? []
            : ((values.pricing_plan_ids ?? []) as string[])
                .map(Number)
                .filter((n) => !isNaN(n)),
      };

      if (isEdit && id) {
        await updateMutation.mutateAsync({ id, data: payload });
        message.success("Promo code updated successfully");
      } else {
        await createMutation.mutateAsync(payload);
        message.success("Promo code created successfully");
      }
      navigate(Paths.PROMOCODES);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const msg = err.response?.data?.error ?? "An unexpected error occurred";
        message.error(msg);
        return;
      }
      const errorFields = (err as { errorFields?: unknown })?.errorFields;
      if (Array.isArray(errorFields) && errorFields.length > 0) {
        message.error(
          "Please fill in all required fields before continuing.",
        );
      }
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    try {
      await deleteMutation.mutateAsync(id);
      message.success("Promo code deleted successfully");
      navigate(Paths.PROMOCODES);
    } catch {
      message.error("Failed to delete promo code");
    }
  };

  const handleCancel = () => {
    if (isEdit && id) {
      navigate(PathGenerators.PROMOCODES_DETAILS_ID(id));
    } else {
      navigate(Paths.PROMOCODES);
    }
  };

  if (isEdit && isLoading) {
    return (
      <div className={styles.page}>
        <div style={{ padding: "32px", color: "#717680" }}>Loading...</div>
      </div>
    );
  }

  const pageTitle = isEdit
    ? (promocode?.code ?? "Edit promo code")
    : "Create promo code";
  const pageSubtitle = isEdit
    ? (promocode?.title ?? promocode?.description ?? "")
    : "";

  return (
    <div className={styles.page}>
      {/* Sticky header */}
      <div className={styles.pageHeader}>
        <div className={styles.breadcrumb}>
          <span className={styles.breadcrumbIcon}>
            <Icon component={TagIconSvg} />
          </span>
          <Icon component={ChevronRightSvg} />
          {isEdit && (
            <>
              <span
                className={styles.breadcrumbLink}
                onClick={() =>
                  id && navigate(PathGenerators.PROMOCODES_DETAILS_ID(id))
                }
              >
                {promocode?.code ?? id}
              </span>
              <Icon component={ChevronRightSvg} />
            </>
          )}
          <span className={styles.breadcrumbCurrent}>
            {isEdit ? "Edit promo code" : "Create promo code"}
          </span>
        </div>

        <div className={styles.titleRow}>
          <div className={styles.titleBlock}>
            <h1 className={styles.title}>{pageTitle}</h1>
            {pageSubtitle && <p className={styles.subtitle}>{pageSubtitle}</p>}
          </div>
          <div className={styles.actions}>
            {isEdit && (
              <Popconfirm
                title="Delete promo code"
                description="Are you sure you want to delete this promo code?"
                onConfirm={handleDelete}
                okText="Yes"
                cancelText="No"
              >
                <Button
                  variant="solid"
                  color={"danger"}
                  icon={<DeleteOutlined />}
                  loading={deleteMutation.isPending}
                >
                  Delete
                </Button>
              </Popconfirm>
            )}
            <Button onClick={handleCancel}>Cancel</Button>
            <Button type="primary" onClick={handleSubmit} loading={isMutating}>
              {isEdit ? "Save changes" : "Create"}
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className={styles.content}>
        <Form form={form} layout="vertical" className={styles.formSections}>
          {/* ── Basics ── */}
          <div className={styles.sectionRow}>
            <div className={styles.sectionLabel}>
              <span className={styles.sectionLabelTitle}>Basics</span>
            </div>
            <div className={styles.formCard}>
              <div className={styles.formCardContent}>
                {/* Title */}
                <div>
                  <FieldLabel>Internal note</FieldLabel>
                  <Form.Item name="title" style={{ marginBottom: 0 }}>
                    <Input.TextArea
                      placeholder="Optional internal description"
                      rows={4}
                      maxLength={300}
                    />
                  </Form.Item>
                </div>

                {/* Promo code */}
                <div>
                  <FieldLabel required>Promo code</FieldLabel>
                  <Form.Item
                    name="code"
                    normalize={(v: string) => v?.toUpperCase()}
                    rules={[
                      {
                        required: true,
                        message: "Please enter the promo code",
                      },
                    ]}
                    style={{ marginBottom: 0 }}
                  >
                    <Input placeholder="e.g., SAVE50" />
                  </Form.Item>
                  <div className={styles.fieldHint}>Uppercase recommended</div>
                </div>

                {/* Status */}
                <div>
                  <FieldLabel required>Status</FieldLabel>
                  <Form.Item
                    name="is_active"
                    initialValue="active"
                    rules={[
                      { required: true, message: "Please select status" },
                    ]}
                    style={{ marginBottom: 0 }}
                  >
                    <Select
                      options={[
                        { value: "active", label: "Active" },
                        { value: "inactive", label: "Inactive" },
                      ]}
                    />
                  </Form.Item>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.divider} />

          {/* ── Promo type & value ── */}
          <div className={styles.sectionRow}>
            <div className={styles.sectionLabel}>
              <span className={styles.sectionLabelTitle}>
                Promo type & value
              </span>
              <span className={styles.sectionLabelDesc}>
                Configure the type of discount and its value
              </span>
            </div>
            <div className={styles.formCard}>
              <div className={styles.formCardContent}>
                {/* Type radio */}
                <div>
                  <FieldLabel required>Promo type</FieldLabel>
                  <div className={styles.radioGroup}>
                    <RadioCard
                      selected={promoType === "free_plan"}
                      label="Free plan"
                      onClick={() => setPromoType("free_plan")}
                    />
                    <RadioCard
                      selected={promoType === "percent_discount"}
                      label="Percent discount"
                      onClick={() => setPromoType("percent_discount")}
                    />
                    <RadioCard
                      selected={promoType === "fixed_discount"}
                      label="Fixed discount"
                      onClick={() => setPromoType("fixed_discount")}
                    />
                  </div>
                </div>

                {/* Duration tabs */}
                <div>
                  <FieldLabel required>Duration (months)</FieldLabel>
                  <SegmentedTabs<DurationTab>
                    options={[
                      { label: "1", value: 1 },
                      { label: "2", value: 2 },
                      { label: "3", value: 3 },
                      { label: "Custom", value: "custom" },
                    ]}
                    value={durationTab}
                    onChange={setDurationTab}
                  />
                  {durationTab === "custom" && (
                    <Form.Item
                      name="billing_cycles_custom"
                      rules={[
                        { required: true, message: "Enter number of months" },
                      ]}
                      style={{ marginBottom: 0, marginTop: 8 }}
                    >
                      <InputNumber
                        min={1}
                        placeholder="Enter months"
                        style={{ width: "100%" }}
                      />
                    </Form.Item>
                  )}
                </div>

                {/* Discount value — only for percent/fixed discount types */}
                {(promoType === "percent_discount" ||
                  promoType === "fixed_discount") && (
                  <div>
                    <FieldLabel required>
                      {promoType === "percent_discount"
                        ? "Discount percent"
                        : "Discount amount"}
                    </FieldLabel>
                    <Form.Item
                      name="discount_value"
                      rules={[
                        { required: true, message: "Enter discount value" },
                      ]}
                      style={{ marginBottom: 0 }}
                    >
                      <InputNumber
                        min={0}
                        {...(promoType === "percent_discount"
                          ? { max: 100, addonAfter: "%" }
                          : {})}
                        placeholder={
                          promoType === "percent_discount"
                            ? "e.g., 20"
                            : "e.g., 10"
                        }
                        style={{ width: "100%" }}
                      />
                    </Form.Item>
                  </div>
                )}

                {/* Applies to billing period */}
                <div>
                  <FieldLabel required>Applies to billing period</FieldLabel>
                  <SegmentedTabs<BillingPeriod>
                    options={[
                      { label: "Monthly", value: "monthly" },
                      { label: "Yearly", value: "yearly" },
                      { label: "Both", value: "both" },
                    ]}
                    value={billingPeriod}
                    onChange={setBillingPeriod}
                  />
                </div>

                {/* Examples */}
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 4 }}
                >
                  <div className={styles.exampleRow}>
                    <span className={styles.exampleLabel}>Example:</span>
                    <span className={styles.exampleText}>
                      Free plan → $0 for N months (full discount)
                    </span>
                  </div>
                  <div className={styles.exampleRow}>
                    <span className={styles.exampleLabel}>Example:</span>
                    <span className={styles.exampleText}>
                      Percent discount 20% → $10 plan costs $8 for N months
                    </span>
                  </div>
                  <div className={styles.exampleRow}>
                    <span className={styles.exampleLabel}>Example:</span>
                    <span className={styles.exampleText}>
                      Fixed discount $3 → $10 plan costs $7 for N months
                    </span>
                  </div>
                  <div className={styles.exampleRow}>
                    <span className={styles.exampleLabel}>Value:</span>
                    <span className={styles.exampleText}>
                      {promocodeValuePreview}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.divider} />

          {/* ── Limits & Validity ── */}
          <div className={styles.sectionRow}>
            <div className={styles.sectionLabel}>
              <span className={styles.sectionLabelTitle}>
                Limits & Validity (time limit)
              </span>
              <span className={styles.sectionLabelDesc}>
                Set how and when this promo code can be used
              </span>
            </div>
            <div className={styles.formCard}>
              <div className={styles.formCardContent}>
                {/* Usage limit */}
                <div>
                  <FieldLabel required>Total usage limit</FieldLabel>
                  <Form.Item
                    name="usage_limit"
                    style={{ marginBottom: 8 }}
                    rules={
                      unlimited
                        ? []
                        : [{ required: true, message: "Enter usage limit" }]
                    }
                  >
                    <InputNumber
                      min={1}
                      placeholder="e.g., 100"
                      style={{ width: "100%" }}
                      disabled={unlimited}
                    />
                  </Form.Item>
                  <CheckboxField
                    checked={unlimited}
                    label="Unlimited"
                    onChange={(v) => {
                      setUnlimited(v);
                      if (v) form.setFieldValue("usage_limit", undefined);
                    }}
                  />
                </div>

                <div className={styles.cardDivider} />

                {/* Start date */}
                <div>
                  <FieldLabel required={!validityIndefinite}>
                    Start date/time
                  </FieldLabel>
                  <Form.Item
                    name="start_date"
                    dependencies={["end_date"]}
                    rules={
                      validityIndefinite
                        ? []
                        : [{ required: true, message: "Enter start date" }]
                    }
                    style={{ marginBottom: 0 }}
                  >
                    <DatePicker
                      showTime
                      format="DD/MM/YYYY, HH:mm"
                      placeholder="dd/mm/yyyy, --:--"
                      minDate={dayjs(TODAY)}
                      maxDate={
                        endDateValue
                          ? dayjs(endDateValue).subtract(1, "day").endOf("day")
                          : undefined
                      }
                      disabled={validityIndefinite}
                      onChange={() => {
                        form.validateFields(["end_date"]).catch(() => {});
                      }}
                    />
                  </Form.Item>
                </div>

                {/* End date */}
                <div>
                  <FieldLabel required={!validityIndefinite}>
                    End date/time
                  </FieldLabel>
                  <Form.Item
                    name="end_date"
                    dependencies={["start_date"]}
                    rules={
                      validityIndefinite
                        ? []
                        : [{ required: true, message: "Enter end date" }]
                    }
                    style={{ marginBottom: 0 }}
                  >
                    <DatePicker
                      showTime
                      format="DD/MM/YYYY, HH:mm"
                      placeholder="dd/mm/yyyy, --:--"
                      minDate={
                        startDateValue
                          ? dayjs(startDateValue).add(1, "day").startOf("day")
                          : dayjs(TODAY)
                      }
                      disabled={validityIndefinite}
                      onChange={() => {
                        form.validateFields(["start_date"]).catch(() => {});
                      }}
                    />
                  </Form.Item>
                </div>

                <CheckboxField
                  checked={validityIndefinite}
                  label="No validity period (works indefinitely)"
                  onChange={(v) => {
                    setValidityIndefinite(v);
                    if (v) {
                      form.setFieldsValue({
                        start_date: null,
                        end_date: null,
                      });
                      form.setFields([
                        { name: "start_date", errors: [] },
                        { name: "end_date", errors: [] },
                      ]);
                    }
                  }}
                />

                <div className={styles.cardDivider} />

                {/* Tariff restrictions */}
                <div className={styles.subsectionLabel}>
                  <span className={styles.subsectionTitle}>
                    Tariff restrictions
                  </span>
                  <span className={styles.subsectionDesc}>
                    Limit which pricing tiers can use this promo code
                  </span>
                </div>

                <div>
                  <FieldLabel required>Applicable plans</FieldLabel>
                  <div className={styles.radioGroup}>
                    <RadioCard
                      selected={plansMode === "all"}
                      label="All plans"
                      onClick={() => setPlansMode("all")}
                    />
                    <RadioCard
                      selected={plansMode === "select"}
                      label="Select plans"
                      onClick={() => setPlansMode("select")}
                    />
                  </div>
                </div>

                {plansMode === "select" && (
                  <div>
                    <FieldLabel required>Plan IDs</FieldLabel>
                    <Form.Item
                      name="pricing_plan_ids"
                      rules={[
                        {
                          required: true,
                          message: "Select at least one plan",
                        },
                      ]}
                      style={{ marginBottom: 0 }}
                    >
                      <Select
                        mode="multiple"
                        allowClear
                        showSearch
                        optionFilterProp="label"
                        placeholder="Select pricing plans"
                        options={pricingPlanSelectOptions}
                        loading={pricingPlansLoading}
                      />
                    </Form.Item>
                  </div>
                )}

                <p className={styles.infoNote} style={{ color: "#535862" }}>
                  If restricted, users outside selected plans will be rejected.
                </p>
              </div>
            </div>
          </div>
        </Form>
      </div>
    </div>
  );
}

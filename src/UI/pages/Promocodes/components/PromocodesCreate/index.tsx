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
import styles from "./index.module.css";

type PromoType = "free_period" | "discount";
type DurationTab = 1 | 2 | 3 | "custom";
type BillingPeriod = "monthly" | "yearly" | "both";
type ExpirationMode = "specific_date" | "n_days";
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

  const [promoType, setPromoType] = useState<PromoType>("free_period");
  const [durationTab, setDurationTab] = useState<DurationTab>(1);
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("both");
  const [unlimited, setUnlimited] = useState(false);
  const [expirationMode, setExpirationMode] =
    useState<ExpirationMode>("specific_date");
  const [plansMode, setPlansMode] = useState<PlansMode>("all");

  const titleValue: string = Form.useWatch("title", form) ?? "";

  const { data: promoResponse, isLoading } = usePromocode(id ?? "");
  const { data: pricingPlans, isLoading: pricingPlansLoading } =
    usePricingPlans();
  const createMutation = useCreatePromocode();
  const updateMutation = useUpdatePromocode();
  const deleteMutation = useDeletePromocode();

  const promocode = promoResponse?.data;
  const isMutating = createMutation.isPending || updateMutation.isPending;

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
        promocode.type === "free_period" ? "free_period" : "discount";
      setPromoType(type);

      const cycles = promocode.billing_cycles ?? 1;
      if (cycles === 1 || cycles === 2 || cycles === 3) {
        setDurationTab(cycles as 1 | 2 | 3);
      } else {
        setDurationTab("custom");
        form.setFieldValue("billing_cycles_custom", cycles);
      }

      setUnlimited(promocode.usage_limit === null);

      if (promocode.end_date) {
        setExpirationMode("specific_date");
      }

      setPlansMode(
        promocode.pricing_plan_ids && promocode.pricing_plan_ids.length > 0
          ? "select"
          : "all",
      );

      form.setFieldsValue({
        code: promocode.code,
        title: promocode.title ?? promocode.description ?? "",
        is_active: promocode.is_active ? "active" : "inactive",
        discount_value: promocode.discount_value,
        usage_limit: promocode.usage_limit,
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
          promoType === "discount" ? (values.discount_value ?? 0) : 0,
        billing_cycles,
        usage_limit: unlimited ? null : (values.usage_limit ?? null),
        is_active: values.is_active === "active",
        title: values.title ?? undefined,
        start_date: values.start_date
          ? (values.start_date as dayjs.Dayjs).toISOString()
          : null,
        end_date:
          expirationMode === "specific_date"
            ? values.end_date
              ? (values.end_date as dayjs.Dayjs).toISOString()
              : null
            : values.end_date_days != null
              ? dayjs()
                  .add(values.end_date_days as number, "day")
                  .toISOString()
              : null,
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
    } catch {
      // form validation errors shown inline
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

                {/* Internal note */}
                <div>
                  <FieldLabel>Internal note</FieldLabel>
                  <Form.Item name="title" style={{ marginBottom: 0 }}>
                    <Input.TextArea
                      placeholder="Optional internal description"
                      rows={4}
                      maxLength={300}
                    />
                  </Form.Item>
                  <div className={styles.charCount}>
                    {300 - titleValue.length} characters left
                  </div>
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
                      selected={promoType === "free_period"}
                      label="Free period"
                      onClick={() => setPromoType("free_period")}
                    />
                    <RadioCard
                      selected={promoType === "discount"}
                      label="Discount"
                      onClick={() => setPromoType("discount")}
                    />
                  </div>
                </div>

                {/* Duration tabs */}
                <div>
                  <FieldLabel required>Free duration (months)</FieldLabel>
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

                {/* Discount value — only for "discount" type */}
                {promoType === "discount" && (
                  <div>
                    <FieldLabel required>Discount value</FieldLabel>
                    <Form.Item
                      name="discount_value"
                      rules={[
                        { required: true, message: "Enter discount value" },
                      ]}
                      style={{ marginBottom: 0 }}
                    >
                      <InputNumber
                        min={0}
                        max={100}
                        placeholder="e.g., 50"
                        style={{ width: "100%" }}
                        addonAfter="%"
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
                      $10 subscription with free period promo → $0 for N months
                    </span>
                  </div>
                  <div className={styles.exampleRow}>
                    <span className={styles.exampleLabel}>Example:</span>
                    <span className={styles.exampleText}>
                      $10 subscription with discount promo → $5 for N months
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
                  <FieldLabel>Start date/time</FieldLabel>
                  <Form.Item name="start_date" style={{ marginBottom: 0 }}>
                    <DatePicker
                      showTime
                      format="DD/MM/YYYY, HH:mm"
                      placeholder="dd/mm/yyyy, --:--"
                    />
                  </Form.Item>
                  <div className={styles.fieldHint}>
                    Optional, defaults to now
                  </div>
                </div>

                {/* Expiration mode */}
                <div>
                  <FieldLabel required>Expiration mode</FieldLabel>
                  <div className={styles.radioGroup}>
                    <RadioCard
                      selected={expirationMode === "specific_date"}
                      label="Ends at specific date"
                      onClick={() => setExpirationMode("specific_date")}
                    />
                    <RadioCard
                      selected={expirationMode === "n_days"}
                      label="Expires after N days"
                      onClick={() => setExpirationMode("n_days")}
                    />
                  </div>
                </div>

                {/* End date / N days */}
                {expirationMode === "specific_date" ? (
                  <div>
                    <FieldLabel required>End date/time</FieldLabel>
                    <Form.Item
                      name="end_date"
                      rules={[
                        { required: true, message: "Please select end date" },
                      ]}
                      style={{ marginBottom: 0 }}
                    >
                      <DatePicker
                        showTime
                        format="DD/MM/YYYY, HH:mm"
                        placeholder="dd/mm/yyyy, --:--"
                        minDate={dayjs(TODAY)}
                      />
                    </Form.Item>
                    <div className={styles.fieldHint}>e.g., Feb 28, 2026</div>
                  </div>
                ) : (
                  <div>
                    <FieldLabel required>Expires after (days)</FieldLabel>
                    <Form.Item
                      name="end_date_days"
                      rules={[
                        { required: true, message: "Enter number of days" },
                      ]}
                      style={{ marginBottom: 0 }}
                    >
                      <InputNumber
                        min={1}
                        placeholder="e.g., 30"
                        style={{ width: "100%" }}
                      />
                    </Form.Item>
                  </div>
                )}

                <p className={styles.infoNote}>
                  Promo code is active only within the validity window and while
                  usage limit is not reached.
                </p>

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

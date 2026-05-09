import { App, Popconfirm } from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  PoweroffOutlined,
} from "@ant-design/icons";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import type { ColumnsType } from "antd/es/table";
import Icon from "@ant-design/icons";
import Table from "../../../../components/CustomAntdComponents/Table";
import { Button } from "../../../../components/CustomAntdComponents/Button";
import {
  usePromocode,
  useDeletePromocode,
  useUpdatePromocode,
  usePromocodeUsages,
} from "../../../../../api/services/promocode.hooks";
import type { PromocodeUsage } from "../../../../../api/services/promocode.type";
import { Paths, PathGenerators } from "../../../../../router/paths";
import styles from "./index.module.css";

import PromocodeIcon from "/promocode.svg";
import { PromocodeUsageProgress } from "../PromocodeUsageProgress/PromocodeUsageProgress";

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

function UserAvatar({
  name,
  avatar,
}: {
  name: string;
  avatar?: string | null;
}) {
  if (avatar) {
    return <img src={avatar} alt={name} className={styles.avatarImg} />;
  }
  return <span>{name.charAt(0).toUpperCase()}</span>;
}

export default function PromocodesDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { message } = App.useApp();

  const [usagesPage, setUsagesPage] = useState(1);
  const [usagesPageSize, setUsagesPageSize] = useState(10);

  const { data: promoResponse, isLoading } = usePromocode(id!);
  const { data: usagesResponse, isLoading: usagesLoading } = usePromocodeUsages(
    id!,
    { page: usagesPage, limit: usagesPageSize },
  );

  const deletePromocodeMutation = useDeletePromocode();
  const updatePromocodeMutation = useUpdatePromocode();

  const promocode = promoResponse?.data;
  const usagesData = usagesResponse?.data;
  const usages = usagesData?.usages ?? [];

  const handleDelete = async () => {
    try {
      await deletePromocodeMutation.mutateAsync(id!);
      message.success("Promo code deleted successfully");
      navigate(Paths.PROMOCODES);
    } catch {
      message.error("Failed to delete promo code");
    }
  };

  const handleToggleActive = async () => {
    if (!promocode) return;
    try {
      const payload = {
        code: promocode.code,
        type: promocode.type,
        discount_value: promocode.discount_value,
        billing_cycles: promocode.billing_cycles,
        usage_limit: promocode.usage_limit,
        is_active: !promocode.is_active,
        title: promocode.title,
        start_date: promocode.start_date,
        end_date: promocode.end_date,
        pricing_plan_ids: promocode.pricing_plan_ids,
      };

      await updatePromocodeMutation.mutateAsync({
        id: id!,
        data: payload,
      });
      message.success(
        `Promo code ${promocode.is_active ? "deactivated" : "activated"} successfully`,
      );
    } catch {
      message.error("Failed to update promo code");
    }
  };

  const usagesColumns: ColumnsType<PromocodeUsage> = [
    {
      title: "User",
      key: "user_name",
      dataIndex: "user_name",
      render: (_: unknown, record: PromocodeUsage) => {
        const displayName = record?.user_name ?? "—";
        const displayEmail = record?.user_email ?? "—";
        return (
          <div className={styles.userCell}>
            <div className={styles.avatarWrapper}>
              <UserAvatar
                name={displayName}
                avatar={record?.user_avatar}
              />
            </div>
            <div className={styles.userInfo}>
              <span className={styles.userName}>{displayName}</span>
              <span className={styles.userEmail}>{displayEmail}</span>
            </div>
          </div>
        );
      },
    },
    {
      title: "Plan",
      key: "pricing_plan_name",
      dataIndex: "pricing_plan_name",
      render: (_: unknown, record: PromocodeUsage) => (
        <span className={styles.tableCellText}>
          {record?.pricing_plan_name ?? "—"}
        </span>
      ),
    },
    {
      title: "Billing",
      key: "plan_billing_period",
      dataIndex: "plan_billing_period",
      render: (_: unknown, record: PromocodeUsage) => (
        <span className={styles.tableCellText}>
          {record?.plan_billing_period ?? "—"}
        </span>
      ),
    },
    {
      title: "Date/time",
      key: "used_at",
      dataIndex: "used_at",
      render: (_: unknown, record: PromocodeUsage) =>
        record?.used_at ? (
          <div className={styles.dateCell}>
            <span className={styles.dateMain}>
              {dayjs(record.used_at).format("MMM D, YYYY")}
            </span>
            <span className={styles.dateTime}>
              {dayjs(record.used_at).format("HH:mm")}
            </span>
          </div>
        ) : (
          <span className={styles.tableCellText}>—</span>
        ),
    },
    {
      title: "Discount amount",
      key: "discount_amount",
      dataIndex: "discount_amount",
      align: "right" as const,
      render: (_: unknown, record: PromocodeUsage) => (
        <span className={styles.amountCell}>
          {record?.discount_amount != null
            ? `$${record.discount_amount.toFixed(2)}`
            : "—"}
        </span>
      ),
    },
  ];

  const cycleLabel = promocode
    ? `${promocode.billing_cycles} ${promocode.billing_cycles === 1 ? "cycle" : "cycles"}`
    : "";
  const valueDisplay = promocode
    ? promocode.type === "free_period" || promocode.type === "fixed"
      ? `Free for ${cycleLabel}`
      : promocode.type === "discount" || promocode.type === "percent"
        ? `-${promocode.discount_value}% for ${cycleLabel}`
        : `-${promocode.discount_value} for ${cycleLabel}`
    : "—";

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div style={{ padding: "32px", color: "#717680" }}>Loading...</div>
      </div>
    );
  }

  if (!promocode) {
    return (
      <div className={styles.page}>
        <div style={{ padding: "32px", color: "#717680" }}>
          Promo code not found.
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Page header */}
      <div className={styles.pageHeader}>
        <div className={styles.breadcrumb}>
          <span className={styles.breadcrumbIcon}>
            <img src={PromocodeIcon} alt="Promo code" width={20} height={20} />
          </span>
          <Icon component={ChevronRightSvg} />
          <span className={styles.breadcrumbCurrent}>{promocode.code}</span>
        </div>

        <div className={styles.titleRow}>
          <div className={styles.titleBlock}>
            <h1 className={styles.title}>{promocode.code}</h1>
            {(promocode.title || promocode.description) && (
              <p className={styles.subtitle}>
                {promocode.title || promocode.description}
              </p>
            )}
          </div>

          <div className={styles.actions}>
            <Popconfirm
              title="Delete promo code"
              description="Are you sure you want to delete this promo code?"
              onConfirm={handleDelete}
              okText="Yes"
              cancelText="No"
            >
              <Button
                icon={<DeleteOutlined />}
                color="danger"
                variant="solid"
                loading={deletePromocodeMutation.isPending}
              >
                Delete
              </Button>
            </Popconfirm>

            <Button
              icon={<PoweroffOutlined />}
              onClick={handleToggleActive}
              loading={updatePromocodeMutation.isPending}
            >
              {promocode.is_active ? "Deactivate" : "Activate"}
            </Button>

            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => navigate(PathGenerators.PROMOCODES_CREATE_ID(id!))}
            >
              Edit
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className={styles.content}>
        {/* Two info cards */}
        <div className={styles.cardsRow}>
          {/* Basics card */}
          <div className={styles.card}>
            <div className={styles.cardContent}>
              <p className={styles.cardTitle}>Basics</p>
              <div className={styles.fieldsList}>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Code</span>
                  <span className={styles.fieldValue}>{promocode.code}</span>
                </div>

                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Type</span>
                  <span className={styles.badgeDiscount}>{promocode.type}</span>
                </div>

                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Value</span>
                  <span className={styles.fieldValue}>{valueDisplay}</span>
                </div>

                {promocode.applies_to && promocode.applies_to.length > 0 && (
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Applies</span>
                    <span className={styles.fieldValue}>
                      {promocode.applies_to.join(", ")}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Limits & Validity card */}
          <div className={styles.card}>
            <div className={styles.cardContent}>
              <p className={styles.cardTitle}>Limits & Validity</p>
              <div className={styles.fieldsList}>
                <div className={`${styles.field} ${styles.fieldFullWidth}`}>
                  <span className={styles.fieldLabel}>Usage</span>
                  <PromocodeUsageProgress
                    variant="detail"
                    currentUsage={
                      promocode?.used_count ?? promocode?.usage_count ?? 0
                    }
                    usageLimit={promocode?.usage_limit ?? null}
                    unlimitedTextClassName={styles.fieldValue}
                  />
                </div>

                {(promocode.start_date ||
                  promocode.valid_from ||
                  promocode.end_date ||
                  promocode.valid_until) && (
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Validity</span>
                    <span className={styles.fieldValue}>
                      {promocode.start_date || promocode.valid_from
                        ? dayjs(
                            promocode.start_date ?? promocode.valid_from,
                          ).format("DD.MM.YYYY")
                        : "—"}
                      {" — "}
                      {promocode.end_date || promocode.valid_until
                        ? dayjs(
                            promocode.end_date ?? promocode.valid_until,
                          ).format("DD.MM.YYYY")
                        : "—"}
                    </span>
                  </div>
                )}

                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Billing</span>
                  <span className={styles.fieldValue}>
                    {promocode.billing_cycles}{" "}
                    {promocode.billing_cycles === 1 ? "cycle" : "cycles"}
                  </span>
                </div>

                {promocode.plan && (
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Plan</span>
                    <span className={styles.fieldValue}>{promocode.plan}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Usages table */}
        {usages.length > 0 ? (
          <div className={styles.usagesSection}>
            <div className={styles.usagesSectionHeader}>
              Who used this promo code
            </div>
            <Table
              columns={usagesColumns}
              dataSource={usages.map((u) => ({ ...u, key: u.id }))}
              loading={usagesLoading}
              pagination={{
                current: usagesPage,
                pageSize: usagesPageSize,
                total: usagesData?.total ?? 0,
                showSizeChanger: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} usages`,
                onChange: (page, size) => {
                  setUsagesPage(page);
                  setUsagesPageSize(size ?? 10);
                },
                onShowSizeChange: (_, size) => {
                  setUsagesPageSize(size);
                  setUsagesPage(1);
                },
              }}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}

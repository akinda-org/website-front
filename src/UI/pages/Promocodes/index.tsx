import type React from "react";
import { App, Dropdown, Flex, Popconfirm } from "antd";
import dayjs from "dayjs";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ColumnsType } from "antd/es/table";
import { EllipsisOutlined } from "@ant-design/icons";
import Table from "../../components/CustomAntdComponents/Table";
import { EditIcon, TrashtIcon } from "../../../assets/icons";
import { TableActionButton } from "../../components/TableValues/TableActionButton/TableActionButton";
import {
  usePromocodes,
  useDeletePromocode,
} from "../../../api/services/promocode.hooks";
import type {
  Promocode,
  GetPromocodesResponse,
} from "../../../api/services/promocode.type";
import { PathGenerators } from "../../../router/paths";
import { PromocodesTableTitle } from "./components/PromocodesTableTitle";
import styles from "./index.module.css";

const STATUS_STYLE_MAP: Record<string, { label: string; className: string }> = {
  Active: { label: "Active", className: styles.badgeActive },
  "Limit reached": { label: "Limit reached", className: styles.badgeLimitReached },
  Expired: { label: "Expired", className: styles.badgeExpired },
  Inactive: { label: "Inactive", className: styles.badgeInactive },
};

function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLE_MAP[status] ?? {
    label: status,
    className: styles.badgeInactive,
  };
  return <span className={style.className}>{style.label}</span>;
}

function TypeBadge({ type }: { type: string }) {
  if (type === "free_period" || type === "fixed") {
    return <span className={styles.badgeFreeTrial}>Free period</span>;
  }
  return <span className={styles.badgeDiscount}>Discount</span>;
}

function UsageCell({ usageLimit }: { usageLimit: number | null }) {
  if (usageLimit === null) {
    return <span className={styles.validity}>Unlimited</span>;
  }
  return (
    <div className={styles.usageCell}>
      <div className={styles.progressTrack}>
        <div
          className={styles.progressFill}
          style={{ width: "0%", backgroundColor: "#17b26a" }}
        />
      </div>
      <span className={styles.usageCount}>{usageLimit}</span>
    </div>
  );
}

export default function Promocodes() {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const {
    data: promocodesResponse,
    isLoading,
    error,
  } = usePromocodes({ page: currentPage, limit: pageSize });

  const deletePromocodeMutation = useDeletePromocode();

  const handleDelete = async (id: string) => {
    try {
      await deletePromocodeMutation.mutateAsync(id);
      message.success("Promo code deleted successfully");
    } catch {
      message.error("Failed to delete promo code");
    }
  };

  const columns: ColumnsType<Promocode> = [
    {
      title: "Name",
      key: "name",
      render: (record: Promocode) => (
        <div>
          <div className={styles.codeName}>{record.code}</div>
        </div>
      ),
    },
    {
      title: "Type",
      key: "type",
      onHeaderCell: () => ({ className: "promocodes-col-type" }),
      onCell: () => ({ className: "promocodes-col-type" }),
      render: (record: Promocode) => <TypeBadge type={record.type} />,
    },
    {
      title: "Billing Cycles",
      key: "billing_cycles",
      onHeaderCell: () => ({ className: "promocodes-col-validity" }),
      onCell: () => ({ className: "promocodes-col-validity" }),
      render: (record: Promocode) => (
        <span className={styles.validity}>
          {record.billing_cycles} {record.billing_cycles === 1 ? "cycle" : "cycles"}
        </span>
      ),
    },
    {
      title: "Discount",
      key: "discount_value",
      onHeaderCell: () => ({ className: "promocodes-col-usage" }),
      onCell: () => ({ className: "promocodes-col-usage" }),
      render: (record: Promocode) => (
        <span className={styles.validity}>
          {record.type === "free_period" || record.type === "fixed"
            ? "Free"
            : record.type === "discount"
              ? `${record.discount_value}%`
              : `${record.discount_value}%`}
        </span>
      ),
    },
    {
      title: "Usage limit",
      key: "usage_limit",
      onHeaderCell: () => ({ className: "promocodes-col-usage" }),
      onCell: () => ({ className: "promocodes-col-usage" }),
      width: 180,
      render: (record: Promocode) => (
        <UsageCell usageLimit={record.usage_limit} />
      ),
    },
    {
      title: "Created",
      key: "created_at",
      onHeaderCell: () => ({ className: "promocodes-col-validity" }),
      onCell: () => ({ className: "promocodes-col-validity" }),
      render: (record: Promocode) => (
        <span className={styles.validity}>
          {dayjs(record.created_at).format("DD.MM.YYYY")}
        </span>
      ),
    },
    {
      title: "Status",
      key: "status",
      onHeaderCell: () => ({ className: "promocodes-col-status" }),
      onCell: () => ({ className: "promocodes-col-status" }),
      render: (record: Promocode) => <StatusBadge status={record.status} />,
    },
    {
      key: "actions",
      fixed: "right" as const,
      width: 52,
      onCell: () => ({ onClick: (e: React.MouseEvent) => e.stopPropagation() }),
      render: (record: Promocode) => (
        <Dropdown
          trigger={["click"]}
          menu={{
            items: [
              {
                key: "edit",
                label: (
                  <Flex align="center" gap={8}>
                    <EditIcon />
                    Edit
                  </Flex>
                ),
                onClick: () => navigate(PathGenerators.PROMOCODES_CREATE_ID(record.id)),
              },
              {
                key: "delete",
                label: (
                  <Popconfirm
                    title="Delete promo code"
                    description="Are you sure you want to delete this promo code?"
                    onConfirm={() => handleDelete(record.id)}
                    okText="Yes"
                    cancelText="No"
                  >
                    <Flex align="center" gap={8}>
                      <TrashtIcon />
                      Delete
                    </Flex>
                  </Popconfirm>
                ),
              },
            ],
          }}
        >
          <TableActionButton
            icon={<EllipsisOutlined style={{ fontSize: 16 }} />}
            title="More"
          />
        </Dropdown>
      ),
    },
  ];

  if (error) {
    return <div>Error loading promo codes: {error.message}</div>;
  }

  const responseData = (promocodesResponse as GetPromocodesResponse)?.data;
  const tableData =
    responseData?.promo_codes?.map((item: Promocode) => ({
      ...item,
      key: item.id,
    })) ?? [];

  return (
    <Table
      bordered
      columns={columns}
      dataSource={tableData}
      title={() => <PromocodesTableTitle />}
      loading={isLoading}
      onRow={(record) => ({
        onClick: () => navigate(PathGenerators.PROMOCODES_DETAILS_ID(record.id)),
        style: { cursor: "pointer" },
      })}
      pagination={{
        current: currentPage,
        pageSize: pageSize,
        total: responseData?.total ?? 0,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total, range) =>
          `${range[0]}-${range[1]} of ${total} promo codes`,
        onChange: (page, size) => {
          setCurrentPage(page);
          setPageSize(size ?? 10);
        },
        onShowSizeChange: (_, size) => {
          setPageSize(size);
          setCurrentPage(1);
        },
      }}
    />
  );
}

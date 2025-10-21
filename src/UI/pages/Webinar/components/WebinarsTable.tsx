import { EyeOutlined } from "@ant-design/icons";
import { Popconfirm, Space, Tag } from "antd";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";
import { Link } from "react-router-dom";
import { EditIcon, TrashtIcon } from "../../../../assets/icons";
import { PathGenerators } from "../../../../router/paths";
import { Table } from "../../../components/CustomAntdComponents/Table";
import { TableActionButton } from "../../../components/TableValues/TableActionButton/TableActionButton";
import type { Webinar } from "../types";

interface WebinarsTableProps {
  webinars: Webinar[];
  onEdit: (record: Webinar) => void;
  onDelete: (record: Webinar) => void;
  onView: (record: Webinar) => void;
  isDeleting?: boolean;
  pagination?: TablePaginationConfig;
}

export function WebinarsTable({
  webinars,
  onDelete,
  isDeleting = false,
  pagination,
}: WebinarsTableProps) {
  const columns: ColumnsType<Webinar> = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      render: (text: string) => (
        <div style={{ maxWidth: "300px" }}>
          <div
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              fontWeight: "500",
            }}
          >
            {text}
          </div>
        </div>
      ),
    },
    {
      title: "Category",
      dataIndex: "category",
      key: "category",
      render: (category: string) => <Tag color="blue">{category}</Tag>,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          Live: "red",
          Scheduled: "orange",
          Completed: "green",
        };
        return <Tag color={colorMap[status] || "default"}>{status}</Tag>;
      },
    },
    {
      title: "Duration",
      dataIndex: "duration",
      key: "duration",
    },
    {
      title: "Attendees",
      dataIndex: "attendees",
      key: "attendees",
      render: (attendees: number) => attendees || 0,
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
    },
    {
      title: "Actions",
      key: "actions",
      fixed: "right" as const,
      render: (record: Webinar) => (
        <Space size="small">
          <Link to={PathGenerators.WEBINAR_DETAIL_ID(String(record.id))}>
            <TableActionButton icon={<EyeOutlined />} title="View" />
          </Link>
          <Link to={PathGenerators.WEBINARS_CREATE_ID(String(record.id))}>
            <TableActionButton icon={<EditIcon />} title="Edit" />
          </Link>
          <Popconfirm
            title="Delete Webinar"
            description="Are you sure you want to delete this webinar?"
            onConfirm={() => onDelete(record)}
            okText="Yes"
            cancelText="No"
          >
            <TableActionButton
              icon={<TrashtIcon />}
              title="Delete"
              disabled={isDeleting}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Table
        columns={columns}
        dataSource={webinars}
        rowKey="id"
        bordered
        scroll={{ x: 1200 }}
        pagination={
          pagination || {
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} webinars`,
          }
        }
      />
    </div>
  );
}

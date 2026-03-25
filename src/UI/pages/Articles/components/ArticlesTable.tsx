import { EyeOutlined } from "@ant-design/icons";
import { Space, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import { Link } from "react-router-dom";
import { EditIcon, TrashtIcon } from "../../../../assets/icons";
import { PathGenerators } from "../../../../router/paths";
import { Table } from "../../../components/CustomAntdComponents/Table";
import { TableActionButton } from "../../../components/TableValues/TableActionButton/TableActionButton";
import type {
  Article,
  Pagination,
} from "../../../../api/services/article.type";
import dayjs from "dayjs";

interface ArticlesTableProps {
  articles: Article[];
  loading?: boolean;
  /** Server pagination metadata from GET /articles */
  paginationMeta?: Pagination;
  currentPage: number;
  pageSize: number;
  onPaginationChange: (page: number, pageSize: number) => void;
  onEdit: (record: Article) => void;
  onDelete: (record: Article) => void;
  onView: (record: Article) => void;
}

export function ArticlesTable({
  articles,
  loading,
  paginationMeta,
  currentPage,
  pageSize,
  onPaginationChange,
  onDelete,
}: ArticlesTableProps) {
  const columns: ColumnsType<Article> = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      width: "200",
      render: (text: string) => (
        <div>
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
      title: "Author",
      dataIndex: "author",
      key: "author",
      width: "50",
      render: (author: string) => <Tag color="blue">{author}</Tag>,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: "50",
      render: (status: string) => (
        <Tag color={status === "Published" ? "green" : "orange"}>{status}</Tag>
      ),
    },
    {
      title: "Read Time",
      dataIndex: "readTime",
      key: "readTime",
      width: "50",
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      width: "50",
      render: (value: string) =>
        value ? dayjs(value).format("DD-MM-YYYY") : "—",
    },
    {
      title: "Actions",
      key: "actions",
      width: "50",
      fixed: "right",
      render: (_: unknown, record: Article) => (
        <Space size="small">
          <Link to={PathGenerators.ARTICLE_DETAIL(record.slug)}>
            <TableActionButton icon={<EyeOutlined />} title="View" />
          </Link>
          <Link to={PathGenerators.ARTICLES_CREATE_ID(record.slug)}>
            <TableActionButton icon={<EditIcon />} title="Edit" />
          </Link>
          <TableActionButton
            icon={<TrashtIcon />}
            title="Delete"
            onClick={() => onDelete(record)}
          />
        </Space>
      ),
    },
  ];

  const total = paginationMeta?.total ?? 0;

  return (
    <div>
      <Table
        columns={columns}
        dataSource={articles}
        rowKey="id"
        bordered
        loading={loading}
        scroll={{ x: 1200 }}
        pagination={{
          current: currentPage,
          pageSize,
          total,
          showSizeChanger: true,
          showQuickJumper: true,
          pageSizeOptions: [10, 20, 50],
          showTotal: (totalCount, range) =>
            `${range[0]}-${range[1]} of ${totalCount}`,
          onChange: (page, nextPageSize) => {
            const size = nextPageSize ?? pageSize;
            if (size !== pageSize) {
              onPaginationChange(1, size);
            } else {
              onPaginationChange(page, size);
            }
          },
        }}
      />
    </div>
  );
}

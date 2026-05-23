import { EyeOutlined } from "@ant-design/icons";
import { Space, Tag } from "antd";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";
import { Link } from "react-router-dom";
import { EditIcon, TrashtIcon } from "../../../../assets/icons";
import { PathGenerators } from "../../../../router/paths";
import { Table } from "../../../components/CustomAntdComponents/Table";
import { TableActionButton } from "../../../components/TableValues/TableActionButton/TableActionButton";
import type { Article } from "../../../../api/services/article.type";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";

interface ArticlesTableProps {
  articles: Article[];
  onEdit: (record: Article) => void;
  onDelete: (record: Article) => void;
  onView: (record: Article) => void;
  pagination?: TablePaginationConfig;
  loading?: boolean;
}

export function ArticlesTable({
  articles,
  onDelete,
  pagination,
  loading = false,
}: ArticlesTableProps) {
  const { t } = useTranslation();
  const columns: ColumnsType<Article> = [
    {
      title: t("pages.articles.table.title"),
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
      title: t("pages.articles.table.author"),
      dataIndex: "author",
      key: "author",
      width: "50",
      render: (author: string) => <Tag color="blue">{author}</Tag>,
    },
    {
      title: t("pages.articles.table.status"),
      dataIndex: "status",
      key: "status",
      width: "50",
      render: (status: string) => (
        <Tag color={status === t("pages.articles.published") ? "green" : "orange"}>{status}</Tag>
      ),
    },
    {
      title: t("pages.articles.table.readTime"),
      dataIndex: "readTime",
      key: "readTime",
      width: "50",
    },
    {
      title: t("pages.articles.table.createdAt"),
      dataIndex: "createdAt",
      key: "createdAt",
      width: "50",
      render: (value: string) =>
        value ? dayjs(value).format("DD-MM-YYYY") : "—",
    },
    {
      title: t("pages.articles.table.actions"),
      key: "actions",
      width: "50",
      fixed: "right",
      render: (_: unknown, record: Article) => (
        <Space size="small">
          <Link to={PathGenerators.ARTICLE_DETAIL(record.slug)}>
            <TableActionButton icon={<EyeOutlined />} title={t("pages.articles.table.view")} />
          </Link>
          <Link to={PathGenerators.ARTICLES_CREATE_ID(record.slug)}>
            <TableActionButton icon={<EditIcon />} title={t("pages.articles.table.edit")} />
          </Link>
          <TableActionButton
            icon={<TrashtIcon />}
            title={t("pages.articles.table.delete")}
            onClick={() => onDelete(record)}
          />
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Table
        columns={columns}
        dataSource={articles}
        rowKey="id"
        bordered
        loading={loading}
        scroll={{ x: 1200 }}
        pagination={
          pagination || {
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
          }
        }
      />
    </div>
  );
}



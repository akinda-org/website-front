import { PlusOutlined } from "@ant-design/icons";
import { App, Divider, Flex, Popconfirm } from "antd";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  useArticleCategories,
  useDeleteArticleCategory,
} from "../../../api/services/article-category.hooks";
import type { ArticleCategory } from "../../../api/services/article-category.type";
import { Paths, PathGenerators } from "../../../router/paths";
import { Button } from "../../components/CustomAntdComponents/Button";
import Table from "../../components/CustomAntdComponents/Table";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { TableActionButton } from "../../components/TableValues/TableActionButton/TableActionButton";
import { TextTableValue } from "../../components/TableValues/TextTableValue/TextTableValue";
import { EditIcon, TrashtIcon } from "../../../assets/icons";
import type { ColumnsType } from "antd/es/table";

export default function ArticleCategories() {
  const { message } = App.useApp();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const {
    data: categoriesResponse,
    isLoading,
    error,
  } = useArticleCategories();

  const deleteCategoryMutation = useDeleteArticleCategory();

  const handleDeleteCategory = async (categoryId: string) => {
    try {
      await deleteCategoryMutation.mutateAsync(categoryId);
      message.success("Article category deleted successfully");
    } catch (error) {
      message.error("Failed to delete article category");
      console.error("Delete category error:", error);
    }
  };

  const columns: ColumnsType<ArticleCategory> = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: 300,
      render: (text: string) => <TextTableValue text={text} />,
    },
    {
      title: "Created At",
      dataIndex: "created_at",
      key: "created_at",
      width: 200,
      render: (date?: string) => (
        <TextTableValue
          text={
            date
              ? new Date(date).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "—"
          }
        />
      ),
    },
    {
      title: "Updated At",
      dataIndex: "updated_at",
      key: "updated_at",
      width: 200,
      render: (date?: string) => (
        <TextTableValue
          text={
            date
              ? new Date(date).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "—"
          }
        />
      ),
    },
    {
      key: "actions",
      fixed: "right" as const,
      width: 120,
      render: (record: ArticleCategory) => (
        <Flex gap={2} align="center">
          <Popconfirm
            title="Delete Article Category"
            description="Are you sure you want to delete this article category?"
            onConfirm={() => handleDeleteCategory(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <TableActionButton
              icon={<TrashtIcon />}
              title="Delete"
              disabled={deleteCategoryMutation.isPending}
            />
          </Popconfirm>
          <Link
            to={PathGenerators.ARTICLE_CATEGORIES_CREATE_ID(record.id)}
          >
            <TableActionButton icon={<EditIcon />} title="Edit" />
          </Link>
        </Flex>
      ),
    },
  ];

  if (error) {
    return <div>Error loading article categories: {error.message}</div>;
  }

  const categoriesData =
    categoriesResponse?.data?.map((category: ArticleCategory) => ({
      ...category,
      key: category.id,
    })) || [];

  // Calculate pagination
  const total = categoriesData.length;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedData = categoriesData.slice(startIndex, endIndex);

  return (
    <div>
      <Flex align="center" justify="space-between">
        <PageTitle withoutMb>Article Categories</PageTitle>
        <Link to={Paths.ARTICLE_CATEGORIES_CREATE}>
          <Button size="large" type="primary" icon={<PlusOutlined />}>
            Add Category
          </Button>
        </Link>
      </Flex>
      <Divider />
      <Table
        bordered
        scroll={{ x: 800 }}
        columns={columns}
        dataSource={paginatedData}
        loading={isLoading}
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: total,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} categories`,
          onChange: (page, size) => {
            setCurrentPage(page);
            setPageSize(size || 10);
          },
          onShowSizeChange: (_, size) => {
            setPageSize(size);
            setCurrentPage(1);
          },
        }}
      />
    </div>
  );
}


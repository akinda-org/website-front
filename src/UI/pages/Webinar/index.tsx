import { PlusOutlined } from "@ant-design/icons";
import { Divider, Flex, App } from "antd";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../api/auth/AuthProvider";
import { Paths } from "../../../router/paths";
import { Button } from "../../components/CustomAntdComponents/Button";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { WebinarsGallery } from "./components/WebinarsGallery";
import { WebinarsTable } from "./components/WebinarsTable";
import { CategoryFilter } from "./components/CategoryFilter";
import { categories } from "./constants";
import styles from "./index.module.css";
import type { Webinar } from "./types";
import {
  useWebinars,
  useDeleteWebinar,
} from "../../../api/services/webinar.hooks";
import type { GetWebinarsResponse } from "../../../api/services/webinar.type";

export default function Webinars() {
  const { message } = App.useApp();
  const { user } = useAuth();
  const userRole = user?.role?.name;
  const isSuperAdmin = userRole === "super-admin";
  const [activeCategoryId, setActiveCategoryId] = useState(categories[0].id);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Fetch webinars with API
  const {
    data: webinarsResponse,
    isLoading,
    error,
  } = useWebinars({
    page: currentPage,
    limit: pageSize,
    category:
      activeCategoryId === "all"
        ? undefined
        : categories.find((c) => c.id === activeCategoryId)?.name,
  });

  const deleteWebinarMutation = useDeleteWebinar();

  const handleEdit = (record: Webinar) => {
    console.log("Edit webinar:", record);
    // Navigation handled by WebinarsTable component
  };

  const handleDelete = async (record: Webinar) => {
    try {
      await deleteWebinarMutation.mutateAsync(String(record.id));
      message.success("Webinar deleted successfully");
    } catch (error) {
      message.error("Failed to delete webinar");
      console.error("Delete webinar error:", error);
    }
  };

  const handleView = (record: Webinar) => {
    console.log("View webinar:", record);
    // Navigation handled by WebinarsTable component
  };

  if (error) {
    return <div>Error loading webinars: {error.message}</div>;
  }

  const webinarsData = (webinarsResponse as GetWebinarsResponse)?.data || [];

  const filteredWebinars = webinarsData.map((webinar) => ({
    id: Number(webinar.id),
    title: webinar.title,
    category: webinar.categories,
    image: webinar.img_url || "/Image.png",
    duration: "60 min", // Default value, можно добавить в API
    attendees: 0, // Default value, можно добавить в API
    status: "Completed", // Default value, можно добавить в API
    createdAt: new Date(webinar.created_at).toLocaleDateString(),
    body: webinar.body,
    url: webinar.url,
  }));

  return (
    <div>
      <Flex align="center" justify="space-between" className={styles.top}>
        <PageTitle withoutMb>Akinda Webinars</PageTitle>
        {isSuperAdmin && (
          <Link to={Paths.WEBINARS_CREATE}>
            <Button size="large" type="primary" icon={<PlusOutlined />}>
              Add Webinar
            </Button>
          </Link>
        )}
      </Flex>
      <Divider className={styles.divider} />

      {isLoading ? (
        <div>Loading webinars...</div>
      ) : isSuperAdmin ? (
        <div>
          <CategoryFilter
            categories={categories}
            activeCategoryId={activeCategoryId}
            onCategoryChange={setActiveCategoryId}
            isSuperAdmin={true}
          />
          <WebinarsTable
            webinars={filteredWebinars}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onView={handleView}
            isDeleting={deleteWebinarMutation.isPending}
            pagination={{
              current: currentPage,
              pageSize: pageSize,
              total:
                (webinarsResponse as GetWebinarsResponse)?.pagination?.total ||
                0,
              onChange: (page, size) => {
                setCurrentPage(page);
                setPageSize(size || 10);
              },
            }}
          />
        </div>
      ) : (
        <>
          <CategoryFilter
            categories={categories}
            activeCategoryId={activeCategoryId}
            onCategoryChange={setActiveCategoryId}
          />
          <WebinarsGallery
            webinars={filteredWebinars}
            categories={categories}
            activeCategoryId={activeCategoryId}
            onCategoryChange={setActiveCategoryId}
          />
        </>
      )}
    </div>
  );
}

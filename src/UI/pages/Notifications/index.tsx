import { App, Flex, Popconfirm } from "antd";
import { useState } from "react";
import { Link } from "react-router-dom";
import Table from "../../components/CustomAntdComponents/Table";
import { StatusTagTableValue } from "../../components/TableValues/StatusTagTableValue/StatusTagTableValue";
import { TextTableValue } from "../../components/TableValues/TextTableValue/TextTableValue";
import { NotificationsTableTitle } from "./NotificationsTableTitle";
import { PathGenerators } from "../../../router/paths";
import { TableActionButton } from "../../components/TableValues/TableActionButton/TableActionButton";
import { EditIcon, TrashtIcon } from "../../../assets/icons";
import dayjs from "dayjs";
import {
  useNotifications,
  useDeleteNotification,
} from "../../../api/services/notification.hooks";
import type {
  Notification,
  GetNotificationsResponse,
} from "../../../api/services/notification.type";
import type { ColumnsType } from "antd/es/table";

function Notifications() {
  const { message } = App.useApp();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const {
    data: notificationsResponse,
    isLoading,
    error,
  } = useNotifications({
    page: currentPage,
    limit: pageSize,
  });

  const deleteNotificationMutation = useDeleteNotification();

  const handleDeleteNotification = async (id: string) => {
    try {
      await deleteNotificationMutation.mutateAsync(id);
      message.success("Notification deleted successfully");
    } catch (error) {
      message.error("Failed to delete notification");
    }
  };

  const columns: ColumnsType<Notification> = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      render: (title: string) => <TextTableValue text={title} />,
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      render: (description: string) => (
        <TextTableValue
          text={
            description && description.length > 50
              ? `${description.substring(0, 50)}...`
              : description || "-"
          }
        />
      ),
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (type: number) => <TextTableValue text={String(type)} />,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: number) => (
        <StatusTagTableValue
          isActive={status === 1}
          activeText="Active"
          inactiveText="Inactive"
        />
      ),
    },
    {
      title: "Send At",
      dataIndex: "send_at",
      key: "send_at",
      render: (date: string) => (
        <TextTableValue
          text={date ? dayjs(date).format("MMM DD, YYYY HH:mm") : "-"}
        />
      ),
    },
    {
      title: "Sent At",
      dataIndex: "sent_at",
      key: "sent_at",
      render: (date: string | null) => (
        <TextTableValue
          text={date ? dayjs(date).format("MMM DD, YYYY HH:mm") : "-"}
        />
      ),
    },
    {
      title: "Created At",
      dataIndex: "created_at",
      key: "created_at",
      render: (date: string) => (
        <TextTableValue text={dayjs(date).format("MMM DD, YYYY")} />
      ),
    },
    {
      key: "actions",
      fixed: "right" as const,
      render: (record: Notification) => (
        <Flex gap={2} align="center">
          <Popconfirm
            title="Delete Notification"
            description="Are you sure you want to delete this notification?"
            onConfirm={() => handleDeleteNotification(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <TableActionButton
              icon={<TrashtIcon />}
              title="Delete"
              disabled={deleteNotificationMutation.isPending}
            />
          </Popconfirm>
          <Link to={PathGenerators.NOTIFICATIONS_DETAIL_ID(record.id)}>
            <TableActionButton icon={<EditIcon />} title="Edit" />
          </Link>
        </Flex>
      ),
    },
  ];

  // Handle loading and error states
  if (error) {
    return <div>Error loading notifications: {error.message}</div>;
  }

  // Prepare data for table
  const tableData =
    (notificationsResponse as GetNotificationsResponse)?.data?.map(
      (notification: Notification) => ({
        ...notification,
        key: notification.id,
      })
    ) || [];

  return (
    <Table
      bordered
      scroll={{ x: 1600 }}
      columns={columns}
      dataSource={tableData}
      title={() => <NotificationsTableTitle />}
      loading={isLoading}
      pagination={{
        current: currentPage,
        pageSize: pageSize,
        total:
          (notificationsResponse as GetNotificationsResponse)?.pagination
            ?.total || 0,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total, range) =>
          `${range[0]}-${range[1]} of ${total} notifications`,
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
  );
}

export default Notifications;

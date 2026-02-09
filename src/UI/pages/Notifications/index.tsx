import { App, Flex, Popconfirm } from "antd";
import { useState } from "react";
import { Link } from "react-router-dom";
import Table from "../../components/CustomAntdComponents/Table";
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
import {
  NotificationType,
  NotificationStatus,
} from "../../../api/services/notification.type";
import type { ColumnsType } from "antd/es/table";
import { Tag } from "antd";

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
      render: (type: NotificationType) => {
        const typeLabels: Record<NotificationType, string> = {
          [NotificationType.NOTIFICATION_TYPE_UNSPECIFIED]: "Unspecified",
          [NotificationType.NOTIFICATION_TYPE_INFO]: "Info",
          [NotificationType.NOTIFICATION_TYPE_WARNING]: "Warning",
          [NotificationType.NOTIFICATION_TYPE_ERROR]: "Error",
        };
        const typeColors: Record<NotificationType, string> = {
          [NotificationType.NOTIFICATION_TYPE_UNSPECIFIED]: "default",
          [NotificationType.NOTIFICATION_TYPE_INFO]: "blue",
          [NotificationType.NOTIFICATION_TYPE_WARNING]: "orange",
          [NotificationType.NOTIFICATION_TYPE_ERROR]: "red",
        };
        return (
          <Tag color={typeColors[type] || "default"}>
            {typeLabels[type] || `Type ${type}`}
          </Tag>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: NotificationStatus) => {
        const statusLabels: Record<NotificationStatus, string> = {
          [NotificationStatus.NOTIFICATION_STATUS_UNSPECIFIED]: "Unspecified",
          [NotificationStatus.NOTIFICATION_STATUS_SCHEDULED]: "Scheduled",
          [NotificationStatus.NOTIFICATION_STATUS_SENT]: "Sent",
          [NotificationStatus.NOTIFICATION_STATUS_CANCELLED]: "Cancelled",
          [NotificationStatus.NOTIFICATION_STATUS_FAILED]: "Failed",
        };
        const statusColors: Record<NotificationStatus, string> = {
          [NotificationStatus.NOTIFICATION_STATUS_UNSPECIFIED]: "default",
          [NotificationStatus.NOTIFICATION_STATUS_SCHEDULED]: "blue",
          [NotificationStatus.NOTIFICATION_STATUS_SENT]: "green",
          [NotificationStatus.NOTIFICATION_STATUS_CANCELLED]: "orange",
          [NotificationStatus.NOTIFICATION_STATUS_FAILED]: "red",
        };
        return (
          <Tag color={statusColors[status] || "default"}>
            {statusLabels[status] || `Status ${status}`}
          </Tag>
        );
      },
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

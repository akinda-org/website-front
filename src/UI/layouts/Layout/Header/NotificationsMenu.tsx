import { App, Badge, Divider, Drawer, Flex, Popover } from "antd";
import { createUseStyles } from "react-jss";
import { useTranslation } from "react-i18next";
import { BellIcon, MessageCheckSquareIcon } from "../../../../assets/icons";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { InfoCircleOutlined } from "@ant-design/icons";
import { useState, memo } from "react";
import {
  useUserNotifications,
  useUnreadCount,
  useMarkAllAsRead,
  useMarkNotificationAsRead,
  useNotification,
} from "../../../../api/services/notification.hooks";
import type { UserNotification } from "../../../../api/services/notification.type";

const useStyles = createUseStyles({
  popoverContent: {
    maxWidth: "450px",
    minWidth: "250px",
    padding: 0,
  },
  header: {
    display: "grid",
    gridTemplateColumns: "auto auto 1fr",
    width: "100%",
    alignItems: "center",
    padding: "16px",
    background: "var(--app-surface)",
    borderBottom: "1px solid var(--app-border)",
    gap: "4px",
  },
  heading: {
    color: "var(--app-text-heading)",
    fontFamily: "Inter",
    fontSize: "16px",
    fontStyle: "normal",
    fontWeight: 600,
    lineHeight: "24px",
  },
  badge: {
    borderRadius: "6px",
    border: "1px solid var(--app-border)",
    background: "var(--app-surface-muted)",
    color: "var(--app-text-heading)",
    display: "flex",
    padding: "2px 6px",
    alignItems: "center",
  },
  markAll: {
    color: "var(--app-brand)",
    fontFamily: "Inter",
    fontSize: "14px",
    fontStyle: "normal",
    fontWeight: 600,
    lineHeight: "20px",
    justifySelf: "end",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "4px",
  },

  notificationIcon: {
    fontSize: "20px",
    cursor: "pointer",
    color: "var(--app-text-muted)",
  },
  stateMessage: {
    padding: "16px",
    textAlign: "center",
    color: "var(--app-text-muted)",
  },
  divider: {
    margin: "10px 0px !important",
  },
  notificationList: {
    maxHeight: "400px",
    overflowY: "auto",
    "&::-webkit-scrollbar": {
      width: "6px",
    },
    "&::-webkit-scrollbar-track": {
      background: "var(--app-surface-muted)",
      borderRadius: "3px",
    },
    "&::-webkit-scrollbar-thumb": {
      background: "var(--app-border)",
      borderRadius: "3px",
      "&:hover": {
        background: "var(--app-text-muted)",
      },
    },
  },
  notificationCard: {
    maxWidth: "450px",
    display: "flex",
    padding: "16px",
    alignItems: "flex-start",
    gap: "16px",
    alignSelf: "stretch",
  },
  title: {
    color: "var(--app-text-heading)",
    fontFamily: "Inter",
    fontSize: "14px",
    fontStyle: "normal",
    fontWeight: 600,
    lineHeight: "20px",
  },
  desc: {
    color: "var(--app-text-secondary)",
    fontFamily: "Inter",
    fontSize: "14px",
    fontStyle: "normal",
    fontWeight: 400,
    lineHeight: "20px",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    "& a": {
      color: "var(--app-brand)",
    },
    "& p": {
      color: "inherit",
      margin: 0,
    },
  },
  image: {
    marginTop: "4px",
    width: "127px",
    height: "85px",
    aspectRatio: "127/85",
    borderRadius: "8px",
  },
  descDetail: {
    color: "var(--app-text-secondary)",
    fontFamily: "Inter",
    fontSize: "14px",
    fontStyle: "normal",
    fontWeight: 400,
    lineHeight: "20px",
    marginBottom: "16px",
    "& a": {
      color: "var(--app-brand)",
    },
    "& p": {
      color: "inherit",
      margin: 0,
    },
  },
  imageDetail: {
    marginTop: "4px",
    width: "100%",
  },
});

const NotificationMenuContent = memo(() => {
  const { t } = useTranslation();
  const classes = useStyles();
  const { message } = App.useApp();
  const [selectedNotificationId, setSelectedNotificationId] = useState<
    string | null
  >(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Fetch user notifications
  const { data: notificationsResponse, isLoading: isLoadingNotifications } =
    useUserNotifications({
      page: 1,
      limit: 10,
    });

  // Fetch unread count
  const { data: unreadCountResponse } = useUnreadCount();

  // Mutations
  const markAllAsReadMutation = useMarkAllAsRead();
  const markAsReadMutation = useMarkNotificationAsRead();

  // Fetch selected notification details
  const { data: selectedNotificationResponse } = useNotification(
    selectedNotificationId || "",
  );

  // WebSocket updates are handled by NotificationWebSocketProvider at Layout level

  const notifications = notificationsResponse?.data || [];
  const unreadCount = unreadCountResponse?.data?.unread_count || 0;

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsReadMutation.mutateAsync();
      message.success(t("pages.notifications.markAllSuccess"));
    } catch {
      message.error(t("pages.notifications.markAllError"));
    }
  };

  const handleNotificationClick = async (notification: UserNotification) => {
    setSelectedNotificationId(notification.notification.id);
    setIsDrawerOpen(true);

    // Mark as read if not already read
    if (!notification.is_read) {
      try {
        await markAsReadMutation.mutateAsync(notification.notification.id);
      } catch (error) {
        console.error("Failed to mark notification as read:", error);
      }
    }
  };

  const selectedNotification = selectedNotificationResponse?.data;

  return (
    <div className={classes.popoverContent}>
      <div className={classes.header}>
        <div className={classes.heading}>{t("pages.notifications.title")}</div>
        {unreadCount > 0 && <div className={classes.badge}>{unreadCount}</div>}
        {unreadCount > 0 && (
          <div
            className={classes.markAll}
            onClick={handleMarkAllAsRead}
            style={{
              cursor: markAllAsReadMutation.isPending
                ? "not-allowed"
                : "pointer",
              opacity: markAllAsReadMutation.isPending ? 0.6 : 1,
            }}
          >
            <MessageCheckSquareIcon />
            {t("pages.notifications.markAllRead")}
          </div>
        )}
      </div>

      <div className={classes.notificationList}>
        {isLoadingNotifications ? (
          <div className={classes.stateMessage}>
            {t("pages.notifications.loading")}
          </div>
        ) : notifications.length === 0 ? (
          <div className={classes.stateMessage}>
            {t("pages.notifications.empty")}
          </div>
        ) : (
          notifications.map((userNotification, index) => {
            const notification = userNotification.notification;
            return (
              <div key={notification.id}>
                {!!index && <Divider className={classes.divider} />}
                <div
                  className={classes.notificationCard}
                  onClick={() => handleNotificationClick(userNotification)}
                  style={{
                    cursor: "pointer",
                    opacity: userNotification.is_read ? 0.7 : 1,
                  }}
                >
                  <div>
                    <Button
                      icon={
                        <InfoCircleOutlined
                          className={classes.notificationIcon}
                        />
                      }
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className={classes.title}>{notification.title}</div>
                    <div
                      className={classes.desc}
                      dangerouslySetInnerHTML={{
                        __html: notification.description,
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <Drawer
        title={t("pages.notifications.drawerTitle")}
        placement="right"
        width={500}
        open={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedNotificationId(null);
        }}
        footer={
          <Flex justify="end">
            <Button
              onClick={() => {
                setIsDrawerOpen(false);
                setSelectedNotificationId(null);
              }}
            >
              {t("pages.notifications.close")}
            </Button>
          </Flex>
        }
      >
        {selectedNotification ? (
          <div>
            <div className={classes.title}>{selectedNotification.title}</div>
            <div
              className={classes.descDetail}
              dangerouslySetInnerHTML={{
                __html: selectedNotification.description,
              }}
            />
          </div>
        ) : (
          <div className={classes.stateMessage}>
            {t("pages.notifications.loadingDetail")}
          </div>
        )}
      </Drawer>
    </div>
  );
});

NotificationMenuContent.displayName = "NotificationMenuContent";

export const NotificationsMenu = () => {
  const classes = useStyles();
  const { data: unreadCountResponse } = useUnreadCount();
  const unreadCount = unreadCountResponse?.data?.unread_count || 0;

  return (
    <>
      <Popover
        content={<NotificationMenuContent />}
        trigger="click"
        placement="bottomLeft"
        overlayInnerStyle={{ padding: 0 }}
        overlayStyle={{ maxWidth: "450px" }}
      >
        <Badge
          count={unreadCount > 0 ? unreadCount : 0}
          size="small"
          style={{ background: "#17B26A" }}
        >
          <BellIcon className={classes.notificationIcon} />
        </Badge>
      </Popover>
    </>
  );
};

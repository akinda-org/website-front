import { App, Badge, Divider, Drawer, Flex, Popover } from "antd";
import { createUseStyles } from "react-jss";
import { BellIcon, MessageCheckSquareIcon } from "../../../../assets/icons";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { InfoCircleOutlined } from "@ant-design/icons";
import { useState, useCallback, useRef, useEffect, memo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useUserNotifications,
  useUnreadCount,
  useMarkAllAsRead,
  useMarkNotificationAsRead,
  useNotification,
  notificationKeys,
} from "../../../../api/services/notification.hooks";
import type { UserNotification, Notification } from "../../../../api/services/notification.type";
import { useNotificationWebSocket } from "../../../../hooks/useNotificationWebSocket";
import { useAuth } from "../../../../api/auth/AuthProvider";

const useStyles = createUseStyles({
    popoverContent: {
        maxWidth: '450px',
        padding: 0,
    },
    header: {
        display: "grid",
        gridTemplateColumns: "auto auto 1fr",
        width: "100%",
        alignItems: "center",
        padding: "16px",
        background: "#fff",
        borderBottom: "1px solid #E5E8ED",
        gap: "4px"
    },
    heading: {
        color: '#181D27',
        fontFamily: 'Inter',
        fontSize: '16px',
        fontStyle: 'normal',
        fontWeight: 600,
        lineHeight: '24px',
    },
    badge: {
        borderRadius: '6px',
        border: '1px solid #E9EAEB',
        background: '#FAFAFA',
        display: 'flex',
        padding: '2px 6px',
        alignItems: 'center',
    },
    markAll: {
        color: '#6941C6',
        fontFamily: 'Inter',
        fontSize: '14px',
        fontStyle: 'normal',
        fontWeight: 600,
        lineHeight: '20px',
        justifySelf: "end",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "4px"
    },

    notificationIcon: {
        fontSize: "20px",
        cursor: "pointer"
    },
    divider: {
        margin: "10px 0px !important"
    },
    notificationList: {
        maxHeight: '400px',
        overflowY: 'auto',
        '&::-webkit-scrollbar': {
            width: '6px',
        },
        '&::-webkit-scrollbar-track': {
            background: '#f1f1f1',
            borderRadius: '3px',
        },
        '&::-webkit-scrollbar-thumb': {
            background: '#888',
            borderRadius: '3px',
            '&:hover': {
                background: '#555',
            },
        },
    },
    notificationCard: {
        maxWidth: "450px",
        display: 'flex',
        padding: '16px',
        alignItems: 'flex-start',
        gap: '16px',
        alignSelf: 'stretch'
    },
    title: {
        color: '#414651',
        fontFamily: 'Inter',
        fontSize: '14px',
        fontStyle: 'normal',
        fontWeight: 600,
        lineHeight: '20px'
    },
    desc: {
        color: '#535862',
        fontFamily: 'Inter',
        fontSize: '14px',
        fontStyle: 'normal',
        fontWeight: 400,
        lineHeight: '20px',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden'
    },
    image: {
        marginTop: "4px",
        width: '127px',
        height: '85px',
        aspectRatio: '127/85',
        borderRadius: '8px',
    },
    descDetail: {
        color: '#535862',
        fontFamily: 'Inter',
        fontSize: '14px',
        fontStyle: 'normal',
        fontWeight: 400,
        lineHeight: '20px',
        marginBottom: "16px"
    },
    imageDetail: {
        marginTop: "4px",
        width: "100%"
    }
});

const NotificationMenuContent = memo(() => {
    const classes = useStyles();
    const { message } = App.useApp();
    const [selectedNotificationId, setSelectedNotificationId] = useState<string | null>(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    // Fetch user notifications
    const {
        data: notificationsResponse,
        isLoading: isLoadingNotifications,
    } = useUserNotifications({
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
        selectedNotificationId || ""
    );

    // WebSocket updates are handled in the parent NotificationsMenu component

    const notifications = notificationsResponse?.data || [];
    const unreadCount = unreadCountResponse?.data?.unread_count || 0;

    const handleMarkAllAsRead = async () => {
        try {
            await markAllAsReadMutation.mutateAsync();
            message.success("All notifications marked as read");
        } catch (error) {
            message.error("Failed to mark all as read");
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
                <div className={classes.heading}>Notifications</div>
                {unreadCount > 0 && (
                    <div className={classes.badge}>{unreadCount}</div>
                )}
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
                        Mark all as read
                    </div>
                )}
            </div>

            <div className={classes.notificationList}>
                {isLoadingNotifications ? (
                    <div style={{ padding: "16px", textAlign: "center" }}>
                        Loading notifications...
                    </div>
                ) : notifications.length === 0 ? (
                    <div style={{ padding: "16px", textAlign: "center" }}>
                        No notifications
                    </div>
                ) : (
                    notifications.map((userNotification, index) => {
                        const notification = userNotification.notification;
                        return (
                            <div key={notification.id}>
                                {!!index && <Divider className={classes.divider} />}
                                <div
                                    className={classes.notificationCard}
                                    onClick={() =>
                                        handleNotificationClick(userNotification)
                                    }
                                    style={{
                                        cursor: "pointer",
                                        opacity: userNotification.is_read
                                            ? 0.7
                                            : 1,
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
                                        <div className={classes.title}>
                                            {notification.title}
                                        </div>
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
                title="Notification"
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
                            Close
                        </Button>
                    </Flex>
                }
            >
                {selectedNotification ? (
                    <div>
                        <div className={classes.title}>
                            {selectedNotification.title}
                        </div>
                        <div
                            className={classes.descDetail}
                            dangerouslySetInnerHTML={{
                                __html: selectedNotification.description,
                            }}
                        />
                    </div>
                ) : (
                    <div>Loading notification details...</div>
                )}
            </Drawer>
        </div>
    );
});

NotificationMenuContent.displayName = "NotificationMenuContent";


export const NotificationsMenu = () => {
    const classes = useStyles();
    const { message } = App.useApp();
    const queryClient = useQueryClient();
    const { user } = useAuth();
    const { data: unreadCountResponse } = useUnreadCount();
    const unreadCount = unreadCountResponse?.data?.unread_count || 0;

    // Store queryClient and message in refs to prevent recreation of callbacks
    const queryClientRef = useRef(queryClient);
    const messageRef = useRef(message);

    useEffect(() => {
        queryClientRef.current = queryClient;
    }, [queryClient]);

    useEffect(() => {
        messageRef.current = message;
    }, [message]);

    // Stable callbacks that don't change on re-render
    const handleNewNotification = useCallback((notification: Notification) => {
        // Invalidate queries to refetch notifications and unread count
        queryClientRef.current.invalidateQueries({
            queryKey: notificationKeys.user(),
        });
        // Show a notification to the user
        messageRef.current.info(`New notification: ${notification.title}`);
    }, []); // No dependencies - uses refs

    const handleUnreadCountUpdate = useCallback((count: number) => {
        // Update unread count cache directly
        queryClientRef.current.setQueryData(notificationKeys.unreadCount(), {
            data: { unread_count: count },
            error: "",
            message: "",
            success: true,
        });
    }, []); // No dependencies - uses refs

    // WebSocket connection for real-time notifications
    useNotificationWebSocket({
        enabled: !!user, // Only connect if user is logged in
        onNotification: handleNewNotification,
        onUnreadCountUpdate: handleUnreadCountUpdate,
    });

    return (
        <>
            <Popover
                content={<NotificationMenuContent />}
                trigger="click"
                placement="bottomLeft"
                overlayInnerStyle={{ padding: 0 }}
                overlayStyle={{ maxWidth: '450px' }}
            >
                <Badge
                    count={unreadCount > 0 ? unreadCount : 0}
                    size="small"
                    style={{ background: "#17B26A" }}
                >
                    <Button
                        icon={<BellIcon className={classes.notificationIcon} />}
                    />
                </Badge>
            </Popover>
        </>
    );
};
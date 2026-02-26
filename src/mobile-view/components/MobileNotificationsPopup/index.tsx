import { createUseStyles } from "react-jss";
import { CloseOutlined } from "@ant-design/icons";
import { Color } from "../../../assets/colors";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  unread?: boolean;
}

const useStyles = createUseStyles({
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.2)",
    zIndex: 1000,
    display: "flex",
    justifyContent: "center",
    paddingTop: 66,
    paddingLeft: 16,
    paddingRight: 16,
    alignItems: "flex-start",
  },
  card: {
    background: "#fff",
    border: `1px solid ${Color.border.secondary}`,
    borderRadius: 16,
    boxShadow: "0px 20px 25px -5px rgba(0,0,0,0.1), 0px 8px 10px -6px rgba(0,0,0,0.1)",
    width: "100%",
    maxWidth: 320,
    maxHeight: "calc(100vh - 100px)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    height: 60,
    padding: "0 16px",
    borderBottom: `1px solid ${Color.gray[100]}`,
    flexShrink: 0,
  },
  title: {
    fontSize: 18,
    fontWeight: 700,
    color: "#0f172b",
    letterSpacing: "-0.02em",
    lineHeight: 1.5,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    border: "none",
    background: "transparent",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: Color.text.quaternary["500"],
    fontSize: 14,
    cursor: "pointer",
    "&:hover": {
      color: Color.text.secondary["700"],
      background: Color.gray[100],
    },
  },
  list: {
    flex: 1,
    overflowY: "auto",
    padding: 0,
    margin: 0,
    listStyle: "none",
  },
  item: {
    display: "flex",
    flexDirection: "column",
    padding: "16px 16px",
    borderBottom: `1px solid ${Color.gray[100]}`,
    gap: 4,
  },
  itemContent: {
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: Color.brand.solid,
    flexShrink: 0,
    marginTop: 6,
  },
  itemText: {
    flex: 1,
    minWidth: 0,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: 500,
    color: "#1d293d",
    lineHeight: 1.43,
    marginBottom: 4,
  },
  itemMessage: {
    fontSize: 12,
    fontWeight: 400,
    color: Color.text.tertiary["600"],
    lineHeight: 1.33,
    marginBottom: 4,
  },
  itemTime: {
    fontSize: 10,
    fontWeight: 400,
    color: "#90a1b9",
    lineHeight: 1.5,
    letterSpacing: "0.01em",
  },
  footer: {
    padding: 16,
    textAlign: "center",
    flexShrink: 0,
    borderTop: `1px solid ${Color.gray[100]}`,
  },
  markAllRead: {
    fontSize: 12,
    fontWeight: 700,
    color: Color.brand.solid,
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: 0,
    "&:hover": {
      color: Color.brand.secondary,
    },
  },
});

interface MobileNotificationsPopupProps {
  open: boolean;
  onClose: () => void;
  notifications?: NotificationItem[];
  onMarkAllRead?: () => void;
}

const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "1",
    title: "MSFT Price Alert",
    message: "Microsoft just crossed $330.00 (+1.2% today)",
    timeAgo: "10m ago",
    unread: true,
  },
  {
    id: "2",
    title: "MSFT Price Alert",
    message: "Microsoft just crossed $330.00 (+1.2% today)",
    timeAgo: "10m ago",
    unread: true,
  },
  {
    id: "3",
    title: "MSFT Price Alert",
    message: "Microsoft just crossed $330.00 (+1.2% today)",
    timeAgo: "10m ago",
    unread: true,
  },
];

export const MobileNotificationsPopup: React.FC<MobileNotificationsPopupProps> = ({
  open,
  onClose,
  notifications = MOCK_NOTIFICATIONS,
  onMarkAllRead,
}) => {
  const classes = useStyles();

  if (!open) return null;

  return (
    <div className={classes.overlay} onClick={onClose} role="presentation">
      <div
        className={classes.card}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="notifications-title"
      >
        <div className={classes.header}>
          <h2 id="notifications-title" className={classes.title}>
            Notifications
          </h2>
          <button
            type="button"
            className={classes.closeBtn}
            onClick={onClose}
            aria-label="Close notifications"
          >
            <CloseOutlined />
          </button>
        </div>
        <ul className={classes.list}>
          {notifications.map((item) => (
            <li key={item.id} className={classes.item}>
              <div className={classes.itemContent}>
                <span className={classes.bullet} aria-hidden />
                <div className={classes.itemText}>
                  <div className={classes.itemTitle}>{item.title}</div>
                  <div className={classes.itemMessage}>{item.message}</div>
                  <div className={classes.itemTime}>{item.timeAgo}</div>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className={classes.footer}>
          <button
            type="button"
            className={classes.markAllRead}
            onClick={() => {
              onMarkAllRead?.();
              onClose();
            }}
          >
            Mark all as read
          </button>
        </div>
      </div>
    </div>
  );
};

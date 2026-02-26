import { createUseStyles } from "react-jss";
import { Link, useNavigate } from "react-router-dom";
import { UserOutlined, SettingOutlined, LogoutOutlined } from "@ant-design/icons";
import { Paths } from "../../../router/paths";
import { Color } from "../../../assets/colors";
import { useAuth } from "../../../api/auth/AuthProvider";

const useStyles = createUseStyles({
  overlay: {
    position: "fixed",
    inset: 0,
    background: "transparent",
    zIndex: 1000,
    top: 64,
    left: 0,
    right: 0,
    bottom: 0,
  },
  card: {
    position: "fixed",
    top: 72,
    right: 16,
    background: "#fff",
    border: `1px solid ${Color.border.secondary}`,
    borderRadius: 16,
    boxShadow: "0px 20px 25px -5px rgba(0,0,0,0.1), 0px 8px 10px -6px rgba(0,0,0,0.1)",
    width: 256,
    overflow: "hidden",
  },
  userBlock: {
    padding: "16px 16px",
    borderBottom: `1px solid ${Color.gray[100]}`,
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    background: Color.brand.solid,
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
    fontWeight: 700,
    lineHeight: 1,
    letterSpacing: "-0.02em",
    flexShrink: 0,
  },
  userInfo: {
    minWidth: 0,
  },
  userName: {
    fontSize: 14,
    fontWeight: 700,
    color: "#0f172b",
    lineHeight: 1.43,
    letterSpacing: "-0.01em",
    marginBottom: 2,
  },
  userPlan: {
    fontSize: 12,
    fontWeight: 400,
    color: Color.text.tertiary["600"],
    lineHeight: 1.33,
  },
  menu: {
    padding: "8px 8px",
    listStyle: "none",
    margin: 0,
  },
  menuItem: {
    "& a": {
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "10px 12px",
      borderRadius: 10,
      fontSize: 14,
      fontWeight: 500,
      color: "#45556c",
      textDecoration: "none",
      letterSpacing: "-0.01em",
      "&:hover": {
        background: Color.gray[50],
        color: Color.text.secondary["700"],
      },
    },
  },
  menuItemSignOut: {
    "& button": {
      width: "100%",
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "10px 12px",
      borderRadius: 10,
      fontSize: 14,
      fontWeight: 500,
      color: Color.error[500],
      background: "none",
      border: "none",
      cursor: "pointer",
      textAlign: "left",
      "&:hover": {
        background: Color.error[50],
        color: Color.error[600],
      },
    },
  },
  menuIcon: {
    fontSize: 16,
    flexShrink: 0,
  },
  divider: {
    height: 1,
    background: Color.gray[200],
    margin: "4px 8px",
  },
});

function getInitials(firstName?: string, lastName?: string, email?: string): string {
  if (firstName && lastName) {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }
  if (firstName) return firstName.slice(0, 2).toUpperCase();
  if (email) return email.slice(0, 2).toUpperCase();
  return "?";
}

function getDisplayName(firstName?: string, lastName?: string): string {
  if (firstName && lastName) return `${firstName} ${lastName}`;
  if (firstName) return firstName;
  return "User";
}

interface MobileProfilePopupProps {
  open: boolean;
  onClose: () => void;
}

export const MobileProfilePopup: React.FC<MobileProfilePopupProps> = ({ open, onClose }) => {
  const classes = useStyles();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!open) return null;

  const u = user?.user ?? user;
  const firstName = u?.first_name ?? "";
  const lastName = u?.last_name ?? "";
  const initials = getInitials(firstName, lastName, u?.email);
  const displayName = getDisplayName(firstName, lastName);

  const handleSignOut = () => {
    onClose();
    logout();
    navigate(Paths.LOGIN);
  };

  const handleNav = () => {
    onClose();
  };

  return (
    <>
      <div className={classes.overlay} onClick={onClose} role="presentation" aria-hidden />
      <div
        className={classes.card}
        role="dialog"
        aria-labelledby="profile-popup-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={classes.userBlock}>
          <div className={classes.avatar}>{initials}</div>
          <div className={classes.userInfo}>
            <div id="profile-popup-title" className={classes.userName}>
              {displayName}
            </div>
            <div className={classes.userPlan}>Free Plan</div>
          </div>
        </div>
        <ul className={classes.menu}>
          <li className={classes.menuItem}>
            <Link to={Paths.PROFILE} onClick={handleNav}>
              <UserOutlined className={classes.menuIcon} />
              Profile Settings
            </Link>
          </li>
          <li className={classes.menuItem}>
            <Link to={Paths.SETTINGS} onClick={handleNav}>
              <SettingOutlined className={classes.menuIcon} />
              App Preferences
            </Link>
          </li>
          <div className={classes.divider} aria-hidden />
          <li className={classes.menuItemSignOut}>
            <button type="button" onClick={handleSignOut}>
              <LogoutOutlined className={classes.menuIcon} />
              Sign Out
            </button>
          </li>
        </ul>
      </div>
    </>
  );
};

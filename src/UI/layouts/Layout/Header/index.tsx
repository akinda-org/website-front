import { Layout } from "antd";
import { createUseStyles } from "react-jss";
import { useEffect, useRef, useState } from "react";
import { Color } from "../../../../assets/colors";
import { useIsMobile } from "../../../../hooks/useIsMobile";
import { ProfileMenu } from "./ProfileMenu";
import { useAuth } from "../../../../api/auth/AuthProvider";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { Link, useNavigate } from "react-router-dom";
import { Paths, PathGenerators } from "../../../../router/paths";
import { StockSearch } from "../../../components/StockSearch";
import { NotificationsMenu } from "./NotificationsMenu";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "../../../../components/LanguageSwitcher";

const { Header: AntdHeader } = Layout;

const useStyles = createUseStyles({
  header: {
    position: "sticky",
    top: 0,
    flexShrink: 0,
    zIndex: 100,
    background: "var(--header-bg)",
    borderBottom: "1px solid var(--app-border)",
    transition: "background 0.2s ease, border-color 0.2s ease",
    height: "72px",
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "0 32px",
  },
  headerContent: {
    width: "100%",
    display: "flex",
    gap: "20px",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    flex: 1,
  },
  searchWrapper: {
    position: "relative",
    flex: 1,
    maxWidth: 320,
  },
  shortcutHint: {
    position: "absolute",
    right: 10,
    top: "50%",
    transform: "translateY(-50%)",
    padding: "2px 8px",
    borderRadius: 6,
    border: `1px solid ${Color.gray[200]}`,
    backgroundColor: Color.gray[50],
    fontSize: 12,
    lineHeight: "18px",
    color: Color.gray[500],
    fontFamily:
      '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    pointerEvents: "none",
  },
  headerRight: {
    marginLeft: "auto",
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },
  avatar: {
    cursor: "pointer",
    width: "40px",
    height: "40px",
  },
  searchInput: {
    width: "320px",
  },
});

export const Header = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const classes = useStyles();
  const navigate = useNavigate();
  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const [shortcutLabel, setShortcutLabel] = useState<string>("Ctrl K");

  const handleStockSelect = (symbol: string) => {
    navigate(PathGenerators.SYMBOL(symbol));
  };

  const isMobile = useIsMobile();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isMac =
      typeof navigator !== "undefined" &&
      navigator.platform.toUpperCase().includes("MAC");

    setShortcutLabel(isMac ? "⌘ K" : "Ctrl K");

    const handleKeyDown = (event: KeyboardEvent) => {
      const isMetaOrCtrl = isMac ? event.metaKey : event.ctrlKey;

      if (
        !isMetaOrCtrl ||
        event.key.toLowerCase() !== "k" ||
        // avoid stealing focus when typing in inputs/textareas
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        (event.target as HTMLElement | null)?.isContentEditable
      ) {
        return;
      }

      event.preventDefault();

      const inputElement =
        searchContainerRef.current?.querySelector<HTMLInputElement>("input");

      if (inputElement) {
        inputElement.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    !isMobile && (
      <AntdHeader className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerLeft}>
            <div ref={searchContainerRef} className={classes.searchWrapper}>
              <StockSearch
                width="100%"
                placeholder={t("layout.searchStocks")}
                onSelect={handleStockSelect}
                className={classes.searchInput}
              />
              <div className={classes.shortcutHint}>{shortcutLabel}</div>
            </div>
          </div>
          <div className={classes.headerRight}>
            <LanguageSwitcher />
            {user ? (
              <>
                <NotificationsMenu />
                <ProfileMenu />
              </>
            ) : (
              <>
                {/* <NotificationsMenu /> */}
                <Link to={Paths.LOGIN}>
                  <Button type="default">{t("layout.login")}</Button>
                </Link>
                <Link to={Paths.SIGN_UP}>
                  <Button type="primary">{t("layout.signUp")}</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </AntdHeader>
    )
  );
};

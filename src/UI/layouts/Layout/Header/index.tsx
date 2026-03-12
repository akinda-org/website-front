import { Layout } from "antd";
import { createUseStyles } from "react-jss";
import { Color } from "../../../../assets/colors";
import { useIsMobile } from "../../../../hooks/useIsMobile";
import { ProfileMenu } from "./ProfileMenu";
import { useAuth } from "../../../../api/auth/AuthProvider";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { Link, useNavigate } from "react-router-dom";
import { Paths, PathGenerators } from "../../../../router/paths";
import { StockSearch } from "../../../components/StockSearch";
import { NotificationsMenu } from "./NotificationsMenu";

const { Header: AntdHeader } = Layout;

interface StyleProps {
  borderColor: string;
}

const useStyles = createUseStyles({
  header: {
    position: "sticky",
    top: "0",
    zIndex: 3,
    background: "#fff",
    borderBottom: (props: StyleProps) => `1px solid ${props.borderColor}`,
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
  headerRight: {
    marginLeft: "auto",
    display: "flex",
    alignItems: "center",
    gap: "16px",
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
  const { user } = useAuth();
  const classes = useStyles({ borderColor: Color.border.secondary });
  const navigate = useNavigate();

  const handleStockSelect = (symbol: string) => {
    navigate(PathGenerators.SYMBOL(symbol));
  };

  const isMobile = useIsMobile();

  return (
    !isMobile && (
      <AntdHeader className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerLeft}>
            <StockSearch
              width="320px"
              placeholder="Search stocks..."
              onSelect={handleStockSelect}
              className={classes.searchInput}
            />
          </div>
          <div className={classes.headerRight}>
            {user ? (
              <>
                <NotificationsMenu />
                <ProfileMenu />
              </>
            ) : (
              <>
                {/* <NotificationsMenu /> */}
                <Link to={Paths.LOGIN}>
                  <Button type="default">Login</Button>
                </Link>
                <Link to={Paths.SIGN_UP}>
                  <Button type="primary">Sign up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </AntdHeader>
    )
  );
};

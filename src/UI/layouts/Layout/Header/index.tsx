import { Layout, AutoComplete, Spin } from "antd";
import { createUseStyles } from "react-jss";
import { Color } from "../../../../assets/colors";
import { SearchIcon } from "../../../../assets/icons";
import { useIsMobile } from "../../../../hooks/useIsMobile";
import { Input } from "../../../components/CustomAntdComponents/Input";
import { NotificationsMenu } from "./NotificationsMenu";
import { ProfileMenu } from "./ProfileMenu";
import { useAuth } from "../../../../api/auth/AuthProvider";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { Link, useNavigate } from "react-router-dom";
import { Paths, PathGenerators } from "../../../../router/paths";
import { useSearchStocks } from "../../../../api/services/stock-analysis.hooks";
import { useState, useMemo, useEffect } from "react";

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
  const [searchQuery, setSearchQuery] = useState("");
  const [searchValue, setSearchValue] = useState("");

  // Search stocks with debounce
  const { data: searchResponse, isLoading: searchLoading } =
    useSearchStocks(searchQuery);

  // Transform search results to autocomplete options
  const searchOptions = useMemo(() => {
    if (!searchResponse?.data) return [];
    return searchResponse.data.map((stock) => ({
      value: stock.symbol,
      label: `${stock.symbol} - ${stock.name}`,
      stock: stock,
    }));
  }, [searchResponse]);

  // Debounce search query
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchValue.length > 0) {
        setSearchQuery(searchValue);
      } else {
        setSearchQuery("");
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchValue]);

  const handleSearch = (value: string) => {
    setSearchValue(value);
  };

  const handleSelect = (value: string) => {
    navigate(PathGenerators.SYMBOL(value));
    setSearchValue("");
    setSearchQuery("");
  };

  const isMobile = useIsMobile();

  return (
    !isMobile && (
      <AntdHeader className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerLeft}>
            <AutoComplete
              options={searchOptions}
              onSearch={handleSearch}
              onSelect={handleSelect}
              value={searchValue}
              style={{ width: "320px" }}
              notFoundContent={
                searchQuery.length > 0 && !searchLoading
                  ? "No stocks found"
                  : searchLoading
                  ? "Searching..."
                  : null
              }
              filterOption={false}
            >
              <Input
                prefix={searchLoading ? <Spin size="small" /> : <SearchIcon />}
                placeholder="Search stocks..."
                className={classes.searchInput}
              />
            </AutoComplete>
          </div>
          <div className={classes.headerRight}>
            {user ? (
              <>
                <NotificationsMenu />
                <ProfileMenu />
              </>
            ) : (
              <>
                <NotificationsMenu />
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

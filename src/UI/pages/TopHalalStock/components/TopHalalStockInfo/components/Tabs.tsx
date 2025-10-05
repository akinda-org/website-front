import React from "react";
import { Tabs as AntdTabs, Flex, Skeleton, type TabsProps } from "antd";
import { createUseStyles } from "react-jss";
import { Color } from "../../../../../../assets/colors";

interface CustomTabProps extends TabsProps {
  className?: string;
  tabBarGutter?: number;
  activeColor?: string;
  loading?: boolean;
  skeletonCount?: number;
}

const useStyles = createUseStyles({
  customTab: {
    "& .ant-tabs-nav-wrap": {
      borderBottom: "1px solid var(--Colors-Border-border-secondary, #E9EAEB)",
    },
    "& .ant-tabs-nav": {
      overflow: "hidden",
      marginBottom: "32px",
    },
    "& .ant-tabs-nav:before": {
      display: "none",
    },
    "& .ant-tabs-tab": {
      padding: "10px 16px",
      transition: "0.5s",
      "&:hover": {
        color: `${Color.brand.solid} !important`,
      },
    },
    "& .ant-tabs-tab:not(:last-child)": {},
    "& .ant-tabs-tab-btn": {
      fontSize: 14,
      padding: "0 16px",
    },
    "& .ant-tabs-tab-active": {},
    "& .ant-tabs-tab-active .ant-tabs-tab-btn": {
      color: `${Color.brand.solid} !important`,
    },
    "& .ant-tabs-ink-bar": {
      background: `${Color.brand.solid} !important`,
    },
  },
});

const TabsLoader = ({ count = 5 }: { count: number }) => {
  return (
    <Flex gap={8} style={{ marginBottom: 24 }}>
      {Array.from({ length: count }).map((_, index) => (
        <Skeleton.Button
          key={index}
          active
          style={{ height: "40px", width: "120px" }}
        />
      ))}
    </Flex>
  );
};

const Tabs: React.FC<CustomTabProps> = ({
  className,
  loading = false,
  skeletonCount = 5,
  ...props
}) => {
  const classes = useStyles();

  if (loading) {
    return <TabsLoader count={skeletonCount} />;
  }

  return (
    <AntdTabs
      {...props}
      className={`${classes.customTab} ${className || ""}`}
      tabBarGutter={0}
    />
  );
};

export default Tabs;

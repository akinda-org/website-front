import React from "react";
import { Tabs as AntdTabs, Flex, Skeleton, type TabsProps } from "antd";
import { createUseStyles } from "react-jss";
import { Color } from "../../../assets/colors";

interface CustomTabProps extends TabsProps {
  className?: string;
  tabBarGutter?: number;
  activeColor?: string;
  loading?: boolean;
  skeletonCount?: number;
}

const useStyles = createUseStyles({
  customTab: {
    "& .ant-tabs-nav-wrap": {},
    "& .ant-tabs-nav": {
      margin: "0",
    },
    "& .ant-tabs-nav:before": {
      display: "none",
    },
    "& .ant-tabs-tab": {
      padding: "8px 14px",
      borderRadius: 6,
      transition: "0.5s",
      "&:hover": {
        background: Color.brand.solid,
      },
    },
    "& .ant-tabs-tab-btn": {
      color: Color.text.quaternary[500],
      fontSize: 16,
      fontWeight: 600,
    },
    "& .ant-tabs-tab-active": {
      background: Color.brand.solid,
    },
    "& .ant-tabs-tab-active .ant-tabs-tab-btn": {
      color: `${Color.brand.solid} !important`,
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
      indicator={{ size: 0 }}
      className={`${classes.customTab} ${className || ""}`}
    />
  );
};

export default Tabs;

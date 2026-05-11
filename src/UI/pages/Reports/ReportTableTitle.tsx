import { PlusOutlined } from "@ant-design/icons";
import { Flex } from "antd";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Link } from "react-router-dom";
import { Paths } from "../../../router/paths";

export const ReportTableTitle = () => {
  return (
    <Flex
      justify="space-between"
      align="center"
      style={{ padding: "20px 24px" }}
    >
      <span
        style={{
          color: "var(--app-text-heading)",
          fontWeight: 600,
          fontSize: 20,
          lineHeight: "28px",
        }}
      >
        Reports
      </span>
      <Flex align="center" gap="12px">
        <Link to={Paths.REPORTS_CREATE}>
          <Button size="large" icon={<PlusOutlined />} type="primary">
            Create Report
          </Button>
        </Link>
      </Flex>
    </Flex>
  );
};

import { CheckOutlined, CloseOutlined, InfoCircleOutlined } from "@ant-design/icons";
import { Tag } from "antd";

interface FeatureValueDisplayProps {
  value: string;
  featureType?: string;
}

export const FeatureValueDisplay: React.FC<FeatureValueDisplayProps> = ({
  value,
  featureType = "text",
}) => {
  if (!value || value === "-") {
    return <span style={{ color: "#D5D7DA" }}>—</span>;
  }

  switch (featureType) {
    case "boolean": {
      const isTrue = value.toLowerCase() === "true";
      const isFalse = value.toLowerCase() === "false";

      if (isTrue) {
        return (
          <Tag color="success" icon={<CheckOutlined />}>
            Да
          </Tag>
        );
      }
      if (isFalse) {
        return (
          <Tag color="default" icon={<CloseOutlined />}>
            Нет
          </Tag>
        );
      }
      return <span>{value}</span>;
    }

    case "quota":
    case "limit": {
      const isUnlimited = value.toLowerCase() === "unlimited";
      if (isUnlimited) {
        return (
          <Tag color="purple" icon={<InfoCircleOutlined />}>
            Unlimited
          </Tag>
        );
      }
      return (
        <Tag color={featureType === "quota" ? "blue" : "orange"} style={{ fontWeight: 500 }}>
          {value}
        </Tag>
      );
    }

    case "text":
    default:
      return <span style={{ fontWeight: 500, color: "#414651" }}>{value}</span>;
  }
};

import { CloudDownloadOutlined } from "@ant-design/icons";
import { Flex } from "antd";
import { SearchIcon } from "../../../assets/icons";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import Select from "../../components/CustomAntdComponents/Select";
import styles from "./FinanceTableTitle.module.css";

const PAYMENT_METHOD_OPTIONS = [
  { value: "card", label: "Card" },
  { value: "apple_pay", label: "Apple Pay" },
  { value: "google_pay", label: "Google Pay" },
];

interface FinanceTableTitleProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  paymentMethod?: string;
  onPaymentMethodChange: (value: string | undefined) => void;
}

export const FinanceTableTitle = ({
  searchValue,
  onSearchChange,
  paymentMethod,
  onPaymentMethodChange,
}: FinanceTableTitleProps) => {
  return (
    <Flex
      gap="16px"
      justify="space-between"
      align="center"
      style={{ padding: "20px 24px" }}
      wrap
    >
      Payments
      <div className={styles.buttons}>
        <Input
          size="large"
          prefix={<SearchIcon />}
          placeholder="Search"
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
          allowClear
        />
        <Select
          placeholder="Method"
          size="large"
          allowClear
          value={paymentMethod}
          options={PAYMENT_METHOD_OPTIONS}
          onChange={(value) =>
            onPaymentMethodChange(
              typeof value === "string" ? value : undefined,
            )
          }
        />
        <Button size="large" icon={<CloudDownloadOutlined />} disabled>
          Export
        </Button>
      </div>
    </Flex>
  );
};

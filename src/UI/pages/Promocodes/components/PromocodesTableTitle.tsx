import { PlusOutlined } from "@ant-design/icons";
import { Flex } from "antd";
import { Link } from "react-router-dom";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { Paths } from "../../../../router/paths";
import styles from "./index.module.css";

export const PromocodesTableTitle = () => {
  return (
    <Flex
      align="center"
      justify="space-between"
      gap={8}
      style={{ padding: "20px 24px" }}
      wrap
    >
      <span className={styles.title}>Promo codes</span>
      <Link to={Paths.PROMOCODES_CREATE}>
        <Button size="large" icon={<PlusOutlined />} type="primary">
          New promo code
        </Button>
      </Link>
    </Flex>
  );
};

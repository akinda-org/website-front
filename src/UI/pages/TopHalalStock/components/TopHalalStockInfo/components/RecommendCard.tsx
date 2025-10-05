import { Tag } from "antd";
import styles from "./RecommendCard.module.css";
import { ArrowUpOutlined, PlusOutlined } from "@ant-design/icons";
import { Button } from "../../../../../components/CustomAntdComponents/Button";

export const RecommendCard = () => {
  return (
    <div className={styles.card}>
      <div className={styles.logo}>
        <img src="/amazon.png" alt="amazon" />
      </div>
      <div className={styles.info}>
        <div className={styles.overtitle}>NSA: AMZN (USA) Ordinary shares</div>
        <div className={styles.title}>
          Amazon.com Inc <Tag color="green">Shariah complaint</Tag>
        </div>
        <div className={styles.subtitle}>
          <div className={styles.price}>$193.27</div>
          <div className={styles.stats}>
            <ArrowUpOutlined />
            +4.5647 (+2.42%)
          </div>
          <div className={styles.time}>12:40 PM EST</div>
        </div>
      </div>
      <Button
        className={styles.btn}
        type="primary"
        size="large"
        icon={<PlusOutlined />}
      >
        Add to watchlist{" "}
      </Button>
    </div>
  );
};

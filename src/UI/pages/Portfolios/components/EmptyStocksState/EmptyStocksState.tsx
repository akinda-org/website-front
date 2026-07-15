import { PlusOutlined } from "@ant-design/icons";
import { Flex } from "antd";
import React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../../components/CustomAntdComponents/Button";
import styles from "./EmptyStocksState.module.css";

interface EmptyStocksStateProps {
  onAddSymbol: () => void;
}

export const EmptyStocksState: React.FC<EmptyStocksStateProps> = ({
  onAddSymbol,
}) => {
  const { t } = useTranslation();
  return (
    <section
      className={styles.section}
      aria-label={t("pages.portfolios.emptyStocks.ariaLabel")}
    >
      <div className={styles.card}>
        <div className={styles.emptyInner}>
          <img
            className={styles.pattern}
            src="/portfolios-empty-state/bg-pattern.png"
            alt=""
            width={640}
            height={640}
            decoding="async"
          />
          <div className={styles.foreground}>
            <Flex
              vertical
              align="center"
              gap={16}
              className={styles.contentBlock}
            >
              <div className={styles.folderWrap}>
                <img
                  className={styles.folderImage}
                  src="/portfolios-empty-state/folder.png"
                  alt=""
                  width={54}
                  height={48}
                />
              </div>
              <div className={styles.textBlock}>
                <p className={styles.title}>
                  {t("pages.portfolios.emptyStocks.title")}
                </p>
                <p className={styles.description}>
                  {t("pages.portfolios.emptyStocks.description")}
                </p>
              </div>
            </Flex>
            <div className={styles.actions}>
              <Button
                size="large"
                type="primary"
                icon={<PlusOutlined />}
                className={styles.primaryCta}
                onClick={onAddSymbol}
              >
                {t("pages.portfolios.emptyStocks.addSymbol")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

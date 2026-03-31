import { PlusOutlined } from "@ant-design/icons";
import { Flex } from "antd";
import React from "react";
import { Button } from "../../../../components/CustomAntdComponents/Button";
import styles from "./EmptyStocksState.module.css";

interface EmptyStocksStateProps {
  onAddSymbol: () => void;
}

export const EmptyStocksState: React.FC<EmptyStocksStateProps> = ({
  onAddSymbol,
}) => {
  return (
    <section className={styles.section} aria-label="Empty portfolio symbols">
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
                  You haven&apos;t added your symbols yet.
                </p>
                <p className={styles.description}>
                  As soon as you add your{" "}
                  <span className={styles.descriptionEmphasis}>symbols</span>,
                  it&apos;ll appear here.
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
                Add Symbol
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

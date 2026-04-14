import { LinkOutlined, PlusOutlined } from "@ant-design/icons";
import React from "react";
import { Button } from "../../../../components/CustomAntdComponents/Button";
import { CreateModal } from "../../CreateModal";
import { usePortfoliosContext } from "../../Portfolios.context";
import styles from "./EmptyPortfolioState.module.css";
import { Flex } from "antd";

export const EmptyPortfolioState: React.FC = () => {
  const { openCreateModal, openConnectBrokerModal } = usePortfoliosContext();

  return (
    <>
      <section className={styles.section}>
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
                className={styles.topBlock}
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
                    You haven&apos;t created a portfolio yet.
                  </p>
                  <p className={styles.description}>
                    As soon as you create your portfolio, it&apos;ll appear
                    here.
                  </p>
                </div>
              </Flex>
              <div className={styles.actions}>
                <Button
                  size="large"
                  type="default"
                  icon={<LinkOutlined />}
                  className={styles.secondaryCta}
                  onClick={() => void openConnectBrokerModal()}
                >
                  Connect Broker
                </Button>
                <Button
                  size="large"
                  type="primary"
                  icon={<PlusOutlined />}
                  className={styles.primaryCta}
                  onClick={() => openCreateModal()}
                >
                  Create Manually
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <CreateModal />
    </>
  );
};

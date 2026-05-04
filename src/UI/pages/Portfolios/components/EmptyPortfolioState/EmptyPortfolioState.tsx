import { LinkOutlined, PlusOutlined } from "@ant-design/icons";
import React from "react";
import { Button } from "../../../../components/CustomAntdComponents/Button";
import { CreateModal } from "../../CreateModal";
import { usePortfoliosContext } from "../../Portfolios.context";
import styles from "./EmptyPortfolioState.module.css";
import { Flex } from "antd";
import { useTranslation } from "react-i18next";

export const EmptyPortfolioState: React.FC = () => {
  const { t } = useTranslation();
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
                    {t("pages.portfolios.emptyPortfolio.title")}
                  </p>
                  <p className={styles.description}>
                    {t("pages.portfolios.emptyPortfolio.description")}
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
                  {t("pages.portfolios.emptyPortfolio.connectBroker")}
                </Button>
                <Button
                  size="large"
                  type="primary"
                  icon={<PlusOutlined />}
                  className={styles.primaryCta}
                  onClick={() => openCreateModal()}
                >
                  {t("pages.portfolios.emptyPortfolio.createManually")}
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

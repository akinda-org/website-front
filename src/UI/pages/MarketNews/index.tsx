import { Divider, Flex, Spin } from "antd";
import { useTranslation } from "react-i18next";
import { useQueryState } from "nuqs";
import { NewsCard } from "../../components/NewsCard/NewsCard";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { CustomPagination } from "../../components/CustomPagination/CustomPagination";
import { useNewsList } from "../../../api/services/news.hooks";
import styles from "./index.module.css";

const LIMIT = 10;

export default function MarketNews() {
  const { t } = useTranslation();
  const [pageParam, setPageParam] = useQueryState("page", {
    defaultValue: "1",
    history: "push",
  });

  const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);

  const { data: newsResponse, isLoading } = useNewsList({
    page,
    limit: LIMIT,
  });

  const handlePageChange = (newPage: number) => {
    setPageParam(newPage === 1 ? null : String(newPage));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <Flex align="center" justify="space-between" className={styles.top}>
        <PageTitle withoutMb>{t("pages.news.title")}</PageTitle>
      </Flex>
      <Divider className={styles.divider} />
      <div className={styles.body}>
        <aside className={styles.right}>
          {isLoading ? (
            <div className={styles.loadingContainer}>
              <Spin size="large" />
            </div>
          ) : (
            <>
              <div className={styles.cards}>
                {newsResponse?.data && newsResponse.data.length > 0 ? (
                  newsResponse.data.map((news) => (
                    <NewsCard key={news.id} news={news} />
                  ))
                ) : (
                  <div className={styles.emptyState}>
                    {t("pages.news.empty")}
                  </div>
                )}
              </div>
              {newsResponse?.pagination &&
                newsResponse.pagination.total_pages > 1 && (
                  <div className={styles.pagination}>
                    <CustomPagination
                      current={page}
                      total={newsResponse.pagination.total}
                      pageSize={LIMIT}
                      onChange={handlePageChange}
                    />
                  </div>
                )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}



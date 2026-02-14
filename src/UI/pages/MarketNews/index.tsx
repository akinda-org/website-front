import { Divider, Flex, Spin } from "antd";
import { useState } from "react";
import { NewsCard } from "../../components/NewsCard/NewsCard";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { CustomPagination } from "../../components/CustomPagination/CustomPagination";
import { useNewsList } from "../../../api/services/news.hooks";
import styles from "./index.module.css";

export default function MarketNews() {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const { data: newsResponse, isLoading } = useNewsList({
    page,
    limit,
  });

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <Flex align="center" justify="space-between" className={styles.top}>
        <PageTitle withoutMb>Market News</PageTitle>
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
                    No news available at the moment.
                  </div>
                )}
              </div>
              {newsResponse?.pagination &&
                newsResponse.pagination.total_pages > 1 && (
                  <div className={styles.pagination}>
                    <CustomPagination
                      current={page}
                      total={newsResponse.pagination.total}
                      pageSize={limit}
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

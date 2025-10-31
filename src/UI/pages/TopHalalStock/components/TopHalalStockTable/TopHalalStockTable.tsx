import { useState } from "react";
import { useStockAnalyses } from "../../../../../api/services/stock-analysis.hooks";
import type {
  GetStockAnalysesResponse,
  StockAnalysis,
} from "../../../../../api/services/stock-analysis.type";
import Table from "../../../../components/CustomAntdComponents/Table";
import { TopHalalStockTableTitle } from "./TopHalalStockTableTitle";
import { baseColumns } from "./columns";

export default function TopHalalStockTable() {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedSector, setSelectedSector] = useState<string | undefined>(
    undefined
  );

  const {
    data: stockAnalysesResponse,
    isLoading,
    error,
  } = useStockAnalyses({
    page: currentPage,
    limit: pageSize,
    sector: selectedSector,
  });

  const columns = baseColumns;

  if (error) {
    return <div>Error loading stock analyses: {error.message}</div>;
  }

  const tableData =
    (stockAnalysesResponse as GetStockAnalysesResponse)?.data?.map(
      (analysis: StockAnalysis) => ({
        ...analysis,
        key: analysis.id,
      })
    ) || [];

  return (
    <Table
      bordered
      scroll={{ x: 1600 }}
      columns={columns}
      dataSource={tableData}
      title={() => (
        <TopHalalStockTableTitle
          selectedSector={selectedSector}
          onSectorChange={(sector) => {
            setSelectedSector(sector);
            setCurrentPage(1); // Reset to first page when filter changes
          }}
        />
      )}
      loading={isLoading}
      pagination={{
        current: currentPage,
        pageSize: pageSize,
        total:
          (stockAnalysesResponse as GetStockAnalysesResponse)?.pagination
            ?.total || 0,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total, range) =>
          `${range[0]}-${range[1]} of ${total} stock analyses`,
        onChange: (page, size) => {
          setCurrentPage(page);
          setPageSize(size || 10);
        },
        onShowSizeChange: (_, size) => {
          setPageSize(size);
          setCurrentPage(1);
        },
      }}
    />
  );
}

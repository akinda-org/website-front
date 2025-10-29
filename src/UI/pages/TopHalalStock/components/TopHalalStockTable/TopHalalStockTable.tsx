import dayjs from "dayjs";
import { useState } from "react";
import { useAuth } from "../../../../../api/auth/hooks";
import { useStockAnalyses } from "../../../../../api/services/stock-analysis.hooks";
import type {
  GetStockAnalysesResponse,
  StockAnalysis,
} from "../../../../../api/services/stock-analysis.type";
import Table from "../../../../components/CustomAntdComponents/Table";
import { TextTableValue } from "../../../../components/TableValues/TextTableValue/TextTableValue";
import { TopHalalStockTableTitle } from "./TopHalalStockTableTitle";

export default function TopHalalStockTable() {
  const { user } = useAuth();
  const userRole = user?.role?.name;
  const showDataMonipulationButtons = userRole === "super-admin";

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

  // const deleteStockAnalysisMutation = useDeleteStockAnalysis();

  // const handleDeleteStockAnalysis = async (analysisId: string) => {
  //   try {
  //     await deleteStockAnalysisMutation.mutateAsync(analysisId);
  //     message.success("Stock analysis deleted successfully");
  //   } catch (error) {
  //     message.error("Failed to delete stock analysis");
  //     console.error("Delete stock analysis error:", error);
  //   }
  // };

  const baseColumns = [
    {
      title: "Company",
      dataIndex: "company",
      key: "company",
      width: "90",
      ellipsis: true,
      render: (company: string) => <div title={company}>{company}</div>,
    },
    {
      title: "Sector",
      dataIndex: "sector",
      key: "sector",
      render: (sector: string) => <TextTableValue text={sector || "-"} />,
    },
    {
      title: "Market Cap",
      dataIndex: "market_cap",
      key: "market_cap",
      render: (marketCap: string) => <TextTableValue text={marketCap || "-"} />,
    },
    {
      title: "Ticker",
      dataIndex: "ticket",
      key: "ticket",
      render: (ticket: string) => <TextTableValue text={ticket || "-"} />,
    },
    {
      title: "Given By",
      dataIndex: "given_by",
      key: "given_by",
      render: (givenBy: string) => <TextTableValue text={givenBy || "-"} />,
    },
    {
      title: "Signal",
      dataIndex: "signal",
      key: "signal",
      render: (signal: string) => <TextTableValue text={signal || "-"} />,
    },
    {
      title: "Date",
      dataIndex: "data_analytic_created",
      key: "data_analytic_created",
      render: (date: string) => (
        <TextTableValue
          text={date ? dayjs(date).format("MMM DD, YYYY") : "-"}
        />
      ),
    },
    {
      title: "Update",
      dataIndex: "data_analytic_updated",
      key: "data_analytic_updated",
      render: (date: string) => (
        <TextTableValue
          text={date ? dayjs(date).format("MMM DD, YYYY") : "-"}
        />
      ),
    },
    {
      title: "Result",
      dataIndex: "result",
      key: "result",
      render: (result: string) => <TextTableValue text={result || "-"} />,
    },
  ];

  // const editActionColumn = {
  //   key: "actions-edit",
  //   fixed: "right" as const,
  //   render: (record: StockAnalysis) => (
  //     <Flex gap={2} align="center">
  //       <Popconfirm
  //         title="Delete Stock Analysis"
  //         description="Are you sure you want to delete this stock analysis?"
  //         onConfirm={() => handleDeleteStockAnalysis(record.id)}
  //         okText="Yes"
  //         cancelText="No"
  //       >
  //         <TableActionButton
  //           icon={<TrashtIcon />}
  //           title="Delete"
  //           disabled={deleteStockAnalysisMutation.isPending}
  //         />
  //       </Popconfirm>
  //       <Link to={PathGenerators.REPORT_DETAIL_ID(record.id)}>
  //         <TableActionButton icon={<EditIcon />} title="Edit" />
  //       </Link>
  //     </Flex>
  //   ),
  // };

  const columns = showDataMonipulationButtons ? [...baseColumns] : baseColumns;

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

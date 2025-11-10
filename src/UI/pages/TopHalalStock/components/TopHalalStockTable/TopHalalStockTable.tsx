import { useMemo, useState } from "react";
import { App, Form, Select } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useStockAnalyses } from "../../../../../api/services/stock-analysis.hooks";
import type {
  GetStockAnalysesResponse,
  StockAnalysis,
} from "../../../../../api/services/stock-analysis.type";
import Table from "../../../../components/CustomAntdComponents/Table";
import { BaseModal } from "../../../../components/CustomAntdComponents/BaseModal";
import { TopHalalStockTableTitle } from "./TopHalalStockTableTitle";
import { baseColumns } from "./columns";
import type { ExtendedStockAnalysis } from "./utils";
import styles from "./TopHalalStockTable.module.css";
import { Button } from "../../../../components/CustomAntdComponents/Button";

const MOCK_PROFILES = [
  { value: "profile1", label: "Profile 1" },
  { value: "profile2", label: "Profile 2" },
  { value: "profile3", label: "Profile 3" },
];

export default function TopHalalStockTable() {
  const { message } = App.useApp();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedSector, setSelectedSector] = useState<string | undefined>(
    undefined
  );
  const [selectedStock, setSelectedStock] =
    useState<ExtendedStockAnalysis | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form] = Form.useForm();

  const {
    data: stockAnalysesResponse,
    isLoading,
    error,
  } = useStockAnalyses({
    page: currentPage,
    limit: pageSize,
    sector: selectedSector,
  });

  const handleOpenModal = (record: ExtendedStockAnalysis) => {
    setSelectedStock(record);
    setIsModalOpen(true);
    form.resetFields();
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedStock(null);
    form.resetFields();
  };

  const handleAddStock = async () => {
    try {
      await form.validateFields();
      // Here, you might want to use the selected profile to do an API call
      message.success("Stock added successfully");
      handleCloseModal();
    } catch (e) {
      // form error, don't close modal
    }
  };

  const actionColumn = useMemo(() => {
    return {
      key: "actions",
      fixed: "right" as const,
      width: 60,
      render: (_: unknown, record: ExtendedStockAnalysis) => (
        <Button
          type="text"
          icon={<PlusOutlined />}
          onClick={() => handleOpenModal(record)}
        />
      ),
    };
  }, [form]);

  const columns = useMemo(() => [...baseColumns, actionColumn], [actionColumn]);

  if (error) {
    return <div>Error loading stock analyses: {error.message}</div>;
  }

  const tableData =
    ((stockAnalysesResponse as GetStockAnalysesResponse)?.data?.map(
      (analysis: StockAnalysis) => ({
        ...(analysis as ExtendedStockAnalysis),
        key: analysis.id,
      })
    ) as ExtendedStockAnalysis[]) || [];

  return (
    <>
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
              setCurrentPage(1);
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

      <BaseModal
        open={isModalOpen}
        onCancel={handleCloseModal}
        width={440}
        title="Add stocks to followChoose Portfolio"
        subtitle="Please choose portfolio to add stock"
        icon={<PlusOutlined />}
        footer={
          <>
            <Button
              onClick={handleCloseModal}
              className={styles["cancel-button"]}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              className={styles["done-button"]}
              onClick={handleAddStock}
            >
              Done
            </Button>
          </>
        }
      >
        {selectedStock && (
          <Form
            form={form}
            layout="vertical"
            initialValues={{ profile: undefined }}
            className={styles["add-profile-form"]}
          >
            <Form.Item
              label="Profile"
              name="profile"
              rules={[{ required: true, message: "Profile is required" }]}
            >
              <Select
                placeholder="Select a profile"
                options={MOCK_PROFILES}
                showSearch
                optionFilterProp="label"
              />
            </Form.Item>
          </Form>
        )}
      </BaseModal>
    </>
  );
}

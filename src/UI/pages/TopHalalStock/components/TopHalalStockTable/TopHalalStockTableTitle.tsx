import { Flex } from "antd";
import { useMemo } from "react";
import CustomSelect from "../../../../components/CustomSelect/CustomSelect";
import { useFinancialAnalyticsList } from "../../../../../api/services/financial-integration.hooks";

export const TopHalalStockTableTitle = ({
  selectedSector,
  onSectorChange,
}: {
  onAddClick?: () => void;
  selectedSector?: string;
  onSectorChange?: (sector: string | undefined) => void;
}) => {
  const { data: financialAnalyticsResponse, isLoading: sectorsLoading } =
    useFinancialAnalyticsList({
      limit: 0,
      offset: 0,
    });

  // Extract unique sectors from financial analytics data
  const sectorOptions = useMemo(() => {
    if (!financialAnalyticsResponse?.data) {
      return [{ value: "all", label: "All Sectors" }];
    }

    const uniqueSectors = Array.from(
      new Set(
        financialAnalyticsResponse.data
          .map((item) => item.companyProfile?.sector)
          .filter((sector): sector is string => Boolean(sector))
      )
    ).sort();

    return [
      { value: "all", label: "All Sectors" },
      ...uniqueSectors.map((sector) => ({
        value: sector,
        label: sector,
      })),
    ];
  }, [financialAnalyticsResponse?.data]);

  const handleSectorChange = (value: string | undefined) => {
    if (onSectorChange) {
      // If "all" is selected or value is cleared, pass undefined to clear filter
      onSectorChange(value === "all" || !value ? undefined : value);
    }
  };
  // const { user } = useAuth();
  // const userRole = user?.role?.name;
  // const showDataMonipulationButtons = userRole === "super-admin";
  // const [isModalOpen, setIsModalOpen] = useState(false);

  // const handleAddClick = () => {
  //   setIsModalOpen(true);
  //   onAddClick?.();
  // };

  // const handleModalCancel = () => {
  //   setIsModalOpen(false);
  // };

  // const handleModalDone = () => {
  //   // TODO: Implement add stock logic here
  //   console.log("Add stock functionality to be implemented");
  //   setIsModalOpen(false);
  // };

  return (
    <div>
      <Flex
        justify="space-between"
        align="center"
        style={{ padding: "20px 24px" }}
      >
        Top Halal Stocks
        {/* {!!showDataMonipulationButtons && (
          <Button
            size="large"
            icon={<PlusOutlined />}
            type="primary"
            onClick={handleAddClick}
          >
            Add stock
          </Button>
        )} */}
      </Flex>
      <Flex
        justify="end"
        align="center"
        style={{ padding: "12px 24px", background: "#F5F5F5" }}
      >
        <div style={{ flex: "0 0 150px" }}>
          <CustomSelect
            placeholder="All Sectors"
            value={selectedSector || "all"}
            onChange={handleSectorChange}
            options={sectorOptions}
            disabled={sectorsLoading}
          />
        </div>
      </Flex>

      {/* <AddHalalStockModal
        open={isModalOpen}
        onCancel={handleModalCancel}
        onDone={handleModalDone}
      /> */}
    </div>
  );
};

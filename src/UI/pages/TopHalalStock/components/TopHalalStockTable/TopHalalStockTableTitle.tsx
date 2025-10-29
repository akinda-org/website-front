import { Flex } from "antd";
import Select from "../../../../components/CustomAntdComponents/Select";
import { useStockSectors } from "../../../../../api/services/stock-analysis.hooks";

export const TopHalalStockTableTitle = ({
  selectedSector,
  onSectorChange,
}: {
  onAddClick?: () => void;
  selectedSector?: string;
  onSectorChange?: (sector: string | undefined) => void;
}) => {
  const { data: sectorsResponse, isLoading: sectorsLoading } =
    useStockSectors();

  // Extract unique sectors from response
  const sectorOptions =
    sectorsResponse?.data?.map((item) => ({
      value: item.sector,
      label: item.sector,
    })) || [];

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
        <Select
          placeholder="All Sectors"
          style={{ flex: "0 0 150px" }}
          loading={sectorsLoading}
          value={selectedSector || "all"}
          onChange={handleSectorChange}
          allowClear
        >
          <Select.Option value="all">All Sectors</Select.Option>
          {sectorOptions.map((option) => (
            <Select.Option key={option.value} value={option.value}>
              {option.label}
            </Select.Option>
          ))}
        </Select>
      </Flex>

      {/* <AddHalalStockModal
        open={isModalOpen}
        onCancel={handleModalCancel}
        onDone={handleModalDone}
      /> */}
    </div>
  );
};

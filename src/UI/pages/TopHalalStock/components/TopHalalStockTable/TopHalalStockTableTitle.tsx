import { Flex } from "antd";
import CustomSelect from "../../../../components/CustomSelect/CustomSelect";

const SECTOR_OPTIONS = [
  { value: "all", label: "All Sectors" },
  { value: "Basic Materials", label: "Basic Materials" },
  { value: "Communication Services", label: "Communication Services" },
  { value: "Consumer Cyclical", label: "Consumer Cyclical" },
  { value: "Consumer Defensive", label: "Consumer Defensive" },
  { value: "Energy", label: "Energy" },
  { value: "Financial Services", label: "Financial Services" },
  { value: "Healthcare", label: "Healthcare" },
  { value: "Industrials", label: "Industrials" },
  { value: "Real Estate", label: "Real Estate" },
  { value: "Technology", label: "Technology" },
  { value: "Utilities", label: "Utilities" },
];

interface TopHalalStockTableTitleProps {
  selectedSector?: string;
  onSectorChange?: (sector: string | undefined) => void;
  onAddClick?: () => void;
}

export const TopHalalStockTableTitle: React.FC<
  TopHalalStockTableTitleProps
> = ({ selectedSector, onSectorChange }) => {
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
            options={SECTOR_OPTIONS}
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

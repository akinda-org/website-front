import { Flex } from "antd";
import CustomSelect from "../../../../components/CustomSelect/CustomSelect";
import { Color } from "../../../../../assets/colors";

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
    <Flex justify="space-between" style={{ marginBottom: 24 }} gap={24}>
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: 24,
            fontWeight: 600,
            color: "#181D27",
            marginBottom: 4,
          }}
        >
          Top Halal Stocks
        </div>
        <div
          style={{
            fontSize: 16,
            color: Color.text.tertiary["600"],
          }}
        >
          Browse top halal stocks screened for Shariah compliance. Compare
          performance and valuation to find ethical investments.
        </div>
      </div>
      <div style={{ minWidth: 180 }}>
        <CustomSelect
          placeholder="All Sectors"
          value={selectedSector || "all"}
          onChange={handleSectorChange}
          options={SECTOR_OPTIONS}
        />
      </div>
    </Flex>
  );
};

import { PlusOutlined } from "@ant-design/icons";
import { Flex } from "antd";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import { Link } from "react-router-dom";
import { Paths } from "../../../router/paths";

interface AdminRolesTableTitleProps {
  filterValue?: string;
  onFilterChange?: (value: string) => void;
  onFilterSearch?: (value: string) => void;
}

export const AdminRolesTableTitle: React.FC<AdminRolesTableTitleProps> = ({
  filterValue,
  onFilterChange,
  onFilterSearch,
}) => {
  return (
    <>
      <Flex
        justify="space-between"
        align="center"
        style={{ padding: "20px 24px" }}
      >
        Admins
        <Flex align="center" gap="12px">
          <Input
            placeholder="Search admins by name, email, phone..."
            value={filterValue}
            onChange={(e) => onFilterChange?.(e.target.value)}
            onPressEnter={(e) => {
              const value = (e.target as HTMLInputElement).value;
              onFilterSearch?.(value);
            }}
            allowClear
          />
          <Link to={Paths.ADMIN_ROLES_CREATE}>
            <Button size="large" icon={<PlusOutlined />} type="primary">
              Add Admin
            </Button>
          </Link>
        </Flex>
      </Flex>
      <Flex
        justify="end"
        align="center"
        style={{ padding: "12px 24px", background: "#F5F5F5" }}
      ></Flex>
    </>
  );
};

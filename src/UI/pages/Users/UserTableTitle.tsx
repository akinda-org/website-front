import { PlusOutlined } from "@ant-design/icons";
import { Flex } from "antd";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import { Link } from "react-router-dom";
import { Paths } from "../../../router/paths";

interface UserTableTitleProps {
  filterValue?: string;
  onFilterChange?: (value: string) => void;
  onFilterSearch?: (value: string) => void;
}

export const UserTableTitle: React.FC<UserTableTitleProps> = ({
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
        Users
        <Flex align="center" gap="12px">
          <Input
            placeholder="Search users by name, email, phone..."
            value={filterValue}
            onChange={(e) => onFilterChange?.(e.target.value)}
            onPressEnter={(e) => {
              const value = (e.target as HTMLInputElement).value;
              onFilterSearch?.(value);
            }}
            allowClear
          />
          <Link to={Paths.USERS_CREATE}>
            <Button size="large" icon={<PlusOutlined />} type="primary">
              Create User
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

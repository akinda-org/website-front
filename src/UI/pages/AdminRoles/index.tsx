import { Flex, Tag, App, Popconfirm } from "antd";
import { useState, useEffect } from "react";
import Table from "../../components/CustomAntdComponents/Table";
import { NameTableValue } from "../../components/TableValues/NameTableValue/NameTableValue";
import { AdminRolesTableTitle } from "./AdminRolesTableTitle";
import { TableActionButton } from "../../components/TableValues/TableActionButton/TableActionButton";
import { EditIcon, TrashtIcon } from "../../../assets/icons";
import { TextTableValue } from "../../components/TableValues/TextTableValue/TextTableValue";
import { PathGenerators } from "../../../router/paths";
import { Link } from "react-router-dom";
import { useStaff, useDeleteUser } from "../../../api/services/user.hooks";
import type { Staff } from "../../../api/services/user.type";
import type { ColumnsType } from "antd/es/table";

function AdminRoles() {
  const { message } = App.useApp();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filterValue, setFilterValue] = useState("");
  const [debouncedFilter, setDebouncedFilter] = useState("");

  // Debounce filter value
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilter(filterValue);
      setCurrentPage(1); // Reset to first page when filter changes
    }, 500);

    return () => clearTimeout(timer);
  }, [filterValue]);

  const {
    data: staffData,
    isLoading,
    error,
  } = useStaff({
    page: currentPage,
    limit: pageSize,
    filter: debouncedFilter || undefined,
  });

  const deleteUserMutation = useDeleteUser();

  const handleDeleteUser = async (userId: string) => {
    try {
      await deleteUserMutation.mutateAsync(userId);
      message.success("Admin deleted successfully");
    } catch (error) {
      message.error("Failed to delete admin");
      console.error("Delete admin error:", error);
    }
  };

  const columns: ColumnsType<Staff> = [
    {
      title: "Name",
      key: "name",
      width: 360,
      render: (record: Staff) => (
        <NameTableValue
          avatarSrc={
            record.image || "https://xsgames.co/randomusers/avatar.php?g=pixel"
          }
          name={
            `${record.first_name} ${record.last_name}`.trim() || record.email
          }
          email={record.email}
        />
      ),
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      render: (record: Staff["role"]) => (
        <Tag
          style={{
            padding: "2px 8px",
            borderRadius: "9999px",
            textTransform: "capitalize",
          }}
          color="purple"
        >
          {record?.name || "Unknow"}
        </Tag>
      ),
    },
    {
      title: "Revenue Share",
      dataIndex: "Revenue Share",
      key: "Revenue Share",
      render: () => <TextTableValue text={"-"} />,
    },
    {
      width: 90,
      key: "actions",
      fixed: "right",
      render: (record: Staff) => (
        <Flex gap={2} align="center">
          <Popconfirm
            title="Delete Admin"
            description="Are you sure you want to delete this admin?"
            onConfirm={() => handleDeleteUser(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <TableActionButton
              icon={<TrashtIcon />}
              title="Delete"
              disabled={deleteUserMutation.isPending}
            />
          </Popconfirm>
          <Link to={PathGenerators.ADMIN_ROLES_DETAILS_ID(record.id)}>
            <TableActionButton icon={<EditIcon />} title="Edit" />
          </Link>
        </Flex>
      ),
    },
  ];

  if (error) {
    message.error("Failed to load staff data");
    console.error("Staff API error:", error);
  }

  return (
    <Table
      bordered
      scroll={{ x: 800 }}
      columns={columns}
      dataSource={staffData?.data || []}
      loading={isLoading}
      title={() => (
        <AdminRolesTableTitle
          filterValue={filterValue}
          onFilterChange={setFilterValue}
          onFilterSearch={(value) => {
            setDebouncedFilter(value);
            setCurrentPage(1);
          }}
        />
      )}
      pagination={{
        current: currentPage,
        pageSize: pageSize,
        total: staffData?.pagination?.total || 0,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total, range) =>
          `${range[0]}-${range[1]} of ${total} items`,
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
export default AdminRoles;

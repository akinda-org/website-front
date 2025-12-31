import { Flex, App, Popconfirm } from "antd";
import dayjs from "dayjs";
import { useState, useEffect } from "react";
import Table from "../../components/CustomAntdComponents/Table";
import { NameTableValue } from "../../components/TableValues/NameTableValue/NameTableValue";
import { TextTableValue } from "../../components/TableValues/TextTableValue/TextTableValue";
import { UserTableTitle } from "./UserTableTitle";
import { StatusTagTableValue } from "../../components/TableValues/StatusTagTableValue/StatusTagTableValue";
import { TableActionButton } from "../../components/TableValues/TableActionButton/TableActionButton";
import { EditIcon, MailIcon, TrashtIcon } from "../../../assets/icons";
import { Link } from "react-router-dom";
import { PathGenerators } from "../../../router/paths";
import { useUsers, useDeleteUser } from "../../../api/services/user.hooks";
import type { User, GetUsersResponse } from "../../../api/services/user.type";
import type { ColumnsType } from "antd/es/table";

export default function Users() {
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

  // Fetch users data
  const {
    data: usersResponse,
    isLoading,
    error,
  } = useUsers({
    page: currentPage,
    limit: pageSize,
    filter: debouncedFilter || undefined,
  });

  const deleteUserMutation = useDeleteUser();

  const handleDeleteUser = async (userId: string) => {
    try {
      await deleteUserMutation.mutateAsync(userId);
      message.success("User deleted successfully");
    } catch (error) {
      message.error("Failed to delete user");
      console.error("Delete user error:", error);
    }
  };

  const columns: ColumnsType<User> = [
    {
      title: "Name",
      key: "name",
      width: 360,
      render: (record: User) => (
        <NameTableValue
          avatarSrc={
            record.image || "https://xsgames.co/randomusers/avatar.php?g=pixel"
          }
          name={`${record.first_name} ${record.last_name || ""}`.trim()}
          email={record.email}
        />
      ),
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (email: string) => <TextTableValue text={email} />,
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
      render: (phone: string) => <TextTableValue text={phone || "N/A"} />,
    },
    {
      title: "Status",
      dataIndex: "is_active",
      key: "is_active",
      render: (isActive: boolean) => (
        <StatusTagTableValue
          isActive={isActive}
          activeText="Active"
          inactiveText="Inactive"
        />
      ),
    },
    {
      title: "Email Verified",
      dataIndex: "email_verified",
      key: "email_verified",
      render: (emailVerified: boolean) => (
        <StatusTagTableValue
          isActive={emailVerified}
          activeText="Verified"
          inactiveText="Not Verified"
        />
      ),
    },
    {
      title: "Last Login",
      dataIndex: "last_login",
      key: "last_login",
      render: (date: string) => (
        <TextTableValue
          text={date ? dayjs(date).format("MMM DD, YYYY") : "Never"}
        />
      ),
    },
    {
      title: "Joined",
      dataIndex: "created_at",
      key: "created_at",
      render: (date: string) => (
        <TextTableValue text={dayjs(date).format("MMM DD, YYYY")} />
      ),
    },
    {
      key: "actions",
      fixed: "right" as const,
      render: (record: User) => (
        <Flex gap={2} align="center">
          <Popconfirm
            title="Delete User"
            description="Are you sure you want to delete this user?"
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
          <Link to={PathGenerators.USERS_DETAILS_ID(record.id)}>
            <TableActionButton icon={<EditIcon />} title="Edit" />
          </Link>
          <a href={`mailto:${record.email}`} target="_blank">
            <TableActionButton icon={<MailIcon />} title="Send Email" />
          </a>
        </Flex>
      ),
    },
  ];

  // Handle loading and error states
  if (error) {
    return <div>Error loading users: {error.message}</div>;
  }

  // Prepare data for table
  const tableData =
    (usersResponse as GetUsersResponse)?.data?.map((user: User) => ({
      ...user,
      key: user.id,
    })) || [];

  return (
    <Table
      bordered
      scroll={{ x: 1600 }}
      columns={columns}
      dataSource={tableData}
      title={() => (
        <UserTableTitle
          filterValue={filterValue}
          onFilterChange={setFilterValue}
          onFilterSearch={(value) => {
            setDebouncedFilter(value);
            setCurrentPage(1);
          }}
        />
      )}
      loading={isLoading}
      pagination={{
        current: currentPage,
        pageSize: pageSize,
        total: (usersResponse as GetUsersResponse)?.pagination?.total || 0,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total, range) =>
          `${range[0]}-${range[1]} of ${total} users`,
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

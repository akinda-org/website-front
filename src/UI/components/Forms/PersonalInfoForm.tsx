import { DownOutlined, UserOutlined } from "@ant-design/icons";
import { Button, Form, Typography } from "antd";
import type { FC } from "react";
import React from "react";
import { createUseStyles } from "react-jss";
import { UploadCloudIcon } from "../../../assets/icons";
import { FormIds, type FormTypeType } from "../../../type";
import { Input } from "../CustomAntdComponents/Input";
import Select from "../CustomAntdComponents/Select";
import Upload from "../CustomAntdComponents/Upload";
import { useRoles } from "../../../api/services/role.hooks";

const { TextArea } = Input;

interface PersonalInfoFormProps {
  type: FormTypeType;
  onSubmit: (values: {
    firstName: string;
    lastName: string;
    email: string;
    avatar: string;
    tags: string[];
    role: string;
    client_type_id: string;
    note: string;
    password: string;
    repeatPassword: string;
    phone: string; // Required field
    company: string;
    bio: string;
  }) => void;
  initialValues?: {
    firstName: string;
    lastName: string;
    email: string;
    avatar: string;
    tags: string[];
    role: string;
    note: string;
    phone: string; // Required field
    company: string;
    bio: string;
  };
}

const useStyles = createUseStyles({
  avatarSection: {
    display: "grid",
    gridTemplateColumns: "auto 1fr",
    gap: 20,
  },
  upload: {
    display: "grid",
    justifyItems: "center",
    gap: "4px",
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: "50%",
    backgroundColor: "#f5f5f5",
    display: "flex",
    justifyContent: "center",
    "& .anticon": {
      fontSize: 20,
      color: "#bfbfbf",
    },
  },
});

const PersonalInfoForm: FC<PersonalInfoFormProps> = ({
  type,
  onSubmit,
  initialValues,
}) => {
  const classes = useStyles();
  const [form] = Form.useForm();
  const [selectedRoleId, setSelectedRoleId] = React.useState<string>("");

  // Fetch roles from API
  const {
    data: rolesResponse,
    isLoading: rolesLoading,
    error: rolesError,
  } = useRoles();

  // Set initial values when component mounts or initialValues change
  React.useEffect(() => {
    if (initialValues) {
      console.log("Setting initial values:", initialValues);
      form.setFieldsValue(initialValues);
      setSelectedRoleId(initialValues.role || "");
      console.log("Set selectedRoleId to:", initialValues.role);
    }
  }, [initialValues, form]);

  // Handle role change to get client_type_id
  const handleRoleChange = (roleId: string) => {
    console.log("Role changed to:", roleId);
    setSelectedRoleId(roleId);
  };

  // Get client_type_id from selected role
  const getClientTypeId = (): string => {
    const selectedRole = rolesResponse?.data?.find(
      (role) => role.id === selectedRoleId
    );
    console.log("Selected role ID:", selectedRoleId);
    console.log("Selected role:", selectedRole);
    console.log("Client type ID:", selectedRole?.client_type_id);
    return selectedRole?.client_type_id || "";
  };

  const handleSubmit = (values: {
    firstName: string;
    lastName: string;
    email: string;
    avatar: string;
    tags: string[];
    role: string;
    note: string;
    password: string;
    repeatPassword: string;
    phone: string; // Required field
    company: string;
    bio: string;
  }) => {
    // Add client_type_id from selected role
    const clientTypeId = getClientTypeId();
    const submitValues = {
      ...values,
      client_type_id: clientTypeId,
    };
    console.log("Form values:", values);
    console.log("Client type ID from role:", clientTypeId);
    console.log("Submit values:", submitValues);
    onSubmit(submitValues);
  };

  return (
    <Form
      id={FormIds.PersonalInfo}
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
    >
      <Form.Item
        name="firstName"
        label="First Name"
        rules={[{ required: true, message: "Please input your first name!" }]}
      >
        <Input placeholder="Enter first name" />
      </Form.Item>

      <Form.Item
        name="lastName"
        label="Last Name"
        rules={[{ required: true, message: "Please input your last name!" }]}
      >
        <Input placeholder="Enter last name" />
      </Form.Item>

      <Form.Item
        name="email"
        label="Email Address"
        rules={[
          { required: true, message: "Please input your email!" },
          { type: "email", message: "Please enter a valid email!" },
        ]}
      >
        <Input />
      </Form.Item>

      <Form.Item name="avatar">
        <div className={classes.avatarSection}>
          <div className={classes.avatar}>
            <UserOutlined />
          </div>
          <Upload>
            <div className={classes.upload}>
              <Button
                style={{ marginBottom: "8px" }}
                icon={<UploadCloudIcon />}
              />
              <Typography.Text type="secondary">
                {" "}
                <span className="linkText">Click to upload</span> or drag and
                drop
              </Typography.Text>
              <Typography.Text type="secondary">
                SVG, PNG, JPG or GIF (max. 800x400px)
              </Typography.Text>
            </div>
          </Upload>
        </div>
      </Form.Item>

      <Form.Item name="tags" label="Tags">
        <Select
          mode="multiple"
          placeholder="Select tags"
          style={{ width: "100%" }}
          suffixIcon={<DownOutlined />}
        >
          <Select.Option value="frontend">Frontend</Select.Option>
          <Select.Option value="backend">Backend</Select.Option>
          <Select.Option value="design">Design</Select.Option>
          <Select.Option value="management">Management</Select.Option>
        </Select>
      </Form.Item>
      <Form.Item
        name="role"
        label="Role"
        rules={[{ required: true, message: "Please select a role!" }]}
      >
        <Select
          loading={rolesLoading}
          placeholder={rolesError ? "Error loading roles" : "Select a role"}
          disabled={!!rolesError}
          onChange={handleRoleChange}
        >
          {rolesResponse?.data?.map((role) => (
            <Select.Option key={role.id} value={role.id}>
              {role.name}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>

      <Form.Item
        name="phone"
        label="Phone"
        rules={[
          { required: true, message: "Please input your phone number!" },
          {
            pattern: /^[+]?[0-9\s\-\(\)]+$/,
            message: "Please enter a valid phone number!",
          },
        ]}
      >
        <Input placeholder="Enter phone number" />
      </Form.Item>

      <Form.Item name="company" label="Company">
        <Input placeholder="Enter company name" />
      </Form.Item>

      <Form.Item name="bio" label="Bio">
        <TextArea
          placeholder="Enter bio"
          maxLength={275}
          showCount={{
            formatter: ({ count, maxLength }) =>
              `${maxLength! - count} characters left`,
          }}
        />
      </Form.Item>

      <Form.Item name="note" label="Note">
        <TextArea
          maxLength={275}
          showCount={{
            formatter: ({ count, maxLength }) =>
              `${maxLength! - count} characters left`,
          }}
        />
      </Form.Item>

      {type === "create" && (
        <>
          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: "Please input your password!" }]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            name="repeatPassword"
            label="Repeat Password"
            dependencies={["password"]}
            rules={[
              { required: true, message: "Please confirm your password!" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error("The two passwords do not match!")
                  );
                },
              }),
            ]}
          >
            <Input.Password />
          </Form.Item>
        </>
      )}
    </Form>
  );
};

export default PersonalInfoForm;

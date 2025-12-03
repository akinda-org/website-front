import { DownOutlined, UserOutlined } from "@ant-design/icons";
import { App, Form } from "antd";
import type { FC } from "react";
import type { RcFile } from "antd/es/upload";
import React from "react";
import { createUseStyles } from "react-jss";
import { Color } from "../../../assets/colors";
import { FormIds, type FormTypeType } from "../../../type";
import { Input } from "../CustomAntdComponents/Input";
import Select from "../CustomAntdComponents/Select";
import { useRoles } from "../../../api/services/role.hooks";
import { ImageUpload } from "../form/ImageUpload";
import uploadFile from "../../../tools/uploadFile";
import { showDataMonipulationButtonsByRole } from "../../pages/TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";
import { useAuth } from "../../../api/auth/AuthProvider";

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
  avatar: {
    width: 64,
    height: 64,
    borderRadius: "50%",
    backgroundColor: "#f5f5f5",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    "& .anticon": {
      fontSize: 20,
      color: "#bfbfbf",
    },
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: "50%",
    objectFit: "cover",
  },
  avatarInitials: {
    fontWeight: 600,
    fontSize: 20,
    color: Color.brand.secondary,
  },
});

const PersonalInfoForm: FC<PersonalInfoFormProps> = ({
  type,
  onSubmit,
  initialValues,
}) => {
  const { user } = useAuth();
  const userRole = user?.role?.name;
  const classes = useStyles();
  const [form] = Form.useForm();
  const [selectedRoleId, setSelectedRoleId] = React.useState<string>("");
  const { message } = App.useApp();
  const avatarUrl = Form.useWatch("avatar", form) as string | undefined;
  const firstName = Form.useWatch("firstName", form) as string | undefined;
  const lastName = Form.useWatch("lastName", form) as string | undefined;
  const avatarInitials = React.useMemo(() => {
    const firstInitial = firstName?.trim().charAt(0) ?? "";
    const lastInitial = lastName?.trim().charAt(0) ?? "";
    const initials = `${firstInitial}${lastInitial}`.trim();
    return initials ? initials.toUpperCase() : "";
  }, [firstName, lastName]);

  // Fetch roles from API
  const {
    data: rolesResponse,
    isLoading: rolesLoading,
    error: rolesError,
  } = useRoles();

  // Set initial values when component mounts or initialValues change
  React.useEffect(() => {
    if (initialValues) {
      // Reset form to ensure all fields are updated
      form.resetFields();
      form.setFieldsValue(initialValues);
      setSelectedRoleId(initialValues.role || "");
    } else {
      // Clear form if no initial values
      form.resetFields();
    }
  }, [initialValues, form]);

  // Handle role change to get client_type_id
  const handleRoleChange = (roleId: string) => {
    setSelectedRoleId(roleId);
  };

  const handleAvatarUpload = React.useCallback(
    async (file: RcFile) => {
      const uploadedUrl = await uploadFile({
        file,
        messageApi: message,
        successMessage: "Avatar uploaded successfully",
        errorMessage: "Failed to upload avatar",
      });

      form.setFieldValue("avatar", uploadedUrl);

      return uploadedUrl;
    },
    [form, message]
  );

  // Get client_type_id from selected role
  const getClientTypeId = (): string => {
    const selectedRole = rolesResponse?.data?.find(
      (role) => role.id === selectedRoleId
    );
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
          { type: "email", message: "Please enter a valid email address" },
        ]}
      >
        <Input />
      </Form.Item>

      <Form.Item name="avatar" label="Avatar" valuePropName="value">
        <div className={classes.avatarSection}>
          <div className={classes.avatar}>
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Avatar preview"
                className={classes.avatarImage}
              />
            ) : avatarInitials ? (
              <span className={classes.avatarInitials}>{avatarInitials}</span>
            ) : (
              <UserOutlined />
            )}
          </div>
          <ImageUpload
            uploadRequest={handleAvatarUpload}
            onUploadSuccess={(url) => {
              form.setFieldValue("avatar", url);
            }}
            title="Click to upload avatar"
            description="or drag and drop"
            hint="SVG, PNG, JPG or GIF (max. 800×400px)"
            replaceHint="Click or drag to replace avatar"
            previewAlt="Avatar preview"
          />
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
          disabled={
            !!rolesError || !showDataMonipulationButtonsByRole(userRole || "")
          }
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
            rules={[{ required: true, message: "Password is required" }]}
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

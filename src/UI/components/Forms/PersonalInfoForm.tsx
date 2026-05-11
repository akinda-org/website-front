import { DownOutlined, UserOutlined } from "@ant-design/icons";
import { App, Form } from "antd";
import type { FC } from "react";
import type { RcFile } from "antd/es/upload";
import React from "react";
import { useTranslation } from "react-i18next";
import { createUseStyles } from "react-jss";
import { FormIds, Roles, type FormTypeType } from "../../../type";
import { Input } from "../CustomAntdComponents/Input";
import Select from "../CustomAntdComponents/Select";
import { useRoles } from "../../../api/services/role.hooks";
import { ImageUpload } from "../form/ImageUpload";
import uploadFile from "../../../tools/uploadFile";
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
    color: "var(--app-text-heading)",
  },
});

const PersonalInfoForm: FC<PersonalInfoFormProps> = ({
  type,
  onSubmit,
  initialValues,
}) => {
  const { t } = useTranslation();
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
        successMessage: t("pages.personalInfo.form.avatarUploadSuccess"),
        errorMessage: t("pages.personalInfo.form.avatarUploadError"),
      });

      form.setFieldValue("avatar", uploadedUrl);

      return uploadedUrl;
    },
    [form, message, t],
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
        label={t("pages.personalInfo.form.firstName")}
        rules={[
          { required: true, message: t("pages.personalInfo.form.firstNameRequired") },
        ]}
      >
        <Input placeholder={t("pages.personalInfo.form.enterFirstName")} />
      </Form.Item>

      <Form.Item
        name="lastName"
        label={t("pages.personalInfo.form.lastName")}
        rules={[
          { required: true, message: t("pages.personalInfo.form.lastNameRequired") },
        ]}
      >
        <Input placeholder={t("pages.personalInfo.form.enterLastName")} />
      </Form.Item>

      <Form.Item
        name="email"
        label={t("pages.personalInfo.form.email")}
        rules={[
          { required: true, message: t("pages.personalInfo.form.emailRequired") },
          {
            type: "email",
            message: t("pages.personalInfo.form.emailInvalid"),
          },
        ]}
      >
        <Input />
      </Form.Item>

      <Form.Item name="avatar" label={t("pages.personalInfo.form.avatar")} valuePropName="value">
        <div className={classes.avatarSection}>
          <div className={classes.avatar}>
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={t("pages.personalInfo.form.avatarPreviewAlt")}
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
            title={t("pages.personalInfo.form.uploadAvatarTitle")}
            description={t("pages.personalInfo.form.uploadAvatarDescription")}
            hint={t("pages.personalInfo.form.uploadAvatarHint")}
            replaceHint={t("pages.personalInfo.form.uploadAvatarReplaceHint")}
            previewAlt={t("pages.personalInfo.form.avatarPreviewAlt")}
          />
        </div>
      </Form.Item>

      <Form.Item name="tags" label={t("pages.personalInfo.form.tags")}>
        <Select
          mode="multiple"
          placeholder={t("pages.personalInfo.form.selectTags")}
          style={{ width: "100%" }}
          suffixIcon={<DownOutlined />}
        >
          <Select.Option value="frontend">
            {t("pages.personalInfo.tagOptions.frontend")}
          </Select.Option>
          <Select.Option value="backend">
            {t("pages.personalInfo.tagOptions.backend")}
          </Select.Option>
          <Select.Option value="design">
            {t("pages.personalInfo.tagOptions.design")}
          </Select.Option>
          <Select.Option value="management">
            {t("pages.personalInfo.tagOptions.management")}
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item
        name="role"
        label={t("pages.personalInfo.form.role")}
        rules={[
          { required: true, message: t("pages.personalInfo.form.roleRequired") },
        ]}
      >
        <Select
          loading={rolesLoading}
          placeholder={
            rolesError
              ? t("pages.personalInfo.form.rolesLoadError")
              : t("pages.personalInfo.form.selectRole")
          }
          disabled={!!rolesError || Roles.SUPER_ADMIN !== (userRole || "")}
          onChange={handleRoleChange}
        >
          {rolesResponse?.data?.map((role) => (
            <Select.Option key={role.id} value={role.id}>
              {role.name}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>

      <Form.Item name="company" label={t("pages.personalInfo.form.company")}>
        <Input placeholder={t("pages.personalInfo.form.enterCompany")} />
      </Form.Item>

      <Form.Item name="bio" label={t("pages.personalInfo.form.bio")}>
        <TextArea
          placeholder={t("pages.personalInfo.form.enterBio")}
          maxLength={275}
          showCount={{
            formatter: ({ count, maxLength }) =>
              t("pages.personalInfo.form.charactersLeft", {
                count: maxLength! - count,
              }),
          }}
        />
      </Form.Item>

      <Form.Item name="note" label={t("pages.personalInfo.form.note")}>
        <TextArea
          maxLength={275}
          showCount={{
            formatter: ({ count, maxLength }) =>
              t("pages.personalInfo.form.charactersLeft", {
                count: maxLength! - count,
              }),
          }}
        />
      </Form.Item>

      {type === "create" && (
        <>
          <Form.Item
            name="password"
            label={t("pages.personalInfo.form.password")}
            rules={[
              {
                required: true,
                message: t("pages.personalInfo.form.passwordRequired"),
              },
            ]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            name="repeatPassword"
            label={t("pages.personalInfo.form.repeatPassword")}
            dependencies={["password"]}
            rules={[
              {
                required: true,
                message: t("pages.personalInfo.form.repeatPasswordRequired"),
              },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error(t("pages.personalInfo.form.passwordsMismatch")),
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

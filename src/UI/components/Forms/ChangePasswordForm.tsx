import { Form, App } from "antd";
import { FormIds } from "../../../type";
import { Input } from "../CustomAntdComponents/Input";
import { useChangePassword } from "../../../api/services/user.hooks";
import type { ChangePasswordRequest } from "../../../api/services/user.type";
import { useAuth } from "../../../api/auth/hooks";

interface ChangePasswordFormValues {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface ChangePasswordFormProps {
  onSubmit?: (values: ChangePasswordFormValues) => void;
  onSuccess?: () => void;
}

export const ChangePasswordForm = ({
  onSubmit,
  onSuccess,
}: ChangePasswordFormProps) => {
  const { message } = App.useApp();
  const [form] = Form.useForm<ChangePasswordFormValues>();
  const changePasswordMutation = useChangePassword();
  const { token } = useAuth();

  const handleSubmit = async (values: ChangePasswordFormValues) => {
    try {
      const passwordData: ChangePasswordRequest = {
        new_password: values.newPassword,
        token: token || "",
      };

      await changePasswordMutation.mutateAsync(passwordData);
      message.success("Password changed successfully");
      form.resetFields();

      // Call optional success callback
      if (onSuccess) {
        onSuccess();
      }

      // Call optional onSubmit callback for backward compatibility
      if (onSubmit) {
        onSubmit(values);
      }
    } catch (error) {
      message.error(
        "Failed to change password. Please check your old password."
      );
      console.error("Change password error:", error);
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      id={FormIds.ChangePassword}
    >
      <Form.Item
        name="oldPassword"
        label="Old Password"
        rules={[{ required: true, message: "Please input your old password!" }]}
      >
        <Input.Password />
      </Form.Item>

      <Form.Item
        name="newPassword"
        label="New Password"
        rules={[
          { required: true, message: "Please input your new password!" },
          { min: 8, message: "Password must be at least 8 characters!" },
        ]}
      >
        <Input.Password />
      </Form.Item>

      <Form.Item
        name="confirmPassword"
        label="Confirm New Password"
        dependencies={["newPassword"]}
        rules={[
          { required: true, message: "Please confirm your new password!" },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue("newPassword") === value) {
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
    </Form>
  );
};

import { Form, App } from "antd";
import { CheckCircleFilled } from "@ant-design/icons";
import { useState } from "react";
import classNames from "classnames";
import { createUseStyles } from "react-jss";
import { FormIds } from "../../../type";
import { Input } from "../CustomAntdComponents/Input";
import { useChangePassword } from "../../../api/services/user.hooks";
import type { ChangePasswordRequest } from "../../../api/services/user.type";
import { useAuth } from "../../../api/auth/hooks";
import { Color } from "../../../assets/colors";

const useStyles = createUseStyles({
  passwordChecks: {
    marginTop: "-16px",
    marginBottom: "8px",
  },
  checkItem: {
    fontSize: "12px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    "&:not(:last-child)": {
      marginBottom: "12px",
    },
  },
  valid: {
    color: Color.brand.solid,
  },
  invalid: {
    color: "#D0D5DD",
  },
  checkCircle: {
    fontSize: "20px",
  },
});

interface ChangePasswordFormValues {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface ChangePasswordFormProps {
  onSubmit?: (values: ChangePasswordFormValues) => void;
  onSuccess?: () => void;
  requireOldPassword?: boolean; // If false, old password field is not required (admin mode)
}

export const ChangePasswordForm = ({
  onSubmit,
  onSuccess,
  requireOldPassword = true,
}: ChangePasswordFormProps) => {
  const classes = useStyles();
  const { message } = App.useApp();
  const [form] = Form.useForm<ChangePasswordFormValues>();
  const changePasswordMutation = useChangePassword();
  const { token } = useAuth();
  const [newPassword, setNewPassword] = useState("");

  const hasMinLength = newPassword.length >= 8;
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
  const hasUpperCase = /[A-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);

  const handleNewPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewPassword(e.target.value);
  };

  const handleSubmit = async (values: ChangePasswordFormValues) => {
    // Validate password requirements
    if (!(hasMinLength && hasSpecialChar && hasUpperCase && hasNumber)) {
      message.error(
        "Password must meet all requirements: at least 8 characters, one special character, one uppercase letter, and one number."
      );
      return;
    }

    // If requireOldPassword is false (admin mode), call onSubmit directly
    if (!requireOldPassword) {
      if (onSubmit) {
        onSubmit(values);
      }
      return;
    }

    // Original flow for user changing their own password
    try {
      const passwordData: ChangePasswordRequest = {
        new_password: values.newPassword,
        token: token || "",
      };

      await changePasswordMutation.mutateAsync(passwordData);
      message.success("Password changed successfully");
      form.resetFields();
      setNewPassword("");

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
      {requireOldPassword && (
        <Form.Item
          name="oldPassword"
          label="Old Password"
          rules={[{ required: true, message: "Please input your old password!" }]}
        >
          <Input.Password />
        </Form.Item>
      )}

      <Form.Item
        name="newPassword"
        label="New Password"
        validateTrigger={[]}
        rules={[{ required: true, message: "Please input your new password!" }]}
      >
        <Input.Password onChange={handleNewPasswordChange} />
      </Form.Item>

      <div className={classNames(classes.passwordChecks)}>
        <div
          className={classNames(classes.checkItem, {
            [classes.valid]: hasMinLength,
            [classes.invalid]: !hasMinLength,
          })}
        >
          <CheckCircleFilled className={classes.checkCircle} /> Must be at least
          8 characters
        </div>
        <div
          className={classNames(classes.checkItem, {
            [classes.valid]: hasSpecialChar,
            [classes.invalid]: !hasSpecialChar,
          })}
        >
          <CheckCircleFilled className={classes.checkCircle} /> Must contain one
          special character
        </div>
        <div
          className={classNames(classes.checkItem, {
            [classes.valid]: hasUpperCase,
            [classes.invalid]: !hasUpperCase,
          })}
        >
          <CheckCircleFilled className={classes.checkCircle} /> Must contain one
          uppercase letter
        </div>
        <div
          className={classNames(classes.checkItem, {
            [classes.valid]: hasNumber,
            [classes.invalid]: !hasNumber,
          })}
        >
          <CheckCircleFilled className={classes.checkCircle} /> Must contain one
          number
        </div>
      </div>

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

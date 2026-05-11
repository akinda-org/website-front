import { Form, App } from "antd";
import { CheckCircleFilled } from "@ant-design/icons";
import { useState } from "react";
import { useTranslation } from "react-i18next";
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
  const { t } = useTranslation();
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
      message.error(t("pages.personalInfo.passwordChange.requirementsError"));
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
      message.success(t("pages.personalInfo.passwordChange.success"));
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
      message.error(t("pages.personalInfo.passwordChange.errorGeneric"));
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
          label={t("pages.personalInfo.passwordChange.oldPassword")}
          rules={[
            {
              required: true,
              message: t("pages.personalInfo.passwordChange.oldPasswordRequired"),
            },
          ]}
        >
          <Input.Password />
        </Form.Item>
      )}

      <Form.Item
        name="newPassword"
        label={t("pages.personalInfo.passwordChange.newPassword")}
        validateTrigger={[]}
        rules={[
          {
            required: true,
            message: t("pages.personalInfo.passwordChange.newPasswordRequired"),
          },
        ]}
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
          <CheckCircleFilled className={classes.checkCircle} />{" "}
          {t("pages.personalInfo.passwordChange.checkMinLength")}
        </div>
        <div
          className={classNames(classes.checkItem, {
            [classes.valid]: hasSpecialChar,
            [classes.invalid]: !hasSpecialChar,
          })}
        >
          <CheckCircleFilled className={classes.checkCircle} />{" "}
          {t("pages.personalInfo.passwordChange.checkSpecial")}
        </div>
        <div
          className={classNames(classes.checkItem, {
            [classes.valid]: hasUpperCase,
            [classes.invalid]: !hasUpperCase,
          })}
        >
          <CheckCircleFilled className={classes.checkCircle} />{" "}
          {t("pages.personalInfo.passwordChange.checkUpper")}
        </div>
        <div
          className={classNames(classes.checkItem, {
            [classes.valid]: hasNumber,
            [classes.invalid]: !hasNumber,
          })}
        >
          <CheckCircleFilled className={classes.checkCircle} />{" "}
          {t("pages.personalInfo.passwordChange.checkNumber")}
        </div>
      </div>

      <Form.Item
        name="confirmPassword"
        label={t("pages.personalInfo.passwordChange.confirmNewPassword")}
        dependencies={["newPassword"]}
        rules={[
          {
            required: true,
            message: t("pages.personalInfo.passwordChange.confirmRequired"),
          },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue("newPassword") === value) {
                return Promise.resolve();
              }
              return Promise.reject(
                new Error(t("pages.personalInfo.passwordChange.passwordsMismatch")),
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

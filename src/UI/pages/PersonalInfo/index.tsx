import { Divider, App, Spin, Alert } from "antd";
import { useTranslation } from "react-i18next";
import { UserFormBlockTemplate } from "../../components/UserFormBlockTemplate/UserFormBlockTemplate";
import { FormIds } from "../../../type";
import PersonalInfoForm from "../../components/Forms/PersonalInfoForm";
import { ChangePasswordForm } from "../../components/Forms/ChangePasswordForm";
import {
  useChangePassword,
  useUpdateUser,
  useUser,
} from "../../../api/services/user.hooks";
import { useAuth } from "../../../api/auth/hooks";
import type { UpdateUserRequest } from "../../../api/services/user.type";
import { useState, useMemo, useEffect, useRef } from "react";

function PersonalInfo() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const changePasswordMutation = useChangePassword();
  const updateUserMutation = useUpdateUser();
  const { user: authUser } = useAuth();

  type FormValues = {
    firstName: string;
    lastName: string;
    email: string;
    avatar: string;
    tags: string[];
    role: string;
    note: string;
    phone: string;
    company: string;
    bio: string;
  };

  // Store the latest saved values
  const [savedValues, setSavedValues] = useState<FormValues | null>(null);

  // Get user data from API using user ID
  const {
    data: userResponse,
    isLoading: userLoading,
    error: userError,
  } = useUser(authUser?.user?.id ?? authUser?.id ?? "");

  const user = userResponse?.data;
  // Ref to track if we need to update saved values after a successful save
  const pendingValuesRef = useRef<FormValues | null>(null);

  // Prepare initial values - use saved values if available, otherwise use user data
  const initialFormValues = useMemo(() => {
    if (savedValues) {
      return savedValues;
    }
    return {
      firstName: user?.first_name || "",
      lastName: user?.last_name || "",
      email: user?.email || "",
      avatar: user?.image || "",
      tags: user?.tags || [],
      role: user?.role_id || "",
      note: user?.note || "",
      phone: user?.phone || "",
      company: user?.company || "",
      bio: user?.bio || "",
    };
  }, [savedValues, user]);

  // Initialize saved values when user data loads
  useEffect(() => {
    if (user && !savedValues) {
      setSavedValues({
        firstName: user?.first_name || "",
        lastName: user?.last_name || "",
        email: user?.email || "",
        avatar: user?.image || "",
        tags: user?.tags || [],
        role: user?.role_id || "",
        note: user?.note || "",
        phone: user?.phone || "",
        company: user?.company || "",
        bio: user?.bio || "",
      });
    }
  }, [user, savedValues]);

  const handleSubmit = async (values: {
    firstName: string;
    lastName: string;
    email: string;
    avatar: string;
    tags: string[];
    role: string;
    client_type_id: string;
    note: string;
    phone: string; // Required field
    company: string;
    bio: string;
  }) => {
    try {
      if (!authUser?.user?.id) {
        message.error(t("pages.personalInfo.userIdNotFound"));
        return;
      }

      // Store values before submit in case of success
      pendingValuesRef.current = values;

      const updateData: Omit<UpdateUserRequest, "id"> = {
        first_name: values.firstName,
        last_name: values.lastName,
        email: values.email,
        image: values.avatar || "",
        tags: values.tags || [],
        role_id: values.role,
        client_type_id: values.client_type_id,
        phone: values.phone,
        bio: values.bio || "",
      };

      await updateUserMutation.mutateAsync({
        id: authUser.user.id,
        data: updateData,
      });

      // On success, save the new values
      setSavedValues(pendingValuesRef.current);
      message.success(t("pages.personalInfo.updateSuccess"));
    } catch (error) {
      message.error(t("pages.personalInfo.updateError"));
      // Keep previous values on error
    }
  };

  // Show loading state while fetching user data
  if (userLoading) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <Spin size="large" />
        <div style={{ marginTop: "16px" }}>
          {t("pages.personalInfo.loadingUserData")}
        </div>
      </div>
    );
  }

  // Show error state if user data failed to load
  if (userError) {
    return (
      <Alert
        message={t("pages.personalInfo.errorLoadingUserData")}
        description={userError.message}
        type="error"
        showIcon
      />
    );
  }

  // Show message if user not found
  if (!user) {
    return (
      <Alert
        message={t("pages.personalInfo.userNotFound")}
        description={t("pages.personalInfo.userNotFoundDesc")}
        type="warning"
        showIcon
      />
    );
  }

  return (
    <div>
      <UserFormBlockTemplate
        SubmitButtonFormId={FormIds.PersonalInfo}
        title={t("pages.personalInfo.title")}
        subtitle={t("pages.personalInfo.subtitle")}
        submitButtonText={t("pages.personalInfo.saveChanges")}
        loading={updateUserMutation.isPending}
        form={
          <PersonalInfoForm
            type="edit"
            onSubmit={handleSubmit}
            initialValues={initialFormValues}
          />
        }
      />
      <Divider />
      <UserFormBlockTemplate
        SubmitButtonFormId={FormIds.ChangePassword}
        title={t("pages.personalInfo.changePasswordTitle")}
        subtitle={t("pages.personalInfo.changePasswordSubtitle")}
        submitButtonText={t("pages.personalInfo.changePasswordButton")}
        form={<ChangePasswordForm />}
        loading={changePasswordMutation.isPending}
      />
    </div>
  );
}
export default PersonalInfo;

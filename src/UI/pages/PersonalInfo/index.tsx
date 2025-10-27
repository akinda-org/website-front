import { Divider, App, Spin, Alert } from "antd";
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
  } = useUser(authUser?.user?.id || "");

  const user = userResponse?.data;
  console.log("user from API:", user);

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
        message.error("User ID not found");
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

      console.log("Updating user with data:", updateData);
      await updateUserMutation.mutateAsync({
        id: authUser.user.id,
        data: updateData,
      });

      // On success, save the new values
      setSavedValues(pendingValuesRef.current);
      message.success("Personal information updated successfully");
    } catch (error) {
      message.error("Failed to update personal information");
      console.error("Update personal info error:", error);
      // Keep previous values on error
    }
  };

  // Show loading state while fetching user data
  if (userLoading) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <Spin size="large" />
        <div style={{ marginTop: "16px" }}>Loading user data...</div>
      </div>
    );
  }

  // Show error state if user data failed to load
  if (userError) {
    return (
      <Alert
        message="Error loading user data"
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
        message="User not found"
        description="The requested user could not be found."
        type="warning"
        showIcon
      />
    );
  }

  return (
    <div>
      <UserFormBlockTemplate
        SubmitButtonFormId={FormIds.PersonalInfo}
        title="Personal info"
        subtitle="Update photo and personal details."
        submitButtonText="Save changes"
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
        title="Change Password"
        subtitle="Update your protection."
        submitButtonText="Change Password"
        form={<ChangePasswordForm />}
        loading={changePasswordMutation.isPending}
      />
    </div>
  );
}
export default PersonalInfo;

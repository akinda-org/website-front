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

function PersonalInfo() {
  const { message } = App.useApp();
  const changePasswordMutation = useChangePassword();
  const updateUserMutation = useUpdateUser();
  const { user: authUser } = useAuth();

  // Get user data from API using user ID
  const {
    data: userResponse,
    isLoading: userLoading,
    error: userError,
  } = useUser(authUser?.user?.id || "");

  const user = userResponse?.data;
  console.log("user from API:", user);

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
      message.success("Personal information updated successfully");
    } catch (error) {
      message.error("Failed to update personal information");
      console.error("Update personal info error:", error);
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
            initialValues={{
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
            }}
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

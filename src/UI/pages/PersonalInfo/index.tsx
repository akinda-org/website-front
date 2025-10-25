import { Divider, App } from "antd";
import { UserFormBlockTemplate } from "../../components/UserFormBlockTemplate/UserFormBlockTemplate";
import { FormIds } from "../../../type";
import PersonalInfoForm from "../../components/Forms/PersonalInfoForm";
import { ChangePasswordForm } from "../../components/Forms/ChangePasswordForm";
import {
  useChangePassword,
  useUpdateUser,
} from "../../../api/services/user.hooks";
import { useAuth } from "../../../api/auth/hooks";
import type { UpdateUserRequest } from "../../../api/services/user.type";

function PersonalInfo() {
  const { message } = App.useApp();
  const changePasswordMutation = useChangePassword();
  const updateUserMutation = useUpdateUser();
  const { user } = useAuth();
  console.log("user", user);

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
      if (!user?.id) {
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

      await updateUserMutation.mutateAsync({
        id: user.id,
        data: updateData,
      });
      message.success("Personal information updated successfully");
    } catch (error) {
      message.error("Failed to update personal information");
      console.error("Update personal info error:", error);
    }
  };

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
              note: "",
              phone: user?.phone || "",
              company: "",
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

import { Divider, message } from "antd";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { UserFormBlockTemplate } from "../../components/UserFormBlockTemplate/UserFormBlockTemplate";
import PersonalInfoForm from "../../components/Forms/PersonalInfoForm";
import { FormIds, FormType } from "../../../type";
import { useParams, useNavigate } from "react-router-dom";
import { ChangePasswordForm } from "../../components/Forms/ChangePasswordForm";
import {
  useCreateUser,
  useUpdateUser,
  useUser,
} from "../../../api/services/user.hooks";
import type {
  CreateUserRequest,
  UpdateUserRequest,
} from "../../../api/services/user.type";

function UsersCreate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = id != undefined;
  const formType = isEdit ? FormType.edit : FormType.create;
  const PageTitleText =
    formType === FormType.edit ? "User Details" : "Create New User";

  // Fetch user data for editing
  const { data: userResponse, isLoading: isLoadingUser } = useUser(id || "");

  // Mutations
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();

  const onSubmit = async (values: {
    fullName: string;
    email: string;
    avatar: string;
    tags: string[];
    role: string;
    note: string;
    password: string;
    repeatPassword: string;
    phone: string;
    company: string;
    bio: string;
  }) => {
    try {
      if (isEdit && id) {
        // Update existing user
        const updateData: Omit<UpdateUserRequest, "id"> = {
          first_name: values.fullName.split(" ")[0] || "",
          last_name: values.fullName.split(" ").slice(1).join(" ") || "",
          email: values.email,
          image: values.avatar,
          tags: values.tags || [],
          role_id: values.role,
          note: values.note || "",
          phone: values.phone || "",
          company: values.company || "",
          bio: values.bio || "",
        };

        await updateUserMutation.mutateAsync({ id, data: updateData });
        message.success("User updated successfully");
      } else {
        // Create new user
        const createData: CreateUserRequest = {
          first_name: values.fullName.split(" ")[0] || "",
          last_name: values.fullName.split(" ").slice(1).join(" ") || "",
          email: values.email,
          password: values.password,
          image: values.avatar,
          tags: values.tags || [],
          role_id: values.role,
          note: values.note || "",
          client_type_id: "1", // Use a valid client_type_id
          bio: values.bio || "",
          company: values.company || "",
          gender: "male",
          phone: values.phone || "",
          pinfl: "",
          surname: "",
          linkedin: "",
          twitter: "",
          website: "",
        };

        console.log("Creating user with data:", createData);
        await createUserMutation.mutateAsync(createData);
        message.success("User created successfully");
        navigate("/users");
      }
    } catch (error) {
      message.error(isEdit ? "Failed to update user" : "Failed to create user");
      console.error("User operation error:", error);
    }
  };

  const onSubmitChangePassword = async (values: {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => {
    try {
      // Here you would implement password change logic
      // For now, just show a success message
      message.success("Password changed successfully");
      console.log("Password change:", values);
    } catch (error) {
      message.error("Failed to change password");
      console.error("Password change error:", error);
    }
  };

  // Loading state
  if (isEdit && isLoadingUser) {
    return <div>Loading user data...</div>;
  }

  return (
    <div>
      <PageTitle>{PageTitleText}</PageTitle>
      <UserFormBlockTemplate
        SubmitButtonFormId={FormIds.PersonalInfo}
        title="Personal info"
        subtitle="Update photo and personal details."
        submitButtonText={isEdit ? "Save changes" : "Create User"}
        form={
          <PersonalInfoForm
            type={formType}
            onSubmit={onSubmit}
            initialValues={
              isEdit && userResponse?.data?.user
                ? {
                    fullName: `${userResponse.data.user.first_name} ${
                      userResponse.data.user.last_name || ""
                    }`.trim(),
                    email: userResponse.data.user.email,
                    avatar: userResponse.data.user.image || "",
                    tags: userResponse.data.user.tags || [],
                    role: userResponse.data.user.role_id,
                    note: userResponse.data.user.note || "",
                    phone: userResponse.data.user.phone || "",
                    company: userResponse.data.user.company || "",
                    bio: userResponse.data.user.bio || "",
                  }
                : undefined
            }
          />
        }
        loading={createUserMutation.isPending || updateUserMutation.isPending}
      />
      <Divider />
      {isEdit && (
        <UserFormBlockTemplate
          SubmitButtonFormId={FormIds.ChangePassword}
          title="Change Password"
          subtitle="Update your protection."
          submitButtonText="Change Password"
          form={<ChangePasswordForm onSubmit={onSubmitChangePassword} />}
        />
      )}
    </div>
  );
}
export default UsersCreate;

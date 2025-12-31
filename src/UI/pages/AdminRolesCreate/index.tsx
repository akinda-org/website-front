import { Divider, App } from "antd";
import React from "react";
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
  useUpdateUserPassword,
} from "../../../api/services/user.hooks";
import type {
  CreateUserRequest,
  UpdateUserRequest,
} from "../../../api/services/user.type";
import { Paths } from "../../../router/paths";

function AdminRolesCreate() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const isEdit = id != undefined;
  const formType = isEdit ? FormType.edit : FormType.create;
  const PageTitleText =
    formType === FormType.edit ? "Admin Details" : "Create New Admin";

  // Fetch user data for editing
  const {
    data: userResponse,
    isLoading: isLoadingUser,
    refetch: refetchUser,
  } = useUser(id || "");

  // Mutations
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const updateUserPasswordMutation = useUpdateUserPassword();

  const onSubmit = async (values: {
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
    phone: string;
    company: string;
    bio: string;
  }) => {
    try {
      if (isEdit && id) {
        // Update existing user (admin)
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

        await updateUserMutation.mutateAsync({ id, data: updateData });
        // Refetch user data to ensure cache is updated
        await refetchUser();
        message.success("Admin updated successfully");
        navigate(Paths.ADMIN_ROLES);
      } else {
        // Create new user (admin)
        const createData: CreateUserRequest = {
          first_name: values.firstName,
          last_name: values.lastName,
          email: values.email,
          password: values.password,
          image: values.avatar,
          tags: values.tags || [],
          role_id: values.role,
          client_type_id: values.client_type_id,
          bio: values.bio || "",
          gender: "male",
          phone: values.phone,
          surname: "",
        };

        await createUserMutation.mutateAsync(createData);
        message.success("Admin created successfully");
        navigate(Paths.ADMIN_ROLES);
      }
    } catch (error) {
      message.error(
        isEdit ? "Failed to update admin" : "Failed to create admin"
      );
    }
  };

  const onSubmitChangePassword = async (values: {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => {
    if (!id) {
      message.error("Admin ID is required");
      return;
    }

    try {
      await updateUserPasswordMutation.mutateAsync({
        new_password: values.newPassword,
        user_id: id,
      });
      message.success("Password updated successfully");
    } catch (error) {
      message.error("Failed to update password");
      console.error("Update password error:", error);
    }
  };

  // Prepare initial values
  const initialValues = React.useMemo(() => {
    if (isEdit && userResponse?.data) {
      const user = userResponse.data;
      const values = {
        firstName: user?.first_name || "",
        lastName: user?.last_name || "",
        email: user?.email,
        avatar: user?.image || "",
        tags: user?.tags || [],
        role: user?.role_id,
        note: "",
        phone: user?.phone || "",
        company: "",
        bio: user?.bio || "",
        client_type_id: user?.client_type_id || "",
      };
      return values;
    }

    return undefined;
  }, [isEdit, userResponse]);

  // Loading state
  if (isEdit && isLoadingUser) {
    return <div>Loading admin data...</div>;
  }

  return (
    <div>
      <PageTitle>{PageTitleText}</PageTitle>
      <UserFormBlockTemplate
        SubmitButtonFormId={FormIds.PersonalInfo}
        title="Personal info"
        subtitle="Update photo and personal details."
        submitButtonText={isEdit ? "Save changes" : "Create Admin"}
        form={
          <PersonalInfoForm
            type={formType}
            onSubmit={onSubmit}
            initialValues={initialValues}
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
          form={
            <ChangePasswordForm
              onSubmit={onSubmitChangePassword}
              requireOldPassword={false}
            />
          }
          loading={updateUserPasswordMutation.isPending}
        />
      )}
    </div>
  );
}
export default AdminRolesCreate;

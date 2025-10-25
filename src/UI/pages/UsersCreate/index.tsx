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
  useChangePassword,
} from "../../../api/services/user.hooks";
import type {
  CreateUserRequest,
  UpdateUserRequest,
} from "../../../api/services/user.type";
import { Paths } from "../../../router/paths";

function UsersCreate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const isEdit = id != undefined;
  const formType = isEdit ? FormType.edit : FormType.create;
  const PageTitleText =
    formType === FormType.edit ? "User Details" : "Create New User";

  // Fetch user data for editing
  const { data: userResponse, isLoading: isLoadingUser } = useUser(
    id || "dummy"
  );

  console.log(userResponse);

  // Mutations
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const changePasswordMutation = useChangePassword();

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
    phone: string; // Required field
    company: string;
    bio: string;
  }) => {
    try {
      if (isEdit && id) {
        // Update existing user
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
        console.log("Client type ID from form (edit):", values.client_type_id);
        await updateUserMutation.mutateAsync({ id, data: updateData });
        message.success("User updated successfully");
        navigate(Paths.USERS);
      } else {
        // Create new user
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

        console.log("Creating user with data:", createData);
        console.log("Client type ID from form:", values.client_type_id);
        await createUserMutation.mutateAsync(createData);
        message.success("User created successfully");
        navigate(Paths.USERS);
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
    // This function is now handled by ChangePasswordForm itself
    // We keep it for backward compatibility but it's no longer needed
    console.log("Password change callback:", values);
  };

  // Prepare initial values
  const initialValues = React.useMemo(() => {
    if (isEdit && userResponse?.data) {
      const user = userResponse.data;
      console.log("User data for editing:", user);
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
      };
      console.log("Computed initialValues:", values);
      return values;
    }

    return undefined;
  }, [isEdit, userResponse]);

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
          form={<ChangePasswordForm onSubmit={onSubmitChangePassword} />}
          loading={changePasswordMutation.isPending}
        />
      )}
    </div>
  );
}
export default UsersCreate;

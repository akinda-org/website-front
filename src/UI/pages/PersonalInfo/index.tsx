import { Divider } from "antd";
import { UserFormBlockTemplate } from "../../components/UserFormBlockTemplate/UserFormBlockTemplate";
import { FormIds } from "../../../type";
import PersonalInfoForm from "../../components/Forms/PersonalInfoForm";
import { ChangePasswordForm } from "../../components/Forms/ChangePasswordForm";
import { useChangePassword } from "../../../api/services/user.hooks";
import { useAuth } from "../../../api/auth/hooks";

function PersonalInfo() {
  const changePasswordMutation = useChangePassword();
  const { user } = useAuth();
  console.log("user", user);

  return (
    <div>
      <UserFormBlockTemplate
        SubmitButtonFormId={FormIds.PersonalInfo}
        title="Personal info"
        subtitle="Update photo and personal details."
        submitButtonText="Save changes"
        form={
          <PersonalInfoForm
            type="edit"
            onSubmit={(data) => console.log(data)}
            initialValues={{
              fullName: user?.user?.first_name + " " + user?.user?.last_name,
              email: user?.user?.email || "",
              avatar: "",
              tags: user?.user?.tags || [],
              role: user?.user?.role_id || "",
              note: user?.user?.note || "",
              phone: user?.user?.phone || "",
              company: user?.user?.company || "",
              bio: user?.user?.bio || "",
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

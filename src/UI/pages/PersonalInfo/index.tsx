import { Divider } from "antd";
import { UserFormBlockTemplate } from "../../components/UserFormBlockTemplate/UserFormBlockTemplate";
import { FormIds } from "../../../type";
import PersonalInfoForm from "../../components/Forms/PersonalInfoForm";
import { ChangePasswordForm } from "../../components/Forms/ChangePasswordForm";
import { useChangePassword } from "../../../api/services/user.hooks";

function PersonalInfo() {
  const changePasswordMutation = useChangePassword();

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

import { Form, Typography, App } from "antd";
import { useNavigate } from "react-router-dom";
import { Paths } from "../../../router/paths";
import { Input } from "../../components/CustomAntdComponents/Input";
import { createUseStyles } from "react-jss";
import { AuthHeader } from "../../layouts/AuthLayout/AuthHeader/AuthHeader";
import { Link } from "react-router-dom";
import { Button } from "../../components/CustomAntdComponents/Button";
import { ArrowLeftIcon } from "../../../assets/icons";
import { useForgotPassword } from "../../../api/services/auth.hooks";

const useStyles = createUseStyles({
  container: {},
  header: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
  },
  logo: {
    height: "32px",
    marginBottom: "8px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  backLink: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginTop: "16px",
    justifyContent: "center",
    "&:hover": {
      textDecoration: "underline",
    },
  },
});

export const ForgotPassword = () => {
  const classes = useStyles();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const forgotPasswordMutation = useForgotPassword();

  const handleSubmit = async (values: { email: string }) => {
    try {
      await forgotPasswordMutation.mutateAsync({ email: values.email });
      message.success("Reset instructions sent to your email!");
      navigate(Paths.VERIFY_EMAIL, {
        state: {
          email: values.email,
          isForgotPassword: true,
        },
      });
    } catch (error: any) {
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to send reset instructions. Please try again."
      );
    }
  };

  return (
    <div className={classes.container}>
      <AuthHeader
        logo="/key.svg"
        title="Forgot password"
        subtitle="No worries, we'll send you reset instructions."
      />
      <Form
        className={classes.form}
        layout="vertical"
        form={form}
        onFinish={handleSubmit}
        validateTrigger="onSubmit"
      >
        <Form.Item
          required={false}
          label="Email"
          name="email"
          validateTrigger="onSubmit"
          rules={[
            { required: true, message: "Email is required" },
            { type: "email", message: "Please enter a valid email address" },
          ]}
        >
          <Input placeholder="Enter your email" size="large" />
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={forgotPasswordMutation.isPending}
            disabled={forgotPasswordMutation.isPending}
          >
            {forgotPasswordMutation.isPending ? "Sending..." : "Reset password"}
          </Button>
        </Form.Item>
      </Form>

      <Link to={Paths.LOGIN} className={classes.backLink}>
        <ArrowLeftIcon />
        <Typography.Text>Back to log in</Typography.Text>
      </Link>
    </div>
  );
};

export default ForgotPassword;

import { App, Form, Typography } from "antd";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Paths } from "../../../router/paths";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import styles from "./index.module.css";
import { AuthHeader } from "../../layouts/AuthLayout/AuthHeader/AuthHeader";
import { useAuth } from "../../../api/auth/AuthProvider";
import type { RegisterRequest } from "../../../api/services/auth.type";

export const SignUp = () => {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { register } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (values: RegisterRequest) => {
    try {
      setIsLoading(true);
      const response = await register(values);

      // Check if registration was successful
      if (response.success) {
        // Redirect to verify email page with email in state
        navigate(Paths.VERIFY_EMAIL, {
          state: { email: values.email },
        });
        message.success("Registration successful! Please verify your email.");
      } else {
        message.error(
          response.error || "Registration failed. Please try again."
        );
      }
    } catch (error: any) {
      message.error(
        error?.response?.data?.error || "Registration failed. Please try again."
      );
      console.error("Registration error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className={styles.authFormContainer}>
        <AuthHeader title="Sign up" logo="/Logomark.png" isSignUp={true} />
        <Form
          className={styles.authForm}
          layout="vertical"
          form={form}
          onFinish={handleSubmit}
          validateTrigger="onSubmit"
        >
          <Form.Item
            required={false}
            label="Name"
            name="first_name"
            validateTrigger="onSubmit"
            rules={[{ required: true, message: "Please input your name!" }]}
          >
            <Input placeholder="Enter your name" size="large" />
          </Form.Item>

          <Form.Item
            required={false}
            label="Email"
            name="email"
            validateTrigger="onSubmit"
            rules={[
              { required: true, message: "Please input your email!" },
              { type: "email", message: "Please enter a valid email address" },
            ]}
          >
            <Input placeholder="Enter your email" size="large" />
          </Form.Item>

          <Form.Item
            required={false}
            label="Password"
            name="password"
            validateTrigger="onSubmit"
            rules={[
              { required: true, message: "Password is required" },
              { min: 8, message: "Password must be at least 8 characters!" },
            ]}
            extra="Must be at least 8 characters."
          >
            <Input.Password placeholder="Create a password" size="large" />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={isLoading}
              disabled={isLoading}
            >
              {isLoading ? "Creating account..." : "Get started"}
            </Button>
          </Form.Item>
        </Form>
        <div className={styles.authFooter}>
          <Typography.Text>Already have an account? </Typography.Text>
          <Link to={Paths.LOGIN}>
            <Typography.Text className="linkText">Log in</Typography.Text>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignUp;

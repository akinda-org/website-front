import { App, Form } from "antd";
import { Input as AntdInput } from "antd";
import { useState } from "react";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { createUseStyles } from "react-jss";

const { OTP } = AntdInput;

const useStyles = createUseStyles({
  container: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  otpContainer: {
    display: "flex",
    justifyContent: "center",
    margin: "24px 0",
  },
});

interface OTPFormProps {
  onSuccess: (otp: string) => void;
  onCancel: () => void;
}

function OTPForm({ onSuccess, onCancel }: OTPFormProps) {
  const classes = useStyles();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [otpValue, setOtpValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleOtpChange = (value: string) => {
    const cleanValue = value.replace(/\D/g, "").slice(0, 6);
    setOtpValue(cleanValue);
    form.setFieldsValue({ otp: cleanValue });
  };

  const handleSubmit = async () => {
    if (otpValue.length !== 6) {
      message.error("Please enter a complete 6-digit code");
      return;
    }

    setIsLoading(true);
    try {
      await onSuccess(otpValue);
    } catch (error) {
      console.error("OTP verification error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={classes.container}>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        className={classes.form}
        validateTrigger="onSubmit"
      >
        <Form.Item
          name="otp"
          rules={[
            { required: true, message: "Please enter verification code!" },
            { len: 6, message: "Code must be 6 digits!" },
          ]}
        >
          <div className={classes.otpContainer}>
            <OTP
              length={6}
              size="large"
              value={otpValue}
              onChange={handleOtpChange}
              disabled={isLoading}
              autoFocus
            />
          </div>
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            size="large"
            block
            loading={isLoading}
            disabled={isLoading || otpValue.length !== 6}
            onClick={handleSubmit}
          >
            Verify Code
          </Button>
        </Form.Item>

        <Form.Item>
          <Button
            type="default"
            size="large"
            block
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}

export default OTPForm;



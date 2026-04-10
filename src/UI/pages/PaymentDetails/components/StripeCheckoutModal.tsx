import { Modal, Typography } from "antd";
import { createUseStyles } from "react-jss";
import { Color } from "../../../../assets/colors";

const { Text } = Typography;

const useStyles = createUseStyles({
  modal: {
    "& .ant-modal-content": {
      padding: 0,
      borderRadius: 16,
      overflow: "hidden",
    },
    "& .ant-modal-body": {
      padding: 0,
    },
  },
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "48px 24px",
    minHeight: 300,
    gap: 16,
  },
  iconWrapper: {
    width: 56,
    height: 56,
    borderRadius: "50%",
    backgroundColor: "#f4ebff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: 600,
    color: "#181d27",
    textAlign: "center",
  },
  description: {
    fontSize: 14,
    color: Color.text.tertiary[600],
    textAlign: "center",
    maxWidth: 360,
  },
});

interface StripeCheckoutModalProps {
  open: boolean;
  onCancel: () => void;
}

function StripeCheckoutModal({ open, onCancel }: StripeCheckoutModalProps) {
  const classes = useStyles();

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      footer={null}
      width={520}
      centered
      destroyOnClose
      className={classes.modal}
      title={null}
    >
      <div className={classes.container}>
        <div className={classes.iconWrapper}>
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M22 10H2M2 8.2L2 15.8C2 16.9201 2 17.4802 2.21799 17.908C2.40973 18.2843 2.71569 18.5903 3.09202 18.782C3.51984 19 4.0799 19 5.2 19H18.8C19.9201 19 20.4802 19 20.908 18.782C21.2843 18.5903 21.5903 18.2843 21.782 17.908C22 17.4802 22 16.9201 22 15.8V8.2C22 7.0799 22 6.51984 21.782 6.09202C21.5903 5.71569 21.2843 5.40973 20.908 5.21799C20.4802 5 19.9201 5 18.8 5H5.2C4.0799 5 3.51984 5 3.09202 5.21799C2.71569 5.40973 2.40973 5.71569 2.21799 6.09202C2 6.51984 2 7.07989 2 8.2Z"
              stroke={Color.brand.solid}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <Text className={classes.title}>Stripe Checkout</Text>
        <Text className={classes.description}>
          The Stripe payment form will be integrated here. This will allow you to
          securely add international cards (Visa, Mastercard, American Express).
        </Text>
      </div>
    </Modal>
  );
}

export default StripeCheckoutModal;

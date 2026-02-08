import { Button, Card, Popconfirm } from "antd";
import { createUseStyles } from "react-jss";
import { ExclamationCircleOutlined } from "@ant-design/icons";

const useStyles = createUseStyles({
  card: {
    borderRadius: "12px",
    border: "1px solid #FEF3F2",
    background: "#FFFBFA",
    padding: "20px",
  },
  content: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  icon: {
    fontSize: "20px",
    color: "#B42318",
  },
  title: {
    color: "#181D27",
    fontFamily: "Inter",
    fontSize: "16px",
    fontStyle: "normal",
    fontWeight: 600,
    lineHeight: "24px",
  },
  description: {
    color: "#535862",
    fontFamily: "Inter",
    fontSize: "14px",
    fontStyle: "normal",
    fontWeight: 400,
    lineHeight: "20px",
  },
  actions: {
    display: "flex",
    gap: "12px",
    marginTop: "8px",
  },
  cancelButton: {
    borderRadius: "8px",
    border: "1px solid #D92D20",
    background: "#FFFFFF",
    color: "#D92D20",
    fontFamily: "Inter",
    fontSize: "14px",
    fontStyle: "normal",
    fontWeight: 600,
    lineHeight: "20px",
    height: "40px",
    padding: "10px 16px",
    "&:hover": {
      background: "#FEF3F2",
      borderColor: "#B42318",
      color: "#B42318",
    },
  },
});

interface CancelSubscriptionCardProps {
  onCancel: () => void;
  isLoading?: boolean;
}

export const CancelSubscriptionCard = ({
  onCancel,
  isLoading = false,
}: CancelSubscriptionCardProps) => {
  const classes = useStyles();

  return (
    <Card className={classes.card} bordered={false}>
      <div className={classes.content}>
        <div className={classes.header}>
          <ExclamationCircleOutlined className={classes.icon} />
          <div className={classes.title}>Cancel Subscription</div>
        </div>
        <div className={classes.description}>
          If you cancel your subscription, you'll lose access to all premium
          features at the end of your current billing period. You can reactivate
          anytime.
        </div>
        <div className={classes.actions}>
          <Popconfirm
            title="Cancel Subscription"
            description="Are you sure you want to cancel your subscription? This action cannot be undone."
            onConfirm={onCancel}
            okText="Yes, Cancel"
            cancelText="No"
            okButtonProps={{ danger: true }}
          >
            <Button
              className={classes.cancelButton}
              loading={isLoading}
            >
              Cancel Subscription
            </Button>
          </Popconfirm>
        </div>
      </div>
    </Card>
  );
};


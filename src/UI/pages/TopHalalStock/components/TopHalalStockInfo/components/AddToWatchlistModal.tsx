import { App, Form, InputNumber } from "antd";
import React from "react";
import { useNavigate } from "react-router-dom";
import { PlusOutlined } from "@ant-design/icons";
import { BriefCaseIcon } from "../../../../../../assets/icons";
import { BaseModal } from "../../../../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../../../../components/CustomAntdComponents/Button";
import { Input } from "../../../../../components/CustomAntdComponents/Input";
import { Select } from "../../../../../components/CustomAntdComponents/Select";
import {
  useCreatePortfolioStock,
  usePortfolioFolders,
} from "../../../../../../api/services/portfolio.hooks";
import { is402Error } from "../../../../../../api/utils/error.utils";
import { Paths } from "../../../../../../router/paths";
import styles from "./AddToWatchlistModal.module.css";
import { useAuth } from "../../../../../../api/auth/AuthProvider";
import { UpgradeLimitModal } from "../../../../../components/UpgradeLimitModal/UpgradeLimitModal";

interface AddToWatchlistModalProps {
  open: boolean;
  onCancel: () => void;
  symbol: string;
}

interface AddToWatchlistFormFields {
  portfolioId: string;
  quantity: number;
}

/** Rounds to 2 decimals; positive values that round to 0 become 0.01. */
const roundQuantityToHundredth = (value: number): number => {
  if (!Number.isFinite(value)) return value;
  const rounded = Math.round(value * 100) / 100;
  if (value > 0 && rounded === 0) return 0.01;
  return rounded;
};

export const AddToWatchlistModal: React.FC<AddToWatchlistModalProps> = ({
  open,
  onCancel,
  symbol,
}) => {
  const { message } = App.useApp();
  const [form] = Form.useForm<AddToWatchlistFormFields>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isUpgradeLimitOpen, setIsUpgradeLimitOpen] = React.useState(false);

  const { data: portfoliosData, isLoading: isPortfoliosLoading } =
    usePortfolioFolders(
      {
        page: 1,
        limit: 50,
      },
      {
        enabled: !!user,
      }
    );

  const {
    mutateAsync: createPortfolioStockMutation,
    isPending: isAddingStock,
  } = useCreatePortfolioStock();

  const portfolios = portfoliosData?.data ?? [];
  const hasPortfolios = portfolios.length > 0;

  React.useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [open, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const { portfolioId, quantity } = values;
      const normalizedQuantity = roundQuantityToHundredth(quantity);

      await createPortfolioStockMutation({
        folder_id: portfolioId,
        ticker: symbol.toUpperCase(),
        quantity: normalizedQuantity,
      });

      const portfolio = portfolios.find((p) => p.id === portfolioId);
      const portfolioName = portfolio?.name || "portfolio";

      message.success({
        content: (
          <span
            onClick={() => navigate(`/portfolios?portfolioId=${portfolioId}`)}
            style={{ cursor: "pointer", textDecoration: "underline" }}
          >
            Stock added to {portfolioName} successfully. Click to view.
          </span>
        ),
        duration: 5,
      });

      handleCancel();
    } catch (error) {
      if (is402Error(error)) {
        setIsUpgradeLimitOpen(true);
        handleCancel();
        return;
      }
      if (error && typeof error === "object" && "errorFields" in error) {
        // Form validation errors are handled by Ant Design
        return;
      }
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to add stock to portfolio.";
      message.error(errorMessage);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  const handleCreatePortfolio = () => {
    handleCancel();
    navigate(Paths.PORTFOLIOS);
  };

  return (
    <>
      <BaseModal
        open={open}
        onCancel={handleCancel}
        width={400}
        title="Add to Portfolio"
        subtitle={`Add ${symbol.toUpperCase()} to your portfolio`}
        icon={<BriefCaseIcon />}
        footer={
          <>
            <Button onClick={handleCancel} className={styles["cancel-button"]}>
              Cancel
            </Button>
            {hasPortfolios ? (
              <Button
                type="primary"
                onClick={handleSubmit}
                className={styles["done-button"]}
                disabled={isAddingStock}
                loading={isAddingStock}
              >
                Done
              </Button>
            ) : (
              <Button
                type="primary"
                onClick={handleCreatePortfolio}
                className={styles["done-button"]}
                icon={<PlusOutlined />}
                disabled={isPortfoliosLoading}
              >
                Create Portfolio
              </Button>
            )}
          </>
        }
      >
        <div className={styles["modal-content-wrapper"]}>
          <Form
            form={form}
            layout="vertical"
            className={styles["add-watchlist-form"]}
            initialValues={{ portfolioId: undefined, quantity: undefined }}
          >
            <Form.Item
              label="Symbol"
              name="symbol"
              initialValue={symbol.toUpperCase()}
            >
              <Input value={symbol.toUpperCase()} disabled />
            </Form.Item>

            {hasPortfolios ? (
              <>
                <Form.Item
                  label="Portfolio"
                  name="portfolioId"
                  rules={[{ required: true, message: "Portfolio is required" }]}
                >
                  <Select
                    placeholder="Select portfolio"
                    loading={isPortfoliosLoading}
                    notFoundContent={
                      isPortfoliosLoading
                        ? "Loading portfolios..."
                        : "No portfolios found"
                    }
                    getPopupContainer={(triggerNode) =>
                      triggerNode.parentElement || document.body
                    }
                  >
                    {portfolios.map((portfolio) => (
                      <Select.Option key={portfolio.id} value={portfolio.id}>
                        {portfolio.name}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item
                  label="Quantity"
                  name="quantity"
                  rules={[
                    { required: true, message: "Quantity is required" },
                    {
                      type: "number",
                      min: 0.01,
                      message: "Quantity must be at least 0.01",
                      transform: (value) => (value === "" ? undefined : value),
                    },
                  ]}
                >
                  <InputNumber
                    placeholder="Enter quantity"
                    style={{ width: "100%" }}
                    min={0.01}
                    step={0.01}
                    precision={2}
                    size="large"
                    controls
                    onBlur={() => {
                      const current = form.getFieldValue("quantity");
                      if (
                        current === null ||
                        current === undefined ||
                        current === ""
                      ) {
                        return;
                      }
                      const n =
                        typeof current === "number"
                          ? current
                          : Number(current);
                      if (Number.isNaN(n)) return;
                      const rounded = roundQuantityToHundredth(n);
                      if (rounded !== n) {
                        form.setFieldValue("quantity", rounded);
                      }
                    }}
                  />
                </Form.Item>
              </>
            ) : (
              <div className={styles["no-portfolios-message"]}>
                <p>You don't have any portfolios yet.</p>
                <p>Create a portfolio to add stocks to your watchlist.</p>
              </div>
            )}
          </Form>
        </div>
      </BaseModal>

      <UpgradeLimitModal
        open={isUpgradeLimitOpen}
        onClose={() => setIsUpgradeLimitOpen(false)}
      />
    </>
  );
};

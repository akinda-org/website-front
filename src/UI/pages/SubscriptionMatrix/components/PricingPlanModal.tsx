import { Form, Modal, Popconfirm } from "antd";
import { useEffect } from "react";
import {
  useCreatePricingPlan,
  useDeletePricingPlan,
  useUpdatePricingPlan,
} from "../../../../api/services/pricing-plan.hooks";
import type {
  CreatePricingPlanRequest,
  PricingPlan,
} from "../../../../api/services/pricing-plan.type";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { Checkbox } from "../../../components/CustomAntdComponents/Checkbox";
import { Input } from "../../../components/CustomAntdComponents/Input";
import { InputNumber } from "../../../components/CustomAntdComponents/InputNumber";

interface PricingPlanModalProps {
  open: boolean;
  onCancel: () => void;
  plan?: PricingPlan | null;
}

export const PricingPlanModal: React.FC<PricingPlanModalProps> = ({
  open,
  onCancel,
  plan,
}) => {
  const [form] = Form.useForm();
  const createMutation = useCreatePricingPlan();
  const updateMutation = useUpdatePricingPlan();
  const deleteMutation = useDeletePricingPlan();

  const isEditMode = !!plan;

  useEffect(() => {
    if (open && plan) {
      form.setFieldsValue({
        name: plan.name,
        price: plan.price,
        duration: plan.duration,
        link: plan.link,
        popular: plan.popular,
        activated: plan.activated,
      });
    } else if (open) {
      form.resetFields();
      form.setFieldsValue({
        popular: false,
        activated: true,
        duration: 30,
        price: 0,
      });
    }
  }, [open, plan, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const data: CreatePricingPlanRequest = {
        name: values.name,
        price: values.price,
        duration: Number(values.duration),
        link: values.link || "",
        popular: values.popular || false,
        activated: values.activated !== false,
      };

      if (isEditMode) {
        await updateMutation.mutateAsync({ id: plan.id, data });
      } else {
        await createMutation.mutateAsync(data);
      }

      form.resetFields();
      onCancel();
    } catch (error) {
      console.error("Validation failed:", error);
    }
  };

  const handleDelete = async () => {
    if (!plan) return;
    try {
      await deleteMutation.mutateAsync(plan.id);
      form.resetFields();
      onCancel();
    } catch (error) {
      // notifications handled in hook
      console.error("Delete failed:", error);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      title={isEditMode ? "Edit Pricing Plan" : "Create Pricing Plan"}
      footer={null}
      width={600}
      centered
    >
      <Form form={form} layout="vertical" style={{ marginTop: 24 }}>
        <Form.Item
          label="Plan Name"
          name="name"
          rules={[{ required: true, message: "Please enter plan name" }]}
        >
          <Input placeholder="Enter plan name (e.g., Basic, Pro, Enterprise)" />
        </Form.Item>

        <Form.Item
          label="Price"
          name="price"
          rules={[{ required: true, message: "Please enter price" }]}
        >
          <InputNumber
            size="large"
            placeholder="Enter price"
            style={{ width: "100%" }}
            min={0}
            precision={2}
          />
        </Form.Item>

        <Form.Item
          label="Duration (days)"
          name="duration"
          rules={[{ required: true, message: "Please enter duration" }]}
        >
          <InputNumber
            size="large"
            placeholder="Enter duration in days"
            style={{ width: "100%" }}
            min={1}
          />
        </Form.Item>

        <Form.Item label="Link" name="link">
          <Input placeholder="Enter subscription link (optional)" />
        </Form.Item>

        <Form.Item name="popular" valuePropName="checked">
          <Checkbox>Mark as Popular</Checkbox>
        </Form.Item>

        <Form.Item name="activated" valuePropName="checked">
          <Checkbox>Activated</Checkbox>
        </Form.Item>

        <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <div>
            {isEditMode && (
              <Popconfirm
                title="Delete pricing plan?"
                description="This action cannot be undone."
                okText="Delete"
                cancelText="Cancel"
                onConfirm={handleDelete}
              >
                <Button danger loading={deleteMutation.isPending}>
                  Delete
                </Button>
              </Popconfirm>
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
            <Button onClick={onCancel}>Cancel</Button>
            <Button
              type="primary"
              onClick={handleSubmit}
              loading={createMutation.isPending || updateMutation.isPending}
            >
              {isEditMode ? "Update" : "Create"}
            </Button>
          </div>
        </div>
      </Form>
    </Modal>
  );
};


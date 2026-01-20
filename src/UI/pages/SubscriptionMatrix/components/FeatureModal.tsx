import { Form, Modal } from "antd";
import { useEffect } from "react";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { Input } from "../../../components/CustomAntdComponents/Input";
import { Select } from "../../../components/CustomAntdComponents/Select";
import { Checkbox } from "../../../components/CustomAntdComponents/Checkbox";
import {
  useCreateFeature,
  useUpdateFeature,
} from "../../../../api/services/pricing-plan.hooks";
import type {
  Feature,
  CreateFeatureRequest,
} from "../../../../api/services/pricing-plan.type";

interface FeatureModalProps {
  open: boolean;
  onCancel: () => void;
  feature?: Feature | null;
}

const featureTypes = [
  { value: "boolean", label: "Boolean (Yes/No)" },
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "limit", label: "Limit" },
];

const featureCategories = [
  { value: "core", label: "Core Features" },
  { value: "analytics", label: "Analytics" },
  { value: "support", label: "Support" },
  { value: "api", label: "API Access" },
  { value: "storage", label: "Storage" },
  { value: "other", label: "Other" },
];

export const FeatureModal: React.FC<FeatureModalProps> = ({
  open,
  onCancel,
  feature,
}) => {
  const [form] = Form.useForm();
  const createMutation = useCreateFeature();
  const updateMutation = useUpdateFeature();

  const isEditMode = !!feature;

  useEffect(() => {
    if (open && feature) {
      form.setFieldsValue({
        name: feature.name,
        description: feature.description,
        default_value: feature.default_value,
        active: feature.active,
        category: feature.category,
      });
    } else if (open) {
      form.resetFields();
      form.setFieldsValue({
        active: true,
        type: "text",
        category: "core",
        default_value: "",
      });
    }
  }, [open, feature, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      if (isEditMode) {
        await updateMutation.mutateAsync({
          key: feature.key,
          data: {
            name: values.name,
            description: values.description,
            default_value: values.default_value || "",
            active: values.active !== false,
          },
        });
      } else {
        const data: CreateFeatureRequest = {
          key: values.key,
          name: values.name,
          description: values.description,
          category: values.category || "core",
          type: values.type || "text",
          default_value: values.default_value || "",
        };
        await createMutation.mutateAsync(data);
      }

      form.resetFields();
      onCancel();
    } catch (error) {
      console.error("Validation failed:", error);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      title={isEditMode ? "Edit Feature" : "Create Feature"}
      footer={null}
      width={600}
      centered
    >
      <Form form={form} layout="vertical" style={{ marginTop: 24 }}>
        {!isEditMode && (
          <Form.Item
            label="Feature Key"
            name="key"
            rules={[
              { required: true, message: "Please enter feature key" },
              {
                pattern: /^[a-z0-9_]+$/,
                message: "Key must contain only lowercase letters, numbers, and underscores",
              },
            ]}
          >
            <Input placeholder="e.g., max_users, api_access, storage_gb" />
          </Form.Item>
        )}

        <Form.Item
          label="Feature Name"
          name="name"
          rules={[{ required: true, message: "Please enter feature name" }]}
        >
          <Input placeholder="Enter display name (e.g., Maximum Users)" />
        </Form.Item>

        <Form.Item
          label="Description"
          name="description"
          rules={[{ required: true, message: "Please enter description" }]}
        >
          <Input.TextArea
            placeholder="Enter feature description"
            rows={3}
          />
        </Form.Item>

        {!isEditMode && (
          <>
            <Form.Item
              label="Category"
              name="category"
              rules={[{ required: true, message: "Please select category" }]}
            >
              <Select placeholder="Select category" options={featureCategories} />
            </Form.Item>

            <Form.Item
              label="Type"
              name="type"
              rules={[{ required: true, message: "Please select type" }]}
            >
              <Select placeholder="Select type" options={featureTypes} />
            </Form.Item>
          </>
        )}

        <Form.Item
          label="Default Value"
          name="default_value"
          tooltip="Default value for new pricing plans"
        >
          <Input placeholder="e.g., Yes, No, 100, Unlimited" />
        </Form.Item>

        <Form.Item name="active" valuePropName="checked">
          <Checkbox>Active</Checkbox>
        </Form.Item>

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
      </Form>
    </Modal>
  );
};


import { Form, Modal, Popconfirm } from "antd";
import { useEffect, useState } from "react";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { Input } from "../../../components/CustomAntdComponents/Input";
import { Select } from "../../../components/CustomAntdComponents/Select";
import { Checkbox } from "../../../components/CustomAntdComponents/Checkbox";
import { InputNumber } from "../../../components/CustomAntdComponents/InputNumber";
import {
  useCreateFeature,
  useDeleteFeature,
  useUpdateFeature,
} from "../../../../api/services/pricing-plan.hooks";
import type {
  Feature,
  CreateFeatureRequest,
} from "../../../../api/services/pricing-plan.type";
import { featureTypes, featureCategories, booleanOptions } from "../constants";

interface FeatureModalProps {
  open: boolean;
  onCancel: () => void;
  feature?: Feature | null;
}

export const FeatureModal: React.FC<FeatureModalProps> = ({
  open,
  onCancel,
  feature,
}) => {
  const [form] = Form.useForm();
  const createMutation = useCreateFeature();
  const updateMutation = useUpdateFeature();
  const deleteMutation = useDeleteFeature();
  const [selectedType, setSelectedType] = useState<string>("text");
  const [isUnlimited, setIsUnlimited] = useState(false);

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
      // Set type from feature if available (for display purposes)
      setSelectedType("text"); // Default since we can't edit type in edit mode
    } else if (open) {
      form.resetFields();
      form.setFieldsValue({
        active: true,
        type: "text",
        category: "core",
        default_value: "",
      });
      setSelectedType("text");
      setIsUnlimited(false);
    }
  }, [open, feature, form]);

  const handleTypeChange = (value: string) => {
    setSelectedType(value);
    // Reset default value when type changes
    if (value === "boolean") {
      form.setFieldValue("default_value", "Yes");
    } else if (value === "limit") {
      form.setFieldValue("default_value", "Unlimited");
      setIsUnlimited(true);
    } else {
      form.setFieldValue("default_value", "");
      setIsUnlimited(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      if (isEditMode) {
        let defaultValue = values.default_value || "";
        
        await updateMutation.mutateAsync({
          key: feature.key,
          data: {
            name: values.name,
            description: values.description,
            default_value: defaultValue,
            active: values.active !== false,
          },
        });
      } else {
        let defaultValue = values.default_value || "";
        
        // For limit type, handle unlimited checkbox
        if (selectedType === "limit" && isUnlimited) {
          defaultValue = "Unlimited";
        }
        
        const data: CreateFeatureRequest = {
          key: values.key,
          name: values.name,
          description: values.description,
          category: values.category || "core",
          type: values.type || "text",
          default_value: defaultValue,
        };
        await createMutation.mutateAsync(data);
      }

      form.resetFields();
      onCancel();
    } catch (error) {
      console.error("Validation failed:", error);
    }
  };

  const handleDelete = async () => {
    if (!feature) return;
    try {
      await deleteMutation.mutateAsync(feature.key);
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
              <Select 
                placeholder="Select type" 
                options={featureTypes}
                onChange={handleTypeChange}
              />
            </Form.Item>
          </>
        )}

        {/* Dynamic Default Value Input based on type */}
        {!isEditMode && selectedType === "boolean" && (
          <Form.Item
            label="Default Value"
            name="default_value"
            rules={[{ required: true, message: "Please select default value" }]}
            tooltip="Default boolean value for new pricing plans"
          >
            <Select placeholder="Select default value" options={booleanOptions} />
          </Form.Item>
        )}

        {!isEditMode && selectedType === "text" && (
          <Form.Item
            label="Default Value"
            name="default_value"
            tooltip="Default text value for new pricing plans"
          >
            <Input placeholder="e.g., Basic, Standard, Premium" />
          </Form.Item>
        )}

        {!isEditMode && selectedType === "number" && (
          <Form.Item
            label="Default Value"
            name="default_value"
            tooltip="Default number value for new pricing plans"
          >
            <InputNumber 
              placeholder="e.g., 100, 500, 1000" 
              style={{ width: "100%" }}
              min={0}
            />
          </Form.Item>
        )}

        {!isEditMode && selectedType === "limit" && (
          <>
            <Form.Item
              label="Default Value"
              name="default_value"
              tooltip="Default limit value for new pricing plans"
            >
              <InputNumber 
                placeholder="e.g., 10, 50, 100" 
                style={{ width: "100%" }}
                min={0}
                disabled={isUnlimited}
                value={isUnlimited ? undefined : undefined}
              />
            </Form.Item>
            <Form.Item>
              <Checkbox
                checked={isUnlimited}
                onChange={(e) => {
                  setIsUnlimited(e.target.checked);
                  if (e.target.checked) {
                    form.setFieldValue("default_value", "Unlimited");
                  } else {
                    form.setFieldValue("default_value", "");
                  }
                }}
              >
                Set as Unlimited
              </Checkbox>
            </Form.Item>
          </>
        )}

        {/* For edit mode, show simple input */}
        {isEditMode && (
          <Form.Item
            label="Default Value"
            name="default_value"
            tooltip="Default value for new pricing plans"
          >
            <Input placeholder="e.g., Yes, No, 100, Unlimited" />
          </Form.Item>
        )}

        <Form.Item name="active" valuePropName="checked">
          <Checkbox>Active</Checkbox>
        </Form.Item>

        <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <div>
            {isEditMode && (
              <Popconfirm
                title="Delete feature?"
                description="This will remove the feature from all pricing plans."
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


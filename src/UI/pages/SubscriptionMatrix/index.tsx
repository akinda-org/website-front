import { useState, useMemo } from "react";
import { Spin, Popconfirm, Tooltip, Space, Tag } from "antd";
import { 
  EditOutlined, 
  DeleteOutlined, 
  PlusOutlined,
  CheckCircleOutlined,
  FontSizeOutlined,
  NumberOutlined,
  DashboardOutlined,
} from "@ant-design/icons";
import type { ColumnType } from "antd/es/table";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Table } from "../../components/CustomAntdComponents/Table";
import { PricingPlanModal } from "./components/PricingPlanModal";
import { FeatureModal } from "./components/FeatureModal";
import { InlineEditCell } from "./components/InlineEditCell";
import { FeatureValueDisplay } from "./components/FeatureValueDisplay";
import {
  usePricingPlans,
  useDeletePricingPlan,
  useUpdatePricingPlanFeatures,
  useDeleteFeature,
  useFeatures,
} from "../../../api/services/pricing-plan.hooks";
import type {
  PricingPlan,
  Feature,
  PricingPlanFeature,
} from "../../../api/services/pricing-plan.type";
import styles from "./SubscriptionMatrix.module.css";

const SubscriptionMatrix: React.FC = () => {
  const { data: pricingPlansData, isLoading } = usePricingPlans();
  const { data: featuresData } = useFeatures();
  const deletePlanMutation = useDeletePricingPlan();
  const deleteFeatureMutation = useDeleteFeature();
  const updateFeaturesMutation = useUpdatePricingPlanFeatures();

  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [featureModalOpen, setFeatureModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);
  const [editingCell, setEditingCell] = useState<{
    planId: number;
    featureId: number;
  } | null>(null);
  const [editValue, setEditValue] = useState("");

  // Sort pricing plans by position
  const sortedPlans = pricingPlansData
    ? [...pricingPlansData].sort((a, b) => a.plan.position - b.plan.position)
    : [];

  // Extract unique features from all plans and sort by order
  const allFeatures = sortedPlans.length > 0 && sortedPlans[0].feature_list 
    ? sortedPlans[0].feature_list 
    : [];
  const sortedFeatures = [...allFeatures].sort((a, b) => a.order - b.order);

  // Create a map of feature types for quick lookup
  const featureTypesMap = useMemo(() => {
    if (!featuresData) return {};
    const map: Record<string, string> = {};
    const typeNames = ["text", "boolean", "number", "limit"];
    featuresData.forEach((feature) => {
      map[feature.key] = typeNames[feature.type] || "text";
    });
    return map;
  }, [featuresData]);

  const handleCreatePlan = () => {
    setSelectedPlan(null);
    setPlanModalOpen(true);
  };

  const handleEditPlan = (plan: PricingPlan) => {
    setSelectedPlan(plan);
    setPlanModalOpen(true);
  };

  const handleDeletePlan = async (planId: number) => {
    await deletePlanMutation.mutateAsync(planId);
  };

  const handleCreateFeature = () => {
    setSelectedFeature(null);
    setFeatureModalOpen(true);
  };

  const handleEditFeature = (feature: PricingPlanFeature) => {
    const featureData: Feature = {
      id: feature.feature_key,
      key: feature.feature_key,
      name: feature.feature_title,
      description: feature.feature_description,
      category: "",
      type: 0,
      default_value: feature.value,
      order: feature.order,
      active: true,
      created_at: feature.created_at,
      updated_at: feature.updated_at,
    };
    setSelectedFeature(featureData);
    setFeatureModalOpen(true);
  };

  const handleDeleteFeature = async (featureKey: string) => {
    await deleteFeatureMutation.mutateAsync(featureKey);
  };

  const handleCellClick = (
    planId: number,
    featureId: number,
    currentValue: string
  ) => {
    setEditingCell({ planId, featureId });
    setEditValue(currentValue);
  };

  const handleCellSave = async (planId: number, featureId: number) => {
    const plan = sortedPlans.find((p) => p.plan.id === planId);
    if (!plan || !plan.feature_list) return;

    const updatedFeatures = plan.feature_list.map((f) =>
      f.id === featureId ? { id: f.id, value: editValue } : { id: f.id, value: f.value }
    );

    await updateFeaturesMutation.mutateAsync({
      id: planId,
      data: { feature_list: updatedFeatures },
    });

    setEditingCell(null);
    setEditValue("");
  };

  const handleCellCancel = () => {
    setEditingCell(null);
    setEditValue("");
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  const formatDuration = (days: number) => {
    if (days === 30) return "month";
    if (days === 365) return "year";
    if (days === 7) return "week";
    return `${days} days`;
  };

  // Get feature type icon
  const getFeatureTypeIcon = (type: string) => {
    switch (type) {
      case "boolean":
        return <CheckCircleOutlined style={{ color: "#52c41a" }} />;
      case "text":
        return <FontSizeOutlined style={{ color: "#1890ff" }} />;
      case "number":
        return <NumberOutlined style={{ color: "#722ed1" }} />;
      case "limit":
        return <DashboardOutlined style={{ color: "#fa8c16" }} />;
      default:
        return null;
    }
  };

  // Get feature type label
  const getFeatureTypeLabel = (type: string) => {
    switch (type) {
      case "boolean":
        return "Boolean";
      case "text":
        return "Text";
      case "number":
        return "Number";
      case "limit":
        return "Limit";
      default:
        return "Unknown";
    }
  };

  // Generate table columns dynamically
  const columns = useMemo<ColumnType<PricingPlanFeature>[]>(() => {
    const cols: ColumnType<PricingPlanFeature>[] = [
      {
        title: "Features",
        dataIndex: "feature_title",
        key: "feature",
        fixed: "left",
        width: 250,
        render: (text: string, record: PricingPlanFeature) => {
          const featureType = featureTypesMap[record.feature_key] || "text";
          return (
            <div className={styles.featureRowActions}>
              <div className={styles.featureInfo}>
                <div style={{ fontWeight: 600, color: "#414651", display: "flex", alignItems: "center", gap: 8 }}>
                  <Tooltip title={`Type: ${getFeatureTypeLabel(featureType)}`}>
                    {getFeatureTypeIcon(featureType)}
                  </Tooltip>
                  <span>{text}</span>
                </div>
                {record.feature_description && (
                  <div className={styles.featureDescription}>
                    {record.feature_description}
                  </div>
                )}
              </div>
              <Space size={4}>
                <Tooltip title="Edit Feature">
                  <Button
                    size="small"
                    icon={<EditOutlined />}
                    onClick={() => handleEditFeature(record)}
                  />
                </Tooltip>
                <Popconfirm
                  title="Delete Feature"
                  description="Are you sure? This will remove the feature from all plans."
                  onConfirm={() => handleDeleteFeature(record.feature_key)}
                  okText="Yes"
                  cancelText="No"
                >
                  <Tooltip title="Delete Feature">
                    <Button size="small" danger icon={<DeleteOutlined />} />
                  </Tooltip>
                </Popconfirm>
              </Space>
            </div>
          );
        },
      },
    ];

    // Add column for each pricing plan
    sortedPlans.forEach((planData) => {
      cols.push({
        title: (
          <div className={styles.planHeaderContent}>
            <div className={styles.planName}>{planData.plan.name}</div>
            <div className={styles.planPrice}>
              {formatPrice(planData.plan.price)} / {formatDuration(planData.plan.duration)}
            </div>
            {planData.plan.popular && (
              <span className={`${styles.planBadge} ${styles.popularBadge}`}>
                Popular
              </span>
            )}
            {!planData.plan.activated && (
              <span className={`${styles.planBadge} ${styles.inactiveBadge}`}>
                Inactive
              </span>
            )}
            <Space size={4} style={{ marginTop: 8 }}>
              <Tooltip title="Edit Plan">
                <Button
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => handleEditPlan(planData.plan)}
                />
              </Tooltip>
              <Popconfirm
                title="Delete Pricing Plan"
                description="Are you sure you want to delete this pricing plan?"
                onConfirm={() => handleDeletePlan(planData.plan.id)}
                okText="Yes"
                cancelText="No"
              >
                <Tooltip title="Delete Plan">
                  <Button size="small" danger icon={<DeleteOutlined />} />
                </Tooltip>
              </Popconfirm>
            </Space>
          </div>
        ),
        dataIndex: `plan_${planData.plan.id}`,
        key: `plan_${planData.plan.id}`,
        align: "center",
        width: 180,
        render: (_: unknown, record: PricingPlanFeature) => {
          const featureValue = planData.feature_list?.find(
            (f) => f.feature_key === record.feature_key
          );
          const isEditing =
            editingCell?.planId === planData.plan.id &&
            editingCell?.featureId === record.id;
          const featureType = featureTypesMap[record.feature_key] || "text";

          return (
            <div
              className={styles.featureCell}
              onClick={() =>
                !isEditing &&
                handleCellClick(
                  planData.plan.id,
                  record.id,
                  featureValue?.value || ""
                )
              }
            >
              {isEditing ? (
                <InlineEditCell
                  value={editValue}
                  featureType={featureType}
                  onSave={(value) => {
                    setEditValue(value);
                    handleCellSave(planData.plan.id, record.id);
                  }}
                  onCancel={handleCellCancel}
                />
              ) : (
                <div className={styles.featureCellContent}>
                  <FeatureValueDisplay
                    value={featureValue?.value || "-"}
                    featureType={featureType}
                  />
                </div>
              )}
            </div>
          );
        },
      });
    });

    // Add "Add Plan" column
    cols.push({
      title: (
        <div
          className={styles.addButton}
          onClick={handleCreatePlan}
          role="button"
          tabIndex={0}
          style={{ cursor: "pointer" }}
        >
          <PlusOutlined />
          <span>Add Plan</span>
        </div>
      ),
      key: "add_plan",
      width: 150,
      align: "center",
      render: () => null,
    });

    return cols;
  }, [sortedPlans, editingCell, editValue, featureTypesMap]);

  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Subscription Matrix</h1>
        <Button type="primary" onClick={handleCreatePlan} icon={<PlusOutlined />}>
          Add Pricing Plan
        </Button>
      </div>

      {sortedPlans.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyStateTitle}>No Pricing Plans Yet</div>
          <div className={styles.emptyStateDescription}>
            Create your first pricing plan to get started
          </div>
          <Button type="primary" onClick={handleCreatePlan} icon={<PlusOutlined />}>
            Create Pricing Plan
          </Button>
        </div>
      ) : (
        <div className={styles.matrixWrapper}>
          <Table
            bordered
            dataSource={sortedFeatures}
            columns={columns}
            rowKey="feature_key"
            pagination={false}
            scroll={{ x: "max-content" , y: "100vh - 800 "}}
            footer={() => (
              <div
                className={styles.addButton}
                onClick={handleCreateFeature}
                role="button"
                tabIndex={0}
                style={{ cursor: "pointer", padding: "12px 0" }}
              >
                <PlusOutlined />
                <span>Add Feature</span>
              </div>
            )}
          />
        </div>
      )}

      <PricingPlanModal
        open={planModalOpen}
        onCancel={() => {
          setPlanModalOpen(false);
          setSelectedPlan(null);
        }}
        plan={selectedPlan}
      />

      <FeatureModal
        open={featureModalOpen}
        onCancel={() => {
          setFeatureModalOpen(false);
          setSelectedFeature(null);
        }}
        feature={selectedFeature}
      />
    </div>
  );
};

export default SubscriptionMatrix;


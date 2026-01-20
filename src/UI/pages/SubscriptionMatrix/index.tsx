import { useState } from "react";
import { Spin, Popconfirm, Tooltip } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined, DragOutlined } from "@ant-design/icons";
import { Button } from "../../components/CustomAntdComponents/Button";
import { PricingPlanModal } from "./components/PricingPlanModal";
import { FeatureModal } from "./components/FeatureModal";
import {
  usePricingPlans,
  useDeletePricingPlan,
  useUpdatePricingPlanFeatures,
  useDeleteFeature,
} from "../../../api/services/pricing-plan.hooks";
import type {
  PricingPlan,
  Feature,
  PricingPlanWithFeatures,
} from "../../../api/services/pricing-plan.type";
import styles from "./SubscriptionMatrix.module.css";

const SubscriptionMatrix: React.FC = () => {
  const { data: pricingPlansData, isLoading } = usePricingPlans();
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

  const handleEditFeature = (feature: Feature) => {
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
          <table className={styles.matrixTable}>
            <thead>
              <tr>
                <th className={styles.featureHeaderCell}>Features</th>
                {sortedPlans.map((planData) => (
                  <th key={planData.plan.id} className={styles.planHeaderCell}>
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
                      <div className={styles.planActions}>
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
                            <Button
                              size="small"
                              danger
                              icon={<DeleteOutlined />}
                            />
                          </Tooltip>
                        </Popconfirm>
                      </div>
                    </div>
                  </th>
                ))}
                <th className={styles.planHeaderCell}>
                  <div
                    className={styles.addButton}
                    onClick={handleCreatePlan}
                    role="button"
                    tabIndex={0}
                  >
                    <PlusOutlined />
                    <span>Add Plan</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedFeatures.map((feature) => (
                <tr key={feature.feature_key}>
                  <td className={styles.featureHeaderCell}>
                    <div className={styles.featureRowActions}>
                      <div className={styles.featureInfo}>
                        <div>{feature.feature_title}</div>
                        {feature.feature_description && (
                          <div className={styles.featureDescription}>
                            {feature.feature_description}
                          </div>
                        )}
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <Tooltip title="Edit Feature">
                          <Button
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => handleEditFeature(feature)}
                          />
                        </Tooltip>
                        <Popconfirm
                          title="Delete Feature"
                          description="Are you sure? This will remove the feature from all plans."
                          onConfirm={() => handleDeleteFeature(feature.feature_key)}
                          okText="Yes"
                          cancelText="No"
                        >
                          <Tooltip title="Delete Feature">
                            <Button
                              size="small"
                              danger
                              icon={<DeleteOutlined />}
                            />
                          </Tooltip>
                        </Popconfirm>
                      </div>
                    </div>
                  </td>
                  {sortedPlans.map((planData) => {
                    const featureValue = planData.feature_list?.find(
                      (f) => f.feature_key === feature.feature_key
                    );
                    const isEditing =
                      editingCell?.planId === planData.plan.id &&
                      editingCell?.featureId === feature.id;

                    return (
                      <td
                        key={`${planData.plan.id}-${feature.feature_key}`}
                        className={styles.featureCell}
                        onClick={() =>
                          !isEditing &&
                          handleCellClick(
                            planData.plan.id,
                            feature.id,
                            featureValue?.value || ""
                          )
                        }
                      >
                        {isEditing ? (
                          <input
                            type="text"
                            className={styles.editInput}
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onBlur={() => handleCellSave(planData.plan.id, feature.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleCellSave(planData.plan.id, feature.id);
                              } else if (e.key === "Escape") {
                                handleCellCancel();
                              }
                            }}
                            autoFocus
                          />
                        ) : (
                          <div className={styles.featureCellContent}>
                            <span className={styles.featureValue}>
                              {featureValue?.value || "-"}
                            </span>
                          </div>
                        )}
                      </td>
                    );
                  })}
                  <td></td>
                </tr>
              ))}
              <tr>
                <td colSpan={sortedPlans.length + 2}>
                  <div
                    className={styles.addButton}
                    onClick={handleCreateFeature}
                    role="button"
                    tabIndex={0}
                  >
                    <PlusOutlined />
                    <span>Add Feature</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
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


import { useState, useMemo, useEffect } from "react";
import { Spin, Tooltip, Space, Table } from "antd";
import {
  PlusOutlined,
  CheckCircleOutlined,
  FontSizeOutlined,
  NumberOutlined,
  DashboardOutlined,
} from "@ant-design/icons";
import type { ColumnType } from "antd/es/table";
import type { DragEndEvent, UniqueIdentifier } from "@dnd-kit/core";
import {
  closestCenter,
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Button } from "../../components/CustomAntdComponents/Button";
import { PricingPlanModal } from "./components/PricingPlanModal";
import { FeatureModal } from "./components/FeatureModal";
import { BooleanValue } from "../Subscriptions/components/BooleanValue";
import { NumberValue } from "../Subscriptions/components/NumberValue";
import {
  DraggableTableHeaderCell,
  DraggableTableBodyCell,
  DragIndexContext,
} from "./components/DraggableTableHeader";
import { DraggableTableRow } from "./components/DraggableTableRow";
import { DragHandle } from "./components/DragHandle";
import { SettingsHexButton } from "./components/SettingsHexButton";
import {
  usePricingPlans,
  useUpdatePricingPlanFeatures,
  useFeatures,
  useUpdatePricingPlanPosition,
  useUpdateFeatureOrder,
} from "../../../api/services/pricing-plan.hooks";
import type {
  PricingPlan,
  Feature,
  PricingPlanFeature,
} from "../../../api/services/pricing-plan.type";
import styles from "./SubscriptionMatrix.module.css";

const SubscriptionMatrix: React.FC = () => {
  const { data: pricingPlansData, isLoading } = usePricingPlans();
  useFeatures(); // Keep for cache priming
  const updateFeaturesMutation = useUpdatePricingPlanFeatures();
  const updatePlanPositionMutation = useUpdatePricingPlanPosition();
  const updateFeatureOrderMutation = useUpdateFeatureOrder();

  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [featureModalOpen, setFeatureModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);
  const [dragIndex, setDragIndex] = useState<{
    active: UniqueIdentifier;
    over: UniqueIdentifier | undefined;
    direction?: "left" | "right";
  }>({ active: -1, over: -1 });

  // Sort pricing plans by position
  const [sortedPlans, setSortedPlans] = useState(
    pricingPlansData
      ? [...pricingPlansData].sort((a, b) => a.plan.position - b.plan.position)
      : [],
  );

  // Update sorted plans when data changes
  useEffect(() => {
    if (pricingPlansData) {
      console.log(
        "[useEffect pricingPlansData] Received new data from server:",
      );
      pricingPlansData.forEach((pd) => {
        console.log(`  Plan "${pd.plan.name}" (id: ${pd.plan.id}):`);
        pd.feature_list?.forEach((f, idx) => {
          console.log(
            `    [${idx}] order: ${f.order}, id: ${f.id}, key: "${f.feature_key}", title: "${f.feature_title}", value: "${f.value}"`,
          );
        });
      });
      setSortedPlans(
        [...pricingPlansData].sort((a, b) => a.plan.position - b.plan.position),
      );
    }
  }, [pricingPlansData]);

  // Extract unique features from all plans and sort by order
  const allFeatures =
    sortedPlans.length > 0 && sortedPlans[0].feature_list
      ? sortedPlans[0].feature_list
      : [];
  const [sortedFeatures, setSortedFeatures] = useState(
    [...allFeatures].sort((a, b) => a.order - b.order),
  );

  // Update sorted features when data changes
  useEffect(() => {
    if (sortedPlans.length > 0 && sortedPlans[0].feature_list) {
      const sorted = [...sortedPlans[0].feature_list].sort(
        (a, b) => a.order - b.order,
      );
      console.log(
        "[SubscriptionMatrix] sortedFeatures by order:",
        sorted.map((f, i) => `[${i}] order=${f.order} key="${f.feature_key}"`),
      );
      setSortedFeatures(sorted);
    }
  }, [sortedPlans]);

  // Get feature type, fallback to "text" if empty
  const getFeatureType = (type: string): string => type || "text";

  const handleCreatePlan = () => {
    setSelectedPlan(null);
    setPlanModalOpen(true);
  };

  const handleEditPlan = (plan: PricingPlan) => {
    setSelectedPlan(plan);
    setPlanModalOpen(true);
  };

  const handleCreateFeature = () => {
    setSelectedFeature(null);
    setFeatureModalOpen(true);
  };

  const handleEditFeature = (feature: PricingPlanFeature) => {
    const featureData: Feature = {
      id: feature.feature_key || String(feature.id),
      key: feature.feature_key || String(feature.id),
      name: feature.feature_title,
      description: feature.feature_description,
      category: feature.category || "",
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

  const handleCellSave = async (
    planId: number,
    featureId: number,
    newValue: string,
  ) => {
    const plan = sortedPlans.find((p) => p.plan.id === planId);
    if (!plan || !plan.feature_list) return;

    // Save previous state for rollback
    const previousPlans = [...sortedPlans];

    // Optimistically update local state
    const updatedPlans = sortedPlans.map((p) => {
      if (p.plan.id === planId && p.feature_list) {
        return {
          ...p,
          feature_list: p.feature_list.map((f) =>
            f.id === featureId ? { ...f, value: newValue } : f,
          ),
        };
      }
      return p;
    });
    setSortedPlans(updatedPlans);

    const updatedFeaturesForApi = plan.feature_list.map((f) => ({
      id: f.id,
      value: f.id === featureId ? newValue : f.value,
    }));

    try {
      await updateFeaturesMutation.mutateAsync({
        id: planId,
        data: { feature_list: updatedFeaturesForApi },
      });
    } catch (error) {
      // Revert on error
      setSortedPlans(previousPlans);
    }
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
      case "quota":
        return <NumberOutlined style={{ color: "#1890ff" }} />;
      case "limit":
        return <DashboardOutlined style={{ color: "#fa8c16" }} />;
      case "text":
        return <FontSizeOutlined style={{ color: "#722ed1" }} />;
      default:
        return null;
    }
  };

  // Get feature type label
  const getFeatureTypeLabel = (type: string) => {
    switch (type) {
      case "boolean":
        return "Boolean (Да/Нет)";
      case "quota":
        return "Quota (Числовое / Unlimited)";
      case "limit":
        return "Limit (Числовое / Unlimited)";
      case "text":
        return "Text";
      default:
        return "Unknown";
    }
  };

  // Sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 1,
      },
    }),
  );

  // Handle drag end for both columns and rows
  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    console.log("=== Drag End ===");
    console.log("Active ID:", active.id);
    console.log("Over ID:", over?.id);
    console.log("Active data:", active.data.current);

    if (!over || active.id === over.id) {
      console.log("No valid drop target");
      return;
    }

    const activeType = active.data.current?.type as
      | "row"
      | "column"
      | undefined;
    console.log("Active type:", activeType);

    if (activeType === "row") {
      // Handle feature row drag — use order as ID
      const activeOrder = Number(String(active.id).replace("feature-", ""));
      const overOrder = Number(String(over.id).replace("feature-", ""));

      console.log("Feature orders - active:", activeOrder, "over:", overOrder);
      console.log(
        "All feature orders:",
        sortedFeatures.map((f) => f.order),
      );

      const activeIndex = sortedFeatures.findIndex(
        (f) => f.order === activeOrder,
      );
      const overIndex = sortedFeatures.findIndex((f) => f.order === overOrder);

      console.log("Indices - active:", activeIndex, "over:", overIndex);

      if (activeIndex === -1 || overIndex === -1) {
        console.log("Invalid indices, aborting");
        return;
      }

      const previousFeatures = [...sortedFeatures];
      const newFeatures = arrayMove(sortedFeatures, activeIndex, overIndex);
      setSortedFeatures(newFeatures);

      const activeFeature = previousFeatures[activeIndex];

      try {
        await updateFeatureOrderMutation.mutateAsync({
          key: activeFeature.feature_key || String(activeFeature.id),
          data: { order: overIndex },
        });
      } catch (error) {
        console.error("Failed to update feature order:", error);
        // Revert on error
        setSortedFeatures(previousFeatures);
      }
    }

    if (activeType === "column") {
      // Handle plan column drag
      const activeId = Number(String(active.id).replace("plan-", ""));
      const overId = Number(String(over.id).replace("plan-", ""));

      const activeIndex = sortedPlans.findIndex((p) => p.plan.id === activeId);
      const overIndex = sortedPlans.findIndex((p) => p.plan.id === overId);

      if (activeIndex === -1 || overIndex === -1) {
        return;
      }

      const previousPlans = [...sortedPlans];
      const newPlans = arrayMove(sortedPlans, activeIndex, overIndex);
      setSortedPlans(newPlans);

      const activePlan = sortedPlans[activeIndex];

      try {
        await updatePlanPositionMutation.mutateAsync({
          id: activePlan.plan.id,
          data: { position: overIndex },
        });
      } catch (error) {
        console.error("Failed to update plan position:", error);
        // Revert on error
        setSortedPlans(previousPlans);
      }
    }

    setDragIndex({ active: -1, over: -1 });
  };

  // Generate table columns dynamically
  const columns = useMemo<ColumnType<PricingPlanFeature>[]>(() => {
    const cols: ColumnType<PricingPlanFeature>[] = [
      {
        title: "",
        key: "drag",
        width: 64,
        fixed: "left",
        render: () => <DragHandle />,
      },
      {
        title: "Features",
        dataIndex: "feature_title",
        key: "feature",
        fixed: "left",
        width: 250,
        onHeaderCell: () => ({ id: "feature" }),
        onCell: () => ({ id: "feature" }),
        render: (text: string, record: PricingPlanFeature) => {
          const featureType = getFeatureType(record.type);
          return (
            <div className={styles.featureRowActions}>
              <div className={styles.featureInfo}>
                <div
                  style={{
                    fontWeight: 600,
                    color: "#414651",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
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
              <SettingsHexButton
                ariaLabel="Feature settings"
                onClick={() => handleEditFeature(record)}
              />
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
              {formatPrice(planData.plan.price)} /{" "}
              {formatDuration(planData.plan.duration)}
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
            <div style={{ marginTop: 8 }}>
              <SettingsHexButton
                ariaLabel="Pricing plan settings"
                onClick={() => handleEditPlan(planData.plan)}
              />
            </div>
          </div>
        ),
        dataIndex: `plan_${planData.plan.id}`,
        key: `plan-${planData.plan.id}`,
        align: "center",
        width: 180,
        onHeaderCell: () => ({ "data-plan-id": planData.plan.id }) as any,
        onCell: () => ({ id: `plan-${planData.plan.id}` }),
        render: (_: unknown, record: PricingPlanFeature) => {
          const featureValue = planData.feature_list?.find(
            (f) => f.order === record.order,
          );
          const featureType = getFeatureType(record.type);
          const targetId = featureValue?.id ?? record.id;
          const rawValue = featureValue?.value || "";

          const handleChange = (newValue: string) => {
            handleCellSave(planData.plan.id, targetId, newValue);
          };

          if (featureType === "boolean") {
            const boolVal = rawValue.toLowerCase() === "true";
            return (
              <BooleanValue
                value={boolVal}
                isEditable={true}
                onChange={(val) => handleChange(String(val))}
              />
            );
          }

          if (featureType === "quota" || featureType === "limit") {
            const isUnlimited = rawValue.toLowerCase() === "unlimited";
            const numVal = isUnlimited ? null : Number(rawValue) || 0;
            return (
              <NumberValue
                value={numVal}
                isEditable={true}
                onChange={handleChange}
              />
            );
          }

          // text fallback
          return (
            <span style={{ fontWeight: 500, color: "#414651" }}>
              {rawValue || "—"}
            </span>
          );
        },
      });
    });

    return cols;
  }, [sortedPlans]);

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
        <Space size={12}>
          <Button onClick={handleCreateFeature} icon={<PlusOutlined />}>
            Add Feature
          </Button>
          <Button
            type="primary"
            onClick={handleCreatePlan}
            icon={<PlusOutlined />}
          >
            Add Pricing Plan
          </Button>
        </Space>
      </div>

      {sortedPlans.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyStateTitle}>No Pricing Plans Yet</div>
          <div className={styles.emptyStateDescription}>
            Create your first pricing plan to get started
          </div>
          <Button
            type="primary"
            onClick={handleCreatePlan}
            icon={<PlusOutlined />}
          >
            Create Pricing Plan
          </Button>
        </div>
      ) : (
        <div className={styles.matrixWrapper}>
          <DndContext
            sensors={sensors}
            onDragStart={(event) => {
              console.log("=== Drag Start ===");
              console.log("Active ID:", event.active.id);
              console.log("Active data:", event.active.data.current);
            }}
            onDragEnd={handleDragEnd}
            collisionDetection={closestCenter}
          >
            <SortableContext
              items={sortedPlans.map((p) => `plan-${p.plan.id}`)}
              strategy={horizontalListSortingStrategy}
            >
              <DragIndexContext.Provider value={dragIndex}>
                <SortableContext
                  items={sortedFeatures.map((f) => `feature-${f.order}`)}
                  strategy={verticalListSortingStrategy}
                >
                  <Table
                    bordered
                    dataSource={sortedFeatures}
                    columns={columns}
                    rowKey={(record) => `${record.order}`}
                    pagination={false}
                    scroll={{ x: "max-content", y: "calc(100vh - 400px)" }}
                    components={{
                      header: { cell: DraggableTableHeaderCell },
                      body: {
                        cell: DraggableTableBodyCell,
                        row: DraggableTableRow,
                      },
                    }}
                  />
                </SortableContext>
              </DragIndexContext.Provider>
            </SortableContext>
            <DragOverlay>
              {dragIndex.active !== -1 && (
                <th
                  style={{
                    backgroundColor: "#f0f0f0",
                    padding: 16,
                    borderRadius: 4,
                    opacity: 0.8,
                  }}
                >
                  {
                    columns.find((col) => col.key === dragIndex.active)
                      ?.title as React.ReactNode
                  }
                </th>
              )}
            </DragOverlay>
          </DndContext>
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
        nextOrder={
          sortedFeatures.length === 0
            ? 1
            : Math.max(...sortedFeatures.map((f) => f.order)) + 1
        }
      />
    </div>
  );
};

export default SubscriptionMatrix;

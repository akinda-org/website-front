import { useState, useMemo } from "react";
import { Spin, Popconfirm, Tooltip, Space } from "antd";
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
import { Table } from "../../components/CustomAntdComponents/Table";
import { PricingPlanModal } from "./components/PricingPlanModal";
import { FeatureModal } from "./components/FeatureModal";
import { InlineEditCell } from "./components/InlineEditCell";
import { FeatureValueDisplay } from "./components/FeatureValueDisplay";
import {
  DraggableTableHeaderCell,
  DraggableTableBodyCell,
  DragIndexContext,
} from "./components/DraggableTableHeader";
import { DraggableTableRow } from "./components/DraggableTableRow";
import { DragHandle } from "./components/DragHandle";
import {
  usePricingPlans,
  useDeletePricingPlan,
  useUpdatePricingPlanFeatures,
  useDeleteFeature,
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
  const { data: featuresData } = useFeatures();
  const deletePlanMutation = useDeletePricingPlan();
  const deleteFeatureMutation = useDeleteFeature();
  const updateFeaturesMutation = useUpdatePricingPlanFeatures();
  const updatePlanPositionMutation = useUpdatePricingPlanPosition();
  const updateFeatureOrderMutation = useUpdateFeatureOrder();

  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [featureModalOpen, setFeatureModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);
  const [editingCell, setEditingCell] = useState<{
    planId: number;
    featureId: number;
  } | null>(null);
  const [editValue, setEditValue] = useState("");
  const [dragIndex, setDragIndex] = useState<{
    active: UniqueIdentifier;
    over: UniqueIdentifier | undefined;
    direction?: "left" | "right";
  }>({ active: -1, over: -1 });

  // Sort pricing plans by position
  const [sortedPlans, setSortedPlans] = useState(
    pricingPlansData
      ? [...pricingPlansData].sort((a, b) => a.plan.position - b.plan.position)
      : []
  );

  // Update sorted plans when data changes
  useMemo(() => {
    if (pricingPlansData) {
      setSortedPlans([...pricingPlansData].sort((a, b) => a.plan.position - b.plan.position));
    }
  }, [pricingPlansData]);

  // Extract unique features from all plans and sort by order
  const allFeatures = sortedPlans.length > 0 && sortedPlans[0].feature_list 
    ? sortedPlans[0].feature_list 
    : [];
  const [sortedFeatures, setSortedFeatures] = useState(
    [...allFeatures].sort((a, b) => a.order - b.order)
  );

  // Update sorted features when data changes
  useMemo(() => {
    if (sortedPlans.length > 0 && sortedPlans[0].feature_list) {
      setSortedFeatures([...sortedPlans[0].feature_list].sort((a, b) => a.order - b.order));
    }
  }, [sortedPlans]);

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

  // Sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 1,
      },
    })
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

    const activeType = active.data.current?.type as "row" | "column" | undefined;
    console.log("Active type:", activeType);

    if (activeType === "row") {
      // Handle feature row drag
      const activeId = String(active.id).replace("feature-", "");
      const overId = String(over.id).replace("feature-", "");
      
      console.log("Feature IDs - active:", activeId, "over:", overId);
      console.log("All feature keys:", sortedFeatures.map(f => f.feature_key));
      
      const activeIndex = sortedFeatures.findIndex(
        (f) => f.feature_key === activeId
      );
      const overIndex = sortedFeatures.findIndex(
        (f) => f.feature_key === overId
      );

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
          key: activeFeature.feature_key,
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
      
      const activeIndex = sortedPlans.findIndex(
        (p) => p.plan.id === activeId
      );
      const overIndex = sortedPlans.findIndex(
        (p) => p.plan.id === overId
      );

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
        key: `plan-${planData.plan.id}`,
        align: "center",
        width: 180,
        onHeaderCell: () => ({ "data-plan-id": planData.plan.id } as any),
        onCell: () => ({ id: `plan-${planData.plan.id}` }),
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
      onHeaderCell: () => ({ id: "add_plan" }),
      onCell: () => ({ id: "add_plan" }),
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
                  items={sortedFeatures.map((f) => `feature-${f.feature_key}`)}
                  strategy={verticalListSortingStrategy}
                >
                  <Table
                    bordered
                    dataSource={sortedFeatures}
                    columns={columns}
                    rowKey={(record) => record.feature_key}
                    pagination={false}
                    scroll={{ x: "max-content", y: "calc(100vh - 400px)" }}
                    components={{
                      header: { cell: DraggableTableHeaderCell },
                      body: { cell: DraggableTableBodyCell, row: DraggableTableRow },
                    }}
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
                  {columns.find((col) => col.key === dragIndex.active)?.title as React.ReactNode}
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
      />
    </div>
  );
};

export default SubscriptionMatrix;


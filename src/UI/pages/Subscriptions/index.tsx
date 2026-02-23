import { Divider, Flex, Spin, Tooltip } from "antd"
import { useNavigate } from "react-router-dom"
import { PageTitle } from "../../components/PageTitle/PageTitle"
import Plan from "./components/Plan"
import styles from "./index.module.css"
import { HelpCircleIcon, CheckCircleIcon } from "../../../assets/icons"
import BooleanValue from "./components/BooleanValue"
import NumberValue from "./components/NumberValue"
import { usePricingPlans } from "../../../api/services/pricing-plan.hooks"
import type { PricingPlanFeature } from "../../../api/services/pricing-plan.type"
import { useMemo } from "react"
import { PathGenerators } from "../../../router/paths"
import { UserSubscriptionInfo } from "./components/UserSubscriptionInfo"

function Subscriptions() {
    const navigate = useNavigate()
    const { data: pricingPlansData, isLoading } = usePricingPlans()

    // Sort plans by position and filter only activated plans
    const sortedPlans = useMemo(() => {
        if (!pricingPlansData) return []
        return [...pricingPlansData]
            .filter(planData => planData.plan.activated)
            .sort((a, b) => a.plan.position - b.plan.position)
    }, [pricingPlansData])

    // Extract unique features from all plans and sort by order
    const sortedFeatures = useMemo(() => {
        if (sortedPlans.length === 0) return []
        const firstPlan = sortedPlans[0]
        if (!firstPlan.feature_list) return []
        return [...firstPlan.feature_list].sort((a, b) => a.order - b.order)
    }, [sortedPlans])

    // Group features by category (if needed) - for now we'll use all features
    const featuresByCategory = useMemo(() => {
        const categoryMap: Record<string, PricingPlanFeature[]> = {}
        sortedFeatures.forEach(feature => {
            // Extract category from feature_description or use default
            const category = "Shariah Compliance" // Default category for now
            if (!categoryMap[category]) {
                categoryMap[category] = []
            }
            categoryMap[category].push(feature)
        })
        return categoryMap
    }, [sortedFeatures])

    // Find current activated plan (must be before conditional returns)
    const currentActivatedPlan = useMemo(() => {
        if (sortedPlans.length === 0) return undefined
        return sortedPlans.find(planData => planData.plan.user_activated === true)
    }, [sortedPlans])

    // Helper function to get full feature for a plan
    const getFeature = (planId: number, featureKey: string): PricingPlanFeature | null => {
        const planData = sortedPlans.find(p => p.plan.id === planId)
        if (!planData || !planData.feature_list) return null
        const feature = planData.feature_list.find(f => f.feature_key === featureKey)
        return feature || null
    }

    // Helper function to get feature value for a plan
    const getFeatureValue = (planId: number, featureKey: string): string | null => {
        const planData = sortedPlans.find(p => p.plan.id === planId)
        if (!planData || !planData.feature_list) return null
        const feature = planData.feature_list.find(f => f.feature_key === featureKey)
        return feature?.value || null
    }

    // Helper function to parse feature value
    const parseFeatureValue = (value: string | null, featureType?: string, featureKey?: string): { type: "boolean" | "number" | "text", parsed: boolean | number | null } => {
        if (!value || value === "-" || value === "") {
            return { type: "number", parsed: null }
        }

        // PRIORITY 1: Check API type first
        if (featureType === "boolean") {
            if (value.toLowerCase() === "true" || value === "1") {
                return { type: "boolean", parsed: true }
            }
            if (value.toLowerCase() === "false" || value === "0") {
                return { type: "boolean", parsed: false }
            }
            // If boolean type but value is not parseable, show as text
            return { type: "text", parsed: null }
        }

        if (featureType === "quota" || featureType === "limit") {
            if (value.toLowerCase() === "unlimited") {
                return { type: "number", parsed: null }
            }
            const numValue = Number(value)
            if (!isNaN(numValue)) {
                return { type: "number", parsed: numValue }
            }
            // If quota/limit type but value is not a number, show as text
            return { type: "text", parsed: null }
        }

        // PRIORITY 2: Fallback to auto-detection if no API type or unknown type
        if (value.toLowerCase() === "true" || value.toLowerCase() === "yes") {
            return { type: "boolean", parsed: true }
        }
        if (value.toLowerCase() === "false" || value.toLowerCase() === "no") {
            return { type: "boolean", parsed: false }
        }
        if (value.toLowerCase() === "unlimited") {
            return { type: "number", parsed: null }
        }
        const numValue = Number(value)
        if (!isNaN(numValue)) {
            return { type: "number", parsed: numValue }
        }
        
        return { type: "text", parsed: null }
    }


    if (isLoading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
                <Spin size="large" />
            </div>
        )
    }

    if (sortedPlans.length === 0) {
        return (
            <div>
                <PageTitle withoutMb>Subscription Plans</PageTitle>
                <Divider />
                <div style={{ textAlign: "center", padding: "48px", color: "#717680" }}>
                    <div style={{ fontSize: "16px", fontWeight: 600, color: "#414651", marginBottom: "8px" }}>
                        No Pricing Plans Available
                    </div>
                    <div style={{ fontSize: "14px" }}>
                        Please create pricing plans in the Subscription Matrix
                    </div>
                </div>
            </div>
        )
    }

    const plansCount = sortedPlans.length
    const gridColumns = `300px repeat(${plansCount}, 1fr)`

    // Helper function to get button text based on plan status
    const getButtonText = (planData: typeof sortedPlans[0]): string => {
        if (planData.plan.user_activated) {
            return "Current Plan"
        }
        
        if (!currentActivatedPlan) {
            return "Get started"
        }

        const currentPrice = currentActivatedPlan.plan.price
        const planPrice = planData.plan.price

        if (planPrice > currentPrice) {
            return "Upgrade"
        } else if (planPrice < currentPrice) {
            return "Downgrade"
        }

        return "Get started"
    }

    return <div>
        <Flex align="center" justify="space-between">
            <PageTitle withoutMb>Subscription Plans</PageTitle>
        </Flex>
        <UserSubscriptionInfo/>
        <Divider />
        <div 
            className={styles.subscriptionPlans}
            style={{ gridTemplateColumns: gridColumns }}
        >
            <div></div>
            {sortedPlans.map((planData) => {
                const period = planData.plan.duration === 30 ? "monthly" : 
                              planData.plan.duration === 365 ? "yearly" : "monthly"
                const buttonText = getButtonText(planData)
                const isCurrentPlan = planData.plan.user_activated === true
                
                return (
                    <Plan
                        name={planData.plan.name}
                        key={planData.plan.id}
                        price={planData.plan.price}
                        period={period}
                        buttonText={buttonText}
                        isCurrentPlan={isCurrentPlan}
                        onButtonClick={() => {
                            if (!isCurrentPlan) {
                                navigate(PathGenerators.PAYMENT_DETAILS(planData.plan.id))
                            }
                        }}
                    />
                )
            })}
        </div>
        {Object.entries(featuresByCategory).map(([category, features]) => (
            <div key={category} className={styles.sections}>
                <div className={styles.section}>
                    <div className={styles.sectionTitle}>
                        {category}
                    </div>
                    <div className={styles.sectionRows}>
                        {features.map((feature) => (
                            <div 
                                key={feature.feature_key} 
                                className={styles.sectionRow}
                                style={{ gridTemplateColumns: gridColumns }}
                            >
                                <div className={styles.sectionRowTitle}>
                                    {feature.feature_title} <Tooltip title={feature.feature_description}> <HelpCircleIcon /></Tooltip>
                                </div>
                                {sortedPlans.map((planData) => {
                                    const featureData = getFeature(planData.plan.id, feature.feature_key)
                                    const featureValue = featureData?.value || null
                                    const parsed = parseFeatureValue(featureValue, featureData?.type, feature.feature_key)
                                    
                                    return (
                                        <div key={planData.plan.id} className={styles.value}>
                                            {parsed.type === "boolean" ? (
                                                <BooleanValue 
                                                    isEditable={false} 
                                                    value={parsed.parsed as boolean} 
                                                />
                                            ) : parsed.type === "number" ?  (
                                                <NumberValue 
                                                    isEditable={false} 
                                                    value={parsed.parsed as number | null} 
                                                />
                                            ) : (
                                                <span style={{ color: '#E53935', fontWeight: 500 }}>
                                                    {featureValue || "-"}
                                                </span>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        ))}
        <div 
            className={styles.getStartedButtons}
            style={{ gridTemplateColumns: gridColumns }}
        >
            <div></div>
            {sortedPlans.map((planData) => {
                const buttonText = getButtonText(planData)
                const isCurrentPlan = planData.plan.user_activated === true
                
                // Determine button class based on text
                const getButtonClassName = () => {
                    if (buttonText === "Current Plan") {
                        return `${styles.getStartedButton} ${styles.currentPlan}`
                    } else if (buttonText === "Downgrade") {
                        return `${styles.getStartedButton} ${styles.downgrade}`
                    } else if (buttonText === "Upgrade") {
                        return `${styles.getStartedButton} ${styles.upgrade}`
                    }
                    return styles.getStartedButton
                }
                
                return (
                    <button
                        key={planData.plan.id}
                        onClick={() => {
                            if (!isCurrentPlan) {
                                navigate(PathGenerators.PAYMENT_DETAILS(planData.plan.id))
                            }
                        }}
                        className={getButtonClassName()}
                        disabled={isCurrentPlan}
                    >
                        {buttonText === "Current Plan" && <CheckCircleIcon style={{ marginRight: "8px" }} />}
                        {buttonText}
                    </button>
                )
            })}
        </div>
    </div>
}

export default Subscriptions
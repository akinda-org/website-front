export const featureTypes = [
  { value: "boolean", label: "Boolean (Yes/No)" },
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "limit", label: "Limit" },
];

export const featureCategories = [
  { value: "core", label: "Core Features" },
  { value: "analytics", label: "Analytics" },
  { value: "support", label: "Support" },
  { value: "api", label: "API Access" },
  { value: "storage", label: "Storage" },
  { value: "other", label: "Other" },
];

export const booleanOptions = [
  { value: "Yes", label: "Yes" },
  { value: "No", label: "No" },
  { value: "true", label: "True" },
  { value: "false", label: "False" },
  { value: "✓", label: "✓ (Checkmark)" },
  { value: "✗", label: "✗ (Cross)" },
];

// Type names mapping from numeric to string
export const featureTypeNames = ["text", "boolean", "number", "limit"];

// Helper function to get feature type name
export const getFeatureTypeName = (type: number): string => {
  return featureTypeNames[type] || "text";
};


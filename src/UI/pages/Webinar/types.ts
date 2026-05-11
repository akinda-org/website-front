export type Webinar = {
  id: number | string;
  title: string;
  category: string;
  image: string;
  status: string;
  createdAt: string;
  duration?: string;
  attendees?: number;
};

export type WebinarCategoryLabelKey =
  | "viewAll"
  | "financeFundamentals"
  | "stockScreening"
  | "strategies"
  | "instruments"
  | "riskManagement"
  | "caseStudies";

export type Category = {
  id: string;
  /** Sent to the webinars API as `category` (English). */
  name: string;
  labelKey: WebinarCategoryLabelKey;
};

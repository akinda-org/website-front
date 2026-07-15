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
  | "weeklyMarketUpdate"
  | "guestSpeaker"
  | "newUpdates"
  | "akindaTeam";

export type Category = {
  id: string;
  /** Sent to the webinars API as `category` (English). */
  name: string;
  labelKey: WebinarCategoryLabelKey;
};

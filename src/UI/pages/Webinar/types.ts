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

export type Category = {
  id: string;
  name: string;
};

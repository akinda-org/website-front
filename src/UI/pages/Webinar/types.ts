export type Webinar = {
  id: string;
  title: string;
  category: string;
  image: string;
  status: string;
  createdAt: string;
  duration?: string;
  attendees?: number;
  body?: string;
  url?: string;
};

export type Category = {
  id: string;
  name: string;
};

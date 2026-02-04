import {
  BellIcon,
  BookOpenIcon,
  BriefCaseIcon,
  CheckVerifiedIcon,
  CreditCardIcon,
  HelpCircleIcon,
  UserIcon,
} from "../../../../assets/icons";
import { Paths } from "../../../../router/paths";

export const PersonalInfoMenuItem = {
  icon: <UserIcon />,
  label: "Personal info",
  path: Paths.PERSONAL_INFO,
};

export const MySubscriptionMenuItem = {
  icon: <CheckVerifiedIcon />,
  label: "My subscription",
  path: Paths.SUBSCRIPTIONS,
};

export const NotificationSettingsMenuItem = {
  icon: <BellIcon />,
  label: "Notification settings",
  path: Paths.NOTIFICATIONS_SETTINGS,
};

export const MyTicketsMenuItem = {
  icon: <HelpCircleIcon />,
  label: "My Tickets",
  path: Paths.SUPPORT_TICKETS,
};

export const MyCoursesMenuItem = {
  icon: <BookOpenIcon />,
  label: "My Courses",
  path: Paths.ACADEMY,
};

export const MyPortfolioMenuItem = {
  icon: <BriefCaseIcon />,
  label: "My Portfolio",
  path: Paths.PORTFOLIOS,
};

export const MyCardsMenuItem = {
  icon: <CreditCardIcon />,
  label: "My Cards",
  path: Paths.MY_CARDS,
};

export const MenuItems = {
  "super-admin": {
    PersonalInfoMenuItem,
    NotificationSettingsMenuItem,
    MyCardsMenuItem,
  },
  user: {
    PersonalInfoMenuItem,
    MyPortfolioMenuItem,
    MyCardsMenuItem,
  },
  unauthorized: {},
};

export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";

export type CourseLanguage = "English" | "Uzbek";

export type CourseTitleKey =
  | "howToUseAkinda"
  | "muslimInvesting"
  | "halalStockInvesting"
  | "moreComingSoon"
  | "investingPro1"
  | "investingPro2";

export type Lesson = {
  id: string;
  title: string;
  completed?: boolean;
};

export type CourseSection = {
  id: string;
  title: string;
  lessons: Lesson[];
};

export type InstructorStats = {
  rating: number;
  reviews: number;
  students: number;
  courses: number;
};

export type AcademyCourse = {
  id: number;
  level: CourseLevel;
  title: string;
  titleKey: CourseTitleKey;
  shortDescription: string;
  description: string[];
  image: string;
  videoPoster: string;
  author: string;
  authorImage?: string;
  authorTitle: string;
  rating: number;
  lastUpdated: string;
  language: CourseLanguage;
  price: number;
  planName: string;
  whatYouLearn: string[];
  requirements: string[];
  sections: CourseSection[];
  instructor: InstructorStats;
  instructorBio: string[];
  comingSoon?: boolean;
};

export const courseLevels: CourseLevel[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
];

const DEFAULT_AUTHOR = "Nurmuhammad Ismoilov";

export const COURSE_TOPIC_COUNT = 11;

const courseTopicTitles = [
  "Introduction to the Course",
  "Why Be Involved In The Markets",
  "What Is A Stock?",
  "What Is A Market?",
  "Orders and Prices",
  "Reading The Order Book",
  "Halal Screening Basics",
  "Building Your Portfolio",
  "Risk Management Essentials",
  "Technical Analysis Overview",
  "Next Steps & Action Plan",
];

function buildCourseSections(courseId: number): CourseSection[] {
  return [
    {
      id: `topics-${courseId}`,
      title: "Course topics",
      lessons: courseTopicTitles.map((title, index) => ({
        id: `${courseId}-t${index + 1}`,
        title,
      })),
    },
  ];
}

const sampleWhatYouLearn: string[] = [
  "Completely understand how the stock market works.",
  "Know the history of the Stock Market and it's Evolution.",
  "Understand the impact of major economic events on stock prices.",
  "Explore the role of technology in modern trading practices.",
  "Learn about different types of investment strategies and their risks.",
  "Know the process that a company goes through to become a Publicly Traded Company.",
  "Analyze the significance of behavioral finance in stock market trends.",
  "Master Technical Analysis: Candlestick Patterns, Chart Patterns, Volume and Technical Indicators.",
];

const sampleRequirements: string[] = [
  "A Curious Mind Open to New Ideas",
  "A Willingness to Embrace Change and Growth",
  "An Eager Attitude Towards Learning and Exploration",
  "A Passion for Understanding Market Dynamics",
  "An Enthusiasm for Continuous Improvement and Knowledge",
];

const courseDescriptions: Record<CourseTitleKey, string[]> = {
  howToUseAkinda: [
    "This course shows you how to get started with the Akinda platform—from setting up your account to exploring halal stock screening, portfolio tracking, and market insights.",
    "You'll learn where to find key features, how to read Shariah compliance data, and how to use Akinda tools to make informed halal investment decisions step by step.",
  ],
  muslimInvesting: [
    "Muslim Investing introduces the foundations of halal investing for beginners who want to grow wealth without compromising Islamic values.",
    "You'll learn core principles of Shariah-compliant finance, how to think about risk and reward, and how to start building a long-term investment mindset grounded in faith and discipline.",
  ],
  halalStockInvesting: [
    "Halal Stock Investing teaches you how to evaluate and select Shariah-compliant stocks using practical screening criteria and real-world examples.",
    "The course covers AAOIFI-based compliance checks, red flags to avoid, and how to build a halal stock watchlist you can monitor with confidence.",
  ],
  moreComingSoon: [
    "New intermediate courses are being prepared for Akinda Academy. Check back soon for in-depth lessons on halal portfolio strategy and market analysis.",
  ],
  investingPro1: [
    "Investing Pro 1 is designed for learners ready to move beyond basics into structured portfolio building and fundamental analysis.",
    "You'll explore diversification, position sizing, halal sector allocation, and how to evaluate companies using both Shariah compliance and financial strength.",
  ],
  investingPro2: [
    "Investing Pro 2 focuses on advanced tactics—risk management, portfolio rebalancing, and disciplined decision-making for experienced halal investors.",
    "You'll learn how to protect gains, manage drawdowns, and apply pro-level frameworks to grow and maintain a Shariah-compliant portfolio over time.",
  ],
};

const instructorBio: string[] = [
  "Nurmuhammad Ismoilov is the Founder & CEO of Akinda, dedicated to making halal investing accessible through technology, education, and Shariah-compliant market tools.",
  "Through Akinda Academy, he helps Muslims worldwide learn practical investing skills that align with Islamic principles and real market opportunities.",
];

const INSTRUCTOR_STATS: InstructorStats = {
  rating: 5,
  reviews: 10000,
  students: 20450,
  courses: 7,
};

const COMING_SOON_IMAGE = "/home/akinda-ai-section.png";

type CourseSeed = {
  id: number;
  level: CourseLevel;
  title: string;
  titleKey: CourseTitleKey;
  shortDescription: string;
  image: string;
  language: CourseLanguage;
  comingSoon?: boolean;
};

function buildCourse(seed: CourseSeed): AcademyCourse {
  return {
    id: seed.id,
    level: seed.level,
    title: seed.title,
    titleKey: seed.titleKey,
    shortDescription: seed.shortDescription,
    description: courseDescriptions[seed.titleKey],
    image: seed.image,
    videoPoster: seed.image,
    author: DEFAULT_AUTHOR,
    authorTitle: "Founder & CEO",
    rating: 5,
    lastUpdated: "May 14, 2024",
    language: seed.language,
    price: 94.99,
    planName: "Treyding Pro",
    whatYouLearn: sampleWhatYouLearn,
    requirements: sampleRequirements,
    sections: buildCourseSections(seed.id),
    instructor: INSTRUCTOR_STATS,
    instructorBio: instructorBio,
    comingSoon: true,
  };
}

const HALAL_INTRO =
  "Learn how to invest in halal, Shariah-compliant stocks the right way.";

const courseSeeds: CourseSeed[] = [
  // Beginner: "How to use Akinda" and "Muslim Investing", each in English & Uzbek.
  {
    id: 1,
    level: "Beginner",
    title: "How to use Akinda",
    titleKey: "howToUseAkinda",
    shortDescription:
      "A step-by-step guide to getting the most out of the Akinda app.",
    image: "/academy/how-to-use-akinda.png",
    language: "English",
  },
  {
    id: 2,
    level: "Beginner",
    title: "How to use Akinda",
    titleKey: "howToUseAkinda",
    shortDescription:
      "A step-by-step guide to getting the most out of the Akinda app.",
    image: "/academy/how-to-use-akinda.png",
    language: "Uzbek",
  },
  {
    id: 3,
    level: "Beginner",
    title: "Muslim Investing",
    titleKey: "muslimInvesting",
    shortDescription:
      "Start your investing journey with confidence and Islamic principles.",
    image: "/academy/muslim-investing.png",
    language: "English",
  },
  {
    id: 4,
    level: "Beginner",
    title: "Muslim Investing",
    titleKey: "muslimInvesting",
    shortDescription:
      "Start your investing journey with confidence and Islamic principles.",
    image: "/academy/muslim-investing.png",
    language: "Uzbek",
  },

  // Intermediate: "Halal Stock Investing" in English & Uzbek, plus coming soon.
  {
    id: 5,
    level: "Intermediate",
    title: "Halal Stock Investing",
    titleKey: "halalStockInvesting",
    shortDescription: HALAL_INTRO,
    image: "/academy/halal-stock-investing.png",
    language: "English",
  },
  {
    id: 6,
    level: "Intermediate",
    title: "Halal Stock Investing",
    titleKey: "halalStockInvesting",
    shortDescription: HALAL_INTRO,
    image: "/academy/halal-stock-investing.png",
    language: "Uzbek",
  },
  {
    id: 7,
    level: "Intermediate",
    title: "More courses coming soon",
    titleKey: "moreComingSoon",
    shortDescription: "New intermediate courses are on the way.",
    image: COMING_SOON_IMAGE,
    language: "English",
    comingSoon: true,
  },
  {
    id: 8,
    level: "Intermediate",
    title: "More courses coming soon",
    titleKey: "moreComingSoon",
    shortDescription: "New intermediate courses are on the way.",
    image: COMING_SOON_IMAGE,
    language: "Uzbek",
    comingSoon: true,
  },

  // Advanced: "Investing Pro 1" and "Investing Pro 2", each in English & Uzbek.
  {
    id: 9,
    level: "Advanced",
    title: "Investing Pro 1",
    titleKey: "investingPro1",
    shortDescription:
      "Level up with advanced portfolio and analysis strategies.",
    image: "/academy/investing-pro-1.png",
    language: "English",
  },
  {
    id: 10,
    level: "Advanced",
    title: "Investing Pro 1",
    titleKey: "investingPro1",
    shortDescription:
      "Level up with advanced portfolio and analysis strategies.",
    image: "/academy/investing-pro-1.png",
    language: "Uzbek",
  },
  {
    id: 11,
    level: "Advanced",
    title: "Investing Pro 2",
    titleKey: "investingPro2",
    shortDescription:
      "Master pro-level investing tactics and risk management.",
    image: "/academy/investing-pro-2.png",
    language: "English",
  },
  {
    id: 12,
    level: "Advanced",
    title: "Investing Pro 2",
    titleKey: "investingPro2",
    shortDescription:
      "Master pro-level investing tactics and risk management.",
    image: "/academy/investing-pro-2.png",
    language: "Uzbek",
  },
];

export const academyCourses: AcademyCourse[] = courseSeeds.map(buildCourse);

export function getCourseById(id?: string | number): AcademyCourse | undefined {
  if (id === undefined) return undefined;
  const numericId = typeof id === "string" ? Number(id) : id;
  return academyCourses.find((course) => course.id === numericId);
}

export function getCoursesByLevel(level: CourseLevel): AcademyCourse[] {
  return academyCourses.filter((course) => course.level === level);
}

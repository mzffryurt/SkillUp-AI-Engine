export interface UserProfile {
  interest: string;
  history: string;
  time: string;
  goal: string;
}

export interface DayPlan {
  day: number;
  title: string;
  duration: string;
  focus: string;
}

export interface RecommendationResult {
  userAnalysis: string;
  courseRecommendation: {
    title: string;
    type: string;
    level: string;
  };
  rationale: string;
  learningPath: DayPlan[];
}
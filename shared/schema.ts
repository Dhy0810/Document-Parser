import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type Gender = "male" | "female";

export type ExperienceLevel = "beginner" | "intermediate" | "advanced";

export type MuscleGroup = 
  | "chest" 
  | "back" 
  | "shoulders" 
  | "legs" 
  | "glutes"
  | "arms" 
  | "core";

export type Period = number;

export interface BodyMetrics {
  height: number;
  weight: number;
  bmi: number;
  bodyFatPercentage: number;
  experienceLevel: ExperienceLevel;
  weeklyWorkouts: number;
}

export interface GoalSettings {
  targetWeight: number;
  period: Period;
  targetMuscles: MuscleGroup[];
  customMuscles: string[];
}

export interface UserInput {
  gender: Gender;
  bodyMetrics: BodyMetrics;
  goalSettings: GoalSettings;
}

export interface BodyTypeClassification {
  type: "underweight_low_fat" | "underweight_normal_fat" | "normal" | "other";
  label: string;
  labelKo: string;
  description: string;
}

export interface MacroNutrients {
  protein: number;
  carbs: number;
  fat: number;
  calories: number;
}

export interface WeeklyProjection {
  week: number;
  weight: number;
}

export interface Exercise {
  name: string;
  nameKo: string;
  sets: string;
  reps: string;
  rest: string;
  notes: string;
  machineAlternative?: string;
  machineAlternativeKo?: string;
}

export interface WorkoutDay {
  dayName: string;
  dayNameKo: string;
  exercises: Exercise[];
}

export interface WorkoutRoutine {
  splitType: string;
  splitTypeKo: string;
  weeklyFrequency: number;
  days: WorkoutDay[];
  supplementaryExercises: Exercise[];
}

export interface MealTemplate {
  id: string;
  name: string;
  nameKo: string;
  description: string;
  meals: {
    time: string;
    timeKo: string;
    foods: string[];
  }[];
}

export interface RoadmapResult {
  currentStatus: {
    classification: BodyTypeClassification;
    bmi: number;
    bodyFatPercentage: number;
  };
  goalSummary: {
    targetWeight: number;
    weightToGain: number;
    weeklyGainTarget: number;
    period: Period;
    isAggressiveGain: boolean;
  };
  nutrition: {
    maintenanceCalories: number;
    targetCalories: number;
    caloriesSurplus: number;
    macros: MacroNutrients;
  };
  workoutSummary: {
    weeklyFrequency: number;
    splitType: string;
    splitTypeKo: string;
    priorityMuscles: string[];
  };
  weightProjection: WeeklyProjection[];
  workoutRoutine: WorkoutRoutine;
  mealTemplates: MealTemplate[];
  warnings: string[];
  rationale: string[];
}

export const muscleGroupLabels: Record<MuscleGroup, { en: string; ko: string }> = {
  chest: { en: "Chest", ko: "가슴" },
  back: { en: "Back", ko: "등" },
  shoulders: { en: "Shoulders", ko: "어깨" },
  legs: { en: "Legs", ko: "하체" },
  glutes: { en: "Glutes", ko: "둔근" },
  arms: { en: "Arms", ko: "팔" },
  core: { en: "Core", ko: "코어" },
};

export const experienceLevelLabels: Record<ExperienceLevel, { en: string; ko: string }> = {
  beginner: { en: "Beginner", ko: "초보" },
  intermediate: { en: "Intermediate", ko: "중급" },
  advanced: { en: "Advanced", ko: "상급" },
};

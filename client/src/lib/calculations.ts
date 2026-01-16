import type {
  Gender,
  BodyMetrics,
  GoalSettings,
  UserInput,
  RoadmapResult,
  BodyTypeClassification,
  MacroNutrients,
  WeeklyProjection,
  WorkoutRoutine,
  WorkoutDay,
  Exercise,
  MealTemplate,
  MuscleGroup,
  ExperienceLevel,
} from "@shared/schema";

export function classifyBodyType(bmi: number, bodyFatPercentage: number, gender: Gender): BodyTypeClassification {
  const lowFatThreshold = gender === "male" ? 12 : 20;
  const normalFatThreshold = gender === "male" ? 20 : 28;

  if (bmi < 18.5) {
    if (bodyFatPercentage < lowFatThreshold) {
      return {
        type: "underweight_low_fat",
        label: "Underweight (Low Muscle Mass)",
        labelKo: "마른 체형 (근육량 부족)",
        description: "BMI와 체지방률이 모두 낮습니다. 근육량 증가에 집중하세요.",
      };
    } else {
      return {
        type: "underweight_normal_fat",
        label: "Skinny Fat",
        labelKo: "마른 비만 (Skinny Fat)",
        description: "BMI는 낮지만 체지방률이 높습니다. 근육 증가와 체지방 관리가 필요합니다.",
      };
    }
  } else if (bmi >= 18.5 && bmi <= 23) {
    return {
      type: "normal",
      label: "Normal",
      labelKo: "보통 체형",
      description: "정상 범위입니다. 목표에 따라 근육량을 늘려보세요.",
    };
  } else {
    return {
      type: "other",
      label: "Other",
      labelKo: "기타",
      description: "일반적인 증량 가이드가 적합하지 않을 수 있습니다.",
    };
  }
}

export function calculateBMI(height: number, weight: number): number {
  const heightInMeters = height / 100;
  return Math.round((weight / (heightInMeters * heightInMeters)) * 10) / 10;
}

export function calculateMaintenanceCalories(weight: number, weeklyWorkouts: number): number {
  let multiplier = 33;
  if (weeklyWorkouts >= 5) {
    multiplier = 35;
  } else if (weeklyWorkouts <= 3) {
    multiplier = 31;
  }
  return Math.round(weight * multiplier);
}

export function calculateTargetCalories(
  maintenanceCalories: number,
  weeklyGainTarget: number
): { targetCalories: number; surplus: number } {
  let surplus = 300;
  
  if (weeklyGainTarget <= 0.3) {
    surplus = 300;
  } else if (weeklyGainTarget <= 0.4) {
    surplus = 400;
  } else if (weeklyGainTarget <= 0.5) {
    surplus = 500;
  } else {
    surplus = 600;
  }
  
  return {
    targetCalories: maintenanceCalories + surplus,
    surplus,
  };
}

export function calculateMacros(
  weight: number,
  targetCalories: number,
  experienceLevel: ExperienceLevel
): MacroNutrients {
  let proteinMultiplier = 1.8;
  if (experienceLevel === "intermediate") {
    proteinMultiplier = 2.0;
  } else if (experienceLevel === "advanced") {
    proteinMultiplier = 2.2;
  }

  const protein = Math.round(weight * proteinMultiplier);
  const fat = Math.round(weight * 0.9);
  
  const proteinCalories = protein * 4;
  const fatCalories = fat * 9;
  const remainingCalories = targetCalories - proteinCalories - fatCalories;
  const carbs = Math.round(remainingCalories / 4);

  return {
    protein,
    carbs: Math.max(carbs, 100),
    fat,
    calories: targetCalories,
  };
}

export function generateWeightProjection(
  currentWeight: number,
  targetWeight: number,
  period: number
): WeeklyProjection[] {
  const projections: WeeklyProjection[] = [];
  const weeklyGain = (targetWeight - currentWeight) / period;
  
  for (let week = 0; week <= period; week++) {
    projections.push({
      week,
      weight: Math.round((currentWeight + weeklyGain * week) * 10) / 10,
    });
  }
  
  return projections;
}

function getBeginnerRoutine(priorityMuscles: MuscleGroup[]): WorkoutRoutine {
  const dayA: WorkoutDay = {
    dayName: "Day A",
    dayNameKo: "A일차",
    exercises: [
      { name: "Squat", nameKo: "스쿼트", sets: "3", reps: "5-8", rest: "2-3분", notes: "", machineAlternative: "Leg Press", machineAlternativeKo: "레그프레스" },
      { name: "Bench Press", nameKo: "벤치프레스", sets: "3", reps: "6-10", rest: "2-3분", notes: "", machineAlternative: "Chest Press Machine", machineAlternativeKo: "체스트프레스 머신" },
      { name: "Lat Pulldown", nameKo: "랫풀다운", sets: "3", reps: "8-12", rest: "90초-2분", notes: "", machineAlternative: "Assisted Pull-up Machine", machineAlternativeKo: "어시스트 풀업 머신" },
      { name: "Romanian Deadlift", nameKo: "루마니안 데드리프트", sets: "3", reps: "6-10", rest: "2-3분", notes: "", machineAlternative: "Lying Leg Curl", machineAlternativeKo: "라잉 레그컬 머신" },
      { name: "Dumbbell Shoulder Press", nameKo: "덤벨 숄더프레스", sets: "2-3", reps: "8-12", rest: "90초", notes: "", machineAlternative: "Shoulder Press Machine", machineAlternativeKo: "숄더프레스 머신" },
      { name: "Plank", nameKo: "플랭크", sets: "3", reps: "30-60초", rest: "60초", notes: "", machineAlternative: "Ab Crunch Machine", machineAlternativeKo: "복근 머신" },
    ],
  };

  const dayB: WorkoutDay = {
    dayName: "Day B",
    dayNameKo: "B일차",
    exercises: [
      { name: "Deadlift", nameKo: "데드리프트", sets: "3", reps: "3-5", rest: "2-3분", notes: "", machineAlternative: "Back Extension Machine", machineAlternativeKo: "백익스텐션 머신" },
      { name: "Incline Dumbbell Press", nameKo: "인클라인 덤벨프레스", sets: "3", reps: "8-12", rest: "90초-2분", notes: "", machineAlternative: "Incline Chest Press Machine", machineAlternativeKo: "인클라인 체스트프레스 머신" },
      { name: "Seated Row", nameKo: "시티드 로우", sets: "3", reps: "8-12", rest: "90초", notes: "", machineAlternative: "Seated Row Machine", machineAlternativeKo: "시티드로우 머신" },
      { name: "Bulgarian Split Squat", nameKo: "불가리안 스플릿 스쿼트", sets: "3", reps: "8-12(각)", rest: "90초", notes: "", machineAlternative: "Leg Press (Single Leg)", machineAlternativeKo: "레그프레스 (한 다리)" },
      { name: "Lateral Raise", nameKo: "레터럴 레이즈", sets: "3", reps: "12-20", rest: "60-90초", notes: "", machineAlternative: "Lateral Raise Machine", machineAlternativeKo: "레터럴 레이즈 머신" },
      { name: "Dead Bug", nameKo: "데드버그", sets: "3", reps: "10-12", rest: "60초", notes: "", machineAlternative: "Ab Crunch Machine", machineAlternativeKo: "복근 머신" },
    ],
  };

  return {
    splitType: "Full Body A/B",
    splitTypeKo: "전신 A/B 분할",
    weeklyFrequency: 3,
    days: [dayA, dayB],
    supplementaryExercises: getSupplementaryExercises(priorityMuscles),
  };
}

function getIntermediateRoutine(priorityMuscles: MuscleGroup[]): WorkoutRoutine {
  const upper1: WorkoutDay = {
    dayName: "Upper 1",
    dayNameKo: "상체 1",
    exercises: [
      { name: "Bench Press", nameKo: "벤치프레스", sets: "4", reps: "5-8", rest: "2-3분", notes: "", machineAlternative: "Chest Press Machine", machineAlternativeKo: "체스트프레스 머신" },
      { name: "Barbell Row", nameKo: "바벨로우", sets: "4", reps: "6-10", rest: "2분", notes: "", machineAlternative: "Seated Row Machine", machineAlternativeKo: "시티드로우 머신" },
      { name: "Incline Dumbbell Press", nameKo: "인클라인 덤벨프레스", sets: "3", reps: "8-12", rest: "90초", notes: "", machineAlternative: "Incline Chest Press Machine", machineAlternativeKo: "인클라인 체스트프레스 머신" },
      { name: "Lat Pulldown", nameKo: "랫풀다운", sets: "3", reps: "8-12", rest: "90초", notes: "", machineAlternative: "Assisted Pull-up Machine", machineAlternativeKo: "어시스트 풀업 머신" },
      { name: "Lateral Raise", nameKo: "레터럴 레이즈", sets: "3", reps: "12-20", rest: "60초", notes: "", machineAlternative: "Lateral Raise Machine", machineAlternativeKo: "레터럴 레이즈 머신" },
      { name: "Tricep Pushdown", nameKo: "트라이셉스 푸쉬다운", sets: "3", reps: "10-15", rest: "60초", notes: "", machineAlternative: "Tricep Extension Machine", machineAlternativeKo: "트라이셉스 머신" },
      { name: "Dumbbell Curl", nameKo: "덤벨 컬", sets: "3", reps: "10-15", rest: "60초", notes: "", machineAlternative: "Bicep Curl Machine", machineAlternativeKo: "바이셉 컬 머신" },
    ],
  };

  const lower1: WorkoutDay = {
    dayName: "Lower 1",
    dayNameKo: "하체 1",
    exercises: [
      { name: "Squat", nameKo: "스쿼트", sets: "4", reps: "5-8", rest: "2-3분", notes: "", machineAlternative: "Hack Squat Machine", machineAlternativeKo: "해크스쿼트 머신" },
      { name: "Romanian Deadlift", nameKo: "루마니안 데드리프트", sets: "4", reps: "6-10", rest: "2분", notes: "", machineAlternative: "Lying Leg Curl", machineAlternativeKo: "라잉 레그컬 머신" },
      { name: "Leg Press", nameKo: "레그프레스", sets: "3", reps: "10-15", rest: "90초", notes: "", machineAlternative: "Hack Squat Machine", machineAlternativeKo: "해크스쿼트 머신" },
      { name: "Leg Curl", nameKo: "레그컬", sets: "3", reps: "10-15", rest: "60초", notes: "", machineAlternative: "Seated Leg Curl", machineAlternativeKo: "시티드 레그컬 머신" },
      { name: "Calf Raise", nameKo: "카프레이즈", sets: "4", reps: "12-20", rest: "60초", notes: "", machineAlternative: "Calf Raise Machine", machineAlternativeKo: "카프레이즈 머신" },
      { name: "Hanging Leg Raise", nameKo: "행잉 레그레이즈", sets: "3", reps: "10-15", rest: "60초", notes: "", machineAlternative: "Ab Crunch Machine", machineAlternativeKo: "복근 머신" },
    ],
  };

  const upper2: WorkoutDay = {
    dayName: "Upper 2",
    dayNameKo: "상체 2",
    exercises: [
      { name: "Overhead Press", nameKo: "오버헤드 프레스", sets: "4", reps: "6-10", rest: "2분", notes: "", machineAlternative: "Shoulder Press Machine", machineAlternativeKo: "숄더프레스 머신" },
      { name: "Pull-up", nameKo: "풀업", sets: "4", reps: "6-10", rest: "2분", notes: "", machineAlternative: "Assisted Pull-up Machine", machineAlternativeKo: "어시스트 풀업 머신" },
      { name: "Dumbbell Bench Press", nameKo: "덤벨 벤치프레스", sets: "3", reps: "8-12", rest: "90초", notes: "", machineAlternative: "Chest Press Machine", machineAlternativeKo: "체스트프레스 머신" },
      { name: "Cable Row", nameKo: "케이블 로우", sets: "3", reps: "10-12", rest: "90초", notes: "", machineAlternative: "Seated Row Machine", machineAlternativeKo: "시티드로우 머신" },
      { name: "Face Pull", nameKo: "페이스풀", sets: "3", reps: "15-20", rest: "60초", notes: "", machineAlternative: "Rear Delt Machine", machineAlternativeKo: "리어델트 머신" },
      { name: "Hammer Curl", nameKo: "해머컬", sets: "3", reps: "10-15", rest: "60초", notes: "", machineAlternative: "Bicep Curl Machine", machineAlternativeKo: "바이셉 컬 머신" },
      { name: "Overhead Tricep Extension", nameKo: "오버헤드 트라이셉스", sets: "3", reps: "10-15", rest: "60초", notes: "", machineAlternative: "Tricep Extension Machine", machineAlternativeKo: "트라이셉스 머신" },
    ],
  };

  const lower2: WorkoutDay = {
    dayName: "Lower 2",
    dayNameKo: "하체 2",
    exercises: [
      { name: "Deadlift", nameKo: "데드리프트", sets: "4", reps: "3-5", rest: "3분", notes: "", machineAlternative: "Back Extension Machine", machineAlternativeKo: "백익스텐션 머신" },
      { name: "Walking Lunge", nameKo: "워킹 런지", sets: "3", reps: "10-12(각)", rest: "90초", notes: "", machineAlternative: "Leg Press (Single Leg)", machineAlternativeKo: "레그프레스 (한 다리)" },
      { name: "Hip Thrust", nameKo: "힙쓰러스트", sets: "3", reps: "10-15", rest: "90초", notes: "", machineAlternative: "Glute Drive Machine", machineAlternativeKo: "힙쓰러스트 머신" },
      { name: "Leg Extension", nameKo: "레그익스텐션", sets: "3", reps: "12-15", rest: "60초", notes: "", machineAlternative: "Leg Extension Machine", machineAlternativeKo: "레그익스텐션 머신" },
      { name: "Seated Calf Raise", nameKo: "시티드 카프레이즈", sets: "4", reps: "15-20", rest: "60초", notes: "", machineAlternative: "Calf Raise Machine", machineAlternativeKo: "카프레이즈 머신" },
      { name: "Cable Crunch", nameKo: "케이블 크런치", sets: "3", reps: "12-15", rest: "60초", notes: "", machineAlternative: "Ab Crunch Machine", machineAlternativeKo: "복근 머신" },
    ],
  };

  return {
    splitType: "Upper/Lower",
    splitTypeKo: "상/하 분할",
    weeklyFrequency: 4,
    days: [upper1, lower1, upper2, lower2],
    supplementaryExercises: getSupplementaryExercises(priorityMuscles),
  };
}

function getAdvancedRoutine(priorityMuscles: MuscleGroup[]): WorkoutRoutine {
  const push: WorkoutDay = {
    dayName: "Push",
    dayNameKo: "푸쉬",
    exercises: [
      { name: "Bench Press", nameKo: "벤치프레스", sets: "4", reps: "4-6", rest: "3분", notes: "", machineAlternative: "Chest Press Machine", machineAlternativeKo: "체스트프레스 머신" },
      { name: "Incline Dumbbell Press", nameKo: "인클라인 덤벨프레스", sets: "4", reps: "8-10", rest: "2분", notes: "", machineAlternative: "Incline Chest Press Machine", machineAlternativeKo: "인클라인 체스트프레스 머신" },
      { name: "Overhead Press", nameKo: "오버헤드 프레스", sets: "4", reps: "6-8", rest: "2분", notes: "", machineAlternative: "Shoulder Press Machine", machineAlternativeKo: "숄더프레스 머신" },
      { name: "Dips", nameKo: "딥스", sets: "3", reps: "8-12", rest: "90초", notes: "", machineAlternative: "Dip Machine", machineAlternativeKo: "딥 머신" },
      { name: "Lateral Raise", nameKo: "레터럴 레이즈", sets: "4", reps: "12-15", rest: "60초", notes: "드롭셋 추천", machineAlternative: "Lateral Raise Machine", machineAlternativeKo: "레터럴 레이즈 머신" },
      { name: "Tricep Pushdown", nameKo: "트라이셉스 푸쉬다운", sets: "3", reps: "12-15", rest: "60초", notes: "", machineAlternative: "Tricep Extension Machine", machineAlternativeKo: "트라이셉스 머신" },
    ],
  };

  const pull: WorkoutDay = {
    dayName: "Pull",
    dayNameKo: "풀",
    exercises: [
      { name: "Deadlift", nameKo: "데드리프트", sets: "4", reps: "3-5", rest: "3분", notes: "", machineAlternative: "Back Extension Machine", machineAlternativeKo: "백익스텐션 머신" },
      { name: "Pull-up", nameKo: "풀업", sets: "4", reps: "6-10", rest: "2분", notes: "", machineAlternative: "Assisted Pull-up Machine", machineAlternativeKo: "어시스트 풀업 머신" },
      { name: "Barbell Row", nameKo: "바벨로우", sets: "4", reps: "6-8", rest: "2분", notes: "", machineAlternative: "Seated Row Machine", machineAlternativeKo: "시티드로우 머신" },
      { name: "Lat Pulldown", nameKo: "랫풀다운", sets: "3", reps: "10-12", rest: "90초", notes: "", machineAlternative: "Assisted Pull-up Machine", machineAlternativeKo: "어시스트 풀업 머신" },
      { name: "Face Pull", nameKo: "페이스풀", sets: "3", reps: "15-20", rest: "60초", notes: "", machineAlternative: "Rear Delt Machine", machineAlternativeKo: "리어델트 머신" },
      { name: "Barbell Curl", nameKo: "바벨 컬", sets: "3", reps: "10-12", rest: "60초", notes: "", machineAlternative: "Bicep Curl Machine", machineAlternativeKo: "바이셉 컬 머신" },
    ],
  };

  const legs: WorkoutDay = {
    dayName: "Legs",
    dayNameKo: "레그",
    exercises: [
      { name: "Squat", nameKo: "스쿼트", sets: "4", reps: "4-6", rest: "3분", notes: "", machineAlternative: "Hack Squat Machine", machineAlternativeKo: "해크스쿼트 머신" },
      { name: "Hip Thrust", nameKo: "힙쓰러스트", sets: "4", reps: "8-10", rest: "2분", notes: "", machineAlternative: "Glute Drive Machine", machineAlternativeKo: "힙쓰러스트 머신" },
      { name: "Leg Press", nameKo: "레그프레스", sets: "4", reps: "10-12", rest: "90초", notes: "", machineAlternative: "Hack Squat Machine", machineAlternativeKo: "해크스쿼트 머신" },
      { name: "Leg Curl", nameKo: "레그컬", sets: "3", reps: "10-12", rest: "60초", notes: "", machineAlternative: "Seated Leg Curl", machineAlternativeKo: "시티드 레그컬 머신" },
      { name: "Leg Extension", nameKo: "레그익스텐션", sets: "3", reps: "12-15", rest: "60초", notes: "", machineAlternative: "Leg Extension Machine", machineAlternativeKo: "레그익스텐션 머신" },
      { name: "Calf Raise", nameKo: "카프레이즈", sets: "4", reps: "15-20", rest: "60초", notes: "", machineAlternative: "Calf Raise Machine", machineAlternativeKo: "카프레이즈 머신" },
    ],
  };

  return {
    splitType: "PPL",
    splitTypeKo: "PPL (푸쉬/풀/레그)",
    weeklyFrequency: 5,
    days: [push, pull, legs],
    supplementaryExercises: getSupplementaryExercises(priorityMuscles),
  };
}

function getSupplementaryExercises(priorityMuscles: MuscleGroup[]): Exercise[] {
  const supplementaryMap: Record<MuscleGroup, Exercise[]> = {
    chest: [
      { name: "Cable Fly", nameKo: "케이블 플라이", sets: "3", reps: "12-15", rest: "60초", notes: "", machineAlternative: "Pec Deck Machine", machineAlternativeKo: "펙덱 머신" },
      { name: "Incline Machine Press", nameKo: "인클라인 머신프레스", sets: "3", reps: "10-12", rest: "60초", notes: "", machineAlternative: "Incline Chest Press Machine", machineAlternativeKo: "인클라인 체스트프레스 머신" },
    ],
    back: [
      { name: "One-arm Dumbbell Row", nameKo: "원암 덤벨로우", sets: "3", reps: "10-12(각)", rest: "60초", notes: "", machineAlternative: "Seated Row Machine", machineAlternativeKo: "시티드로우 머신" },
      { name: "Straight-arm Pulldown", nameKo: "스트레이트암 풀다운", sets: "3", reps: "12-15", rest: "60초", notes: "", machineAlternative: "Lat Pulldown Machine", machineAlternativeKo: "랫풀다운 머신" },
    ],
    shoulders: [
      { name: "Rear Delt Fly", nameKo: "리어델트 플라이", sets: "3", reps: "15-20", rest: "60초", notes: "", machineAlternative: "Rear Delt Machine", machineAlternativeKo: "리어델트 머신" },
      { name: "Upright Row", nameKo: "업라이트로우", sets: "3", reps: "12-15", rest: "60초", notes: "가볍게", machineAlternative: "Lateral Raise Machine", machineAlternativeKo: "레터럴 레이즈 머신" },
    ],
    legs: [
      { name: "Hack Squat", nameKo: "해크스쿼트", sets: "3", reps: "10-12", rest: "90초", notes: "", machineAlternative: "Leg Press Machine", machineAlternativeKo: "레그프레스 머신" },
      { name: "Leg Extension", nameKo: "레그익스텐션", sets: "3", reps: "12-15", rest: "60초", notes: "", machineAlternative: "Leg Extension Machine", machineAlternativeKo: "레그익스텐션 머신" },
    ],
    glutes: [
      { name: "Hip Thrust", nameKo: "힙쓰러스트", sets: "4", reps: "10-12", rest: "90초", notes: "", machineAlternative: "Glute Drive Machine", machineAlternativeKo: "힙쓰러스트 머신" },
      { name: "Cable Kickback", nameKo: "케이블 킥백", sets: "3", reps: "12-15(각)", rest: "60초", notes: "", machineAlternative: "Glute Kickback Machine", machineAlternativeKo: "글루트 킥백 머신" },
    ],
    arms: [
      { name: "Hammer Curl", nameKo: "해머컬", sets: "3", reps: "10-12", rest: "60초", notes: "", machineAlternative: "Bicep Curl Machine", machineAlternativeKo: "바이셉 컬 머신" },
      { name: "Skull Crusher", nameKo: "스컬크러셔", sets: "3", reps: "10-12", rest: "60초", notes: "", machineAlternative: "Tricep Extension Machine", machineAlternativeKo: "트라이셉스 머신" },
    ],
    core: [
      { name: "Hanging Leg Raise", nameKo: "행잉 레그레이즈", sets: "3", reps: "10-15", rest: "60초", notes: "", machineAlternative: "Ab Crunch Machine", machineAlternativeKo: "복근 머신" },
      { name: "Pallof Press", nameKo: "팔로프프레스", sets: "3", reps: "12-15(각)", rest: "60초", notes: "", machineAlternative: "Rotary Torso Machine", machineAlternativeKo: "로터리 토르소 머신" },
    ],
  };

  const exercises: Exercise[] = [];
  priorityMuscles.forEach((muscle) => {
    if (supplementaryMap[muscle]) {
      exercises.push(...supplementaryMap[muscle]);
    }
  });

  return exercises;
}

function getMealTemplates(): MealTemplate[] {
  return [
    {
      id: "template-a",
      name: "Standard Gain",
      nameKo: "기본 증량 (가장 무난)",
      description: "소화가 편한 일반적인 식단",
      meals: [
        {
          time: "Breakfast",
          timeKo: "아침",
          foods: ["베이글 1개", "스크램블에그 2개", "우유 200ml"],
        },
        {
          time: "Lunch",
          timeKo: "점심",
          foods: ["밥 1.5공기", "닭가슴살/생선 150g", "국/김치"],
        },
        {
          time: "Snack",
          timeKo: "간식",
          foods: ["쉐이크 (우유+바나나+단백질+땅콩버터)"],
        },
        {
          time: "Dinner",
          timeKo: "저녁",
          foods: ["파스타", "소고기/닭 150g", "올리브유 소량"],
        },
      ],
    },
    {
      id: "template-b",
      name: "Gentle Stomach",
      nameKo: "위장 약한 사람용",
      description: "소화 부담을 최소화한 식단",
      meals: [
        {
          time: "Breakfast",
          timeKo: "아침",
          foods: ["죽", "계란 1-2개", "요거트"],
        },
        {
          time: "Lunch",
          timeKo: "점심",
          foods: ["밥", "두부/흰살생선", "익힌 채소"],
        },
        {
          time: "Snack",
          timeKo: "간식",
          foods: ["그릭요거트+꿀+시리얼"],
        },
        {
          time: "Dinner",
          timeKo: "저녁",
          foods: ["밥/면", "닭다리살", "수프"],
        },
      ],
    },
    {
      id: "template-c",
      name: "High Activity",
      nameKo: "운동량 많은 날",
      description: "운동 전후 영양 보충 포함",
      meals: [
        {
          time: "Breakfast",
          timeKo: "아침",
          foods: ["오트밀(소량)", "우유", "바나나"],
        },
        {
          time: "Lunch",
          timeKo: "점심",
          foods: ["밥 2공기", "단백질 200g"],
        },
        {
          time: "Pre-workout",
          timeKo: "운동 전",
          foods: ["바나나/식빵"],
        },
        {
          time: "Post-workout",
          timeKo: "운동 후",
          foods: ["단백질쉐이크"],
        },
        {
          time: "Dinner",
          timeKo: "저녁",
          foods: ["감자/파스타", "단백질 150g"],
        },
      ],
    },
  ];
}

export function generateRoadmap(input: UserInput): RoadmapResult {
  const { gender, bodyMetrics, goalSettings } = input;
  const { height, weight, bmi, bodyFatPercentage, experienceLevel, weeklyWorkouts } = bodyMetrics;
  const { targetWeight, period, targetMuscles, customMuscles } = goalSettings;

  const classification = classifyBodyType(bmi, bodyFatPercentage, gender);
  
  const weightToGain = targetWeight - weight;
  const weeklyGainTarget = Math.round((weightToGain / period) * 100) / 100;
  const isAggressiveGain = weeklyGainTarget > 0.5;

  const maintenanceCalories = calculateMaintenanceCalories(weight, weeklyWorkouts);
  const { targetCalories, surplus } = calculateTargetCalories(maintenanceCalories, weeklyGainTarget);
  const macros = calculateMacros(weight, targetCalories, experienceLevel);

  const weightProjection = generateWeightProjection(weight, targetWeight, period);

  let workoutRoutine: WorkoutRoutine;
  if (experienceLevel === "beginner") {
    workoutRoutine = getBeginnerRoutine(targetMuscles);
  } else if (experienceLevel === "intermediate") {
    workoutRoutine = getIntermediateRoutine(targetMuscles);
  } else {
    workoutRoutine = getAdvancedRoutine(targetMuscles);
  }

  const mealTemplates = getMealTemplates();

  const warnings: string[] = [];
  const rationale: string[] = [];

  if (isAggressiveGain) {
    warnings.push(`주당 ${weeklyGainTarget}kg 증가는 지방 증가 위험이 있습니다. 기간을 늘리거나 목표 체중을 조정하는 것을 권장합니다.`);
  }

  if (weightToGain <= 0) {
    warnings.push("목표 체중이 현재 체중보다 낮거나 같습니다. 증량 목표를 다시 설정해주세요.");
  }

  rationale.push(`목표 증량 속도가 주당 ${weeklyGainTarget}kg이므로 +${surplus}kcal를 권장합니다.`);
  rationale.push(`${experienceLevel === "beginner" ? "초보자" : experienceLevel === "intermediate" ? "중급자" : "상급자"} 기준 단백질 섭취량: 체중 × ${experienceLevel === "beginner" ? "1.8" : experienceLevel === "intermediate" ? "2.0" : "2.2"}g`);
  
  if (targetMuscles.length > 0) {
    rationale.push(`선택한 부위(${targetMuscles.join(", ")})에 대한 보강 운동이 추가되었습니다.`);
  }

  const allPriorityMuscles = [
    ...targetMuscles,
    ...customMuscles,
  ];

  return {
    currentStatus: {
      classification,
      bmi,
      bodyFatPercentage,
    },
    goalSummary: {
      targetWeight,
      weightToGain,
      weeklyGainTarget,
      period,
      isAggressiveGain,
    },
    nutrition: {
      maintenanceCalories,
      targetCalories,
      caloriesSurplus: surplus,
      macros,
    },
    workoutSummary: {
      weeklyFrequency: workoutRoutine.weeklyFrequency,
      splitType: workoutRoutine.splitType,
      splitTypeKo: workoutRoutine.splitTypeKo,
      priorityMuscles: allPriorityMuscles,
    },
    weightProjection,
    workoutRoutine,
    mealTemplates,
    warnings,
    rationale,
  };
}

export function getMuscleRadarData(targetMuscles: MuscleGroup[]) {
  const allMuscles: MuscleGroup[] = ["chest", "back", "shoulders", "legs", "glutes", "arms", "core"];
  
  return allMuscles.map((muscle) => ({
    muscle,
    priority: targetMuscles.includes(muscle) ? 90 : 50,
    fullMark: 100,
  }));
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import type { WorkoutRoutine, Exercise } from "@shared/schema";
import { Dumbbell, Clock, Info } from "lucide-react";

import benchPressImg from "@assets/generated_images/bench_press_anatomy_illustration.png";
import squatImg from "@assets/generated_images/squat_anatomy_illustration.png";
import latPulldownImg from "@assets/generated_images/lat_pulldown_anatomy_illustration.png";
import shoulderPressImg from "@assets/generated_images/shoulder_press_anatomy_illustration.png";
import barbellRowImg from "@assets/generated_images/barbell_row_anatomy_illustration.png";
import bicepCurlImg from "@assets/generated_images/bicep_curl_anatomy_illustration.png";
import legPressImg from "@assets/generated_images/leg_press_anatomy_illustration.png";
import plankImg from "@assets/generated_images/plank_anatomy_illustration.png";
import tricepPushdownImg from "@assets/generated_images/tricep_pushdown_anatomy_illustration.png";
import deadliftImg from "@assets/generated_images/deadlift_anatomy_illustration.png";
import inclinePressImg from "@assets/generated_images/incline_press_anatomy_illustration.png";
import cableFlyImg from "@assets/generated_images/cable_fly_anatomy_illustration.png";
import lateralRaiseImg from "@assets/generated_images/lateral_raise_anatomy_illustration.png";
import legCurlImg from "@assets/generated_images/leg_curl_anatomy_illustration.png";
import dipsImg from "@assets/generated_images/dips_anatomy_illustration.png";
import seatedRowImg from "@assets/generated_images/seated_row_anatomy_illustration.png";
import facePullImg from "@assets/generated_images/face_pull_anatomy_illustration.png";
import legExtensionImg from "@assets/generated_images/leg_extension_anatomy_illustration.png";
import cableCrunchImg from "@assets/generated_images/cable_crunch_anatomy_illustration.png";
import legRaiseImg from "@assets/generated_images/leg_raise_anatomy_illustration.png";
import shrugImg from "@assets/generated_images/shrug_anatomy_illustration.png";
import defaultExerciseImg from "@assets/generated_images/default_exercise_anatomy_illustration.png";

const exerciseImageMap: Record<string, string> = {
  "Bench Press": benchPressImg,
  "Incline Dumbbell Press": inclinePressImg,
  "Cable Fly": cableFlyImg,
  "Dips": dipsImg,
  "Barbell Row": barbellRowImg,
  "Lat Pulldown": latPulldownImg,
  "Seated Cable Row": seatedRowImg,
  "Face Pull": facePullImg,
  "Overhead Press": shoulderPressImg,
  "Lateral Raise": lateralRaiseImg,
  "Rear Delt Fly": facePullImg,
  "Shrug": shrugImg,
  "Squat": squatImg,
  "Leg Press": legPressImg,
  "Romanian Deadlift": deadliftImg,
  "Leg Curl": legCurlImg,
  "Leg Extension": legExtensionImg,
  "Barbell Curl": bicepCurlImg,
  "Tricep Pushdown": tricepPushdownImg,
  "Hammer Curl": bicepCurlImg,
  "Overhead Tricep Extension": tricepPushdownImg,
  "Plank": plankImg,
  "Cable Crunch": cableCrunchImg,
  "Leg Raise": legRaiseImg,
  "Deadlift": deadliftImg,
  "Push-ups": benchPressImg,
  "Pull-ups": latPulldownImg,
  "Dumbbell Row": barbellRowImg,
  "Goblet Squat": squatImg,
  "Lunges": legPressImg,
  "Hip Thrust": legCurlImg,
  "Glute Bridge": legCurlImg,
  "Cable Kickback": legCurlImg,
  "Calf Raise": legExtensionImg,
  "Wrist Curl": bicepCurlImg,
};

function getExerciseImage(exerciseName: string): string {
  return exerciseImageMap[exerciseName] || defaultExerciseImg;
}

interface WorkoutRoadmapProps {
  routine: WorkoutRoutine;
}

function ExerciseCard({ exercise, index, testIdPrefix }: { exercise: Exercise; index: number; testIdPrefix?: string }) {
  const exerciseImage = getExerciseImage(exercise.name);
  
  return (
    <div className="flex items-start gap-3 py-3 border-b last:border-b-0" data-testid={testIdPrefix ? `${testIdPrefix}-exercise-${index}` : undefined}>
      <div className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-white border">
        <img 
          src={exerciseImage} 
          alt={`${exercise.nameKo} 운동 자세 및 근육`}
          className="w-full h-full object-contain"
          data-testid={testIdPrefix ? `${testIdPrefix}-exercise-image-${index}` : undefined}
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-sm" data-testid={testIdPrefix ? `${testIdPrefix}-exercise-name-${index}` : undefined}>{exercise.nameKo}</span>
          <span className="text-xs text-muted-foreground">({exercise.name})</span>
        </div>
        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap" data-testid={testIdPrefix ? `${testIdPrefix}-exercise-details-${index}` : undefined}>
          <span className="flex items-center gap-1">
            <Dumbbell className="h-3 w-3" />
            {exercise.sets}세트 x {exercise.reps}회
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            휴식 {exercise.rest}
          </span>
        </div>
        {exercise.notes && (
          <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
            <Info className="h-3 w-3" />
            {exercise.notes}
          </p>
        )}
        {exercise.machineAlternativeKo && (
          <p className="mt-1 text-xs text-blue-600 dark:text-blue-400" data-testid={testIdPrefix ? `${testIdPrefix}-exercise-machine-${index}` : undefined}>
            머신 대안: {exercise.machineAlternativeKo}
          </p>
        )}
      </div>
    </div>
  );
}

export function WorkoutRoadmap({ routine }: WorkoutRoadmapProps) {
  return (
    <Card data-testid="card-workout-roadmap">
      <CardHeader>
        <div className="flex items-center justify-between gap-2 flex-wrap" data-testid="workout-header">
          <CardTitle className="text-base flex items-center gap-2">
            <Dumbbell className="h-5 w-5" />
            운동 로드맵
          </CardTitle>
          <Badge variant="secondary">{routine.splitTypeKo}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          주 {routine.weeklyFrequency}회 루틴 • 점진적 과부하 (조금씩 무게/횟수 늘리기) 원칙 적용
        </p>
        <div className="mt-2 flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-sm bg-blue-500" />
            <span className="text-muted-foreground">주동근 (메인 근육)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-sm bg-green-500" />
            <span className="text-muted-foreground">협응근 (보조 근육)</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4 p-3 bg-muted/50 rounded-lg">
          <p className="text-xs text-muted-foreground">
            <strong>운동 원칙:</strong> RPE (운동 강도) 7~9 범위에서 실패 직전 1~3회 남기고 수행. 매주 반복 수 1~2회 증가 또는 무게 2.5kg 증가를 목표로 합니다.
          </p>
        </div>

        <Accordion type="single" collapsible className="w-full" defaultValue="day-0">
          {routine.days.map((day, dayIndex) => (
            <AccordionItem key={dayIndex} value={`day-${dayIndex}`}>
              <AccordionTrigger className="hover:no-underline" data-testid={`accordion-day-${dayIndex}`}>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{day.dayNameKo}</span>
                  <span className="text-sm text-muted-foreground">({day.dayName})</span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="divide-y">
                  {day.exercises.map((exercise, exIndex) => (
                    <ExerciseCard key={exIndex} exercise={exercise} index={exIndex} testIdPrefix={`day-${dayIndex}`} />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}

          {routine.supplementaryExercises.length > 0 && (
            <AccordionItem value="supplementary">
              <AccordionTrigger className="hover:no-underline" data-testid="accordion-supplementary">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-chart-3">보강 운동 (추가 선택)</span>
                  <Badge variant="outline" className="text-xs">선택 부위</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-xs text-muted-foreground mb-3">
                  특정 부위를 집중적으로 키우기 위한 추가 운동입니다. 메인 루틴에 1~2개씩 추가하세요.
                </p>
                <div className="divide-y">
                  {routine.supplementaryExercises.map((exercise, exIndex) => (
                    <ExerciseCard key={exIndex} exercise={exercise} index={exIndex} testIdPrefix="supplementary" />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          )}
        </Accordion>
      </CardContent>
    </Card>
  );
}

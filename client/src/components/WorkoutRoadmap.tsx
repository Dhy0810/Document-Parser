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

import benchPressImg from "@assets/stock_images/bench_press_exercise_e9107ed9.jpg";
import squatImg from "@assets/stock_images/barbell_squat_exerci_721ecfc0.jpg";
import latPulldownImg from "@assets/stock_images/lat_pulldown_exercis_f181ce48.jpg";
import shoulderPressImg from "@assets/stock_images/dumbbell_shoulder_pr_bb36acab.jpg";
import barbellRowImg from "@assets/stock_images/barbell_row_exercise_e9045814.jpg";
import bicepCurlImg from "@assets/stock_images/bicep_curl_dumbbell__3edf71dc.jpg";
import legPressImg from "@assets/stock_images/leg_press_machine_ex_127ee668.jpg";
import plankImg from "@assets/stock_images/plank_core_exercise__a819710b.jpg";
import tricepPushdownImg from "@assets/stock_images/tricep_pushdown_cabl_b57c279e.jpg";
import deadliftImg from "@assets/stock_images/deadlift_barbell_exe_f926b2fc.jpg";
import inclinePressImg from "@assets/stock_images/incline_dumbbell_pre_97a48e5c.jpg";
import cableFlyImg from "@assets/stock_images/cable_fly_chest_exer_2ccea3b8.jpg";
import lateralRaiseImg from "@assets/stock_images/lateral_raise_dumbbe_699950c7.jpg";
import legCurlImg from "@assets/stock_images/leg_curl_machine_ham_7c2b11bf.jpg";
import dipsImg from "@assets/stock_images/dips_tricep_chest_ex_4468eb31.jpg";
import seatedRowImg from "@assets/stock_images/seated_cable_row_bac_4afedb21.jpg";
import facePullImg from "@assets/stock_images/face_pull_cable_exer_51e470ed.jpg";
import legExtensionImg from "@assets/stock_images/leg_extension_machin_fbe7b16f.jpg";
import cableCrunchImg from "@assets/stock_images/cable_crunch_abs_exe_ee3dac80.jpg";
import defaultExerciseImg from "@assets/stock_images/dumbbell_exercise_fi_e41d2ea8.jpg";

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
  "Shrug": shoulderPressImg,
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
  "Leg Raise": plankImg,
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
      <div className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-muted">
        <img 
          src={exerciseImage} 
          alt={`${exercise.nameKo} 운동 자세`}
          className="w-full h-full object-cover"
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
            {exercise.sets}세트 (반복 횟수) x {exercise.reps}회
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

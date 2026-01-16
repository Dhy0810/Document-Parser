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

interface WorkoutRoadmapProps {
  routine: WorkoutRoutine;
}

function ExerciseCard({ exercise, index, testIdPrefix }: { exercise: Exercise; index: number; testIdPrefix?: string }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b last:border-b-0" data-testid={testIdPrefix ? `${testIdPrefix}-exercise-${index}` : undefined}>
      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
        {index + 1}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-sm" data-testid={testIdPrefix ? `${testIdPrefix}-exercise-name-${index}` : undefined}>{exercise.nameKo}</span>
          <span className="text-xs text-muted-foreground">({exercise.name})</span>
        </div>
        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap" data-testid={testIdPrefix ? `${testIdPrefix}-exercise-details-${index}` : undefined}>
          <span className="flex items-center gap-1">
            <Dumbbell className="h-3 w-3" />
            {exercise.sets}세트 x {exercise.reps}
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
          주 {routine.weeklyFrequency}회 루틴 • 점진적 과부하 원칙 적용
        </p>
      </CardHeader>
      <CardContent>
        <div className="mb-4 p-3 bg-muted/50 rounded-lg">
          <p className="text-xs text-muted-foreground">
            <strong>운동 원칙:</strong> RPE 7~9 범위에서 실패 직전 1~3회 남기고 수행. 매주 반복 수 1~2회 증가 또는 무게 2.5kg 증가를 목표로 합니다.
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
                  <span className="font-medium text-chart-3">보강 운동</span>
                  <Badge variant="outline" className="text-xs">선택 부위</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-xs text-muted-foreground mb-3">
                  선택한 부위를 집중적으로 키우기 위한 추가 운동입니다. 메인 루틴에 1~2개씩 추가하세요.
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

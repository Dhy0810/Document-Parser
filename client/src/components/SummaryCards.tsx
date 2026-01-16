import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { RoadmapResult } from "@shared/schema";
import { Activity, Dumbbell, Target, Utensils } from "lucide-react";

interface SummaryCardsProps {
  result: RoadmapResult;
}

export function SummaryCards({ result }: SummaryCardsProps) {
  const { currentStatus, goalSummary, nutrition, workoutSummary } = result;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Card data-testid="card-current-status">
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">현재 상태</CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="text-body-type">{currentStatus.classification.labelKo}</div>
          <div className="mt-2 space-y-1 text-sm text-muted-foreground">
            <p data-testid="text-current-bmi">BMI: {currentStatus.bmi}</p>
            <p data-testid="text-current-bodyfat">체지방률: {currentStatus.bodyFatPercentage}%</p>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {currentStatus.classification.description}
          </p>
        </CardContent>
      </Card>

      <Card data-testid="card-goal-summary">
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">목표 요약</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="text-target-weight">{goalSummary.targetWeight}kg</div>
          <div className="mt-2 space-y-1 text-sm text-muted-foreground">
            <p data-testid="text-weight-to-gain">목표 증량: +{goalSummary.weightToGain.toFixed(1)}kg</p>
            <p data-testid="text-period">기간: {goalSummary.period}주</p>
            <p data-testid="text-weekly-gain">주당: +{goalSummary.weeklyGainTarget.toFixed(2)}kg</p>
          </div>
          {goalSummary.isAggressiveGain && (
            <p className="mt-2 text-xs text-destructive">
              주당 증량이 높습니다. 지방 증가에 주의하세요.
            </p>
          )}
        </CardContent>
      </Card>

      <Card data-testid="card-nutrition">
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">칼로리 / 매크로</CardTitle>
          <Utensils className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="text-target-calories">{nutrition.targetCalories}kcal</div>
          <p className="text-xs text-muted-foreground mb-2" data-testid="text-calorie-breakdown">
            유지 {nutrition.maintenanceCalories} + {nutrition.caloriesSurplus}kcal
          </p>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-chart-1/10 rounded-md p-2">
              <p className="text-lg font-semibold text-chart-1" data-testid="text-protein">{nutrition.macros.protein}g</p>
              <p className="text-xs text-muted-foreground">단백질</p>
            </div>
            <div className="bg-chart-2/10 rounded-md p-2">
              <p className="text-lg font-semibold text-chart-2" data-testid="text-carbs">{nutrition.macros.carbs}g</p>
              <p className="text-xs text-muted-foreground">탄수화물</p>
            </div>
            <div className="bg-chart-4/10 rounded-md p-2">
              <p className="text-lg font-semibold text-chart-4" data-testid="text-fat">{nutrition.macros.fat}g</p>
              <p className="text-xs text-muted-foreground">지방</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-workout-summary">
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">운동 처방</CardTitle>
          <Dumbbell className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="text-weekly-frequency">주 {workoutSummary.weeklyFrequency}회</div>
          <div className="mt-2 space-y-1 text-sm text-muted-foreground">
            <p data-testid="text-split-type">분할: {workoutSummary.splitTypeKo}</p>
            {workoutSummary.priorityMuscles.length > 0 && (
              <p data-testid="text-priority-muscles">우선 부위: {workoutSummary.priorityMuscles.slice(0, 3).join(", ")}</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

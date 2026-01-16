import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ChevronLeft, Utensils, AlertTriangle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend, Cell } from "recharts";
import type { RoadmapResult } from "@shared/schema";
import { useState } from "react";

interface DietManagementProps {
  result: RoadmapResult;
  onBack: () => void;
}

interface WeeklyIntake {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export function DietManagement({ result, onBack }: DietManagementProps) {
  const targetCalories = result.nutrition.targetCalories;
  const macros = result.nutrition.macros;
  const period = result.weightProjection.length;
  
  const [weeklyIntake, setWeeklyIntake] = useState<Record<number, WeeklyIntake>>(() => {
    const saved = localStorage.getItem("diet-progress");
    return saved ? JSON.parse(saved) : {};
  });

  const generateDietProjection = () => {
    const data = [];
    const weeksRecorded = Math.max(1, Object.keys(weeklyIntake).length);
    
    for (let week = 0; week < Math.min(weeksRecorded + 1, period); week++) {
      const intake = weeklyIntake[week];
      const calorieDeviation = intake ? ((intake.calories - targetCalories) / targetCalories) * 100 : null;
      
      data.push({
        week: `${week}주차`,
        weekNum: week,
        targetCalories,
        actualCalories: intake?.calories ?? null,
        targetProtein: macros.protein,
        actualProtein: intake?.protein ?? null,
        targetCarbs: macros.carbs,
        actualCarbs: intake?.carbs ?? null,
        targetFat: macros.fat,
        actualFat: intake?.fat ?? null,
        calorieDeviation,
      });
    }
    return data;
  };

  const projectionData = generateDietProjection();
  const currentWeek = Object.keys(weeklyIntake).length;

  const checkDeviation = () => {
    const deviations: string[] = [];
    const tolerance = 0.1;
    
    for (const [weekStr, intake] of Object.entries(weeklyIntake)) {
      const week = parseInt(weekStr);
      
      if (intake.calories < targetCalories * (1 - tolerance)) {
        deviations.push(`${week}주차: 칼로리 섭취(${intake.calories}kcal)가 목표(${targetCalories}kcal)보다 ${Math.round((1 - intake.calories/targetCalories) * 100)}% 부족합니다.`);
      } else if (intake.calories > targetCalories * (1 + tolerance * 2)) {
        deviations.push(`${week}주차: 칼로리 섭취(${intake.calories}kcal)가 목표를 ${Math.round((intake.calories/targetCalories - 1) * 100)}% 초과했습니다.`);
      }
      
      if (intake.protein < macros.protein * (1 - tolerance)) {
        deviations.push(`${week}주차: 단백질 섭취(${intake.protein}g)가 목표(${macros.protein}g)보다 부족합니다.`);
      }
    }
    return deviations;
  };

  const deviations = checkDeviation();

  const handleIntakeUpdate = (week: number, field: keyof WeeklyIntake, value: number) => {
    const current = weeklyIntake[week] || { calories: 0, protein: 0, carbs: 0, fat: 0 };
    const newIntake = { ...weeklyIntake, [week]: { ...current, [field]: value } };
    setWeeklyIntake(newIntake);
    localStorage.setItem("diet-progress", JSON.stringify(newIntake));
  };

  const macroChartData = projectionData.filter(d => d.actualCalories !== null).map(d => ({
    week: d.week,
    단백질: d.actualProtein,
    탄수화물: d.actualCarbs,
    지방: d.actualFat,
  }));

  return (
    <div className="space-y-6">
      <Card data-testid="card-diet-management-detail">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Utensils className="h-6 w-6 text-green-500" />
            식단 관리
          </CardTitle>
          <CardDescription>
            주차별 칼로리 및 영양소 섭취를 추적합니다
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-muted/50 rounded-lg p-4">
            <h3 className="font-semibold mb-2">일일 목표</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">칼로리</p>
                <p className="font-bold text-lg">{targetCalories} kcal</p>
              </div>
              <div>
                <p className="text-muted-foreground">단백질</p>
                <p className="font-bold text-lg">{macros.protein}g</p>
              </div>
              <div>
                <p className="text-muted-foreground">탄수화물</p>
                <p className="font-bold text-lg">{macros.carbs}g</p>
              </div>
              <div>
                <p className="text-muted-foreground">지방</p>
                <p className="font-bold text-lg">{macros.fat}g</p>
              </div>
            </div>
          </div>

          {deviations.length > 0 && (
            <Alert variant="destructive" data-testid="alert-diet-deviation">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <p className="font-semibold mb-2">식단 조정이 필요합니다</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {deviations.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
                <p className="mt-2 text-sm">권장: 단백질 보충제를 추가하거나 식사량을 늘리세요.</p>
              </AlertDescription>
            </Alert>
          )}

          {macroChartData.length > 0 && (
            <>
              <h3 className="font-semibold">주차별 영양소 섭취</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={macroChartData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} unit="g" />
                    <Tooltip formatter={(value: number) => [`${value}g`]} />
                    <Legend />
                    <Bar dataKey="단백질" fill="hsl(var(--chart-1))" />
                    <Bar dataKey="탄수화물" fill="hsl(var(--chart-2))" />
                    <Bar dataKey="지방" fill="hsl(var(--chart-3))" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          )}

          <div className="space-y-4">
            <h3 className="font-semibold">주차별 평균 섭취량 기록</h3>
            <div className="space-y-4">
              {[...Array(Math.min(currentWeek + 1, period))].map((_, week) => (
                <div key={week} className="border rounded-lg p-4 space-y-3">
                  <h4 className="font-medium">{week}주차</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="text-xs text-muted-foreground">칼로리 (kcal)</label>
                      <input
                        type="number"
                        value={weeklyIntake[week]?.calories ?? ""}
                        onChange={(e) => handleIntakeUpdate(week, "calories", parseInt(e.target.value) || 0)}
                        className="w-full px-2 py-1 border rounded text-sm"
                        placeholder={String(targetCalories)}
                        data-testid={`input-calories-week-${week}`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">단백질 (g)</label>
                      <input
                        type="number"
                        value={weeklyIntake[week]?.protein ?? ""}
                        onChange={(e) => handleIntakeUpdate(week, "protein", parseInt(e.target.value) || 0)}
                        className="w-full px-2 py-1 border rounded text-sm"
                        placeholder={String(macros.protein)}
                        data-testid={`input-protein-week-${week}`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">탄수화물 (g)</label>
                      <input
                        type="number"
                        value={weeklyIntake[week]?.carbs ?? ""}
                        onChange={(e) => handleIntakeUpdate(week, "carbs", parseInt(e.target.value) || 0)}
                        className="w-full px-2 py-1 border rounded text-sm"
                        placeholder={String(macros.carbs)}
                        data-testid={`input-carbs-week-${week}`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">지방 (g)</label>
                      <input
                        type="number"
                        value={weeklyIntake[week]?.fat ?? ""}
                        onChange={(e) => handleIntakeUpdate(week, "fat", parseInt(e.target.value) || 0)}
                        className="w-full px-2 py-1 border rounded text-sm"
                        placeholder={String(macros.fat)}
                        data-testid={`input-fat-week-${week}`}
                      />
                    </div>
                  </div>
                </div>
              ))}
              {currentWeek < period && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleIntakeUpdate(currentWeek, "calories", 0)}
                  data-testid="button-add-diet-week"
                >
                  + {currentWeek}주차 추가
                </Button>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={onBack}
              className="flex-1"
              data-testid="button-back-journey"
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              여정 시작으로 돌아가기
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

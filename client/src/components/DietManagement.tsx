import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ChevronLeft, Utensils, AlertTriangle, Plus, Trash2, Search, Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import type { RoadmapResult } from "@shared/schema";
import { useState } from "react";

interface DietManagementProps {
  result: RoadmapResult;
  onBack: () => void;
}

interface FoodEntry {
  id: string;
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

type MealLogs = Record<string, FoodEntry[]>;

export function DietManagement({ result, onBack }: DietManagementProps) {
  const targetCalories = result.nutrition.targetCalories;
  const macros = result.nutrition.macros;
  const period = result.weightProjection.length;
  
  const [mealLogs, setMealLogs] = useState<MealLogs>(() => {
    const saved = localStorage.getItem("meal-logs");
    return saved ? JSON.parse(saved) : {};
  });

  const [selectedWeek, setSelectedWeek] = useState(1);
  const [selectedDay, setSelectedDay] = useState(1);
  const [foodInput, setFoodInput] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const weeks = Array.from({ length: period }, (_, i) => i + 1);
  const days = ["월", "화", "수", "목", "금", "토", "일"];

  const getKey = (week: number, day: number) => `week-${week}-day-${day}`;

  const getDayFoods = (week: number, day: number): FoodEntry[] => {
    const key = getKey(week, day);
    return mealLogs[key] || [];
  };

  const getDayTotals = (week: number, day: number) => {
    const foods = getDayFoods(week, day);
    return foods.reduce(
      (acc, food) => ({
        calories: acc.calories + food.calories,
        protein: acc.protein + food.protein,
        carbs: acc.carbs + food.carbs,
        fat: acc.fat + food.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  };

  const getWeekTotals = (week: number) => {
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let daysWithData = 0;

    for (let day = 1; day <= 7; day++) {
      const dayTotals = getDayTotals(week, day);
      if (dayTotals.calories > 0) {
        totalCalories += dayTotals.calories;
        totalProtein += dayTotals.protein;
        totalCarbs += dayTotals.carbs;
        totalFat += dayTotals.fat;
        daysWithData++;
      }
    }

    return {
      avgCalories: daysWithData > 0 ? Math.round(totalCalories / daysWithData) : 0,
      avgProtein: daysWithData > 0 ? Math.round(totalProtein / daysWithData) : 0,
      avgCarbs: daysWithData > 0 ? Math.round(totalCarbs / daysWithData) : 0,
      avgFat: daysWithData > 0 ? Math.round(totalFat / daysWithData) : 0,
      daysWithData,
    };
  };

  const addFood = (food: FoodEntry) => {
    const key = getKey(selectedWeek, selectedDay);
    const newLogs = { ...mealLogs };
    if (!newLogs[key]) {
      newLogs[key] = [];
    }
    newLogs[key] = [...newLogs[key], food];
    setMealLogs(newLogs);
    localStorage.setItem("meal-logs", JSON.stringify(newLogs));
  };

  const removeFood = (foodId: string) => {
    const key = getKey(selectedWeek, selectedDay);
    const newLogs = { ...mealLogs };
    if (newLogs[key]) {
      newLogs[key] = newLogs[key].filter((f) => f.id !== foodId);
      setMealLogs(newLogs);
      localStorage.setItem("meal-logs", JSON.stringify(newLogs));
    }
  };

  const searchFood = async () => {
    if (!foodInput.trim()) return;
    
    setIsSearching(true);
    setSearchError(null);
    
    try {
      const response = await fetch("/api/nutrition/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ foodName: foodInput.trim() }),
      });
      
      const data = await response.json();
      
      if (data.error) {
        setSearchError(data.error);
      } else {
        addFood({
          id: `food-${Date.now()}`,
          name: data.name || foodInput.trim(),
          serving: data.serving || "1인분",
          calories: data.calories || 0,
          protein: data.protein || 0,
          carbs: data.carbs || 0,
          fat: data.fat || 0,
        });
        setFoodInput("");
      }
    } catch {
      setSearchError("영양 정보를 가져오는 중 오류가 발생했습니다");
    } finally {
      setIsSearching(false);
    }
  };

  const checkDeviation = () => {
    const deviations: string[] = [];
    const weekTotals = getWeekTotals(selectedWeek);
    const tolerance = 0.1;
    
    if (weekTotals.daysWithData > 0) {
      if (weekTotals.avgCalories < targetCalories * (1 - tolerance)) {
        deviations.push(`평균 칼로리(${weekTotals.avgCalories}kcal)가 목표(${targetCalories}kcal)보다 부족합니다.`);
      }
      if (weekTotals.avgProtein < macros.protein * (1 - tolerance)) {
        deviations.push(`평균 단백질(${weekTotals.avgProtein}g)이 목표(${macros.protein}g)보다 부족합니다.`);
      }
    }
    
    return deviations;
  };

  const deviations = checkDeviation();
  const dayTotals = getDayTotals(selectedWeek, selectedDay);
  const weekTotals = getWeekTotals(selectedWeek);

  const weeklyChartData = weeks.map((week) => {
    const totals = getWeekTotals(week);
    return {
      week: `${week}주차`,
      칼로리: totals.avgCalories,
      목표칼로리: targetCalories,
    };
  }).filter((d) => d.칼로리 > 0);

  return (
    <div className="space-y-6">
      <Card data-testid="card-diet-management-detail">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Utensils className="h-6 w-6 text-green-500" />
            식단 관리
          </CardTitle>
          <CardDescription>
            먹은 음식을 입력하면 AI가 자동으로 영양 성분을 분석합니다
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

          <div>
            <label className="text-sm font-medium mb-2 block">주차 선택</label>
            <div className="flex gap-2 flex-wrap">
              {weeks.map((week) => (
                <Button
                  key={week}
                  variant={selectedWeek === week ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedWeek(week)}
                  data-testid={`button-week-${week}`}
                >
                  {week}주차
                </Button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">요일 선택</label>
            <div className="flex gap-2 flex-wrap">
              {days.map((day, idx) => {
                const dayNum = idx + 1;
                const dayTotal = getDayTotals(selectedWeek, dayNum);
                return (
                  <Button
                    key={day}
                    variant={selectedDay === dayNum ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedDay(dayNum)}
                    className="relative"
                    data-testid={`button-day-${day}`}
                  >
                    {day}
                    {dayTotal.calories > 0 && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full" />
                    )}
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="border rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{selectedWeek}주차 {days[selectedDay - 1]}요일 식단</h3>
              <div className="text-sm text-muted-foreground">
                {dayTotals.calories} / {targetCalories} kcal
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={foodInput}
                onChange={(e) => setFoodInput(e.target.value)}
                className="flex-1 px-3 py-2 border rounded text-sm"
                placeholder="음식 이름 입력 (예: 닭가슴살, 현미밥, 삶은 계란)"
                data-testid="input-food-name"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !isSearching) {
                    searchFood();
                  }
                }}
              />
              <Button
                onClick={searchFood}
                disabled={isSearching || !foodInput.trim()}
                data-testid="button-search-food"
              >
                {isSearching ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    검색
                  </>
                )}
              </Button>
            </div>

            {searchError && (
              <p className="text-sm text-destructive">{searchError}</p>
            )}

            <div className="space-y-2">
              {getDayFoods(selectedWeek, selectedDay).map((food) => (
                <div
                  key={food.id}
                  className="flex items-center justify-between bg-muted/30 rounded-lg p-3"
                  data-testid={`food-entry-${food.id}`}
                >
                  <div className="flex-1">
                    <p className="font-medium">{food.name}</p>
                    <p className="text-xs text-muted-foreground">{food.serving}</p>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span>{food.calories}kcal</span>
                    <span className="text-muted-foreground">단 {food.protein}g</span>
                    <span className="text-muted-foreground">탄 {food.carbs}g</span>
                    <span className="text-muted-foreground">지 {food.fat}g</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFood(food.id)}
                      data-testid={`button-remove-${food.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}

              {getDayFoods(selectedWeek, selectedDay).length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  음식을 추가해주세요
                </p>
              )}
            </div>

            {dayTotals.calories > 0 && (
              <div className="border-t pt-4">
                <div className="grid grid-cols-4 gap-4 text-center">
                  <div>
                    <p className="text-xs text-muted-foreground">총 칼로리</p>
                    <p className={`font-bold ${dayTotals.calories >= targetCalories * 0.9 ? "text-green-500" : "text-yellow-500"}`}>
                      {dayTotals.calories} kcal
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">총 단백질</p>
                    <p className={`font-bold ${dayTotals.protein >= macros.protein * 0.9 ? "text-green-500" : "text-yellow-500"}`}>
                      {dayTotals.protein}g
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">총 탄수화물</p>
                    <p className="font-bold">{dayTotals.carbs}g</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">총 지방</p>
                    <p className="font-bold">{dayTotals.fat}g</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {weekTotals.daysWithData > 0 && (
            <div className="bg-muted/30 rounded-lg p-4">
              <h3 className="font-semibold mb-2">{selectedWeek}주차 평균 ({weekTotals.daysWithData}일 기록)</h3>
              <div className="grid grid-cols-4 gap-4 text-center text-sm">
                <div>
                  <p className="text-muted-foreground">평균 칼로리</p>
                  <p className="font-bold">{weekTotals.avgCalories} kcal</p>
                </div>
                <div>
                  <p className="text-muted-foreground">평균 단백질</p>
                  <p className="font-bold">{weekTotals.avgProtein}g</p>
                </div>
                <div>
                  <p className="text-muted-foreground">평균 탄수화물</p>
                  <p className="font-bold">{weekTotals.avgCarbs}g</p>
                </div>
                <div>
                  <p className="text-muted-foreground">평균 지방</p>
                  <p className="font-bold">{weekTotals.avgFat}g</p>
                </div>
              </div>
            </div>
          )}

          {weeklyChartData.length > 0 && (
            <>
              <h3 className="font-semibold">주차별 평균 칼로리</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyChartData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="칼로리" fill="hsl(var(--chart-1))" />
                    <Bar dataKey="목표칼로리" fill="hsl(var(--muted-foreground))" fillOpacity={0.3} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          )}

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

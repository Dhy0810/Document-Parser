import { useState, useCallback, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { GenderSelector } from "@/components/GenderSelector";
import { BodyMetricsForm } from "@/components/BodyMetricsForm";
import { GoalSettingsForm } from "@/components/GoalSettingsForm";
import { SummaryCards } from "@/components/SummaryCards";
import { WeightProjectionChart, MacroDonutChart, MuscleRadarChart } from "@/components/Charts";
import { WorkoutRoadmap } from "@/components/WorkoutRoadmap";
import { MealPlanSection } from "@/components/MealPlanSection";
import { generateRoadmap } from "@/lib/calculations";
import type { Gender, BodyMetrics, GoalSettings, RoadmapResult } from "@shared/schema";
import { Activity, Dumbbell, Target, Sparkles, RotateCcw, AlertTriangle, Info } from "lucide-react";

const STORAGE_KEY = "lean-body-roadmap-input";

interface FormState {
  gender: Gender | null;
  bodyMetrics: Partial<BodyMetrics>;
  goalSettings: Partial<GoalSettings>;
}

function loadFromStorage(): FormState | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    return null;
  }
  return null;
}

function saveToStorage(state: FormState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export default function Home() {
  const savedState = loadFromStorage();
  
  const [gender, setGender] = useState<Gender | null>(savedState?.gender ?? null);
  const [bodyMetrics, setBodyMetrics] = useState<Partial<BodyMetrics>>(
    savedState?.bodyMetrics ?? {
      experienceLevel: "beginner",
      weeklyWorkouts: 4,
    }
  );
  const [goalSettings, setGoalSettings] = useState<Partial<GoalSettings>>(
    savedState?.goalSettings ?? {
      period: 12,
      targetMuscles: [],
      customMuscles: [],
    }
  );
  const [result, setResult] = useState<RoadmapResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    saveToStorage({ gender, bodyMetrics, goalSettings });
  }, [gender, bodyMetrics, goalSettings]);

  const isFormValid = useCallback(() => {
    if (!gender) return false;
    if (!bodyMetrics.height || !bodyMetrics.weight || !bodyMetrics.bmi || !bodyMetrics.bodyFatPercentage) return false;
    if (!goalSettings.targetWeight || !goalSettings.period) return false;
    if (!goalSettings.targetMuscles || goalSettings.targetMuscles.length === 0) return false;
    if (goalSettings.targetWeight <= (bodyMetrics.weight ?? 0)) return false;
    return true;
  }, [gender, bodyMetrics, goalSettings]);

  const handleGenerate = useCallback(() => {
    if (!isFormValid()) return;
    
    setIsGenerating(true);
    
    setTimeout(() => {
      const roadmap = generateRoadmap({
        gender: gender!,
        bodyMetrics: bodyMetrics as BodyMetrics,
        goalSettings: goalSettings as GoalSettings,
      });
      setResult(roadmap);
      setIsGenerating(false);
    }, 500);
  }, [gender, bodyMetrics, goalSettings, isFormValid]);

  const handleReset = useCallback(() => {
    setGender(null);
    setBodyMetrics({
      experienceLevel: "beginner",
      weeklyWorkouts: 4,
    });
    setGoalSettings({
      period: 12,
      targetMuscles: [],
      customMuscles: [],
    });
    setResult(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Dumbbell className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-bold">마른 체형 증량 로드맵</h1>
                <p className="text-xs text-muted-foreground hidden sm:block">
                  개인화된 운동/식단 계획으로 건강하게 증량하세요
                </p>
              </div>
            </div>
            {result && (
              <Button variant="outline" size="sm" onClick={handleReset} data-testid="button-reset">
                <RotateCcw className="h-4 w-4 mr-2" />
                초기화
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card data-testid="card-gender">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  성별 선택
                </CardTitle>
                <CardDescription>
                  성별에 따라 권장 체지방률과 칼로리 계산이 달라집니다
                </CardDescription>
              </CardHeader>
              <CardContent>
                <GenderSelector value={gender} onChange={setGender} />
              </CardContent>
            </Card>

            <Card data-testid="card-body-metrics">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  인바디 지표
                </CardTitle>
                <CardDescription>
                  현재 신체 상태를 입력해주세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BodyMetricsForm
                  value={bodyMetrics}
                  onChange={setBodyMetrics}
                  disabled={!gender}
                />
                {!gender && (
                  <p className="text-xs text-muted-foreground mt-4 flex items-center gap-1">
                    <Info className="h-3 w-3" />
                    먼저 성별을 선택해주세요
                  </p>
                )}
              </CardContent>
            </Card>

            <Card data-testid="card-goal-settings">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  목표 설정
                </CardTitle>
                <CardDescription>
                  목표 체중과 키우고 싶은 부위를 선택하세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                <GoalSettingsForm
                  value={goalSettings}
                  onChange={setGoalSettings}
                  currentWeight={bodyMetrics.weight}
                  disabled={!gender}
                />
              </CardContent>
            </Card>

            <Button
              className="w-full gap-2"
              size="lg"
              onClick={handleGenerate}
              disabled={!isFormValid() || isGenerating}
              data-testid="button-generate"
            >
              {isGenerating ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  생성 중...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  로드맵 생성
                </>
              )}
            </Button>
          </div>

          <div className="space-y-6">
            {!result ? (
              <Card className="min-h-[400px] flex items-center justify-center" data-testid="card-empty-state">
                <CardContent className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                    <Sparkles className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-medium mb-2">로드맵이 여기에 표시됩니다</h3>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    왼쪽 폼을 채우고 "로드맵 생성" 버튼을 클릭하면
                    개인화된 운동/식단 계획이 생성됩니다
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                {result.warnings.length > 0 && (
                  <Alert variant="destructive" data-testid="alert-warnings">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <ul className="list-disc list-inside space-y-1">
                        {result.warnings.map((warning, index) => (
                          <li key={index}>{warning}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}

                <SummaryCards result={result} />

                <div className="grid grid-cols-1 gap-6">
                  <WeightProjectionChart data={result.weightProjection} />
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <MacroDonutChart macros={result.nutrition.macros} />
                    <MuscleRadarChart targetMuscles={result.workoutSummary.priorityMuscles} />
                  </div>
                </div>

                <WorkoutRoadmap routine={result.workoutRoutine} />

                <MealPlanSection templates={result.mealTemplates} />

                {result.rationale.length > 0 && (
                  <Card data-testid="card-rationale">
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Info className="h-5 w-5" />
                        추천 근거
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {result.rationale.map((reason, index) => (
                          <li key={index} className="text-sm text-muted-foreground flex gap-2">
                            <span className="text-primary">•</span>
                            {reason}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

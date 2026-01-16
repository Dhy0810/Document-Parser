import { useState, useCallback, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { GenderSelector } from "@/components/GenderSelector";
import { BodyMetricsForm } from "@/components/BodyMetricsForm";
import { GoalSettingsForm } from "@/components/GoalSettingsForm";
import { SummaryCards } from "@/components/SummaryCards";
import { WeightProjectionChart, MacroDonutChart } from "@/components/Charts";
import { WorkoutRoadmap } from "@/components/WorkoutRoadmap";
import { MealPlanSection } from "@/components/MealPlanSection";
import { WorkoutManagement } from "@/components/WorkoutManagement";
import { DietManagement } from "@/components/DietManagement";
import { WeightManagement } from "@/components/WeightManagement";
import { generateRoadmap } from "@/lib/calculations";
import type { Gender, BodyMetrics, GoalSettings, RoadmapResult } from "@shared/schema";
import { Activity, Dumbbell, Target, Sparkles, RotateCcw, AlertTriangle, Info, ChevronLeft, ChevronRight, Utensils, Scale, TrendingUp, Calendar } from "lucide-react";
import coverImage from "@assets/image_1768537211182.png";

const STORAGE_KEY = "lean-body-roadmap-input";

type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

const STEP_TITLES: Record<Exclude<Step, 0>, string> = {
  1: "성별 선택",
  2: "인바디 지표",
  3: "목표 설정",
  4: "로드맵 제시",
  5: "여정 시작",
  6: "운동 관리",
  7: "식단 관리",
  8: "체중 관리",
};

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
  }
}

export default function Home() {
  const savedState = loadFromStorage();
  
  const [step, setStep] = useState<Step>(0);
  const [gender, setGender] = useState<Gender | null>(savedState?.gender ?? null);
  const [bodyMetrics, setBodyMetrics] = useState<Partial<BodyMetrics>>(
    savedState?.bodyMetrics ?? {
      experienceLevel: "beginner",
      weeklyWorkouts: 4,
    }
  );
  const [goalSettings, setGoalSettings] = useState<Partial<GoalSettings>>(
    savedState?.goalSettings ?? {
      period: 8,
      targetMuscles: [],
      customMuscles: [],
    }
  );
  const [result, setResult] = useState<RoadmapResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    saveToStorage({ gender, bodyMetrics, goalSettings });
  }, [gender, bodyMetrics, goalSettings]);

  const isStep1Valid = useCallback(() => {
    return gender !== null;
  }, [gender]);

  const isStep2Valid = useCallback(() => {
    return (
      bodyMetrics.height !== undefined &&
      bodyMetrics.height > 0 &&
      bodyMetrics.weight !== undefined &&
      bodyMetrics.weight > 0 &&
      bodyMetrics.bmi !== undefined &&
      bodyMetrics.bodyFatPercentage !== undefined
    );
  }, [bodyMetrics]);

  const isStep3Valid = useCallback(() => {
    return (
      goalSettings.targetWeight !== undefined &&
      goalSettings.targetWeight > (bodyMetrics.weight ?? 0) &&
      goalSettings.period !== undefined &&
      goalSettings.period > 0
    );
  }, [goalSettings, bodyMetrics.weight]);

  const canProceed = useCallback(() => {
    switch (step) {
      case 1: return isStep1Valid();
      case 2: return isStep2Valid();
      case 3: return isStep3Valid();
      default: return false;
    }
  }, [step, isStep1Valid, isStep2Valid, isStep3Valid]);

  const handleNext = useCallback(() => {
    if (step === 3 && canProceed()) {
      setIsGenerating(true);
      setTimeout(() => {
        const roadmap = generateRoadmap({
          gender: gender!,
          bodyMetrics: bodyMetrics as BodyMetrics,
          goalSettings: goalSettings as GoalSettings,
        });
        setResult(roadmap);
        setIsGenerating(false);
        setStep(4);
      }, 500);
    } else if (step < 3 && canProceed()) {
      setStep((step + 1) as Step);
    }
  }, [step, canProceed, gender, bodyMetrics, goalSettings]);

  const handleBack = useCallback(() => {
    if (step > 1) {
      if (step === 4) {
        setResult(null);
      }
      setStep((step - 1) as Step);
    }
  }, [step]);

  const handleReset = useCallback(() => {
    setStep(1);
    setGender(null);
    setBodyMetrics({
      experienceLevel: "beginner",
      weeklyWorkouts: 4,
    });
    setGoalSettings({
      period: 8,
      targetMuscles: [],
      customMuscles: [],
    });
    setResult(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const handleGenderSelect = (selectedGender: Gender) => {
    setGender(selectedGender);
    setTimeout(() => setStep(2), 300);
  };

  const progressValue = step === 0 ? 0 : step === 5 ? 100 : ((step - 1) / 4) * 100;

  // Cover page (step 0)
  if (step === 0) {
    return (
      <div 
        className="min-h-screen bg-background flex flex-col items-center justify-center cursor-pointer"
        onClick={() => setStep(1)}
        data-testid="cover-page"
      >
        <div className="relative w-full max-w-md px-4">
          <img 
            src={coverImage} 
            alt="건강한 멸치 탈출 프로젝트" 
            className="w-full rounded-2xl shadow-2xl"
          />
          <div className="mt-8 text-center">
            <h1 className="text-2xl font-bold mb-4">건강한 멸치 탈출 프로젝트</h1>
            <p className="text-lg text-muted-foreground animate-pulse">
              화면을 클릭하세요
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Dumbbell className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-bold">건강한 멸치 탈출 프로젝트</h1>
                <p className="text-xs text-muted-foreground">
                  {STEP_TITLES[step as Exclude<Step, 0>]}
                </p>
              </div>
            </div>
            {step > 1 && (
              <Button variant="outline" size="sm" onClick={handleReset} data-testid="button-reset">
                <RotateCcw className="h-4 w-4 mr-2" />
                초기화
              </Button>
            )}
          </div>
          <div className="mt-4">
            <Progress value={progressValue} className="h-2" data-testid="progress-bar" />
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span className={step >= 1 ? "text-primary font-medium" : ""}>1. 성별</span>
              <span className={step >= 2 ? "text-primary font-medium" : ""}>2. 인바디</span>
              <span className={step >= 3 ? "text-primary font-medium" : ""}>3. 목표</span>
              <span className={step >= 4 ? "text-primary font-medium" : ""}>4. 로드맵</span>
              <span className={step >= 5 ? "text-primary font-medium" : ""}>5. 시작</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-6">
        {step === 1 && (
          <Card data-testid="card-gender">
            <CardHeader className="text-center">
              <CardTitle className="text-xl flex items-center justify-center gap-2">
                <Activity className="h-6 w-6" />
                성별을 선택해주세요
              </CardTitle>
              <CardDescription>
                성별에 따라 권장 체지방률과 칼로리 계산이 달라집니다
              </CardDescription>
            </CardHeader>
            <CardContent className="pb-8">
              <GenderSelector value={gender} onChange={handleGenderSelect} />
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card data-testid="card-body-metrics">
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <Activity className="h-6 w-6" />
                인바디 지표 입력
              </CardTitle>
              <CardDescription>
                현재 신체 상태를 입력해주세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <BodyMetricsForm
                value={bodyMetrics}
                onChange={setBodyMetrics}
              />
              
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  className="flex-1"
                  data-testid="button-back"
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  이전
                </Button>
                <Button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="flex-1"
                  data-testid="button-next"
                >
                  다음
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card data-testid="card-goal-settings">
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <Target className="h-6 w-6" />
                목표 설정
              </CardTitle>
              <CardDescription>
                목표 체중과 기간을 설정해주세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <GoalSettingsForm
                value={goalSettings}
                onChange={setGoalSettings}
                currentWeight={bodyMetrics.weight}
              />
              
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  className="flex-1"
                  data-testid="button-back"
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  이전
                </Button>
                <Button
                  onClick={handleNext}
                  disabled={!canProceed() || isGenerating}
                  className="flex-1"
                  data-testid="button-generate"
                >
                  {isGenerating ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent mr-2" />
                      생성 중...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      로드맵 생성
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 4 && result && (
          <div className="space-y-6">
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

            <WeightProjectionChart data={result.weightProjection} />
            
            <MacroDonutChart macros={result.nutrition.macros} />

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

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={handleBack}
                className="flex-1"
                data-testid="button-back"
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                목표 수정
              </Button>
              <Button
                onClick={handleReset}
                variant="outline"
                className="flex-1"
                data-testid="button-restart"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                처음부터 다시
              </Button>
              <Button
                onClick={() => setStep(5)}
                className="flex-1"
                data-testid="button-start-journey"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                프로젝트 시작
              </Button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-6">
            <Card data-testid="card-journey">
              <CardHeader className="text-center">
                <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Dumbbell className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-2xl">여정 시작</CardTitle>
                <CardDescription className="text-base">
                  관리하고 싶은 항목을 선택하세요
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div 
                  className="border rounded-lg p-4 cursor-pointer hover-elevate transition-all"
                  onClick={() => setStep(6)}
                  data-testid="card-workout-management"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                      <Dumbbell className="h-6 w-6 text-blue-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">운동 관리</h3>
                      <p className="text-sm text-muted-foreground">주차별 운동 진행 상황 및 강도 조절</p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>

                <div 
                  className="border rounded-lg p-4 cursor-pointer hover-elevate transition-all"
                  onClick={() => setStep(7)}
                  data-testid="card-diet-management"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                      <Utensils className="h-6 w-6 text-green-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">식단 관리</h3>
                      <p className="text-sm text-muted-foreground">주차별 칼로리 및 영양소 섭취 추적</p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>

                <div 
                  className="border rounded-lg p-4 cursor-pointer hover-elevate transition-all"
                  onClick={() => setStep(8)}
                  data-testid="card-weight-management"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-purple-500/10 flex items-center justify-center">
                      <Scale className="h-6 w-6 text-purple-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">체중 관리</h3>
                      <p className="text-sm text-muted-foreground">주차별 체중 기록 및 예측 비교</p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setStep(4)}
                    className="flex-1"
                    data-testid="button-view-roadmap"
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    로드맵 다시 보기
                  </Button>
                  <Button
                    onClick={handleReset}
                    variant="outline"
                    className="flex-1"
                    data-testid="button-new-project"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    새 프로젝트
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {step === 6 && result && (
          <WorkoutManagement 
            result={result} 
            onBack={() => setStep(5)} 
          />
        )}

        {step === 7 && result && (
          <DietManagement 
            result={result} 
            onBack={() => setStep(5)} 
          />
        )}

        {step === 8 && result && (
          <WeightManagement 
            result={result}
            currentWeight={bodyMetrics.weight ?? 0}
            targetWeight={goalSettings.targetWeight ?? 0}
            period={goalSettings.period ?? 8}
            onBack={() => setStep(5)} 
          />
        )}
      </main>
    </div>
  );
}

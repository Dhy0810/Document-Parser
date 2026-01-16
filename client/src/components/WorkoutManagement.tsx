import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ChevronLeft, Dumbbell, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Area, ComposedChart } from "recharts";
import type { RoadmapResult } from "@shared/schema";
import { useState } from "react";

interface WorkoutManagementProps {
  result: RoadmapResult;
  onBack: () => void;
}

export function WorkoutManagement({ result, onBack }: WorkoutManagementProps) {
  const period = result.weightProjection.length;
  const [weeklyProgress, setWeeklyProgress] = useState<Record<number, number>>(() => {
    const saved = localStorage.getItem("workout-progress");
    return saved ? JSON.parse(saved) : {};
  });

  const generateWorkoutProjection = () => {
    const data = [];
    for (let week = 0; week <= period; week++) {
      const idealProgress = Math.min(100, (week / period) * 100);
      const lowerBound = Math.max(0, idealProgress - 15);
      const upperBound = Math.min(100, idealProgress + 10);
      const actual = weeklyProgress[week] ?? null;
      
      data.push({
        week: `${week}주차`,
        weekNum: week,
        ideal: Math.round(idealProgress),
        lowerBound: Math.round(lowerBound),
        upperBound: Math.round(upperBound),
        actual: actual,
        range: [Math.round(lowerBound), Math.round(upperBound)],
      });
    }
    return data;
  };

  const projectionData = generateWorkoutProjection();
  const currentWeek = Object.keys(weeklyProgress).length;
  
  const checkDeviation = () => {
    const deviations: string[] = [];
    for (const [weekStr, progress] of Object.entries(weeklyProgress)) {
      const week = parseInt(weekStr);
      const data = projectionData.find(d => d.weekNum === week);
      if (data && progress < data.lowerBound) {
        deviations.push(`${week}주차: 운동 진행률(${progress}%)이 예상 범위(${data.lowerBound}~${data.upperBound}%)보다 낮습니다.`);
      }
    }
    return deviations;
  };

  const deviations = checkDeviation();

  const handleProgressUpdate = (week: number, value: number) => {
    const newProgress = { ...weeklyProgress, [week]: value };
    setWeeklyProgress(newProgress);
    localStorage.setItem("workout-progress", JSON.stringify(newProgress));
  };

  return (
    <div className="space-y-6">
      <Card data-testid="card-workout-management-detail">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Dumbbell className="h-6 w-6 text-blue-500" />
            운동 관리
          </CardTitle>
          <CardDescription>
            주차별 이상적인 운동 진행률과 실제 진행 상황을 비교합니다
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {deviations.length > 0 && (
            <Alert variant="destructive" data-testid="alert-workout-deviation">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <p className="font-semibold mb-2">계획 조정이 필요합니다</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {deviations.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
                <p className="mt-2 text-sm">권장: 운동 강도(RPE)를 낮추거나 휴식일을 추가하세요.</p>
              </AlertDescription>
            </Alert>
          )}

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={projectionData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} unit="%" />
                <Tooltip 
                  formatter={(value: number, name: string) => {
                    const labels: Record<string, string> = {
                      ideal: "이상적 진행률",
                      actual: "실제 진행률",
                      lowerBound: "최소 권장",
                      upperBound: "최대 권장",
                    };
                    return [`${value}%`, labels[name] || name];
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="upperBound" 
                  stackId="1"
                  stroke="none"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.1}
                />
                <Line 
                  type="monotone" 
                  dataKey="ideal" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  dot={false}
                  name="ideal"
                />
                <Line 
                  type="monotone" 
                  dataKey="lowerBound" 
                  stroke="hsl(var(--muted-foreground))" 
                  strokeWidth={1}
                  strokeDasharray="5 5"
                  dot={false}
                  name="lowerBound"
                />
                <Line 
                  type="monotone" 
                  dataKey="actual" 
                  stroke="hsl(var(--chart-1))" 
                  strokeWidth={2}
                  dot={{ fill: "hsl(var(--chart-1))", r: 4 }}
                  connectNulls
                  name="actual"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-primary" />
              <span>이상적 진행률</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-muted-foreground" style={{ borderStyle: "dashed" }} />
              <span>최소 권장</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-2 rounded" style={{ backgroundColor: "hsl(var(--chart-1))" }} />
              <span>실제 진행</span>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">주차별 진행률 기록</h3>
            <div className="grid gap-3">
              {[...Array(Math.min(currentWeek + 1, period))].map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <span className="w-16 text-sm font-medium">{i}주차</span>
                  <div className="flex-1">
                    <Progress value={weeklyProgress[i] ?? 0} className="h-2" />
                  </div>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={weeklyProgress[i] ?? ""}
                    onChange={(e) => handleProgressUpdate(i, Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                    className="w-16 px-2 py-1 border rounded text-center text-sm"
                    placeholder="0"
                    data-testid={`input-workout-week-${i}`}
                  />
                  <span className="text-sm text-muted-foreground">%</span>
                </div>
              ))}
              {currentWeek < period && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleProgressUpdate(currentWeek, 0)}
                  data-testid="button-add-week"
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

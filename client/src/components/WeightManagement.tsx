import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ChevronLeft, Scale, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Area, ComposedChart } from "recharts";
import { useState } from "react";

interface WeightManagementProps {
  result: {
    weightProjection: Array<{ week: number; weight: number }>;
  };
  currentWeight: number;
  targetWeight: number;
  period: number;
  onBack: () => void;
}

export function WeightManagement({ result, currentWeight, targetWeight, period, onBack }: WeightManagementProps) {
  const [weeklyWeight, setWeeklyWeight] = useState<Record<number, number>>(() => {
    const saved = localStorage.getItem("weight-progress");
    return saved ? JSON.parse(saved) : { 0: currentWeight };
  });

  const weeklyGain = (targetWeight - currentWeight) / period;
  const tolerance = 0.3;

  const generateWeightProjection = () => {
    const data = [];
    const weeksRecorded = Math.max(1, Object.keys(weeklyWeight).length);
    
    for (let week = 0; week <= period; week++) {
      const idealWeight = currentWeight + (weeklyGain * week);
      const lowerBound = idealWeight - tolerance;
      const upperBound = idealWeight + tolerance * 2;
      const actual = weeklyWeight[week] ?? null;
      
      data.push({
        week: `${week}주차`,
        weekNum: week,
        ideal: parseFloat(idealWeight.toFixed(1)),
        lowerBound: parseFloat(lowerBound.toFixed(1)),
        upperBound: parseFloat(upperBound.toFixed(1)),
        actual: actual ? parseFloat(actual.toFixed(1)) : null,
      });
    }
    return data;
  };

  const projectionData = generateWeightProjection();
  const recordedWeeks = Object.keys(weeklyWeight).map(Number).sort((a, b) => a - b);
  const latestWeek = recordedWeeks.length > 0 ? Math.max(...recordedWeeks) : 0;

  const checkDeviation = () => {
    const deviations: { week: number; message: string; adjustment: string }[] = [];
    
    for (const [weekStr, weight] of Object.entries(weeklyWeight)) {
      const week = parseInt(weekStr);
      if (week === 0) continue;
      
      const data = projectionData.find(d => d.weekNum === week);
      if (!data) continue;
      
      if (weight < data.lowerBound) {
        const deficit = data.ideal - weight;
        const extraCalories = Math.round(deficit * 7700 / 7);
        deviations.push({
          week,
          message: `${week}주차: 체중(${weight}kg)이 예상(${data.ideal}kg)보다 ${deficit.toFixed(1)}kg 낮습니다.`,
          adjustment: `일일 칼로리를 ${extraCalories}kcal 추가로 섭취하세요.`,
        });
      } else if (weight > data.upperBound) {
        const excess = weight - data.ideal;
        deviations.push({
          week,
          message: `${week}주차: 체중(${weight}kg)이 예상보다 ${excess.toFixed(1)}kg 높습니다.`,
          adjustment: `지방 증가를 방지하기 위해 유산소 운동을 추가하세요.`,
        });
      }
    }
    return deviations;
  };

  const deviations = checkDeviation();

  const handleWeightUpdate = (week: number, value: number) => {
    const newWeights = { ...weeklyWeight, [week]: value };
    setWeeklyWeight(newWeights);
    localStorage.setItem("weight-progress", JSON.stringify(newWeights));
  };

  const calculateProgress = () => {
    if (recordedWeeks.length < 2) return null;
    const latestWeight = weeklyWeight[latestWeek];
    const gained = latestWeight - currentWeight;
    const totalToGain = targetWeight - currentWeight;
    const progressPercent = (gained / totalToGain) * 100;
    const weeklyAvg = gained / latestWeek;
    
    return {
      gained: gained.toFixed(1),
      progressPercent: Math.min(100, Math.max(0, progressPercent)).toFixed(0),
      weeklyAvg: weeklyAvg.toFixed(2),
      onTrack: weeklyAvg >= weeklyGain * 0.8,
    };
  };

  const progress = calculateProgress();

  const minWeight = Math.min(currentWeight - 1, ...Object.values(weeklyWeight));
  const maxWeight = Math.max(targetWeight + 1, ...Object.values(weeklyWeight));

  return (
    <div className="space-y-6">
      <Card data-testid="card-weight-management-detail">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scale className="h-6 w-6 text-purple-500" />
            체중 관리
          </CardTitle>
          <CardDescription>
            주차별 체중 변화를 기록하고 예측과 비교합니다
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-muted/50 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground">시작 체중</p>
              <p className="font-bold text-lg">{currentWeight}kg</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground">목표 체중</p>
              <p className="font-bold text-lg">{targetWeight}kg</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground">주간 목표</p>
              <p className="font-bold text-lg">+{weeklyGain.toFixed(2)}kg</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground">목표 기간</p>
              <p className="font-bold text-lg">{period}주</p>
            </div>
          </div>

          {progress && (
            <div className={`rounded-lg p-4 ${progress.onTrack ? "bg-green-500/10" : "bg-yellow-500/10"}`}>
              <div className="flex items-center gap-2 mb-2">
                {progress.onTrack ? (
                  <TrendingUp className="h-5 w-5 text-green-500" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-yellow-500" />
                )}
                <span className="font-semibold">
                  {progress.onTrack ? "순조롭게 진행 중!" : "약간의 조정이 필요합니다"}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                현재까지 {progress.gained}kg 증가 (목표의 {progress.progressPercent}% 달성)
              </p>
              <p className="text-sm text-muted-foreground">
                주간 평균: +{progress.weeklyAvg}kg (목표: +{weeklyGain.toFixed(2)}kg)
              </p>
            </div>
          )}

          {deviations.length > 0 && (
            <Alert variant="destructive" data-testid="alert-weight-deviation">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <p className="font-semibold mb-2">계획 조정 권장</p>
                {deviations.map((d, i) => (
                  <div key={i} className="mb-2">
                    <p className="text-sm">{d.message}</p>
                    <p className="text-sm font-medium text-primary">{d.adjustment}</p>
                  </div>
                ))}
              </AlertDescription>
            </Alert>
          )}

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={projectionData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                <YAxis 
                  domain={[Math.floor(minWeight), Math.ceil(maxWeight)]} 
                  tick={{ fontSize: 12 }} 
                  unit="kg"
                />
                <Tooltip 
                  formatter={(value: number, name: string) => {
                    const labels: Record<string, string> = {
                      ideal: "예상 체중",
                      actual: "실제 체중",
                      lowerBound: "허용 범위 하한",
                      upperBound: "허용 범위 상한",
                    };
                    return [`${value}kg`, labels[name] || name];
                  }}
                />
                <ReferenceLine y={targetWeight} stroke="hsl(var(--primary))" strokeDasharray="5 5" label={{ value: "목표", fill: "hsl(var(--primary))", fontSize: 12 }} />
                <Area 
                  type="monotone" 
                  dataKey="upperBound" 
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
                  strokeWidth={3}
                  dot={{ fill: "hsl(var(--chart-1))", r: 5 }}
                  connectNulls
                  name="actual"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center gap-4 text-sm flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-primary" />
              <span>예상 체중</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-2 bg-primary/20 rounded" />
              <span>허용 범위</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-2 rounded" style={{ backgroundColor: "hsl(var(--chart-1))" }} />
              <span>실제 체중</span>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">주차별 체중 기록</h3>
            <div className="grid gap-3">
              {[...Array(Math.min(latestWeek + 2, period + 1))].map((_, week) => (
                <div key={week} className="flex items-center gap-4">
                  <span className="w-16 text-sm font-medium">{week}주차</span>
                  <input
                    type="number"
                    step="0.1"
                    value={weeklyWeight[week] ?? ""}
                    onChange={(e) => handleWeightUpdate(week, parseFloat(e.target.value) || 0)}
                    className="flex-1 px-3 py-2 border rounded text-sm"
                    placeholder={week === 0 ? String(currentWeight) : `예상: ${(currentWeight + weeklyGain * week).toFixed(1)}`}
                    data-testid={`input-weight-week-${week}`}
                  />
                  <span className="text-sm text-muted-foreground">kg</span>
                  {weeklyWeight[week] && week > 0 && (
                    <span className={`text-sm font-medium ${weeklyWeight[week] > (weeklyWeight[week - 1] || currentWeight) ? "text-green-500" : "text-red-500"}`}>
                      {weeklyWeight[week] > (weeklyWeight[week - 1] || currentWeight) ? "+" : ""}
                      {(weeklyWeight[week] - (weeklyWeight[week - 1] || currentWeight)).toFixed(1)}
                    </span>
                  )}
                </div>
              ))}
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

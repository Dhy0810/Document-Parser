import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WeeklyProjection, MacroNutrients, MuscleGroup } from "@shared/schema";
import { muscleGroupLabels } from "@shared/schema";
import { getMuscleRadarData } from "@/lib/calculations";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from "recharts";

interface WeightProjectionChartProps {
  data: WeeklyProjection[];
}

export function WeightProjectionChart({ data }: WeightProjectionChartProps) {
  return (
    <Card data-testid="chart-weight-projection">
      <CardHeader>
        <CardTitle className="text-base">체중 변화 예측</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="week"
                tickFormatter={(val) => `${val}주`}
                className="text-xs"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis
                domain={["dataMin - 1", "dataMax + 1"]}
                tickFormatter={(val) => `${val}kg`}
                className="text-xs"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
                width={50}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  borderColor: "hsl(var(--border))",
                  borderRadius: "8px",
                }}
                labelFormatter={(val) => `${val}주차`}
                formatter={(val: number) => [`${val}kg`, "체중"]}
              />
              <Line
                type="monotone"
                dataKey="weight"
                stroke="hsl(var(--chart-1))"
                strokeWidth={2}
                dot={{ fill: "hsl(var(--chart-1))", strokeWidth: 0 }}
                activeDot={{ r: 6, fill: "hsl(var(--chart-1))" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

interface MacroDonutChartProps {
  macros: MacroNutrients;
}

export function MacroDonutChart({ macros }: MacroDonutChartProps) {
  const data = [
    { name: "단백질", value: macros.protein * 4, grams: macros.protein },
    { name: "탄수화물", value: macros.carbs * 4, grams: macros.carbs },
    { name: "지방", value: macros.fat * 9, grams: macros.fat },
  ];

  const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-4))"];

  return (
    <Card data-testid="chart-macro-donut">
      <CardHeader>
        <CardTitle className="text-base">매크로 분포</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  borderColor: "hsl(var(--border))",
                  borderRadius: "8px",
                }}
                formatter={(val: number, name: string, props) => [
                  `${props.payload.grams}g (${val}kcal)`,
                  name,
                ]}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value) => <span className="text-sm">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

interface MuscleRadarChartProps {
  targetMuscles: (MuscleGroup | string)[];
}

export function MuscleRadarChart({ targetMuscles }: MuscleRadarChartProps) {
  const validMuscles = targetMuscles.filter((m): m is MuscleGroup => 
    ["chest", "back", "shoulders", "legs", "glutes", "arms", "core"].includes(m as string)
  );
  const data = getMuscleRadarData(validMuscles).map((item) => ({
    ...item,
    muscleLabel: muscleGroupLabels[item.muscle].ko,
  }));

  return (
    <Card data-testid="chart-muscle-radar">
      <CardHeader>
        <CardTitle className="text-base">부위별 우선순위</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
              <PolarGrid stroke="hsl(var(--border))" />
              <PolarAngleAxis
                dataKey="muscleLabel"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 100]}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
              />
              <Radar
                name="우선순위"
                dataKey="priority"
                stroke="hsl(var(--chart-3))"
                fill="hsl(var(--chart-3))"
                fillOpacity={0.4}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  borderColor: "hsl(var(--border))",
                  borderRadius: "8px",
                }}
                formatter={(val: number) => [`${val}%`, "우선순위"]}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-muted-foreground text-center mt-2">
          선택한 부위는 높은 점수로 표시됩니다
        </p>
      </CardContent>
    </Card>
  );
}

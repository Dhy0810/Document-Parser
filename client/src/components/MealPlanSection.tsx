import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { MealTemplate } from "@shared/schema";
import { Utensils, Coffee, Sun, Cookie, Moon, Dumbbell } from "lucide-react";

interface MealPlanSectionProps {
  templates: MealTemplate[];
}

const timeIcons: Record<string, typeof Coffee> = {
  Breakfast: Coffee,
  Lunch: Sun,
  Snack: Cookie,
  Dinner: Moon,
  "Pre-workout": Dumbbell,
  "Post-workout": Dumbbell,
};

function MealCard({ template }: { template: MealTemplate }) {
  return (
    <div className="space-y-4" data-testid={`meal-template-${template.id}`}>
      <p className="text-sm text-muted-foreground">{template.description}</p>
      <div className="space-y-3">
        {template.meals.map((meal, index) => {
          const Icon = timeIcons[meal.time] || Coffee;
          return (
            <div key={index} className="flex gap-3 p-3 bg-muted/30 rounded-lg" data-testid={`meal-${template.id}-${index}`}>
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm" data-testid={`meal-time-${template.id}-${index}`}>{meal.timeKo}</p>
                <ul className="mt-1 space-y-0.5">
                  {meal.foods.map((food, foodIndex) => (
                    <li key={foodIndex} className="text-sm text-muted-foreground" data-testid={`meal-food-${template.id}-${index}-${foodIndex}`}>
                      • {food}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MealPlanSection({ templates }: MealPlanSectionProps) {
  return (
    <Card data-testid="card-meal-plan">
      <CardHeader>
        <div className="flex items-center justify-between gap-2 flex-wrap" data-testid="meal-plan-header">
          <CardTitle className="text-base flex items-center gap-2">
            <Utensils className="h-5 w-5" />
            식단 로드맵
          </CardTitle>
          <Badge variant="secondary">소화 부담 최소화</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          3가지 템플릿 중 본인에게 맞는 것을 선택하세요
        </p>
      </CardHeader>
      <CardContent>
        <div className="mb-4 p-3 bg-muted/50 rounded-lg">
          <p className="text-xs text-muted-foreground">
            <strong>식단 원칙:</strong> 폭식 금지, 하루 3끼+간식 1~2회로 분산. 액상 칼로리(쉐이크/요거트) 활용. 지방은 올리브유/견과류/땅콩버터로 소량 섭취.
          </p>
        </div>

        <Tabs defaultValue={templates[0]?.id} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-4">
            {templates.map((template) => (
              <TabsTrigger key={template.id} value={template.id} data-testid={`tab-meal-${template.id}`}>
                {template.nameKo.split(" ")[0]}
              </TabsTrigger>
            ))}
          </TabsList>
          {templates.map((template) => (
            <TabsContent key={template.id} value={template.id}>
              <MealCard template={template} />
            </TabsContent>
          ))}
        </Tabs>

        <div className="mt-6 space-y-3">
          <h4 className="text-sm font-medium">권장 식품 리스트</h4>
          
          <div className="grid gap-3">
            <div className="p-3 rounded-lg border">
              <p className="text-xs font-medium text-chart-2 mb-1">탄수화물 (소화 부담 낮음)</p>
              <p className="text-xs text-muted-foreground">
                흰쌀밥, 죽, 파스타, 감자, 고구마, 바나나, 식빵, 베이글, 오트밀, 시리얼
              </p>
            </div>
            
            <div className="p-3 rounded-lg border">
              <p className="text-xs font-medium text-chart-1 mb-1">단백질</p>
              <p className="text-xs text-muted-foreground">
                닭가슴살/닭다리살, 달걀, 두부, 흰살생선, 그릭요거트, 우유(락토프리), 단백질 파우더
              </p>
            </div>
            
            <div className="p-3 rounded-lg border">
              <p className="text-xs font-medium text-chart-4 mb-1">지방</p>
              <p className="text-xs text-muted-foreground">
                올리브유, 아보카도, 견과류(소량), 땅콩버터, 치즈(소량)
              </p>
            </div>
            
            <div className="p-3 rounded-lg border">
              <p className="text-xs font-medium text-chart-3 mb-1">간식/보충 (증량용)</p>
              <p className="text-xs text-muted-foreground">
                바나나+우유+단백질+땅콩버터 쉐이크, 그릭요거트+꿀+시리얼, 베이글+크림치즈+계란, 주먹밥+참치
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

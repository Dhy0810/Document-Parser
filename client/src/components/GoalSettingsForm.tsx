import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";
import type { GoalSettings, MuscleGroup, Period } from "@shared/schema";
import { muscleGroupLabels } from "@shared/schema";
import { AlertCircle, Plus, X } from "lucide-react";

interface GoalSettingsFormProps {
  value: Partial<GoalSettings>;
  onChange: (settings: Partial<GoalSettings>) => void;
  currentWeight?: number;
  disabled?: boolean;
}

const ALL_MUSCLES: MuscleGroup[] = ["chest", "back", "shoulders", "legs", "glutes", "arms", "core"];
const PERIODS: Period[] = [4, 8, 12];

export function GoalSettingsForm({ value, onChange, currentWeight, disabled }: GoalSettingsFormProps) {
  const [customInput, setCustomInput] = useState("");
  const [targetWeightError, setTargetWeightError] = useState<string | null>(null);

  const handleTargetWeightChange = (rawValue: string) => {
    const numValue = rawValue === "" ? undefined : parseFloat(rawValue);
    
    if (numValue !== undefined && currentWeight !== undefined) {
      if (numValue <= currentWeight) {
        setTargetWeightError("목표 체중은 현재 체중보다 높아야 합니다");
      } else if (numValue - currentWeight > 20) {
        setTargetWeightError("목표가 너무 높습니다. 단계적으로 설정하세요");
      } else {
        setTargetWeightError(null);
      }
    } else {
      setTargetWeightError(null);
    }
    
    onChange({ ...value, targetWeight: numValue });
  };

  const handleMuscleToggle = (muscle: MuscleGroup) => {
    const current = value.targetMuscles ?? [];
    const isSelected = current.includes(muscle);
    
    if (isSelected) {
      onChange({ ...value, targetMuscles: current.filter((m) => m !== muscle) });
    } else if (current.length < 5) {
      onChange({ ...value, targetMuscles: [...current, muscle] });
    }
  };

  const handleAddCustomMuscle = () => {
    if (customInput.trim()) {
      const current = value.customMuscles ?? [];
      if (!current.includes(customInput.trim())) {
        onChange({ ...value, customMuscles: [...current, customInput.trim()] });
      }
      setCustomInput("");
    }
  };

  const handleRemoveCustomMuscle = (muscle: string) => {
    const current = value.customMuscles ?? [];
    onChange({ ...value, customMuscles: current.filter((m) => m !== muscle) });
  };

  const selectedCount = (value.targetMuscles?.length ?? 0) + (value.customMuscles?.length ?? 0);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="targetWeight" className="text-sm font-medium">
          목표 체중 (kg)
        </Label>
        <Input
          id="targetWeight"
          type="number"
          placeholder={currentWeight ? `${currentWeight + 5}` : "65"}
          value={value.targetWeight ?? ""}
          onChange={(e) => handleTargetWeightChange(e.target.value)}
          disabled={disabled}
          className={targetWeightError ? "border-destructive" : ""}
          data-testid="input-target-weight"
        />
        {targetWeightError && (
          <p className="text-xs text-destructive flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            {targetWeightError}
          </p>
        )}
        {currentWeight && value.targetWeight && value.targetWeight > currentWeight && (
          <p className="text-xs text-muted-foreground">
            목표 증량: +{(value.targetWeight - currentWeight).toFixed(1)}kg
          </p>
        )}
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium">목표 기간</Label>
        <div className="flex gap-2">
          {PERIODS.map((period) => (
            <Button
              key={period}
              type="button"
              variant={value.period === period ? "default" : "outline"}
              size="sm"
              onClick={() => onChange({ ...value, period })}
              disabled={disabled}
              className="flex-1"
              data-testid={`button-period-${period}`}
            >
              {period}주
            </Button>
          ))}
        </div>
        {currentWeight && value.targetWeight && value.period && value.targetWeight > currentWeight && (
          <p className="text-xs text-muted-foreground">
            주당 목표 증량: {((value.targetWeight - currentWeight) / value.period).toFixed(2)}kg
          </p>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">키우고 싶은 부위</Label>
          <span className="text-xs text-muted-foreground">{selectedCount}/5 선택</span>
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          {ALL_MUSCLES.map((muscle) => {
            const isSelected = value.targetMuscles?.includes(muscle) ?? false;
            const isDisabled = disabled || (!isSelected && selectedCount >= 5);
            
            return (
              <div key={muscle} className="flex items-center gap-2">
                <Checkbox
                  id={`muscle-${muscle}`}
                  checked={isSelected}
                  onCheckedChange={() => handleMuscleToggle(muscle)}
                  disabled={isDisabled}
                  data-testid={`checkbox-muscle-${muscle}`}
                />
                <Label
                  htmlFor={`muscle-${muscle}`}
                  className={`text-sm cursor-pointer ${isDisabled && !isSelected ? "text-muted-foreground" : ""}`}
                >
                  {muscleGroupLabels[muscle].ko}
                </Label>
              </div>
            );
          })}
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">기타 부위 추가</Label>
          <div className="flex gap-2">
            <Input
              placeholder="예: 종아리, 전완"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              disabled={disabled || selectedCount >= 5}
              className="flex-1"
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddCustomMuscle())}
              data-testid="input-custom-muscle"
            />
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={handleAddCustomMuscle}
              disabled={disabled || selectedCount >= 5 || !customInput.trim()}
              data-testid="button-add-custom-muscle"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {value.customMuscles && value.customMuscles.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {value.customMuscles.map((muscle) => (
              <Badge key={muscle} variant="secondary" className="gap-1 pr-1">
                {muscle}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-4 w-4 p-0"
                  onClick={() => handleRemoveCustomMuscle(muscle)}
                  disabled={disabled}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

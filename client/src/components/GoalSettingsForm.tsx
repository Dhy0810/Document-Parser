import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import type { GoalSettings } from "@shared/schema";
import { AlertCircle } from "lucide-react";

interface GoalSettingsFormProps {
  value: Partial<GoalSettings>;
  onChange: (settings: Partial<GoalSettings>) => void;
  currentWeight?: number;
  disabled?: boolean;
}

export function GoalSettingsForm({ value, onChange, currentWeight, disabled }: GoalSettingsFormProps) {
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

      <div className="space-y-2">
        <Label htmlFor="period" className="text-sm font-medium">
          목표 기간 (주)
        </Label>
        <Input
          id="period"
          type="number"
          placeholder="8"
          min={1}
          value={value.period ?? ""}
          onChange={(e) => {
            const numValue = e.target.value === "" ? undefined : parseInt(e.target.value, 10);
            onChange({ ...value, period: numValue });
          }}
          disabled={disabled}
          data-testid="input-period"
        />
        {currentWeight && value.targetWeight && value.period && value.period > 0 && value.targetWeight > currentWeight && (
          <p className="text-xs text-muted-foreground">
            주당 목표 증량: {((value.targetWeight - currentWeight) / value.period).toFixed(2)}kg
          </p>
        )}
      </div>
    </div>
  );
}

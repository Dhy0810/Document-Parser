import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { useState, useEffect } from "react";
import type { BodyMetrics, ExperienceLevel } from "@shared/schema";
import { experienceLevelLabels } from "@shared/schema";
import { calculateBMI } from "@/lib/calculations";
import { AlertCircle } from "lucide-react";

interface BodyMetricsFormProps {
  value: Partial<BodyMetrics>;
  onChange: (metrics: Partial<BodyMetrics>) => void;
  disabled?: boolean;
}

interface ValidationErrors {
  height?: string;
  weight?: string;
  bmi?: string;
  bodyFatPercentage?: string;
}

export function BodyMetricsForm({ value, onChange, disabled }: BodyMetricsFormProps) {
  const [autoBMI, setAutoBMI] = useState(true);
  const [errors, setErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    if (autoBMI && value.height && value.weight) {
      const calculatedBMI = calculateBMI(value.height, value.weight);
      if (calculatedBMI !== value.bmi) {
        onChange({ ...value, bmi: calculatedBMI });
      }
    }
  }, [autoBMI, value.height, value.weight, value.bmi, onChange, value]);

  const validateField = (field: keyof ValidationErrors, val: number | undefined): string | undefined => {
    if (val === undefined || isNaN(val)) return undefined;
    
    switch (field) {
      case "height":
        if (val < 120 || val > 220) return "120~220cm 범위로 입력해주세요";
        break;
      case "weight":
        if (val < 30 || val > 200) return "30~200kg 범위로 입력해주세요";
        break;
      case "bmi":
        if (val < 10 || val > 45) return "10~45 범위로 입력해주세요";
        break;
      case "bodyFatPercentage":
        if (val < 3 || val > 50) return "3~50% 범위로 입력해주세요";
        break;
    }
    return undefined;
  };

  const handleNumberChange = (field: keyof BodyMetrics, rawValue: string) => {
    const numValue = rawValue === "" ? undefined : parseFloat(rawValue);
    const error = validateField(field as keyof ValidationErrors, numValue);
    
    setErrors((prev) => ({ ...prev, [field]: error }));
    onChange({ ...value, [field]: numValue });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="height" className="text-sm font-medium">
            키 (cm)
          </Label>
          <Input
            id="height"
            type="number"
            placeholder="170"
            value={value.height ?? ""}
            onChange={(e) => handleNumberChange("height", e.target.value)}
            disabled={disabled}
            className={errors.height ? "border-destructive" : ""}
            data-testid="input-height"
          />
          {errors.height && (
            <p className="text-xs text-destructive flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              {errors.height}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="weight" className="text-sm font-medium">
            체중 (kg)
          </Label>
          <Input
            id="weight"
            type="number"
            placeholder="60"
            value={value.weight ?? ""}
            onChange={(e) => handleNumberChange("weight", e.target.value)}
            disabled={disabled}
            className={errors.weight ? "border-destructive" : ""}
            data-testid="input-weight"
          />
          {errors.weight && (
            <p className="text-xs text-destructive flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              {errors.weight}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="bmi" className="text-sm font-medium">
              BMI
            </Label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">자동계산</span>
              <Switch
                checked={autoBMI}
                onCheckedChange={setAutoBMI}
                disabled={disabled}
                data-testid="switch-auto-bmi"
              />
            </div>
          </div>
          <Input
            id="bmi"
            type="number"
            step="0.1"
            placeholder="20.8"
            value={value.bmi ?? ""}
            onChange={(e) => handleNumberChange("bmi", e.target.value)}
            disabled={disabled || autoBMI}
            className={errors.bmi ? "border-destructive" : ""}
            data-testid="input-bmi"
          />
          {errors.bmi && (
            <p className="text-xs text-destructive flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              {errors.bmi}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="bodyFat" className="text-sm font-medium">
            체지방률 (%)
          </Label>
          <Input
            id="bodyFat"
            type="number"
            step="0.1"
            placeholder="15"
            value={value.bodyFatPercentage ?? ""}
            onChange={(e) => handleNumberChange("bodyFatPercentage", e.target.value)}
            disabled={disabled}
            className={errors.bodyFatPercentage ? "border-destructive" : ""}
            data-testid="input-body-fat"
          />
          {errors.bodyFatPercentage && (
            <p className="text-xs text-destructive flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              {errors.bodyFatPercentage}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium">운동 경험</Label>
        <RadioGroup
          value={value.experienceLevel ?? "beginner"}
          onValueChange={(val) => onChange({ ...value, experienceLevel: val as ExperienceLevel })}
          disabled={disabled}
          className="flex gap-4"
        >
          {(Object.keys(experienceLevelLabels) as ExperienceLevel[]).map((level) => (
            <div key={level} className="flex items-center gap-2">
              <RadioGroupItem value={level} id={`exp-${level}`} data-testid={`radio-experience-${level}`} />
              <Label htmlFor={`exp-${level}`} className="text-sm cursor-pointer">
                {experienceLevelLabels[level].ko}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">주당 운동 가능 횟수</Label>
          <span className="text-sm font-semibold text-primary">{value.weeklyWorkouts ?? 4}회</span>
        </div>
        <Slider
          value={[value.weeklyWorkouts ?? 4]}
          onValueChange={([val]) => onChange({ ...value, weeklyWorkouts: val })}
          min={3}
          max={6}
          step={1}
          disabled={disabled}
          className="py-2"
          data-testid="slider-weekly-workouts"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>3회</span>
          <span>6회</span>
        </div>
      </div>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import type { Gender } from "@shared/schema";
import { User, Users } from "lucide-react";

interface GenderSelectorProps {
  value: Gender | null;
  onChange: (gender: Gender) => void;
}

export function GenderSelector({ value, onChange }: GenderSelectorProps) {
  return (
    <div className="flex gap-3">
      <Button
        type="button"
        variant={value === "male" ? "default" : "outline"}
        className="flex-1 gap-2"
        onClick={() => onChange("male")}
        data-testid="button-gender-male"
      >
        <User className="h-4 w-4" />
        남성
      </Button>
      <Button
        type="button"
        variant={value === "female" ? "default" : "outline"}
        className="flex-1 gap-2"
        onClick={() => onChange("female")}
        data-testid="button-gender-female"
      >
        <Users className="h-4 w-4" />
        여성
      </Button>
    </div>
  );
}

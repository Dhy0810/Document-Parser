import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft, Dumbbell, Plus, Trash2, Check } from "lucide-react";
import type { RoadmapResult, Exercise } from "@shared/schema";
import { useState } from "react";

interface WorkoutManagementProps {
  result: RoadmapResult;
  onBack: () => void;
}

interface ExerciseLog {
  weight: number;
  reps: number;
  sets: number;
  completed: boolean;
}

interface CustomExercise {
  id: string;
  name: string;
  weight: number;
  reps: number;
  sets: number;
  completed: boolean;
}

interface DayLog {
  exercises: Record<string, ExerciseLog>;
  customExercises: CustomExercise[];
}

type WorkoutLogs = Record<string, Record<string, DayLog>>;

export function WorkoutManagement({ result, onBack }: WorkoutManagementProps) {
  const routine = result.workoutRoutine;
  
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLogs>(() => {
    const saved = localStorage.getItem("workout-logs");
    return saved ? JSON.parse(saved) : {};
  });

  const [selectedWeek, setSelectedWeek] = useState(1);
  const [newExerciseName, setNewExerciseName] = useState("");
  const [activeDay, setActiveDay] = useState(routine.days[0]?.dayName || "");

  const period = result.weightProjection.length;
  const weeks = Array.from({ length: period }, (_, i) => i + 1);

  const getWeekKey = (week: number) => `week-${week}`;
  const getDayKey = (dayName: string) => dayName;

  const getExerciseLog = (week: number, dayName: string, exerciseName: string): ExerciseLog => {
    const weekKey = getWeekKey(week);
    const dayKey = getDayKey(dayName);
    return workoutLogs[weekKey]?.[dayKey]?.exercises?.[exerciseName] || {
      weight: 0,
      reps: 0,
      sets: 0,
      completed: false,
    };
  };

  const getCustomExercises = (week: number, dayName: string): CustomExercise[] => {
    const weekKey = getWeekKey(week);
    const dayKey = getDayKey(dayName);
    return workoutLogs[weekKey]?.[dayKey]?.customExercises || [];
  };

  const updateExerciseLog = (
    week: number,
    dayName: string,
    exerciseName: string,
    field: keyof ExerciseLog,
    value: number | boolean
  ) => {
    const weekKey = getWeekKey(week);
    const dayKey = getDayKey(dayName);
    
    const newLogs = { ...workoutLogs };
    if (!newLogs[weekKey]) newLogs[weekKey] = {};
    if (!newLogs[weekKey][dayKey]) newLogs[weekKey][dayKey] = { exercises: {}, customExercises: [] };
    if (!newLogs[weekKey][dayKey].exercises[exerciseName]) {
      newLogs[weekKey][dayKey].exercises[exerciseName] = { weight: 0, reps: 0, sets: 0, completed: false };
    }
    
    newLogs[weekKey][dayKey].exercises[exerciseName] = {
      ...newLogs[weekKey][dayKey].exercises[exerciseName],
      [field]: value,
    };
    
    setWorkoutLogs(newLogs);
    localStorage.setItem("workout-logs", JSON.stringify(newLogs));
  };

  const addCustomExercise = (week: number, dayName: string) => {
    if (!newExerciseName.trim()) return;
    
    const weekKey = getWeekKey(week);
    const dayKey = getDayKey(dayName);
    
    const newLogs = { ...workoutLogs };
    if (!newLogs[weekKey]) newLogs[weekKey] = {};
    if (!newLogs[weekKey][dayKey]) newLogs[weekKey][dayKey] = { exercises: {}, customExercises: [] };
    
    newLogs[weekKey][dayKey].customExercises.push({
      id: `custom-${Date.now()}`,
      name: newExerciseName.trim(),
      weight: 0,
      reps: 0,
      sets: 0,
      completed: false,
    });
    
    setWorkoutLogs(newLogs);
    localStorage.setItem("workout-logs", JSON.stringify(newLogs));
    setNewExerciseName("");
  };

  const updateCustomExercise = (
    week: number,
    dayName: string,
    exerciseId: string,
    field: keyof CustomExercise,
    value: number | boolean | string
  ) => {
    const weekKey = getWeekKey(week);
    const dayKey = getDayKey(dayName);
    
    const newLogs = { ...workoutLogs };
    const customExercises = newLogs[weekKey]?.[dayKey]?.customExercises || [];
    const index = customExercises.findIndex(e => e.id === exerciseId);
    
    if (index !== -1) {
      customExercises[index] = { ...customExercises[index], [field]: value };
      setWorkoutLogs(newLogs);
      localStorage.setItem("workout-logs", JSON.stringify(newLogs));
    }
  };

  const removeCustomExercise = (week: number, dayName: string, exerciseId: string) => {
    const weekKey = getWeekKey(week);
    const dayKey = getDayKey(dayName);
    
    const newLogs = { ...workoutLogs };
    if (newLogs[weekKey]?.[dayKey]?.customExercises) {
      newLogs[weekKey][dayKey].customExercises = newLogs[weekKey][dayKey].customExercises.filter(
        e => e.id !== exerciseId
      );
      setWorkoutLogs(newLogs);
      localStorage.setItem("workout-logs", JSON.stringify(newLogs));
    }
  };

  const calculateDayCompletion = (week: number, dayName: string, exercises: Exercise[]) => {
    let completed = 0;
    let total = exercises.length;
    
    exercises.forEach(ex => {
      const log = getExerciseLog(week, dayName, ex.name);
      if (log.completed) completed++;
    });
    
    const customExercises = getCustomExercises(week, dayName);
    total += customExercises.length;
    customExercises.forEach(ex => {
      if (ex.completed) completed++;
    });
    
    return { completed, total, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 };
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
            {routine.splitTypeKo} ({routine.weeklyFrequency}회/주) - 운동 기록을 입력하세요
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <label className="text-sm font-medium mb-2 block">주차 선택</label>
            <div className="flex gap-2 flex-wrap">
              {weeks.map(week => (
                <Button
                  key={week}
                  variant={selectedWeek === week ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedWeek(week)}
                  data-testid={`button-week-${week}`}
                >
                  {week}주차
                </Button>
              ))}
            </div>
          </div>

          <Tabs value={activeDay} onValueChange={setActiveDay}>
            <TabsList className="w-full flex-wrap h-auto gap-1">
              {routine.days.map(day => {
                const completion = calculateDayCompletion(selectedWeek, day.dayName, day.exercises);
                return (
                  <TabsTrigger 
                    key={day.dayName} 
                    value={day.dayName}
                    className="flex-1 min-w-[80px] relative"
                    data-testid={`tab-${day.dayName}`}
                  >
                    <span>{day.dayNameKo}</span>
                    {completion.percentage > 0 && (
                      <span className="ml-1 text-xs text-muted-foreground">
                        ({completion.percentage}%)
                      </span>
                    )}
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {routine.days.map(day => (
              <TabsContent key={day.dayName} value={day.dayName} className="space-y-4 mt-4">
                <div className="space-y-3">
                  {day.exercises.map((exercise, idx) => {
                    const log = getExerciseLog(selectedWeek, day.dayName, exercise.name);
                    return (
                      <div 
                        key={idx} 
                        className={`border rounded-lg p-4 space-y-3 ${log.completed ? "bg-green-500/5 border-green-500/30" : ""}`}
                        data-testid={`exercise-${exercise.name}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-medium">{exercise.nameKo}</h4>
                            <p className="text-sm text-muted-foreground">{exercise.name}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              권장: {exercise.sets} x {exercise.reps} | 휴식: {exercise.rest}
                            </p>
                            {exercise.machineAlternativeKo && (
                              <p className="text-xs text-blue-500 mt-1">
                                머신 대안: {exercise.machineAlternativeKo}
                              </p>
                            )}
                          </div>
                          <Button
                            variant={log.completed ? "default" : "outline"}
                            size="icon"
                            onClick={() => updateExerciseLog(selectedWeek, day.dayName, exercise.name, "completed", !log.completed)}
                            data-testid={`button-complete-${exercise.name}`}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <label className="text-xs text-muted-foreground">무게 (kg)</label>
                            <input
                              type="number"
                              step="0.5"
                              value={log.weight || ""}
                              onChange={(e) => updateExerciseLog(selectedWeek, day.dayName, exercise.name, "weight", parseFloat(e.target.value) || 0)}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="0"
                              data-testid={`input-weight-${exercise.name}`}
                            />
                          </div>
                          <div>
                            <label className="text-xs text-muted-foreground">횟수</label>
                            <input
                              type="number"
                              value={log.reps || ""}
                              onChange={(e) => updateExerciseLog(selectedWeek, day.dayName, exercise.name, "reps", parseInt(e.target.value) || 0)}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="0"
                              data-testid={`input-reps-${exercise.name}`}
                            />
                          </div>
                          <div>
                            <label className="text-xs text-muted-foreground">세트</label>
                            <input
                              type="number"
                              value={log.sets || ""}
                              onChange={(e) => updateExerciseLog(selectedWeek, day.dayName, exercise.name, "sets", parseInt(e.target.value) || 0)}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="0"
                              data-testid={`input-sets-${exercise.name}`}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {getCustomExercises(selectedWeek, day.dayName).map((custom) => (
                    <div 
                      key={custom.id} 
                      className={`border rounded-lg p-4 space-y-3 border-dashed ${custom.completed ? "bg-green-500/5 border-green-500/30" : ""}`}
                      data-testid={`custom-exercise-${custom.id}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-medium">{custom.name}</h4>
                          <p className="text-xs text-muted-foreground">사용자 추가 운동</p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant={custom.completed ? "default" : "outline"}
                            size="icon"
                            onClick={() => updateCustomExercise(selectedWeek, day.dayName, custom.id, "completed", !custom.completed)}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => removeCustomExercise(selectedWeek, day.dayName, custom.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="text-xs text-muted-foreground">무게 (kg)</label>
                          <input
                            type="number"
                            step="0.5"
                            value={custom.weight || ""}
                            onChange={(e) => updateCustomExercise(selectedWeek, day.dayName, custom.id, "weight", parseFloat(e.target.value) || 0)}
                            className="w-full px-2 py-1 border rounded text-sm"
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground">횟수</label>
                          <input
                            type="number"
                            value={custom.reps || ""}
                            onChange={(e) => updateCustomExercise(selectedWeek, day.dayName, custom.id, "reps", parseInt(e.target.value) || 0)}
                            className="w-full px-2 py-1 border rounded text-sm"
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground">세트</label>
                          <input
                            type="number"
                            value={custom.sets || ""}
                            onChange={(e) => updateCustomExercise(selectedWeek, day.dayName, custom.id, "sets", parseInt(e.target.value) || 0)}
                            className="w-full px-2 py-1 border rounded text-sm"
                            placeholder="0"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="border border-dashed rounded-lg p-4 space-y-3">
                    <h4 className="font-medium text-sm flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      기타 운동 추가
                    </h4>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newExerciseName}
                        onChange={(e) => setNewExerciseName(e.target.value)}
                        className="flex-1 px-3 py-2 border rounded text-sm"
                        placeholder="운동 이름 입력"
                        data-testid="input-custom-exercise-name"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            addCustomExercise(selectedWeek, day.dayName);
                          }
                        }}
                      />
                      <Button
                        variant="outline"
                        onClick={() => addCustomExercise(selectedWeek, day.dayName)}
                        data-testid="button-add-custom-exercise"
                      >
                        추가
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>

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

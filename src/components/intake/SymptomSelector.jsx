import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, X, Stethoscope } from 'lucide-react';
import { COMMON_SYMPTOMS } from '@/lib/triageEngine';
import { cn } from "@/lib/utils";

export default function SymptomSelector({ symptoms, onChange, chiefComplaint, onChiefComplaintChange, errors }) {
  const addSymptom = (name) => {
    if (symptoms.some(s => s.name.toLowerCase() === name.toLowerCase())) return;
    onChange([...symptoms, { name, severity: 5, duration: '', notes: '' }]);
  };

  const removeSymptom = (index) => {
    onChange(symptoms.filter((_, i) => i !== index));
  };

  const updateSymptom = (index, field, value) => {
    const updated = [...symptoms];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  const availableSymptoms = COMMON_SYMPTOMS.filter(
    s => !symptoms.some(sel => sel.name.toLowerCase() === s.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Chief Complaint */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Stethoscope className="h-4 w-4 text-primary" /> Chief Complaint *
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={chiefComplaint}
            onChange={e => onChiefComplaintChange(e.target.value)}
            placeholder="Describe the primary reason for today's visit..."
            className={cn("h-24", errors?.chief_complaint && 'border-red-400')}
          />
          {errors?.chief_complaint && <p className="text-xs text-red-500 mt-1">{errors.chief_complaint}</p>}
        </CardContent>
      </Card>

      {/* Symptom Selection */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold">Select Symptoms</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            {availableSymptoms.map(s => (
              <Button
                key={s}
                variant="outline"
                size="sm"
                className="text-xs h-7"
                onClick={() => addSymptom(s)}
              >
                <Plus className="h-3 w-3 mr-1" /> {s}
              </Button>
            ))}
          </div>

          {/* Selected symptoms with details */}
          {symptoms.length > 0 && (
            <div className="space-y-3 mt-4 pt-4 border-t">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Selected Symptoms ({symptoms.length})
              </Label>
              {symptoms.map((symptom, i) => (
                <div key={i} className="p-4 rounded-lg border bg-muted/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm">{symptom.name}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground hover:text-destructive"
                      onClick={() => removeSymptom(i)}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">
                        Severity: {symptom.severity}/10
                      </Label>
                      <Slider
                        value={[symptom.severity]}
                        onValueChange={([v]) => updateSymptom(i, 'severity', v)}
                        min={1}
                        max={10}
                        step={1}
                        className="py-1"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Duration</Label>
                      <Select
                        value={symptom.duration}
                        onValueChange={v => updateSymptom(i, 'duration', v)}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="just_started">Just started</SelectItem>
                          <SelectItem value="hours">Hours</SelectItem>
                          <SelectItem value="1_day">1 day</SelectItem>
                          <SelectItem value="2_3_days">2-3 days</SelectItem>
                          <SelectItem value="week_plus">1+ week</SelectItem>
                          <SelectItem value="chronic">Chronic</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Notes</Label>
                      <Input
                        value={symptom.notes || ''}
                        onChange={e => updateSymptom(i, 'notes', e.target.value)}
                        placeholder="Additional details"
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
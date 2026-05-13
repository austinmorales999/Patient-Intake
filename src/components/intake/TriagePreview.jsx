import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { calculateTriageScore, getPriorityFromScore, getPriorityConfig } from '@/lib/triageEngine';
import PriorityBadge from '@/components/dashboard/PriorityBadge';
import { AlertTriangle, Clock, TrendingUp } from 'lucide-react';
import { cn } from "@/lib/utils";

export default function TriagePreview({ vitals, symptoms }) {
  const score = calculateTriageScore(vitals, symptoms);
  const priority = getPriorityFromScore(score);
  const config = getPriorityConfig(priority);

  return (
    <Card className={cn("border-2 transition-colors", config.borderColor)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-primary" /> Triage Assessment
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Score gauge */}
        <div className="text-center">
          <div className="relative inline-flex items-center justify-center">
            <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
              <circle
                cx="50" cy="50" r="42"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${score * 2.64} 264`}
                className={config.textColor}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold">{score}</span>
              <span className="text-[10px] text-muted-foreground">/ 100</span>
            </div>
          </div>
        </div>

        <div className="flex justify-center">
          <PriorityBadge priority={priority} />
        </div>

        <div className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          Est. wait: ~{config.waitTime} min
        </div>

        {score >= 75 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
            <p className="text-xs font-semibold text-red-700">
              ⚠ Immediate attention required
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
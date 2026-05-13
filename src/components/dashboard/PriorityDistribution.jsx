import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const priorityData = [
  { key: 'emergency', label: 'Emergency', color: 'bg-red-500' },
  { key: 'high', label: 'High', color: 'bg-orange-500' },
  { key: 'medium', label: 'Medium', color: 'bg-yellow-500' },
  { key: 'low', label: 'Low', color: 'bg-green-500' },
];

export default function PriorityDistribution({ visits }) {
  const counts = { emergency: 0, high: 0, medium: 0, low: 0 };
  const activeVisits = (visits || []).filter(v => v.status !== 'discharged');
  activeVisits.forEach(v => {
    if (counts[v.priority] !== undefined) counts[v.priority]++;
  });
  const total = activeVisits.length || 1;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">Priority Distribution</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {priorityData.map(p => {
          const count = counts[p.key];
          const pct = Math.round((count / total) * 100);
          return (
            <div key={p.key} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground font-medium">{p.label}</span>
                <span className="font-semibold">{count}</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all duration-500", p.color)}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
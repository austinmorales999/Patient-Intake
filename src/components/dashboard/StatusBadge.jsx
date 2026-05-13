import React from 'react';
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusConfig = {
  waiting: { label: 'Waiting', bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200' },
  in_triage: { label: 'In Triage', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  in_treatment: { label: 'In Treatment', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  discharged: { label: 'Discharged', bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  admitted: { label: 'Admitted', bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.waiting;

  return (
    <Badge className={cn(
      "font-medium border text-xs px-2.5 py-0.5",
      config.bg, config.text, config.border
    )}>
      {config.label}
    </Badge>
  );
}
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { getPriorityConfig } from '@/lib/triageEngine';
import { cn } from "@/lib/utils";

export default function PriorityBadge({ priority, size = 'default' }) {
  const config = getPriorityConfig(priority);

  return (
    <Badge className={cn(
      "font-semibold border",
      config.bgLight,
      config.textColor,
      config.borderColor,
      size === 'sm' ? 'text-[10px] px-1.5 py-0' : 'text-xs px-2.5 py-0.5'
    )}>
      <span className={cn("inline-block h-1.5 w-1.5 rounded-full mr-1.5", config.dotColor)} />
      {config.label}
    </Badge>
  );
}
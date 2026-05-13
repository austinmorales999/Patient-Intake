import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Clock, Stethoscope, Activity, FileText } from 'lucide-react';
import { format } from 'date-fns';
import PriorityBadge from '@/components/dashboard/PriorityBadge';
import StatusBadge from '@/components/dashboard/StatusBadge';
import { Skeleton } from "@/components/ui/skeleton";

export default function VisitDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const visitId = window.location.pathname.split('/visit/')[1];
  const queryClient = useQueryClient();

  const { data: visit, isLoading } = useQuery({
    queryKey: ['visit', visitId],
    queryFn: async () => {
      const visits = await base44.entities.Visit.filter({ id: visitId });
      return visits[0];
    },
    enabled: !!visitId,
  });

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.Visit.update(visitId, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['visit', visitId] }),
  });

  if (isLoading) {
    return (
      <div className="p-4 lg:p-8 max-w-4xl mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!visit) {
    return (
      <div className="p-4 lg:p-8 max-w-4xl mx-auto text-center py-20">
        <p className="text-muted-foreground">Visit not found</p>
        <Link to="/"><Button variant="outline" className="mt-4">Back to Dashboard</Button></Link>
      </div>
    );
  }

  const vitals = visit.vital_signs || {};

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{visit.patient_name}</h1>
          <p className="text-sm text-muted-foreground">
            Visit on {visit.created_date ? format(new Date(visit.created_date), 'MMMM d, yyyy h:mm a') : '—'}
          </p>
        </div>
        <PriorityBadge priority={visit.priority} />
        <StatusBadge status={visit.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Chief Complaint */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-primary" /> Chief Complaint
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{visit.chief_complaint}</p>
            </CardContent>
          </Card>

          {/* Symptoms */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Reported Symptoms</CardTitle>
            </CardHeader>
            <CardContent>
              {visit.symptoms?.length > 0 ? (
                <div className="space-y-2">
                  {visit.symptoms.map((s, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <span className="text-sm font-medium">{s.name}</span>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span>Severity: {s.severity}/10</span>
                        {s.duration && <span>• {s.duration.replace(/_/g, ' ')}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No symptoms recorded</p>
              )}
            </CardContent>
          </Card>

          {/* Vitals */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" /> Vital Signs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {vitals.temperature && (
                  <div className="text-center p-3 rounded-lg bg-muted/50">
                    <p className="text-lg font-bold">{vitals.temperature}°F</p>
                    <p className="text-xs text-muted-foreground">Temperature</p>
                  </div>
                )}
                {vitals.heart_rate && (
                  <div className="text-center p-3 rounded-lg bg-muted/50">
                    <p className="text-lg font-bold">{vitals.heart_rate}</p>
                    <p className="text-xs text-muted-foreground">Heart Rate (bpm)</p>
                  </div>
                )}
                {vitals.blood_pressure_systolic && (
                  <div className="text-center p-3 rounded-lg bg-muted/50">
                    <p className="text-lg font-bold">{vitals.blood_pressure_systolic}/{vitals.blood_pressure_diastolic}</p>
                    <p className="text-xs text-muted-foreground">Blood Pressure</p>
                  </div>
                )}
                {vitals.oxygen_saturation && (
                  <div className="text-center p-3 rounded-lg bg-muted/50">
                    <p className="text-lg font-bold">{vitals.oxygen_saturation}%</p>
                    <p className="text-xs text-muted-foreground">O₂ Saturation</p>
                  </div>
                )}
                {vitals.respiratory_rate && (
                  <div className="text-center p-3 rounded-lg bg-muted/50">
                    <p className="text-lg font-bold">{vitals.respiratory_rate}</p>
                    <p className="text-xs text-muted-foreground">Resp. Rate</p>
                  </div>
                )}
                {vitals.pain_level !== undefined && (
                  <div className="text-center p-3 rounded-lg bg-muted/50">
                    <p className="text-lg font-bold">{vitals.pain_level}/10</p>
                    <p className="text-xs text-muted-foreground">Pain Level</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" /> Clinical Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                defaultValue={visit.notes || ''}
                placeholder="Add clinical notes..."
                className="h-32"
                onBlur={e => {
                  if (e.target.value !== (visit.notes || '')) {
                    updateMutation.mutate({ notes: e.target.value });
                  }
                }}
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Triage Score */}
          <Card>
            <CardContent className="pt-6 text-center space-y-3">
              <div className="relative inline-flex items-center justify-center">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
                  <circle
                    cx="50" cy="50" r="42"
                    fill="none"
                    stroke="hsl(var(--primary))"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${(visit.triage_score || 0) * 2.64} 264`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold">{visit.triage_score || 0}</span>
                  <span className="text-[10px] text-muted-foreground">Triage Score</span>
                </div>
              </div>
              <PriorityBadge priority={visit.priority} />
            </CardContent>
          </Card>

          {/* Update Status */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Update Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Select
                value={visit.status}
                onValueChange={status => updateMutation.mutate({ status })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="waiting">Waiting</SelectItem>
                  <SelectItem value="in_triage">In Triage</SelectItem>
                  <SelectItem value="in_treatment">In Treatment</SelectItem>
                  <SelectItem value="discharged">Discharged</SelectItem>
                  <SelectItem value="admitted">Admitted</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Wait Time */}
          <Card>
            <CardContent className="pt-6 flex items-center gap-3">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-semibold">Est. Wait: ~{visit.wait_time_minutes || 0} min</p>
                <p className="text-xs text-muted-foreground">Based on triage priority</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
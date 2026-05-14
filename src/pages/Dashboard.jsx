import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

import { supabase } from '@/lib/supabaseClient';

import { Button } from "@/components/ui/button";

import {
  UserPlus,
  Users,
  Clock,
  AlertTriangle,
  Activity,
  TrendingUp,
} from 'lucide-react';

import StatCard from '@/components/dashboard/StatCard';
import PatientQueueTable from '@/components/dashboard/PatientQueueTable';
import PriorityDistribution from '@/components/dashboard/PriorityDistribution';

export default function Dashboard() {
  const queryClient = useQueryClient();

  // Fetch visits
  const { data: visits = [], isLoading } = useQuery({
    queryKey: ['visits'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('visits')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        throw error;
      }

      return data || [];
    },
  });

  // Update visit status
  const updateMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const { data, error } = await supabase
        .from('visits')
        .update({ status })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        throw error;
      }

      return data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['visits'],
      });
    },
  });

  const today = format(new Date(), 'yyyy-MM-dd');

  const todayVisits = visits.filter((v) =>
    v.created_date?.startsWith(today)
  );

  const activeVisits = visits.filter(
    (v) => !['discharged', 'admitted'].includes(v.status)
  );

  const waitingCount = activeVisits.filter(
    (v) => v.status === 'waiting'
  ).length;

  const emergencyCount = activeVisits.filter(
    (v) => v.priority === 'emergency'
  ).length;

  const avgScore =
    activeVisits.length > 0
      ? Math.round(
          activeVisits.reduce(
            (sum, v) =>
              sum + (v.triage_score || 0),
            0
          ) / activeVisits.length
        )
      : 0;

  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-[1400px] mx-auto">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Dashboard
          </h1>

          <p className="text-sm text-muted-foreground mt-0.5">
            {format(
              new Date(),
              'EEEE, MMMM d, yyyy'
            )}{' '}
            — Real-time patient overview
          </p>
        </div>

        <Link to="/intake">
          <Button variant={'primary'} className="gap-2">
            <UserPlus className="h-4 w-4"/>
            New Patient Intake
          </Button>
        </Link>

      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

        <StatCard
          title="Today's Visits"
          value={todayVisits.length}
          icon={TrendingUp}
        />

        <StatCard
          title="Active Patients"
          value={activeVisits.length}
          icon={Users}
        />

        <StatCard
          title="Waiting"
          value={waitingCount}
          icon={Clock}
          subtitle="in queue"
        />

        <StatCard
          title="Emergencies"
          value={emergencyCount}
          icon={AlertTriangle}
          className={
            emergencyCount > 0
              ? 'border-red-200 bg-red-50/50'
              : ''
          }
        />

      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        <div className="lg:col-span-3">
          <PatientQueueTable
            visits={activeVisits}
            onStatusChange={(id, status) =>
              updateMutation.mutate({
                id,
                status,
              })
            }
          />
        </div>

        <div className="space-y-6">

          <PriorityDistribution visits={visits} />

          {/* Quick stats card */}
          <StatCard
            title="Avg. Triage Score"
            value={avgScore}
            icon={Activity}
            subtitle="across active patients"
          />

        </div>

      </div>
    </div>
  );
}
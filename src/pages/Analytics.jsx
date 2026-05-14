import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabaseClient';

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from 'recharts';

import {
  format,
  subDays,
  startOfDay,
} from 'date-fns';

import StatCard from '@/components/dashboard/StatCard';

import {
  Users,
  Clock,
  Activity,
  TrendingUp,
} from 'lucide-react';

const PRIORITY_COLORS = {
  emergency: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#22c55e',
};

const STATUS_COLORS = [
  '#0ea5e9',
  '#8b5cf6',
  '#a855f7',
  '#22c55e',
  '#6366f1',
];

export default function Analytics() {
  const { data: visits = [] } = useQuery({
    queryKey: ['visits-analytics'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('visits')
        .select('*')
        .order('created_date', { ascending: false })
        .limit(500);

      if (error) {
        throw error;
      }

      return data || [];
    },
  });

  // Daily visits (last 7 days)
  const dailyData = useMemo(() => {
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const day = startOfDay(subDays(new Date(), i));
      const dayStr = format(day, 'yyyy-MM-dd');

      const dayVisits = visits.filter((v) =>
        v.created_date?.startsWith(dayStr)
      );

      days.push({
        date: format(day, 'EEE'),
        fullDate: format(day, 'MMM d'),
        total: dayVisits.length,
        emergency: dayVisits.filter(
          (v) => v.priority === 'emergency'
        ).length,
        high: dayVisits.filter(
          (v) => v.priority === 'high'
        ).length,
        medium: dayVisits.filter(
          (v) => v.priority === 'medium'
        ).length,
        low: dayVisits.filter(
          (v) => v.priority === 'low'
        ).length,
      });
    }

    return days;
  }, [visits]);

  // Priority distribution
  const priorityData = useMemo(() => {
    const counts = {
      emergency: 0,
      high: 0,
      medium: 0,
      low: 0,
    };

    visits.forEach((v) => {
      if (counts[v.priority] !== undefined) {
        counts[v.priority]++;
      }
    });

    return Object.entries(counts).map(([name, value]) => ({
      name:
        name.charAt(0).toUpperCase() + name.slice(1),
      value,
      color: PRIORITY_COLORS[name],
    }));
  }, [visits]);

  // Status distribution
  const statusData = useMemo(() => {
    const counts = {};

    visits.forEach((v) => {
      const status = v.status || 'waiting';

      counts[status] = (counts[status] || 0) + 1;
    });

    return Object.entries(counts).map(
      ([name, value]) => ({
        name: name
          .replace(/_/g, ' ')
          .replace(/\b\w/g, (l) => l.toUpperCase()),
        value,
      })
    );
  }, [visits]);

  // Average triage score trend
  const scoreTrend = useMemo(() => {
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const day = startOfDay(subDays(new Date(), i));
      const dayStr = format(day, 'yyyy-MM-dd');

      const dayVisits = visits.filter((v) =>
        v.created_date?.startsWith(dayStr)
      );

      const avg =
        dayVisits.length > 0
          ? Math.round(
              dayVisits.reduce(
                (sum, v) =>
                  sum + (v.triage_score || 0),
                0
              ) / dayVisits.length
            )
          : 0;

      days.push({
        date: format(day, 'EEE'),
        score: avg,
      });
    }

    return days;
  }, [visits]);

  const totalVisits = visits.length;

  const avgScore =
    totalVisits > 0
      ? Math.round(
          visits.reduce(
            (sum, v) =>
              sum + (v.triage_score || 0),
            0
          ) / totalVisits
        )
      : 0;

  const avgWait =
    totalVisits > 0
      ? Math.round(
          visits.reduce(
            (sum, v) =>
              sum + (v.wait_time_minutes || 0),
            0
          ) / totalVisits
        )
      : 0;

  const todayCount = visits.filter((v) =>
    v.created_date?.startsWith(
      format(new Date(), 'yyyy-MM-dd')
    )
  ).length;

  return (
    <div className="p-4 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Analytics
        </h1>

        <p className="text-sm text-muted-foreground mt-0.5">
          Patient metrics and reporting
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Visits"
          value={totalVisits}
          icon={Users}
        />

        <StatCard
          title="Today"
          value={todayCount}
          icon={TrendingUp}
        />

        <StatCard
          title="Avg. Triage Score"
          value={avgScore}
          icon={Activity}
        />

        <StatCard
          title="Avg. Wait (min)"
          value={avgWait}
          icon={Clock}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Daily visits bar chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              Daily Visits (Last 7 Days)
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="h-64">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart data={dailyData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="hsl(var(--border))"
                  />

                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    stroke="hsl(var(--muted-foreground))"
                  />

                  <YAxis
                    tick={{ fontSize: 12 }}
                    stroke="hsl(var(--muted-foreground))"
                    allowDecimals={false}
                  />

                  <Tooltip
                    contentStyle={{
                      borderRadius: 8,
                      fontSize: 12,
                      border:
                        '1px solid hsl(var(--border))',
                    }}
                  />

                  <Bar
                    dataKey="emergency"
                    stackId="a"
                    fill={PRIORITY_COLORS.emergency}
                    radius={[0, 0, 0, 0]}
                  />

                  <Bar
                    dataKey="high"
                    stackId="a"
                    fill={PRIORITY_COLORS.high}
                  />

                  <Bar
                    dataKey="medium"
                    stackId="a"
                    fill={PRIORITY_COLORS.medium}
                  />

                  <Bar
                    dataKey="low"
                    stackId="a"
                    fill={PRIORITY_COLORS.low}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Priority pie chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              Priority Distribution
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="h-64">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <PieChart>
                  <Pie
                    data={priorityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {priorityData.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={entry.color}
                      />
                    ))}
                  </Pie>

                  <Legend
                    formatter={(value) => (
                      <span className="text-xs">
                        {value}
                      </span>
                    )}
                  />

                  <Tooltip
                    contentStyle={{
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Triage score trend */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              Avg. Triage Score Trend
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="h-64">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <AreaChart data={scoreTrend}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="hsl(var(--border))"
                  />

                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    stroke="hsl(var(--muted-foreground))"
                  />

                  <YAxis
                    tick={{ fontSize: 12 }}
                    stroke="hsl(var(--muted-foreground))"
                    domain={[0, 100]}
                  />

                  <Tooltip
                    contentStyle={{
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary))"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Status breakdown */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              Visit Status Breakdown
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="h-64">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={statusData}
                  layout="vertical"
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="hsl(var(--border))"
                  />

                  <XAxis
                    type="number"
                    tick={{ fontSize: 12 }}
                    stroke="hsl(var(--muted-foreground))"
                    allowDecimals={false}
                  />

                  <YAxis
                    dataKey="name"
                    type="category"
                    tick={{ fontSize: 11 }}
                    width={100}
                    stroke="hsl(var(--muted-foreground))"
                  />

                  <Tooltip
                    contentStyle={{
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />

                  <Bar
                    dataKey="value"
                    fill="hsl(var(--primary))"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
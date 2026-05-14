import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Input } from "@/components/ui/input";
import { Search } from 'lucide-react';
import { format } from 'date-fns';
import { Skeleton } from "@/components/ui/skeleton";

export default function Patients() {
  const [search, setSearch] = useState('');

  const { data: patients = [], isLoading } = useQuery({
    queryKey: ['patients'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .order('created_date', { ascending: false })
        .limit(200);

      if (error) {
        throw error;
      }

      return data || [];
    },
  });

  const filtered = patients.filter((p) => {
    const term = search.toLowerCase();

    return (
      (p.first_name || '').toLowerCase().includes(term) ||
      (p.last_name || '').toLowerCase().includes(term) ||
      (p.phone || '').includes(term) ||
      (p.email || '').toLowerCase().includes(term)
    );
  });

  return (
    <div className="p-4 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Patients
          </h1>

          <p className="text-sm text-muted-foreground mt-0.5">
            {patients.length} registered patients
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />

          <Input
            placeholder="Search by name, phone, email..."
            className="pl-8 h-9 w-64 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Name</TableHead>
                  <TableHead>Date of Birth</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Insurance</TableHead>
                  <TableHead>Registered</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {isLoading ? (
                  Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <TableRow key={i}>
                        {Array(6)
                          .fill(0)
                          .map((_, j) => (
                            <TableCell key={j}>
                              <Skeleton className="h-4 w-24" />
                            </TableCell>
                          ))}
                      </TableRow>
                    ))
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-12 text-muted-foreground"
                    >
                      No patients found
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((patient) => (
                    <TableRow
                      key={patient.id}
                      className="hover:bg-muted/30"
                    >
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                            {(patient.first_name?.[0] || '')}
                            {(patient.last_name?.[0] || '')}
                          </div>

                          <span className="font-medium">
                            {patient.first_name} {patient.last_name}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        {patient.date_of_birth || '—'}
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        {patient.phone || '—'}
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        {patient.email || '—'}
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        {patient.insurance_provider || '—'}
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        {patient.created_date
                          ? format(
                              new Date(patient.created_date),
                              'MMM d, yyyy'
                            )
                          : '—'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ArrowUpDown, Eye, Clock } from 'lucide-react';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';
import { format } from 'date-fns';
import { cn } from "@/lib/utils";

const priorityOrder = { emergency: 0, high: 1, medium: 2, low: 3 };

export default function PatientQueueTable({ visits, onStatusChange }) {
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('priority');
  const [sortDir, setSortDir] = useState('asc');

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const filtered = (visits || [])
    .filter(v => {
      const matchSearch = v.patient_name?.toLowerCase().includes(search.toLowerCase()) ||
                          v.chief_complaint?.toLowerCase().includes(search.toLowerCase());
      const matchPriority = priorityFilter === 'all' || v.priority === priorityFilter;
      const matchStatus = statusFilter === 'all' || v.status === statusFilter;
      return matchSearch && matchPriority && matchStatus;
    })
    .sort((a, b) => {
      let cmp = 0;
      if (sortField === 'priority') {
        cmp = (priorityOrder[a.priority] || 3) - (priorityOrder[b.priority] || 3);
      } else if (sortField === 'time') {
        cmp = new Date(b.created_date) - new Date(a.created_date);
      } else if (sortField === 'score') {
        cmp = (b.triage_score || 0) - (a.triage_score || 0);
      }
      return sortDir === 'desc' ? -cmp : cmp;
    });

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="text-lg font-semibold">Patient Queue</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search patients..."
                className="pl-8 h-9 w-48 text-sm"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="h-9 w-32 text-sm">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="emergency">Emergency</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-9 w-32 text-sm">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="waiting">Waiting</SelectItem>
                <SelectItem value="in_triage">In Triage</SelectItem>
                <SelectItem value="in_treatment">In Treatment</SelectItem>
                <SelectItem value="discharged">Discharged</SelectItem>
                <SelectItem value="admitted">Admitted</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-[200px]">Patient</TableHead>
                <TableHead>Chief Complaint</TableHead>
                <TableHead>
                  <button onClick={() => toggleSort('priority')} className="flex items-center gap-1 font-medium">
                    Priority <ArrowUpDown className="h-3 w-3" />
                  </button>
                </TableHead>
                <TableHead>
                  <button onClick={() => toggleSort('score')} className="flex items-center gap-1 font-medium">
                    Score <ArrowUpDown className="h-3 w-3" />
                  </button>
                </TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <button onClick={() => toggleSort('time')} className="flex items-center gap-1 font-medium">
                    Arrived <ArrowUpDown className="h-3 w-3" />
                  </button>
                </TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                    No patients in queue
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((visit) => (
                  <TableRow key={visit.id} className="hover:bg-muted/30">
                    <TableCell className="font-medium">{visit.patient_name}</TableCell>
                    <TableCell className="text-muted-foreground text-sm max-w-[200px] truncate">
                      {visit.chief_complaint}
                    </TableCell>
                    <TableCell><PriorityBadge priority={visit.priority} /></TableCell>
                    <TableCell>
                      <span className="font-mono text-sm font-semibold">{visit.triage_score || 0}</span>
                    </TableCell>
                    <TableCell><StatusBadge status={visit.status} /></TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {visit.created_date ? format(new Date(visit.created_date), 'h:mm a') : '—'}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Select
                          value={visit.status}
                          onValueChange={(val) => onStatusChange(visit.id, val)}
                        >
                          <SelectTrigger className="h-7 w-28 text-xs">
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
                        <Link to={`/visit/${visit.id}`}>
                          <Button variant="ghost" size="icon" className="h-7 w-7">
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
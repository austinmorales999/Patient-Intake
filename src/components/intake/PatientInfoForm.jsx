import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { User, Phone, Shield, AlertTriangle } from 'lucide-react';

export default function PatientInfoForm({ data, onChange, errors }) {
  const update = (field, value) => onChange({ ...data, [field]: value });

  return (
    <div className="space-y-6">
      {/* Personal Information */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <User className="h-4 w-4 text-primary" /> Personal Information
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">First Name *</Label>
            <Input
              value={data.first_name || ''}
              onChange={e => update('first_name', e.target.value)}
              placeholder="John"
              className={errors?.first_name ? 'border-red-400' : ''}
            />
            {errors?.first_name && <p className="text-xs text-red-500">{errors.first_name}</p>}
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Last Name *</Label>
            <Input
              value={data.last_name || ''}
              onChange={e => update('last_name', e.target.value)}
              placeholder="Doe"
              className={errors?.last_name ? 'border-red-400' : ''}
            />
            {errors?.last_name && <p className="text-xs text-red-500">{errors.last_name}</p>}
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Date of Birth *</Label>
            <Input
              type="date"
              value={data.date_of_birth || ''}
              onChange={e => update('date_of_birth', e.target.value)}
              className={errors?.date_of_birth ? 'border-red-400' : ''}
            />
            {errors?.date_of_birth && <p className="text-xs text-red-500">{errors.date_of_birth}</p>}
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Gender</Label>
            <Select value={data.gender || ''} onValueChange={v => update('gender', v)}>
              <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
                <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Phone *</Label>
            <Input
              value={data.phone || ''}
              onChange={e => update('phone', e.target.value)}
              placeholder="(555) 123-4567"
              className={errors?.phone ? 'border-red-400' : ''}
            />
            {errors?.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Email</Label>
            <Input
              type="email"
              value={data.email || ''}
              onChange={e => update('email', e.target.value)}
              placeholder="john@example.com"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label className="text-xs font-medium">Address</Label>
            <Input
              value={data.address || ''}
              onChange={e => update('address', e.target.value)}
              placeholder="123 Main St, City, State ZIP"
            />
          </div>
        </CardContent>
      </Card>

      {/* Insurance */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" /> Insurance
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Insurance Provider</Label>
            <Input
              value={data.insurance_provider || ''}
              onChange={e => update('insurance_provider', e.target.value)}
              placeholder="Blue Cross"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Policy ID</Label>
            <Input
              value={data.insurance_id || ''}
              onChange={e => update('insurance_id', e.target.value)}
              placeholder="BC-123456"
            />
          </div>
        </CardContent>
      </Card>

      {/* Emergency Contact */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Phone className="h-4 w-4 text-primary" /> Emergency Contact
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Contact Name</Label>
            <Input
              value={data.emergency_contact_name || ''}
              onChange={e => update('emergency_contact_name', e.target.value)}
              placeholder="Jane Doe"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Contact Phone</Label>
            <Input
              value={data.emergency_contact_phone || ''}
              onChange={e => update('emergency_contact_phone', e.target.value)}
              placeholder="(555) 987-6543"
            />
          </div>
        </CardContent>
      </Card>

      {/* Medical Background */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-primary" /> Medical Background
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Known Allergies</Label>
            <Textarea
              value={data.allergies || ''}
              onChange={e => update('allergies', e.target.value)}
              placeholder="e.g. Penicillin, Peanuts"
              className="h-20"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Current Medications</Label>
            <Textarea
              value={data.current_medications || ''}
              onChange={e => update('current_medications', e.target.value)}
              placeholder="e.g. Metformin 500mg, Lisinopril 10mg"
              className="h-20"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Medical History</Label>
            <Textarea
              value={data.medical_history || ''}
              onChange={e => update('medical_history', e.target.value)}
              placeholder="e.g. Diabetes Type 2, Hypertension"
              className="h-20"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
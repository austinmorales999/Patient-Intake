import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

import { supabase } from '@/lib/supabaseClient';

import { Button } from "@/components/ui/button";

import {
  ArrowLeft,
  ArrowRight,
  Send,
  Loader2,
} from 'lucide-react';

import { toast } from "sonner";

import PatientInfoForm from '@/components/intake/PatientInfoForm';
import SymptomSelector from '@/components/intake/SymptomSelector';
import VitalsForm from '@/components/intake/VitalsForm';
import TriagePreview from '@/components/intake/TriagePreview';

import {
  calculateTriageScore,
  getPriorityFromScore,
  getPriorityConfig,
} from '@/lib/triageEngine';

export default function PatientIntake() {
  const navigate = useNavigate();


  const [step, setStep] = useState('patient');
  const [errors, setErrors] = useState({});

  const [patientData, setPatientData] = useState({});
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [symptoms, setSymptoms] = useState([]);
  const [vitals, setVitals] = useState({});

  // Create patient
  const createPatient = useMutation({
    mutationFn: async (data) => {
      const { data: patient, error } = await supabase
        .from('patients')
        .insert([data])
        .select()
        .single();

      if (error) {
        throw error;
      }

      return patient;
    },
  });

  // Create visit
  const createVisit = useMutation({
    mutationFn: async (data) => {
      const { data: visit, error } = await supabase
        .from('visits')
        .insert([data])
        .select()
        .single();

      if (error) {
        throw error;
      }

      return visit;
    },
  });

  const validatePatient = () => {
    const errs = {};

    if (!patientData.first_name?.trim()) {
      errs.first_name = 'Required';
    }

    if (!patientData.last_name?.trim()) {
      errs.last_name = 'Required';
    }

    if (!patientData.date_of_birth) {
      errs.date_of_birth = 'Required';
    }

    if (!patientData.phone?.trim()) {
      errs.phone = 'Required';
    }

    setErrors(errs);

    return Object.keys(errs).length === 0;
  };

  const validateSymptoms = () => {
    const errs = {};

    if (!chiefComplaint?.trim()) {
      errs.chief_complaint =
        'Chief complaint is required';
    }

    setErrors(errs);

    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (
      step === 'patient' &&
      validatePatient()
    ) {
      setStep('symptoms');
    } else if (
      step === 'symptoms' &&
      validateSymptoms()
    ) {
      setStep('vitals');
    } else if (step === 'vitals') {
      setStep('review');
    }
  };

  const handleBack = () => {
    if (step === 'symptoms') {
      setStep('patient');
    } else if (step === 'vitals') {
      setStep('symptoms');
    } else if (step === 'review') {
      setStep('vitals');
    }
  };

  const handleSubmit = async () => {
    try {
      // Create patient
      const patient =
        await createPatient.mutateAsync(
          patientData
        );

      // Calculate triage
      const score = calculateTriageScore(
        vitals,
        symptoms
      );

      const priority =
        getPriorityFromScore(score);

      const config =
        getPriorityConfig(priority);

      // Create visit
      await createVisit.mutateAsync({
        patient_id: patient.id,
        patient_name: `${patientData.first_name} ${patientData.last_name}`,
        chief_complaint: chiefComplaint,
        symptoms,
        vital_signs: vitals,
        triage_score: score,
        priority,
        status:
          priority === 'emergency'
            ? 'in_triage'
            : 'waiting',
        wait_time_minutes:
          config.waitTime,
      });

      toast({
        title: 'Patient registered',
        description: `${patientData.first_name} ${patientData.last_name} — Priority: ${priority.toUpperCase()} (Score: ${score})`,
      });

      navigate('/');
    } catch (error) {
      console.error(error);

      toast({
        title: 'Submission failed',
        description:
          'Unable to register patient.',
        variant: 'destructive',
      });
    }
  };

  const isSubmitting =
    createPatient.isPending ||
    createVisit.isPending;

  const steps = [
    {
      key: 'patient',
      label: 'Patient Info',
    },
    {
      key: 'symptoms',
      label: 'Symptoms',
    },
    {
      key: 'vitals',
      label: 'Vitals',
    },
    {
      key: 'review',
      label: 'Review',
    },
  ];

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Patient Intake
        </h1>

        <p className="text-sm text-muted-foreground mt-0.5">
          Register a new patient visit
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2">

        {steps.map((s, i) => (
          <React.Fragment key={s.key}>

            <button
              onClick={() => {
                if (
                  steps.findIndex(
                    (x) => x.key === step
                  ) >= i
                ) {
                  setStep(s.key);
                }
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                step === s.key
                  ? 'bg-primary text-primary-foreground'
                  : steps.findIndex(
                        (x) => x.key === step
                      ) > i
                    ? 'bg-primary/10 text-primary'
                    : 'bg-muted text-muted-foreground'
              }`}
            >
              <span className="h-5 w-5 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold">
                {i + 1}
              </span>

              <span className="hidden sm:inline">
                {s.label}
              </span>
            </button>

            {i < steps.length - 1 && (
              <div className="h-px flex-1 bg-border" />
            )}

          </React.Fragment>
        ))}

      </div>

      {/* Step content */}
      <div>

        {step === 'patient' && (
          <PatientInfoForm
            data={patientData}
            onChange={setPatientData}
            errors={errors}
          />
        )}

        {step === 'symptoms' && (
          <SymptomSelector
            symptoms={symptoms}
            onChange={setSymptoms}
            chiefComplaint={chiefComplaint}
            onChiefComplaintChange={
              setChiefComplaint
            }
            errors={errors}
          />
        )}

        {step === 'vitals' && (
          <VitalsForm
            vitals={vitals}
            onChange={setVitals}
          />
        )}

        {step === 'review' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            <div className="lg:col-span-2 space-y-4">

              <div className="rounded-lg border p-4 space-y-2">
                <h3 className="font-semibold text-sm">
                  Patient
                </h3>

                <p className="text-sm text-muted-foreground">
                  {patientData.first_name}{' '}
                  {patientData.last_name} — DOB:{' '}
                  {patientData.date_of_birth}
                </p>

                <p className="text-sm text-muted-foreground">
                  Phone: {patientData.phone}
                </p>
              </div>

              <div className="rounded-lg border p-4 space-y-2">
                <h3 className="font-semibold text-sm">
                  Chief Complaint
                </h3>

                <p className="text-sm text-muted-foreground">
                  {chiefComplaint}
                </p>
              </div>

              <div className="rounded-lg border p-4 space-y-2">

                <h3 className="font-semibold text-sm">
                  Symptoms ({symptoms.length})
                </h3>

                <div className="flex flex-wrap gap-2">

                  {symptoms.map((s, i) => (
                    <span
                      key={i}
                      className="text-xs bg-muted px-2 py-1 rounded-md"
                    >
                      {s.name} (severity:{' '}
                      {s.severity}/10)
                    </span>
                  ))}

                </div>
              </div>

              {Object.keys(vitals).length >
                0 && (
                <div className="rounded-lg border p-4 space-y-2">

                  <h3 className="font-semibold text-sm">
                    Vitals
                  </h3>

                  <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">

                    {vitals.temperature && (
                      <span>
                        Temp:{' '}
                        {vitals.temperature}°F
                      </span>
                    )}

                    {vitals.heart_rate && (
                      <span>
                        HR:{' '}
                        {vitals.heart_rate} bpm
                      </span>
                    )}

                    {vitals.blood_pressure_systolic && (
                      <span>
                        BP:{' '}
                        {
                          vitals.blood_pressure_systolic
                        }
                        /
                        {
                          vitals.blood_pressure_diastolic
                        }{' '}
                        mmHg
                      </span>
                    )}

                    {vitals.oxygen_saturation && (
                      <span>
                        O₂:{' '}
                        {
                          vitals.oxygen_saturation
                        }
                        %
                      </span>
                    )}

                    {vitals.respiratory_rate && (
                      <span>
                        RR:{' '}
                        {
                          vitals.respiratory_rate
                        }
                        /min
                      </span>
                    )}

                    {vitals.pain_level !==
                      undefined && (
                      <span>
                        Pain:{' '}
                        {vitals.pain_level}/10
                      </span>
                    )}

                  </div>
                </div>
              )}

            </div>

            <div>
              <TriagePreview
                vitals={vitals}
                symptoms={symptoms}
              />
            </div>

          </div>
        )}

      </div>

      {/* Navigation buttons */}
      <div className="flex items-center justify-between pt-4 border-t">

        <Button
          variant="outline"
          onClick={handleBack}
          disabled={step === 'patient'}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        {step !== 'review' ? (
          <Button
            onClick={handleNext}
            className="gap-2"
          >
            Next
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="gap-2"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}

            Submit Intake
          </Button>
        )}

      </div>
    </div>
  );
}
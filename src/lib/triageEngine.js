// Rule-based triage scoring engine
// Calculates a 0-100 score and priority level based on vitals and symptoms

const SYMPTOM_WEIGHTS = {
  'chest pain': 25,
  'difficulty breathing': 22,
  'shortness of breath': 22,
  'severe bleeding': 20,
  'loss of consciousness': 25,
  'seizure': 23,
  'stroke symptoms': 25,
  'allergic reaction': 18,
  'high fever': 15,
  'abdominal pain': 12,
  'head injury': 18,
  'fracture': 14,
  'burns': 14,
  'vomiting': 8,
  'diarrhea': 6,
  'dizziness': 10,
  'headache': 6,
  'back pain': 5,
  'sore throat': 3,
  'cough': 4,
  'cold/flu': 3,
  'skin rash': 3,
  'minor cut': 2,
  'sprain': 4,
  'ear pain': 4,
  'eye irritation': 4,
};

export function calculateTriageScore(vitals, symptoms) {
  let score = 0;

  // Vital signs scoring (0-50 points)
  if (vitals) {
    // Temperature
    if (vitals.temperature) {
      if (vitals.temperature >= 104) score += 12;
      else if (vitals.temperature >= 102) score += 8;
      else if (vitals.temperature >= 100.4) score += 4;
      else if (vitals.temperature < 95) score += 10;
    }

    // Heart rate
    if (vitals.heart_rate) {
      if (vitals.heart_rate > 150 || vitals.heart_rate < 40) score += 12;
      else if (vitals.heart_rate > 120 || vitals.heart_rate < 50) score += 8;
      else if (vitals.heart_rate > 100 || vitals.heart_rate < 60) score += 4;
    }

    // Blood pressure (systolic)
    if (vitals.blood_pressure_systolic) {
      if (vitals.blood_pressure_systolic > 200 || vitals.blood_pressure_systolic < 80) score += 12;
      else if (vitals.blood_pressure_systolic > 180 || vitals.blood_pressure_systolic < 90) score += 8;
      else if (vitals.blood_pressure_systolic > 140 || vitals.blood_pressure_systolic < 100) score += 4;
    }

    // Oxygen saturation
    if (vitals.oxygen_saturation) {
      if (vitals.oxygen_saturation < 88) score += 14;
      else if (vitals.oxygen_saturation < 92) score += 10;
      else if (vitals.oxygen_saturation < 95) score += 5;
    }

    // Pain level (0-10)
    if (vitals.pain_level) {
      if (vitals.pain_level >= 9) score += 8;
      else if (vitals.pain_level >= 7) score += 5;
      else if (vitals.pain_level >= 4) score += 3;
    }

    // Respiratory rate
    if (vitals.respiratory_rate) {
      if (vitals.respiratory_rate > 30 || vitals.respiratory_rate < 8) score += 10;
      else if (vitals.respiratory_rate > 24 || vitals.respiratory_rate < 10) score += 6;
      else if (vitals.respiratory_rate > 20 || vitals.respiratory_rate < 12) score += 3;
    }
  }

  // Symptom scoring (0-50 points)
  if (symptoms && symptoms.length > 0) {
    let symptomScore = 0;
    symptoms.forEach(symptom => {
      const name = (symptom.name || '').toLowerCase();
      const baseWeight = SYMPTOM_WEIGHTS[name] || 5;
      const severityMultiplier = (symptom.severity || 5) / 5;
      symptomScore += baseWeight * severityMultiplier;
    });
    score += Math.min(symptomScore, 50);
  }

  return Math.min(Math.round(score), 100);
}

export function getPriorityFromScore(score) {
  if (score >= 75) return 'emergency';
  if (score >= 50) return 'high';
  if (score >= 25) return 'medium';
  return 'low';
}

export function getPriorityConfig(priority) {
  const configs = {
    emergency: {
      label: 'Emergency',
      color: 'bg-red-500',
      textColor: 'text-red-700',
      bgLight: 'bg-red-50',
      borderColor: 'border-red-200',
      dotColor: 'bg-red-500',
      waitTime: 0,
    },
    high: {
      label: 'High',
      color: 'bg-orange-500',
      textColor: 'text-orange-700',
      bgLight: 'bg-orange-50',
      borderColor: 'border-orange-200',
      dotColor: 'bg-orange-500',
      waitTime: 15,
    },
    medium: {
      label: 'Medium',
      color: 'bg-yellow-500',
      textColor: 'text-yellow-700',
      bgLight: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      dotColor: 'bg-yellow-500',
      waitTime: 45,
    },
    low: {
      label: 'Low',
      color: 'bg-green-500',
      textColor: 'text-green-700',
      bgLight: 'bg-green-50',
      borderColor: 'border-green-200',
      dotColor: 'bg-green-500',
      waitTime: 90,
    },
  };
  return configs[priority] || configs.low;
}

export const COMMON_SYMPTOMS = [
  'Chest Pain', 'Difficulty Breathing', 'Shortness of Breath', 'Severe Bleeding',
  'Loss of Consciousness', 'Seizure', 'Stroke Symptoms', 'Allergic Reaction',
  'High Fever', 'Abdominal Pain', 'Head Injury', 'Fracture', 'Burns',
  'Vomiting', 'Diarrhea', 'Dizziness', 'Headache', 'Back Pain',
  'Sore Throat', 'Cough', 'Cold/Flu', 'Skin Rash', 'Minor Cut',
  'Sprain', 'Ear Pain', 'Eye Irritation',
];
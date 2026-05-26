import { useState, useEffect } from 'react';
import { Bed } from '../types';
import { v4 as uuidv4 } from 'uuid';

const initialMockData: Bed[] = [
  {
    id: uuidv4(),
    bedNumber: 'Bed 1',
    status: 'stable',
    patientInitial: 'Mr. S',
    age: '~65 yrs',
    diagnosis: 'Pneumonia',
    precautions: ['Fall Risk'],
    tasks: [
      { id: uuidv4(), name: 'Vital signs', time: '08:00', priority: 'stable', completed: true },
      { id: uuidv4(), name: 'IV antibiotics', time: '10:00', priority: 'urgent', completed: false },
      { id: uuidv4(), name: 'Follow up morning labs', time: '11:00', priority: 'monitor', completed: false }
    ],
    handoffNotes: {
      dx: 'Pneumonia',
      watch: 'RR, SpO2, Temp',
      pending: 'Morning labs',
      task: 'IV antibiotics 10:00',
      note: 'Improving, on 2L O2'
    }
  },
  {
    id: uuidv4(),
    bedNumber: 'Bed 2',
    status: 'monitor',
    patientInitial: 'Ms. L',
    age: '~72 yrs',
    diagnosis: 'CHF',
    precautions: ['Fall Risk', 'Fluid Restriction'],
    tasks: [
      { id: uuidv4(), name: 'Vital signs', time: '08:00', priority: 'stable', completed: true },
      { id: uuidv4(), name: 'Give furosemide', time: '12:00', priority: 'monitor', completed: false }
    ],
    handoffNotes: {
      dx: 'CHF',
      watch: 'I/O, Weight, Edema',
      pending: 'ECHO result',
      task: 'Give furosemide 12:00',
      note: 'Elevate legs, fluid restriction'
    }
  },
  {
    id: uuidv4(),
    bedNumber: 'Bed 3',
    status: 'urgent',
    patientInitial: 'Mr. J',
    age: '~58 yrs',
    diagnosis: 'Sepsis',
    precautions: ['Isolation'],
    tasks: [
      { id: uuidv4(), name: 'Vital signs q1h', time: '09:00', priority: 'urgent', completed: false },
      { id: uuidv4(), name: 'Blood culture', time: '09:30', priority: 'urgent', completed: false },
      { id: uuidv4(), name: 'IV antibiotics', time: '10:00', priority: 'urgent', completed: false },
      { id: uuidv4(), name: 'Lactate recheck', time: '13:00', priority: 'monitor', completed: false },
      { id: uuidv4(), name: 'Notify doctor of trend', time: '14:00', priority: 'urgent', completed: false }
    ],
    handoffNotes: {
      dx: 'Sepsis',
      watch: 'BP, HR, Temp, Urine output',
      pending: 'Blood culture result',
      task: 'Vital signs q1h 09:00',
      note: 'On IV fluids, monitor closely'
    }
  },
  {
    id: uuidv4(),
    bedNumber: 'Bed 4',
    status: 'stable',
    patientInitial: 'Mrs. K',
    age: '~70 yrs',
    diagnosis: 'Post-op Day 2',
    precautions: ['Fall Risk', 'NPO'],
    tasks: [
      { id: uuidv4(), name: 'Wound check', time: '09:00', priority: 'stable', completed: true },
      { id: uuidv4(), name: 'Vital signs', time: '12:00', priority: 'monitor', completed: false },
      { id: uuidv4(), name: 'Pain assessment', time: '14:00', priority: 'stable', completed: false }
    ],
    handoffNotes: {
      dx: 'Post-op Day 2',
      watch: 'Wound site, Pain score',
      pending: 'Surgeon review',
      task: 'Vital signs 12:00',
      note: 'Tolerating well, ambulating'
    }
  },
  {
    id: uuidv4(),
    bedNumber: 'Bed 5',
    status: 'monitor',
    patientInitial: 'Mr. R',
    age: '~68 yrs',
    diagnosis: 'COPD Exacerbation',
    precautions: ['Fall Risk'],
    tasks: [
      { id: uuidv4(), name: 'Nebulizer treatment', time: '10:00', priority: 'monitor', completed: false },
      { id: uuidv4(), name: 'Vital signs', time: '12:00', priority: 'monitor', completed: false }
    ],
    handoffNotes: {
      dx: 'COPD Exacerbation',
      watch: 'RR, SpO2, Breath sounds',
      pending: 'Chest physio',
      task: 'Nebulizer treatment 10:00',
      note: 'Mild dyspnea, on nebulizer'
    }
  },
  {
    id: uuidv4(),
    bedNumber: 'Bed 6',
    status: 'discharge',
    patientInitial: 'Ms. T',
    age: '~54 yrs',
    diagnosis: 'Discharge Today',
    precautions: [],
    tasks: [
      { id: uuidv4(), name: 'Discharge teaching', time: '11:00', priority: 'stable', completed: false }
    ],
    handoffNotes: {
      dx: 'Discharge Today',
      watch: 'none',
      pending: 'Discharge paperwork',
      task: 'Discharge teaching 11:00',
      note: 'Family arriving to pick up'
    }
  }
];

export function useNurseState() {
  const [beds, setBeds] = useState<Bed[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nursebrain_beds_v2');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {}
      }
    }
    return initialMockData;
  });

  useEffect(() => {
    localStorage.setItem('nursebrain_beds_v2', JSON.stringify(beds));
  }, [beds]);

  const addBed = (bed: Bed) => setBeds(prev => [...prev, bed]);
  
  const updateBed = (id: string, updates: Partial<Bed>) => {
    setBeds(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
  };
  
  const deleteBed = (id: string) => {
    setBeds(prev => prev.filter(b => b.id !== id));
  };

  const clearAll = () => setBeds([]);

  return { beds, setBeds, addBed, updateBed, deleteBed, clearAll };
}

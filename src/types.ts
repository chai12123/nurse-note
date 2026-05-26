export type PriorityCode = 'stable' | 'monitor' | 'urgent' | 'discharge';

export interface Task {
  id: string;
  name: string;
  time: string; // HH:mm
  priority: PriorityCode;
  completed: boolean;
}

export interface HandoffNotes {
  dx: string;
  watch: string;
  pending: string;
  task: string;
  note: string;
}

export interface Bed {
  id: string;
  bedNumber: string;
  patientInitial: string;
  age: string;
  diagnosis: string;
  status: PriorityCode;
  precautions: string[]; // e.g., 'Fall Risk', 'NPO', 'Isolation'
  tasks: Task[];
  handoffNotes: HandoffNotes;
  rawMessyNotes?: string;
}

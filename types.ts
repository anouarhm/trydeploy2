export interface Exercise {
  id: string;
  name: string;
  category?: string;
}

export interface WorkoutSet {
  id:string;
  reps: number;
  weight: number;
  oneRepMax: number;
}

export interface LoggedExercise {
  id: string;
  exerciseId: string;
  sets: WorkoutSet[];
}

export interface Session {
  id: string;
  date: string; // ISO string
  loggedExercises: LoggedExercise[];
  tag?: string;
  notes?: string;
}
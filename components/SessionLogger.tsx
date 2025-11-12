import React, { useState, useMemo } from 'react';
import { Exercise, WorkoutSet, LoggedExercise, Session } from '../types';
import { calculateOneRepMax } from '../utils/helpers';
import { PlusIcon, TrashIcon } from './ui/Icons';

interface SessionLoggerProps {
  exercises: Exercise[];
  sessions: Session[];
  onSaveSession: (session: Omit<Session, 'id'>) => void;
  setActiveView: (view: 'dashboard' | 'log' | 'manage') => void;
}

const SessionLogger: React.FC<SessionLoggerProps> = ({ exercises, sessions, onSaveSession, setActiveView }) => {
  const [loggedExercises, setLoggedExercises] = useState<LoggedExercise[]>([]);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(exercises.length > 0 ? exercises[0].id : '');
  const [tag, setTag] = useState('');
  const [notes, setNotes] = useState('');

  const historicalData = useMemo(() => {
    if (!selectedExerciseId) return [];
    const data: { date: string, set: WorkoutSet }[] = [];
    sessions.forEach(session => {
        session.loggedExercises.forEach(le => {
            if (le.exerciseId === selectedExerciseId) {
                le.sets.forEach(set => {
                    data.push({ date: new Date(session.date).toLocaleDateString(), set });
                });
            }
        });
    });
    return data.slice(-5).reverse(); // Last 5 sets
  }, [selectedExerciseId, sessions]);

  const handleAddExercise = () => {
    if (!selectedExerciseId || loggedExercises.some(le => le.exerciseId === selectedExerciseId)) return;
    setLoggedExercises([...loggedExercises, {
      id: Date.now().toString(),
      exerciseId: selectedExerciseId,
      sets: [{ id: Date.now().toString(), reps: 0, weight: 0, oneRepMax: 0 }]
    }]);
  };
  
  const handleAddSet = (loggedExerciseId: string) => {
    setLoggedExercises(loggedExercises.map(le => {
      if (le.id === loggedExerciseId) {
        return {
          ...le,
          sets: [...le.sets, { id: Date.now().toString(), reps: 0, weight: 0, oneRepMax: 0 }]
        };
      }
      return le;
    }));
  };

  const handleSetChange = (loggedExerciseId: string, setId: string, field: 'reps' | 'weight', value: number) => {
    setLoggedExercises(loggedExercises.map(le => {
      if (le.id === loggedExerciseId) {
        const newSets = le.sets.map(set => {
          if (set.id === setId) {
            const newSet = { ...set, [field]: value };
            return { ...newSet, oneRepMax: calculateOneRepMax(newSet.weight, newSet.reps) };
          }
          return set;
        });
        return { ...le, sets: newSets };
      }
      return le;
    }));
  };

  const handleRemoveSet = (loggedExerciseId: string, setId: string) => {
    setLoggedExercises(loggedExercises.map(le => {
      if (le.id === loggedExerciseId) {
        return { ...le, sets: le.sets.filter(s => s.id !== setId) };
      }
      return le;
    }).filter(le => le.sets.length > 0));
  };
  
  const handleRemoveExercise = (loggedExerciseId: string) => {
    setLoggedExercises(loggedExercises.filter(le => le.id !== loggedExerciseId));
  };

  const handleFinishSession = () => {
    if (loggedExercises.length === 0 || loggedExercises.every(le => le.sets.every(s => s.reps === 0 || s.weight === 0))) {
        alert("Please log at least one valid set.");
        return;
    }
    const finalLoggedExercises = loggedExercises.map(le => ({
        ...le,
        sets: le.sets.filter(s => s.reps > 0 && s.weight >= 0)
    })).filter(le => le.sets.length > 0);

    onSaveSession({
      date: new Date().toISOString(),
      loggedExercises: finalLoggedExercises,
      tag,
      notes,
    });
    setActiveView('dashboard');
  };

  return (
    <div className="p-4 md:p-8 space-y-6">
      <h1 className="text-3xl font-bold">Log Today's Workout</h1>
      
      <div className="bg-surface p-6 rounded-lg shadow-lg space-y-4">
        <h2 className="text-xl font-semibold">Session Details</h2>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Workout Tag</label>
                <input type="text" placeholder="e.g., Push, Pull, Legs" value={tag} onChange={(e) => setTag(e.target.value)} className="w-full bg-background border border-secondary rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Notes</label>
                <input type="text" placeholder="Any notes for this session?" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full bg-background border border-secondary rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
        </div>
      </div>


      <div className="bg-surface p-6 rounded-lg shadow-lg space-y-4">
        <h2 className="text-xl font-semibold">Add Exercise to Session</h2>
        <div className="flex flex-col sm:flex-row gap-4">
          <select
            value={selectedExerciseId}
            onChange={e => setSelectedExerciseId(e.target.value)}
            className="flex-grow bg-background border border-secondary rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {exercises.map(ex => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
          </select>
          <button
            onClick={handleAddExercise}
            className="flex justify-center items-center bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg transition duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed"
            disabled={!selectedExerciseId || loggedExercises.some(le => le.exerciseId === selectedExerciseId)}
          >
            <PlusIcon className="w-5 h-5 mr-2" /> Add Exercise
          </button>
        </div>
         {selectedExerciseId && historicalData.length > 0 && (
            <div className="mt-4">
                <h3 className="text-lg font-semibold mb-2">Last 5 Sets for {exercises.find(e => e.id === selectedExerciseId)?.name}</h3>
                <div className="text-sm text-text-secondary space-y-1">
                    {historicalData.map((data, index) => (
                        <p key={index}>{data.date}: {data.set.weight} kg x {data.set.reps} reps</p>
                    ))}
                </div>
            </div>
        )}
      </div>

      <div className="space-y-6">
        {loggedExercises.map(le => {
          const exercise = exercises.find(e => e.id === le.exerciseId);
          return (
            <div key={le.id} className="bg-surface p-6 rounded-lg shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">{exercise?.name}</h3>
                <button onClick={() => handleRemoveExercise(le.id)} className="text-text-secondary hover:text-red-500">
                    <TrashIcon />
                </button>
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-12 gap-2 text-sm font-semibold text-text-secondary px-2">
                    <div className="col-span-1">Set</div>
                    <div className="col-span-4 text-center">Weight (kg)</div>
                    <div className="col-span-3 text-center">Reps</div>
                    <div className="col-span-3 text-center">1RM (kg)</div>
                    <div className="col-span-1"></div>
                </div>
                {le.sets.map((set, index) => (
                  <div key={set.id} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-1 text-center font-bold">{index + 1}</div>
                    <div className="col-span-4">
                      <input type="number" value={set.weight} onChange={e => handleSetChange(le.id, set.id, 'weight', parseFloat(e.target.value))} className="w-full bg-background border border-secondary rounded-lg px-3 py-2 text-center" />
                    </div>
                    <div className="col-span-3">
                      <input type="number" value={set.reps} onChange={e => handleSetChange(le.id, set.id, 'reps', parseInt(e.target.value))} className="w-full bg-background border border-secondary rounded-lg px-3 py-2 text-center" />
                    </div>
                    <div className="col-span-3 text-center font-semibold text-primary">{set.oneRepMax}</div>
                    <div className="col-span-1 text-right">
                      {le.sets.length > 1 && (
                        <button onClick={() => handleRemoveSet(le.id, set.id)} className="text-text-secondary hover:text-red-500"><TrashIcon className="w-5 h-5"/></button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={() => handleAddSet(le.id)} className="mt-4 text-sm flex items-center text-primary font-semibold hover:underline">
                <PlusIcon className="w-4 h-4 mr-1" /> Add Set
              </button>
            </div>
          );
        })}
      </div>

      {loggedExercises.length > 0 && (
        <div className="flex justify-end">
          <button
            onClick={handleFinishSession}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg transition duration-300 text-lg"
          >
            Finish Session
          </button>
        </div>
      )}
    </div>
  );
};

export default SessionLogger;
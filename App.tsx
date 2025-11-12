import React, { useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Exercise, Session } from './types';
import Dashboard from './components/Dashboard';
import ExerciseManager from './components/ExerciseManager';
import SessionLogger from './components/SessionLogger';
import { HomeIcon, DumbbellIcon, ClipboardListIcon, PlusIcon } from './components/ui/Icons';

// Simple polyfill for uuidv4 since we can't import external libraries
const uuidv4 = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
};

type ActiveView = 'dashboard' | 'log' | 'manage';

const App: React.FC = () => {
  const [exercises, setExercises] = useLocalStorage<Exercise[]>('exercises', [
    { id: '1', name: 'Bench Press', category: 'Push' },
    { id: '2', name: 'Deadlift', category: 'Pull' },
    { id: '3', name: 'Squat', category: 'Legs' },
  ]);
  const [sessions, setSessions] = useLocalStorage<Session[]>('sessions', []);
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');

  const handleAddExercise = (exercise: Omit<Exercise, 'id'>) => {
    setExercises([...exercises, { ...exercise, id: uuidv4() }]);
  };

  const handleUpdateExercise = (updatedExercise: Exercise) => {
    setExercises(exercises.map(ex => (ex.id === updatedExercise.id ? updatedExercise : ex)));
  };

  const handleDeleteExercise = (id: string) => {
    if (window.confirm('Are you sure you want to delete this exercise? This will remove it from all past sessions.')) {
        setExercises(exercises.filter(ex => ex.id !== id));
        // Also remove associated logs from sessions
        setSessions(prevSessions => prevSessions.map(session => ({
            ...session,
            loggedExercises: session.loggedExercises.filter(le => le.exerciseId !== id)
        })));
    }
  };

  const handleSaveSession = (sessionToSave: Session | Omit<Session, 'id'>) => {
    if ('id' in sessionToSave && sessionToSave.id) {
        // This is an existing session, update it
        setSessions(sessions.map(s => s.id === sessionToSave.id ? sessionToSave as Session : s));
    } else {
        // This is a new session, add it
        // Ensure sessions are not logged for the same day, replace if so.
        const sessionDateStr = new Date(sessionToSave.date).toDateString();
        const existingSessionIndex = sessions.findIndex(s => new Date(s.date).toDateString() === sessionDateStr);
        
        const newSession = { ...sessionToSave, id: uuidv4() } as Session;

        if (existingSessionIndex > -1) {
            const newSessions = [...sessions];
            newSessions[existingSessionIndex] = newSession;
            setSessions(newSessions);
        } else {
            setSessions([...sessions, newSession]);
        }
    }
  };
  
  const NavItem: React.FC<{ view: ActiveView; label: string; icon: React.ReactNode }> = ({ view, label, icon }) => (
    <button
      onClick={() => setActiveView(view)}
      className={`flex flex-col sm:flex-row items-center justify-center sm:justify-start w-full sm:w-auto px-4 py-3 sm:px-6 sm:py-3 rounded-lg transition-colors text-sm font-medium ${
        activeView === view ? 'bg-primary text-white' : 'hover:bg-surface text-text-secondary'
      }`}
    >
      {icon}
      <span className="mt-1 sm:mt-0 sm:ml-3">{label}</span>
    </button>
  );

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard sessions={sessions} exercises={exercises} onSaveSession={handleSaveSession}/>;
      case 'log':
        return <SessionLogger exercises={exercises} sessions={sessions} onSaveSession={handleSaveSession} setActiveView={setActiveView} />;
      case 'manage':
        return <ExerciseManager
          exercises={exercises}
          onAddExercise={handleAddExercise}
          onUpdateExercise={handleUpdateExercise}
          onDeleteExercise={handleDeleteExercise}
        />;
      default:
        return <Dashboard sessions={sessions} exercises={exercises} onSaveSession={handleSaveSession}/>;
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <nav className="bg-surface md:w-64 p-4 flex md:flex-col justify-around md:justify-start md:space-y-4 order-last md:order-first sticky bottom-0 md:static w-full z-10">
         <div className="hidden md:flex items-center space-x-2 p-2 mb-6">
            <DumbbellIcon className="w-8 h-8 text-primary"/>
            <h1 className="text-xl font-bold">Gym Tracker</h1>
        </div>
        <NavItem view="dashboard" label="Dashboard" icon={<HomeIcon className="w-6 h-6"/>} />
        <NavItem view="log" label="Log Session" icon={<ClipboardListIcon className="w-6 h-6"/>} />
        <NavItem view="manage" label="Exercises" icon={<DumbbellIcon className="w-6 h-6"/>} />
      </nav>
      
      <main className="flex-1 pb-20 md:pb-0">
        {renderView()}
      </main>

      {activeView !== 'log' && (
        <button
          onClick={() => setActiveView('log')}
          className="fixed bottom-24 md:bottom-8 right-4 md:right-8 bg-primary hover:bg-primary-dark text-white rounded-full p-4 shadow-lg z-20 transition-transform transform hover:scale-110"
          aria-label="Log new session"
        >
          <PlusIcon className="w-8 h-8" />
        </button>
      )}
    </div>
  );
};

export default App;

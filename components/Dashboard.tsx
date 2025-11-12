import React, { useMemo, useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Session, Exercise, LoggedExercise, WorkoutSet } from '../types';
import { calculateOneRepMax } from '../utils/helpers';
import { TrophyIcon, DumbbellIcon, ChartLineIcon, ChevronLeftIcon, ChevronRightIcon, XIcon, PlusIcon, TrashIcon, TagIcon, FlameIcon, SparklesIcon, AwardIcon } from './ui/Icons';

interface DashboardProps {
  sessions: Session[];
  exercises: Exercise[];
  onSaveSession: (session: Session | Omit<Session, 'id'>) => void;
}

const WorkoutDetailModal: React.FC<{
  date: Date;
  session: Session | null;
  exercises: Exercise[];
  onClose: () => void;
  onSave: (session: Session | Omit<Session, 'id'>) => void;
}> = ({ date, session, exercises, onClose, onSave }) => {
  const [editingSession, setEditingSession] = useState<Session | Omit<Session, 'id'>>(() => 
    session || { date: date.toISOString(), loggedExercises: [], tag: '', notes: '' }
  );
  
  const handleFieldChange = (field: 'tag' | 'notes', value: string) => {
    setEditingSession(prev => ({ ...prev, [field]: value }));
  };
  
  const handleAddExercise = (exerciseId: string) => {
    if (!exerciseId || editingSession.loggedExercises.some(le => le.exerciseId === exerciseId)) return;
    const newLoggedExercise: LoggedExercise = {
      id: Date.now().toString(),
      exerciseId,
      sets: [{ id: Date.now().toString(), reps: 0, weight: 0, oneRepMax: 0 }]
    };
    setEditingSession(prev => ({ ...prev, loggedExercises: [...prev.loggedExercises, newLoggedExercise] }));
  };

  const handleRemoveExercise = (loggedExerciseId: string) => {
    setEditingSession(prev => ({ ...prev, loggedExercises: prev.loggedExercises.filter(le => le.id !== loggedExerciseId)}));
  }

  const handleAddSet = (loggedExerciseId: string) => {
    setEditingSession(prev => ({
      ...prev,
      loggedExercises: prev.loggedExercises.map(le => 
        le.id === loggedExerciseId 
          ? { ...le, sets: [...le.sets, { id: Date.now().toString(), reps: 0, weight: 0, oneRepMax: 0 }] }
          : le
      )
    }));
  };

  const handleSetChange = (loggedExerciseId: string, setId: string, field: 'reps' | 'weight', value: number) => {
    setEditingSession(prev => ({
      ...prev,
      loggedExercises: prev.loggedExercises.map(le => {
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
      })
    }));
  };

  const handleRemoveSet = (loggedExerciseId: string, setId: string) => {
    setEditingSession(prev => ({
      ...prev,
      loggedExercises: prev.loggedExercises.map(le => 
        le.id === loggedExerciseId
          ? { ...le, sets: le.sets.filter(s => s.id !== setId) }
          : le
      )
    }));
  };

  const handleSave = () => {
    const finalSession = {
      ...editingSession,
      loggedExercises: editingSession.loggedExercises.map(le => ({
        ...le,
        sets: le.sets.filter(s => s.reps > 0 && s.weight >= 0)
      })).filter(le => le.sets.length > 0)
    };
    if (finalSession.loggedExercises.length === 0) {
      // If there are no exercises, we might be deleting a session.
      // For now, let's just not save an empty session.
      // A delete button would be a better UX for this.
       onClose(); // Or show a message
       return;
    }
    onSave(finalSession);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4" onClick={onClose}>
      <div className="bg-surface rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-surface p-4 border-b border-secondary flex justify-between items-center">
          <h2 className="text-xl font-bold">Workout Details - {date.toLocaleDateString()}</h2>
          <button onClick={onClose} className="text-text-secondary hover:text-white"><XIcon className="w-6 h-6" /></button>
        </div>
        <div className="p-6 space-y-4 overflow-y-auto">
            {/* Session Tag and Notes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1">Workout Tag</label>
                    <input type="text" placeholder="e.g., Push, Pull, Legs" value={editingSession.tag || ''} onChange={(e) => handleFieldChange('tag', e.target.value)} className="w-full bg-background border border-secondary rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1">Notes</label>
                    <input type="text" placeholder="Any notes for this session?" value={editingSession.notes || ''} onChange={(e) => handleFieldChange('notes', e.target.value)} className="w-full bg-background border border-secondary rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
            </div>

            {/* Add Exercise */}
            <div className="flex items-center gap-4">
              <select onChange={e => handleAddExercise(e.target.value)} className="flex-grow bg-background border border-secondary rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="">-- Select Exercise to Add --</option>
                {exercises.map(ex => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
              </select>
            </div>

            {/* Logged Exercises */}
            <div className="space-y-4">
                {editingSession.loggedExercises.map(le => {
                    const exercise = exercises.find(e => e.id === le.exerciseId);
                    return (
                        <div key={le.id} className="bg-background/50 p-4 rounded-lg">
                             <div className="flex justify-between items-center mb-3">
                                <h3 className="font-semibold text-lg text-primary">{exercise?.name}</h3>
                                <button onClick={() => handleRemoveExercise(le.id)} className="text-text-secondary hover:text-red-500"><TrashIcon className="w-5 h-5"/></button>
                            </div>
                            <div className="space-y-2">
                                <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-text-secondary px-2">
                                    <div className="col-span-1">Set</div>
                                    <div className="col-span-4 text-center">Weight (kg)</div>
                                    <div className="col-span-3 text-center">Reps</div>
                                    <div className="col-span-3 text-center">1RM (kg)</div>
                                    <div className="col-span-1"></div>
                                </div>
                                {le.sets.map((set, index) => (
                                    <div key={set.id} className="grid grid-cols-12 gap-2 items-center">
                                        <div className="col-span-1 text-center font-bold">{index + 1}</div>
                                        <div className="col-span-4"><input type="number" value={set.weight} onChange={e => handleSetChange(le.id, set.id, 'weight', parseFloat(e.target.value))} className="w-full bg-background border border-secondary rounded-lg px-2 py-1 text-center" /></div>
                                        <div className="col-span-3"><input type="number" value={set.reps} onChange={e => handleSetChange(le.id, set.id, 'reps', parseInt(e.target.value))} className="w-full bg-background border border-secondary rounded-lg px-2 py-1 text-center" /></div>
                                        <div className="col-span-3 text-center font-semibold text-primary">{set.oneRepMax}</div>
                                        <div className="col-span-1 text-right">{le.sets.length > 1 && (<button onClick={() => handleRemoveSet(le.id, set.id)} className="text-text-secondary hover:text-red-500"><TrashIcon className="w-4 h-4"/></button>)}</div>
                                    </div>
                                ))}
                            </div>
                             <button onClick={() => handleAddSet(le.id)} className="mt-3 text-xs flex items-center text-primary font-semibold hover:underline"><PlusIcon className="w-3 h-3 mr-1" /> Add Set</button>
                        </div>
                    );
                })}
            </div>
        </div>
        <div className="p-4 bg-surface border-t border-secondary mt-auto">
          <button onClick={handleSave} className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg transition duration-300">
            Save Workout
          </button>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string | number; icon?: React.ReactNode, change?: string }> = ({ title, value, icon, change }) => (
  <div className="bg-surface p-6 rounded-lg shadow-lg flex items-center space-x-4">
    {icon && <div className="bg-secondary p-3 rounded-full">{icon}</div>}
    <div>
      <p className="text-text-secondary text-sm">{title}</p>
      <div className="flex items-baseline space-x-2">
        <p className="text-2xl font-bold text-text-primary">{value}</p>
        {change && <p className="text-sm font-semibold">{change}</p>}
      </div>
    </div>
  </div>
);

const InsightCard: React.FC<{ title: string; value: string | number; subtext?: string; icon: React.ReactNode }> = ({ title, value, subtext, icon }) => (
  <div className="bg-background p-4 rounded-lg flex items-center space-x-4">
    <div className="p-3 bg-secondary rounded-full">{icon}</div>
    <div>
      <p className="text-sm text-text-secondary">{title}</p>
      <p className="text-xl font-bold">{value}</p>
      {subtext && <p className="text-xs text-text-secondary">{subtext}</p>}
    </div>
  </div>
);

interface Achievement {
  id: string;
  title: string;
  description: string;
  // Fix: Changed from React.ReactNode to a more specific type to avoid `React.cloneElement` issues.
  icon: React.FC<{ className?: string }>;
  earned: boolean;
}

const AchievementBadge: React.FC<{ achievement: Achievement }> = ({ achievement }) => {
  // Fix: Instantiate the icon component directly to apply props, avoiding `React.cloneElement`.
  const IconComponent = achievement.icon;
  return (
    <div className={`flex flex-col items-center text-center p-4 rounded-lg transition-all duration-300 ${achievement.earned ? 'bg-background' : 'bg-background/50 opacity-60'}`}>
      <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-2 transition-colors ${achievement.earned ? 'bg-primary/20 text-primary' : 'bg-secondary text-text-secondary'}`}>
        <IconComponent className="w-8 h-8" />
      </div>
      <h4 className="font-semibold text-sm">{achievement.title}</h4>
      <p className="text-xs text-text-secondary mt-1">{achievement.description}</p>
    </div>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ sessions, exercises, onSaveSession }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [modalDate, setModalDate] = useState<Date | null>(null);
  const [selectedExerciseForTrend, setSelectedExerciseForTrend] = useState<string>(exercises.length > 0 ? exercises[0].id : '');

  const sessionsByDateStr = useMemo(() => {
    const map = new Map<string, Session>();
    sessions.forEach(s => map.set(new Date(s.date).toDateString(), s));
    return map;
  }, [sessions]);

  const allTimeStats = useMemo(() => {
    const totalWorkouts = sessions.length;
    let totalSets = 0;
    let totalVolume = 0;
    const personalRecords: { [key: string]: number } = {};
    const exerciseVolume: { [key: string]: number } = {};
    const sortedSessions = [...sessions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const categoryTotals: { [key: string]: { totalWeight: number, count: number } } = {};
    const exerciseProgressData: { [key: string]: { date: string, maxOneRepMax: number }[] } = {};
    exercises.forEach(e => exerciseProgressData[e.id] = []);

    sortedSessions.forEach(session => {
      const sessionDate = new Date(session.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      session.loggedExercises.forEach(loggedEx => {
        const exercise = exercises.find(e => e.id === loggedEx.exerciseId);
        if (exercise) {
            const category = exercise.category || 'Uncategorized';
            if (!exerciseVolume[exercise.name]) exerciseVolume[exercise.name] = 0;
            if (!categoryTotals[category]) categoryTotals[category] = { totalWeight: 0, count: 0 };
        }

        let sessionMax1RM = 0;
        loggedEx.sets.forEach(set => {
          totalSets++;
          const volume = set.weight * set.reps;
          totalVolume += volume;
          if(exercise) {
            exerciseVolume[exercise.name] += volume;
            categoryTotals[exercise.category || 'Uncategorized'].totalWeight += set.weight;
            categoryTotals[exercise.category || 'Uncategorized'].count += 1;
          }
          if (set.oneRepMax > sessionMax1RM) sessionMax1RM = set.oneRepMax;
          if (!personalRecords[loggedEx.exerciseId] || set.oneRepMax > personalRecords[loggedEx.exerciseId]) {
            personalRecords[loggedEx.exerciseId] = set.oneRepMax;
          }
        });
        if (sessionMax1RM > 0) {
            exerciseProgressData[loggedEx.exerciseId].push({ date: sessionDate, maxOneRepMax: sessionMax1RM });
        }
      });
    });

    const averageWeightData = exercises.map(ex => {
        let totalWeight = 0, setCount = 0;
        sessions.forEach(s => s.loggedExercises.forEach(le => {
            if (le.exerciseId === ex.id) {
                le.sets.forEach(set => { totalWeight += set.weight; setCount++; });
            }
        }));
        return { name: ex.name, 'Average Weight': setCount > 0 ? parseFloat((totalWeight / setCount).toFixed(2)) : 0 };
    }).filter(d => d['Average Weight'] > 0);
    
    const avgWeightByCategoryData = Object.entries(categoryTotals).map(([name, data]) => ({
      name,
      'Average Weight': data.count > 0 ? parseFloat((data.totalWeight / data.count).toFixed(2)) : 0,
    })).filter(d => d['Average Weight'] > 0);

    const volumeTrendData = sortedSessions.map(session => ({
        date: new Date(session.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        volume: session.loggedExercises.reduce((totalVol, loggedEx) => totalVol + loggedEx.sets.reduce((vol, set) => vol + (set.weight * set.reps), 0), 0),
    }));

    const topExercises = Object.entries(exerciseVolume).sort(([, a], [, b]) => b - a).slice(0, 3).map(([name]) => name);

    return { totalWorkouts, totalSets, totalVolume, personalRecords, averageWeightData, volumeTrendData, topExercises, avgWeightByCategoryData, exerciseProgressData };
  }, [sessions, exercises]);

  const smartInsights = useMemo(() => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    const sessionsThisMonth = sessions.filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate.getMonth() === currentMonth && sessionDate.getFullYear() === currentYear;
    });

    let heaviestLift = { exerciseName: '', oneRepMax: 0 };
    sessionsThisMonth.forEach(s => {
      s.loggedExercises.forEach(le => {
        le.sets.forEach(set => {
          if (set.oneRepMax > heaviestLift.oneRepMax) {
            const exercise = exercises.find(e => e.id === le.exerciseId);
            heaviestLift = {
              exerciseName: exercise?.name || 'Unknown',
              oneRepMax: set.oneRepMax,
            };
          }
        });
      });
    });

    const exerciseFrequency: { [key: string]: number } = {};
    sessionsThisMonth.forEach(s => {
      s.loggedExercises.forEach(le => {
        exerciseFrequency[le.exerciseId] = (exerciseFrequency[le.exerciseId] || 0) + 1;
      });
    });
    
    let mostFrequentExercise = { exerciseName: '', count: 0 };
    if (Object.keys(exerciseFrequency).length > 0) {
      const mostFrequentId = Object.keys(exerciseFrequency).reduce((a, b) => exerciseFrequency[a] > exerciseFrequency[b] ? a : b);
      const exercise = exercises.find(e => e.id === mostFrequentId);
      mostFrequentExercise = {
        exerciseName: exercise?.name || 'Unknown',
        count: exerciseFrequency[mostFrequentId],
      };
    }

    if (sessions.length < 2) {
      return { heaviestLift, mostFrequentExercise, longestStreak: sessions.length };
    }
    
    const sortedDates = [...new Set(sessions.map(s => new Date(s.date).setHours(0,0,0,0)))]
      .map(t => new Date(t))
      .sort((a, b) => a.getTime() - b.getTime());

    let longestStreak = 0;
    let currentStreak = 0;
    
    if (sortedDates.length > 0) {
        longestStreak = 1;
        currentStreak = 1;
    }

    for (let i = 1; i < sortedDates.length; i++) {
      const diffTime = Math.abs(sortedDates[i].getTime() - sortedDates[i-1].getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        currentStreak++;
      } else {
        longestStreak = Math.max(longestStreak, currentStreak);
        currentStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, currentStreak);

    return { heaviestLift, mostFrequentExercise, longestStreak };
  }, [sessions, exercises]);

  // Fix: Pass icon components directly instead of elements.
  const allAchievements: Achievement[] = [
    { id: 'first_workout', title: 'First Step', description: 'Log your first workout.', icon: PlusIcon },
    { id: 'consistency_10', title: 'Getting Serious', description: 'Complete 10 workouts.', icon: DumbbellIcon },
    { id: 'streak_3', title: 'On a Roll', description: '3-day workout streak.', icon: FlameIcon },
    { id: 'streak_7', title: 'Week Warrior', description: '7-day workout streak!', icon: FlameIcon },
    { id: 'volume_10k', title: '10k Club', description: 'Lift a total of 10,000 kg.', icon: ChartLineIcon },
    { id: 'volume_50k', title: 'Heavy Hitter', description: 'Lift a total of 50,000 kg.', icon: ChartLineIcon },
    { id: 'pr_set', title: 'Record Breaker', description: 'Set a personal record.', icon: TrophyIcon },
  ];

  const earnedAchievements = useMemo(() => {
      const earnedIds = new Set();
      if (sessions.length > 0) earnedIds.add('first_workout');
      if (sessions.length >= 10) earnedIds.add('consistency_10');
      if (smartInsights.longestStreak >= 3) earnedIds.add('streak_3');
      if (smartInsights.longestStreak >= 7) earnedIds.add('streak_7');
      if (allTimeStats.totalVolume >= 10000) earnedIds.add('volume_10k');
      if (allTimeStats.totalVolume >= 50000) earnedIds.add('volume_50k');
      if (Object.keys(allTimeStats.personalRecords).length > 0) earnedIds.add('pr_set');
      return allAchievements.map(ach => ({ ...ach, earned: earnedIds.has(ach.id) }));
  }, [sessions.length, allTimeStats.totalVolume, allTimeStats.personalRecords, smartInsights.longestStreak]);

  const monthlyStats = useMemo(() => {
      const getStatsForMonth = (date: Date) => {
          const month = date.getMonth();
          const year = date.getFullYear();
          const monthlySessions = sessions.filter(s => {
              const sessionDate = new Date(s.date);
              return sessionDate.getMonth() === month && sessionDate.getFullYear() === year;
          });
          const totalTrainingDays = monthlySessions.length;
          let totalVolume = 0;
          const volumeByCategory: {[key: string]: number} = {};

          monthlySessions.forEach(session => {
              session.loggedExercises.forEach(le => {
                  const exercise = exercises.find(e => e.id === le.exerciseId);
                  const category = exercise?.category || 'Uncategorized';
                  if(!volumeByCategory[category]) volumeByCategory[category] = 0;
                  const exerciseVolume = le.sets.reduce((acc, set) => acc + (set.weight * set.reps), 0);
                  volumeByCategory[category] += exerciseVolume;
                  totalVolume += exerciseVolume;
              });
          });
          return { totalTrainingDays, totalVolume, volumeByCategory };
      };

      const currentMonthStats = getStatsForMonth(currentDate);
      const prevMonthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
      const prevMonthStats = getStatsForMonth(prevMonthDate);

      const volumeChange = prevMonthStats.totalVolume > 0 
        ? ((currentMonthStats.totalVolume - prevMonthStats.totalVolume) / prevMonthStats.totalVolume) * 100 
        : currentMonthStats.totalVolume > 0 ? 100 : 0;
      
      const trainingDaysChange = prevMonthStats.totalTrainingDays > 0 
        ? ((currentMonthStats.totalTrainingDays - prevMonthStats.totalTrainingDays) / prevMonthStats.totalTrainingDays) * 100 
        : currentMonthStats.totalTrainingDays > 0 ? 100 : 0;
      
      const volumeByCategoryData = Object.entries(currentMonthStats.volumeByCategory).map(([name, value]) => ({name, value}));
      
      const today = new Date();
      const isCurrentMonth = currentDate.getFullYear() === today.getFullYear() && currentDate.getMonth() === today.getMonth();
      const daysInMonth = isCurrentMonth ? today.getDate() : new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
      const consistency = daysInMonth > 0 ? (currentMonthStats.totalTrainingDays / daysInMonth) * 100 : 0;

      return { ...currentMonthStats, volumeByCategoryData, volumeChange, trainingDaysChange, consistency };
  }, [currentDate, sessions, exercises]);

  const renderCalendar = () => {
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const blanks = Array(firstDay).fill(null);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const today = new Date();

    const getTagColor = (tag: string) => {
        const lowerTag = tag.toLowerCase();
        if (lowerTag.includes('push')) return 'bg-red-500';
        if (lowerTag.includes('pull')) return 'bg-blue-500';
        if (lowerTag.includes('leg')) return 'bg-yellow-500';
        if (lowerTag.includes('arm')) return 'bg-purple-500';
        if (lowerTag.includes('core')) return 'bg-pink-500';
        return 'bg-green-500';
    }

    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} className="p-2 rounded-full hover:bg-secondary"><ChevronLeftIcon /></button>
          <h3 className="text-xl font-semibold">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
          <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} className="p-2 rounded-full hover:bg-secondary"><ChevronRightIcon /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-sm text-text-secondary">
          {daysOfWeek.map(day => <div key={day}>{day}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1 mt-2">
          {blanks.map((_, i) => <div key={`blank-${i}`} />)}
          {days.map(day => {
            const date = new Date(year, month, day);
            const dateStr = date.toDateString();
            const isToday = dateStr === today.toDateString();
            const session = sessionsByDateStr.get(dateStr);
            return (
              <div 
                key={day} 
                className={`flex flex-col justify-start items-center h-20 p-1 rounded-md relative cursor-pointer hover:bg-secondary/50 transition-colors ${isToday ? 'border-2 border-primary' : ''}`}
                onClick={() => setModalDate(date)}
              >
                <span className={`flex justify-center items-center h-6 w-6 rounded-full ${session ? 'bg-green-500 text-white font-bold' : ''}`}>{day}</span>
                {session?.tag && <div className={`mt-1 text-xs px-1.5 py-0.5 rounded-full text-white truncate ${getTagColor(session.tag)}`}>{session.tag}</div>}
              </div>
            );
          })}
        </div>
      </div>
    );
  };
  
  const ChangeIndicator: React.FC<{change: number}> = ({change}) => {
    const isPositive = change > 0;
    const isNegative = change < 0;
    const symbol = isPositive ? '▲' : isNegative ? '▼' : '';
    const color = isPositive ? 'text-green-500' : isNegative ? 'text-red-500' : 'text-text-secondary';
    return <span className={color}>{symbol} {Math.abs(change).toFixed(1)}%</span>;
  };
  
  if (exercises.length === 0) {
    return <div className="text-center p-8"><h2 className="text-2xl font-bold mb-4">Welcome!</h2><p className="text-text-secondary">Please add an exercise in the 'Exercises' tab to start logging your workouts.</p></div>;
  }
  
  const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];

  const selectedExerciseProgress = allTimeStats.exerciseProgressData[selectedExerciseForTrend] || [];

  return (
    <div className="p-4 md:p-8 space-y-8">
      {modalDate && <WorkoutDetailModal date={modalDate} session={sessionsByDateStr.get(modalDate.toDateString()) || null} exercises={exercises} onClose={() => setModalDate(null)} onSave={onSaveSession} />}
      <h1 className="text-3xl font-bold text-text-primary">Dashboard</h1>
      
      {sessions.length > 0 ? <>
      {/* Highlights */}
      <div className="bg-surface p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-semibold mb-4 text-text-primary flex items-center">
          <SparklesIcon className="w-6 h-6 mr-2 text-yellow-400"/>
          Highlights
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InsightCard title="Longest Streak" value={`${smartInsights.longestStreak} days`} icon={<FlameIcon className="text-orange-400 w-6 h-6" />} />
          <InsightCard title="Heaviest Lift (This Month)" value={smartInsights.heaviestLift.oneRepMax > 0 ? `${smartInsights.heaviestLift.oneRepMax} kg` : 'N/A'} subtext={smartInsights.heaviestLift.oneRepMax > 0 ? smartInsights.heaviestLift.exerciseName : ''} icon={<TrophyIcon className="text-yellow-400 w-6 h-6" />} />
          <InsightCard title="Most Frequent (This Month)" value={smartInsights.mostFrequentExercise.count > 0 ? smartInsights.mostFrequentExercise.exerciseName : 'N/A'} subtext={smartInsights.mostFrequentExercise.count > 0 ? `${smartInsights.mostFrequentExercise.count} sessions` : ''} icon={<DumbbellIcon className="text-blue-400 w-6 h-6" />} />
        </div>
      </div>
      
      {/* This Month's Snapshot */}
      <div className="bg-surface p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-semibold mb-4 text-text-primary">This Month's Snapshot</h2>
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">
          <div className="xl:col-span-3">
              {renderCalendar()}
          </div>
          <div className="xl:col-span-2 flex flex-col">
              <h3 className="text-xl font-semibold mb-4 text-text-primary">Monthly Summary</h3>
              <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-background p-4 rounded-lg">
                      <p className="text-sm text-text-secondary">Training Days</p>
                      <p className="text-2xl font-bold">{monthlyStats.totalTrainingDays}</p>
                      <p className="text-xs"><ChangeIndicator change={monthlyStats.trainingDaysChange} /> vs last month</p>
                  </div>
                  <div className="bg-background p-4 rounded-lg">
                      <p className="text-sm text-text-secondary">Total Volume (kg)</p>
                      <p className="text-2xl font-bold">{monthlyStats.totalVolume.toLocaleString()}</p>
                      <p className="text-xs"><ChangeIndicator change={monthlyStats.volumeChange} /> vs last month</p>
                  </div>
                  <div className="bg-background p-4 rounded-lg col-span-2">
                      <p className="text-sm text-text-secondary">Training Consistency</p>
                      <p className="text-2xl font-bold">{monthlyStats.consistency.toFixed(0)}%</p>
                      <p className="text-xs">of days trained this month</p>
                  </div>
              </div>
              <h3 className="text-lg font-semibold mb-2 text-text-primary">Volume by Category</h3>
              <div className="flex-grow min-h-[200px]">
                   <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                          <Pie data={monthlyStats.volumeByCategoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} fill="#8884d8" labelLine={false} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                              {monthlyStats.volumeByCategoryData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}/>
                      </PieChart>
                  </ResponsiveContainer>
              </div>
          </div>
        </div>
      </div>
      
       {/* Achievements */}
      <div className="bg-surface p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-semibold mb-4 text-text-primary flex items-center">
          <AwardIcon className="w-6 h-6 mr-2 text-indigo-400"/>
          Achievements
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-4">
          {earnedAchievements.map(ach => <AchievementBadge key={ach.id} achievement={ach} />)}
        </div>
      </div>

      {/* All-Time Performance */}
      <div className="bg-surface p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-semibold mb-4 text-text-primary">All-Time Performance</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <StatCard title="Total Workouts" value={allTimeStats.totalWorkouts} icon={<DumbbellIcon className="w-6 h-6 text-primary"/>} />
            <StatCard title="Total Volume (kg)" value={allTimeStats.totalVolume.toLocaleString()} icon={<ChartLineIcon className="w-6 h-6 text-primary"/>} />
            <StatCard title="Total Sets" value={allTimeStats.totalSets} icon={<DumbbellIcon className="w-6 h-6 text-primary"/>} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-semibold mb-4 text-text-primary">Average Weight by Exercise (kg)</h3>
              <ResponsiveContainer width="100%" height={300}><BarChart data={allTimeStats.averageWeightData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" stroke="#374151" /><XAxis dataKey="name" stroke="#9CA3AF" /><YAxis stroke="#9CA3AF" /><Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }} /><Bar dataKey="Average Weight" fill="#10B981" /></BarChart></ResponsiveContainer>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-4 text-text-primary">Average Weight by Category (kg)</h3>
              <ResponsiveContainer width="100%" height={300}><BarChart data={allTimeStats.avgWeightByCategoryData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" stroke="#374151" /><XAxis dataKey="name" stroke="#9CA3AF" /><YAxis stroke="#9CA3AF" /><Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }} /><Bar dataKey="Average Weight" fill="#3B82F6" /></BarChart></ResponsiveContainer>
            </div>
            <div className="lg:col-span-2">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4">
                  <h3 className="text-xl font-semibold text-text-primary mb-2 sm:mb-0">Individual Exercise Progress (1RM)</h3>
                  <select value={selectedExerciseForTrend} onChange={e => setSelectedExerciseForTrend(e.target.value)} className="bg-background border border-secondary rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-primary">
                    {exercises.map(ex => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
                  </select>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                {selectedExerciseProgress.length > 0 ? (
                  <LineChart data={selectedExerciseProgress} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="date" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" domain={['dataMin - 10', 'dataMax + 10']}/>
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }} />
                    <Legend />
                    <Line type="monotone" dataKey="maxOneRepMax" name="Max 1RM (kg)" stroke="#F59E0B" strokeWidth={2} activeDot={{ r: 8 }} />
                  </LineChart>
                ) : <div className="flex items-center justify-center h-full text-text-secondary">No data for this exercise yet.</div>}
              </ResponsiveContainer>
            </div>
        </div>
      </div>

      {/* Highlights & Records */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-surface p-6 rounded-lg shadow-lg">
            <h2 className="text-xl font-semibold mb-4 text-text-primary flex items-center"><TrophyIcon className="w-6 h-6 mr-2 text-yellow-400"/>Personal Records (1RM)</h2>
            <ul className="space-y-3">{Object.entries(allTimeStats.personalRecords).length > 0 ? Object.entries(allTimeStats.personalRecords).map(([exerciseId, pr]) => { const exercise = exercises.find(e => e.id === exerciseId); return (<li key={exerciseId} className="flex justify-between items-center bg-background p-3 rounded-md"><span className="font-medium text-text-primary">{exercise?.name}</span><span className="font-bold text-primary">{pr} kg</span></li>);}) : <p className="text-text-secondary">No records yet.</p>}</ul>
          </div>
          <div className="bg-surface p-6 rounded-lg shadow-lg">
            <h2 className="text-xl font-semibold mb-4 text-text-primary">Top 3 Exercises by Volume</h2>
            <ul className="space-y-3">{allTimeStats.topExercises.length > 0 ? allTimeStats.topExercises.map((exName, index) => (<li key={index} className="flex items-center bg-background p-3 rounded-md"><span className="text-lg font-bold text-primary mr-4">{index + 1}</span><span className="font-medium text-text-primary">{exName}</span></li>)) : <p className="text-text-secondary">No data yet.</p>}</ul>
          </div>
      </div>
      </> : (
        <div className="text-center p-8 bg-surface rounded-lg">
            <h2 className="text-2xl font-bold mb-4">Welcome to Your Gym Tracker!</h2>
            <p className="text-text-secondary mb-6">Log your first workout to see your progress here. You can start by logging a session or adding one to the calendar below.</p>
            <div className="max-w-xl mx-auto">
              {renderCalendar()}
            </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
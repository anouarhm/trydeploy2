
import React, { useState } from 'react';
import { Exercise } from '../types';
import { PlusIcon, TrashIcon, EditIcon, XIcon, DumbbellIcon } from './ui/Icons';

interface ExerciseManagerProps {
  exercises: Exercise[];
  onAddExercise: (exercise: Omit<Exercise, 'id'>) => void;
  onUpdateExercise: (exercise: Exercise) => void;
  onDeleteExercise: (id: string) => void;
}

const ExerciseManager: React.FC<ExerciseManagerProps> = ({ exercises, onAddExercise, onUpdateExercise, onDeleteExercise }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentExercise, setCurrentExercise] = useState<Exercise | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');

  const openModalForNew = () => {
    setCurrentExercise(null);
    setName('');
    setCategory('');
    setIsModalOpen(true);
  };

  const openModalForEdit = (exercise: Exercise) => {
    setCurrentExercise(exercise);
    setName(exercise.name);
    setCategory(exercise.category || '');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    if (currentExercise) {
      onUpdateExercise({ ...currentExercise, name, category });
    } else {
      onAddExercise({ name, category });
    }
    closeModal();
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Manage Exercises</h1>
        <button
          onClick={openModalForNew}
          className="flex items-center bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg transition duration-300"
        >
          <PlusIcon className="w-5 h-5 mr-2" /> Add Exercise
        </button>
      </div>

      <div className="bg-surface shadow-lg rounded-lg overflow-hidden">
        <ul className="divide-y divide-secondary">
          {exercises.length > 0 ? exercises.map(ex => (
            <li key={ex.id} className="p-4 flex justify-between items-center hover:bg-secondary/20 transition-colors">
              <div>
                <p className="font-semibold text-lg">{ex.name}</p>
                {ex.category && <p className="text-sm text-text-secondary">{ex.category}</p>}
              </div>
              <div className="flex items-center space-x-3">
                <button onClick={() => openModalForEdit(ex)} className="text-text-secondary hover:text-primary transition-colors">
                  <EditIcon className="w-5 h-5" />
                </button>
                <button onClick={() => onDeleteExercise(ex.id)} className="text-text-secondary hover:text-red-500 transition-colors">
                  <TrashIcon className="w-5 h-5" />
                </button>
              </div>
            </li>
          )) : (
            <div className="text-center py-10 text-text-secondary">
              <DumbbellIcon className="w-12 h-12 mx-auto mb-2"/>
              <p>No exercises found. Add your first one!</p>
            </div>
          )}
        </ul>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
          <div className="bg-surface rounded-lg shadow-xl p-8 w-full max-w-md m-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">{currentExercise ? 'Edit Exercise' : 'Add New Exercise'}</h2>
              <button onClick={closeModal} className="text-text-secondary hover:text-white">
                <XIcon className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label htmlFor="name" className="block text-text-secondary mb-2">Exercise Name</label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-background border border-secondary rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>
              <div className="mb-6">
                <label htmlFor="category" className="block text-text-secondary mb-2">Category (optional)</label>
                <input
                  type="text"
                  id="category"
                  placeholder="e.g., Push, Pull, Legs, Chest..."
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-background border border-secondary rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-6 rounded-lg transition duration-300"
                >
                  {currentExercise ? 'Update' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExerciseManager;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Plus, 
  Trash2, 
  CheckCircle, 
  Circle, 
  Calendar, 
  AlertCircle, 
  ChevronDown, 
  ChevronUp,
  Filter,
  Clock,
  Edit2,
  Save,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  category: string;
  priority: 'High' | 'Medium' | 'Low';
  dueDate?: string;
  createdAt: string;
}

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState('General');
  const [newTaskPriority, setNewTaskPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [isDeletingTaskId, setIsDeletingTaskId] = useState<string | null>(null);
  const [editTaskData, setEditTaskData] = useState<{
    text: string;
    category: string;
    priority: 'High' | 'Medium' | 'Low';
    dueDate: string;
  }>({
    text: '',
    category: '',
    priority: 'Medium',
    dueDate: ''
  });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/tasks');
      setTasks(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError('Failed to load tasks. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    try {
      const response = await axios.post('/api/tasks', {
        text: newTaskText,
        category: newTaskCategory,
        priority: newTaskPriority,
        dueDate: newTaskDueDate || undefined
      });
      setTasks([response.data, ...tasks]);
      setNewTaskText('');
      setNewTaskDueDate('');
      setNewTaskPriority('Medium');
    } catch (err) {
      console.error('Error adding task:', err);
      setError('Failed to add task.');
    }
  };

  const toggleTask = async (task: Task) => {
    try {
      const response = await axios.put(`/api/tasks/${task.id}`, {
        completed: !task.completed
      });
      setTasks(tasks.map(t => t.id === task.id ? response.data : t));
    } catch (err) {
      console.error('Error toggling task:', err);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await axios.delete(`/api/tasks/${id}`);
      setTasks(tasks.filter(t => t.id !== id));
      setIsDeletingTaskId(null);
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  const startEditing = (task: Task) => {
    setEditingTaskId(task.id);
    setEditTaskData({
      text: task.text,
      category: task.category,
      priority: task.priority,
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
    });
  };

  const cancelEditing = () => {
    setEditingTaskId(null);
  };

  const saveTask = async (id: string) => {
    if (!editTaskData.text.trim()) return;
    try {
      const response = await axios.put(`/api/tasks/${id}`, {
        ...editTaskData,
        dueDate: editTaskData.dueDate || undefined
      });
      setTasks(tasks.map(t => t.id === id ? response.data : t));
      setEditingTaskId(null);
    } catch (err) {
      console.error('Error saving task:', err);
      setError('Failed to save task.');
    }
  };

  const isOverdue = (dueDate?: string) => {
    if (!dueDate) return false;
    const now = new Date();
    const due = new Date(dueDate);
    return due < now;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-red-500 bg-red-50 border-red-200';
      case 'Medium': return 'text-orange-500 bg-orange-50 border-orange-200';
      case 'Low': return 'text-blue-500 bg-blue-50 border-blue-200';
      default: return 'text-gray-500 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 md:p-8 lg:p-12 flex flex-col items-center">
      <div className="w-full max-w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl xl:max-w-4xl">
        <header className="mb-8 sm:mb-12 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-2"
          >
            Tasks
          </motion.h1>
          <p className="text-sm sm:text-base text-gray-500 font-medium">Manage your daily goals with precision.</p>
        </header>

        <motion.form 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          onSubmit={addTask}
          className="glass p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xl mb-8 flex flex-col gap-4"
        >
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="What needs to be done?"
              className="flex-1 bg-white/50 border border-black/5 rounded-xl sm:rounded-2xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all min-h-[44px]"
            />
            <button 
              type="submit"
              className="bg-black text-white rounded-xl sm:rounded-2xl px-6 py-3 font-semibold hover:bg-black/80 active:scale-95 transition-all flex items-center justify-center gap-2 min-h-[44px]"
            >
              <Plus size={20} />
              Add Task
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider font-bold text-gray-400 ml-2">Priority</label>
              <select 
                value={newTaskPriority}
                onChange={(e) => setNewTaskPriority(e.target.value as any)}
                className="bg-white/50 border border-black/5 rounded-lg sm:rounded-xl px-3 py-2.5 text-sm focus:outline-none min-h-[44px]"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider font-bold text-gray-400 ml-2">Due Date</label>
              <input 
                type="date"
                value={newTaskDueDate}
                onChange={(e) => setNewTaskDueDate(e.target.value)}
                className="bg-white/50 border border-black/5 rounded-lg sm:rounded-xl px-3 py-2.5 text-sm focus:outline-none min-h-[44px]"
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2 md:col-span-1">
              <label className="text-[10px] uppercase tracking-wider font-bold text-gray-400 ml-2">Category</label>
              <select 
                value={newTaskCategory}
                onChange={(e) => setNewTaskCategory(e.target.value)}
                className="bg-white/50 border border-black/5 rounded-lg sm:rounded-xl px-3 py-2.5 text-sm focus:outline-none min-h-[44px]"
              >
                <option value="General">General</option>
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
              </select>
            </div>
          </div>
        </motion.form>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl mb-6 flex items-center gap-3 border border-red-100">
            <AlertCircle size={20} />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}

        <div className="space-y-4">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-12 text-gray-400 italic">
              No tasks found. Start by adding one above.
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {tasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`glass p-4 sm:p-5 rounded-2xl shadow-sm flex flex-col gap-4 group transition-all ${
                    !task.completed && isOverdue(task.dueDate) ? 'overdue' : ''
                  }`}
                >
                  {editingTaskId === task.id ? (
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row gap-3">
                        <input
                          type="text"
                          value={editTaskData.text}
                          onChange={(e) => setEditTaskData({ ...editTaskData, text: e.target.value })}
                          className="flex-1 bg-white/50 border border-black/10 rounded-xl px-4 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-blue-500/20 min-h-[44px]"
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <button 
                            onClick={() => saveTask(task.id)}
                            className="flex-1 sm:flex-none bg-black text-white p-3 rounded-xl hover:bg-black/80 active:scale-95 transition-all flex items-center justify-center min-h-[44px] sm:min-w-[44px]"
                            title="Save"
                          >
                            <Save size={20} />
                          </button>
                          <button 
                            onClick={cancelEditing}
                            className="flex-1 sm:flex-none bg-gray-100 text-gray-600 p-3 rounded-xl hover:bg-gray-200 active:scale-95 transition-all flex items-center justify-center min-h-[44px] sm:min-w-[44px]"
                            title="Cancel"
                          >
                            <X size={20} />
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] uppercase font-bold text-gray-400 ml-1">Priority</label>
                          <select 
                            value={editTaskData.priority}
                            onChange={(e) => setEditTaskData({ ...editTaskData, priority: e.target.value as any })}
                            className="bg-white/50 border border-black/10 rounded-lg px-3 py-2 text-sm focus:outline-none min-h-[40px]"
                          >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                          </select>
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] uppercase font-bold text-gray-400 ml-1">Due Date</label>
                          <input 
                            type="date"
                            value={editTaskData.dueDate}
                            onChange={(e) => setEditTaskData({ ...editTaskData, dueDate: e.target.value })}
                            className="bg-white/50 border border-black/10 rounded-lg px-3 py-2 text-sm focus:outline-none min-h-[40px]"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] uppercase font-bold text-gray-400 ml-1">Category</label>
                          <select 
                            value={editTaskData.category}
                            onChange={(e) => setEditTaskData({ ...editTaskData, category: e.target.value })}
                            className="bg-white/50 border border-black/10 rounded-lg px-3 py-2 text-sm focus:outline-none min-h-[40px]"
                          >
                            <option value="General">General</option>
                            <option value="Work">Work</option>
                            <option value="Personal">Personal</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                      <button 
                        onClick={() => toggleTask(task)}
                        className={`mt-1 sm:mt-0 transition-colors flex-shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center ${task.completed ? 'text-green-500' : 'text-gray-300 hover:text-gray-400'}`}
                      >
                        {task.completed ? <CheckCircle size={28} /> : <Circle size={28} />}
                      </button>
                      
                      <div className="flex-1 min-w-0 py-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <h3 className={`text-base sm:text-lg font-semibold truncate max-w-full ${task.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                            {task.text}
                          </h3>
                          <span className={`text-[9px] px-2 py-0.5 rounded-full border font-bold uppercase tracking-tighter flex-shrink-0 ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-400 font-medium">
                          <span className="flex items-center gap-1.5">
                            <Filter size={14} className="text-gray-300" />
                            {task.category}
                          </span>
                          {task.dueDate && (
                            <span className={`flex items-center gap-1.5 ${!task.completed && isOverdue(task.dueDate) ? 'text-red-500 font-bold' : ''}`}>
                              <Calendar size={14} className={!task.completed && isOverdue(task.dueDate) ? 'text-red-500' : 'text-gray-300'} />
                              {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                              {!task.completed && isOverdue(task.dueDate) && (
                                <span className="ml-1 flex items-center gap-0.5 bg-red-50 px-1.5 py-0.5 rounded text-[10px] uppercase">
                                  <AlertCircle size={10} />
                                  Overdue
                                </span>
                              )}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition-all ml-auto">
                        <button 
                          onClick={() => startEditing(task)}
                          className="p-2.5 text-gray-400 hover:text-blue-500 active:scale-90 transition-all min-w-[44px] min-h-[44px] flex items-center justify-center"
                          title="Edit Task"
                        >
                          <Edit2 size={20} />
                        </button>
                        <button 
                          onClick={() => setIsDeletingTaskId(task.id)}
                          className="p-2.5 text-gray-400 hover:text-red-500 active:scale-90 transition-all min-w-[44px] min-h-[44px] flex items-center justify-center"
                          title="Delete Task"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isDeletingTaskId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDeletingTaskId(null)}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass relative w-full max-w-sm p-6 rounded-3xl shadow-2xl border border-white/40"
            >
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-500">
                  <AlertCircle size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Delete Task?</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    This action cannot be undone. Are you sure you want to remove this task?
                  </p>
                </div>
                <div className="flex gap-3 w-full mt-2">
                  <button
                    onClick={() => setIsDeletingTaskId(null)}
                    className="flex-1 px-4 py-3 rounded-2xl bg-gray-100 text-gray-600 font-semibold hover:bg-gray-200 transition-all active:scale-95"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => deleteTask(isDeletingTaskId)}
                    className="flex-1 px-4 py-3 rounded-2xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-all shadow-lg shadow-red-500/20 active:scale-95"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;

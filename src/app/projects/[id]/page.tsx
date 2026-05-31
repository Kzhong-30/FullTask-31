'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Sun, Moon, Plus, Settings, ArrowLeft, ClipboardList, CheckCircle, Clock, AlertCircle, UserPlus } from 'lucide-react';
import { SortableTask } from '@/components/SortableTask';
import { TaskDetail } from '@/components/TaskDetail';
import { useToast } from '@/components/Toast';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Avatar } from '@/components/Avatar';
import { TaskStatus, TaskPriority } from '@/types';

interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  taskId: string;
  createdAt: string;
}

interface Comment {
  id: string;
  content: string;
  authorId: string;
  taskId: string;
  createdAt: string;
}

interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  createdAt: string;
  updatedAt: string;
  projectId: string;
  assigneeId?: string | null;
  assignee?: { email: string; name?: string | null } | null;
  subTasks: SubTask[];
  comments: Comment[];
}

interface ProjectMember {
  id: string;
  email: string;
  name?: string | null;
}

interface Project {
  id: string;
  name: string;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
  tasks: Task[];
  members: ProjectMember[];
}

const COLUMNS = [
  { id: 'TODO', title: 'To Do', color: 'bg-gray-500', icon: ClipboardList },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'bg-blue-500', icon: Clock },
  { id: 'DONE', title: 'Done', color: 'bg-green-500', icon: CheckCircle },
];

export default function ProjectPage({ params }: { params: { id: string } }) {
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [taskToAssign, setTaskToAssign] = useState<Task | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM' as TaskPriority,
    status: 'TODO' as TaskStatus,
    dueDate: '',
  });
  const [addTaskColumn, setAddTaskColumn] = useState<TaskStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [formErrors, setFormErrors] = useState<{ title?: string }>({});

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  useEffect(() => {
    fetchProject();
  }, [params.id]);

  const fetchProject = async () => {
    try {
      const res = await fetch(`/api/projects/${params.id}`);
      const data = await res.json();
      setProject(data);
      setTasks(data.tasks);
    } catch (error) {
      showToast('Failed to load project', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const newStatus = over.id as TaskStatus;

    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;

    const updatedTasks = tasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t));
    setTasks(updatedTasks);

    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      showToast('Task status updated', 'success');
    } catch (error) {
      showToast('Failed to update task status', 'error');
      setTasks(tasks);
    }
  };

  const validateTaskForm = () => {
    const errors: { title?: string } = {};
    if (!newTask.title.trim()) {
      errors.title = 'Task title is required';
    } else if (newTask.title.length > 100) {
      errors.title = 'Task title must be less than 100 characters';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const createTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateTaskForm()) return;

    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newTask,
          projectId: params.id,
          dueDate: newTask.dueDate || null,
        }),
      });
      const data = await res.json();
      setTasks([...tasks, data]);
      setShowTaskModal(false);
      setAddTaskColumn(null);
      setNewTask({
        title: '',
        description: '',
        priority: 'MEDIUM',
        status: 'TODO',
        dueDate: '',
      });
      setFormErrors({});
      showToast('Task created successfully', 'success');
    } catch (error) {
      showToast('Failed to create task', 'error');
    }
  };

  const updateTask = async (updatedTask: Task) => {
    setTasks(tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    if (selectedTask?.id === updatedTask.id) {
      setSelectedTask(updatedTask);
    }
  };

  const confirmDeleteTask = (taskId: string) => {
    setTaskToDelete(taskId);
    setShowDeleteConfirm(true);
  };

  const deleteTask = async () => {
    if (!taskToDelete) return;
    try {
      await fetch(`/api/tasks/${taskToDelete}`, { method: 'DELETE' });
      setTasks(tasks.filter((t) => t.id !== taskToDelete));
      setSelectedTask(null);
      setShowDeleteConfirm(false);
      setTaskToDelete(null);
      showToast('Task deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete task', 'error');
    }
  };

  const assignTask = async (taskId: string, memberId: string | null) => {
    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assigneeId: memberId }),
      });
      const updatedTasks = tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              assigneeId: memberId,
              assignee: memberId ? project?.members.find((m) => m.id === memberId) || null : null,
            }
          : t,
      );
      setTasks(updatedTasks);
      setShowAssignModal(false);
      setTaskToAssign(null);
      showToast('Task assigned successfully', 'success');
    } catch (error) {
      showToast('Failed to assign task', 'error');
    }
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || task.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = filterPriority === 'ALL' || task.priority === filterPriority;
    return matchesSearch && matchesPriority;
  });

  const getTasksByStatus = (status: TaskStatus) => filteredTasks.filter((task) => task.status === status);

  const toggleTaskSelection = (taskId: string) => {
    setSelectedTasks((prev) => (prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]));
  };

  const selectAllTasks = () => {
    setSelectedTasks(filteredTasks.map((t) => t.id));
  };

  const clearSelection = () => {
    setSelectedTasks([]);
  };

  const batchDeleteTasks = async () => {
    try {
      for (const taskId of selectedTasks) {
        await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
      }
      setTasks(tasks.filter((t) => !selectedTasks.includes(t.id)));
      setSelectedTasks([]);
      setShowBatchActions(false);
      showToast('Tasks deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete tasks', 'error');
    }
  };

  const batchMoveTasks = async (newStatus: TaskStatus) => {
    try {
      for (const taskId of selectedTasks) {
        await fetch(`/api/tasks/${taskId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus }),
        });
      }
      setTasks(tasks.map((t) => (selectedTasks.includes(t.id) ? { ...t, status: newStatus } : t)));
      setSelectedTasks([]);
      setShowBatchActions(false);
      showToast('Tasks moved successfully', 'success');
    } catch (error) {
      showToast('Failed to move tasks', 'error');
    }
  };

  const getStats = () => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === 'DONE').length;
    const overdue = tasks.filter((t) => t.status !== 'DONE' && t.dueDate && new Date(t.dueDate) < new Date()).length;
    return { total, done, overdue };
  };

  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className='min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center'>
        <div className='text-center'>
          <AlertCircle size={48} className='mx-auto mb-4 text-red-500' />
          <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-2'>Project not found</h2>
          <Link href='/' className='text-blue-600 hover:text-blue-700'>
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  const stats = getStats();

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors'>
      <header className='bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-20'>
        <div className='max-w-full mx-auto px-4 py-4'>
          <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
            <div className='flex items-center gap-4'>
              <Link href='/' className='p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'>
                <ArrowLeft size={20} />
              </Link>
              <div>
                <h1 className='text-xl font-bold text-gray-900 dark:text-white'>{project.name}</h1>
                <p className='text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs sm:max-w-md'>{project.description}</p>
              </div>
            </div>

            <div className='flex items-center gap-4 sm:gap-6'>
              <div className='flex flex-wrap items-center gap-3 sm:gap-6 text-sm'>
                <div className='flex items-center gap-2'>
                  <span className='w-2 h-2 rounded-full bg-blue-500'></span>
                  <span className='text-gray-600 dark:text-gray-400'>{stats.total} tasks</span>
                </div>
                <div className='flex items-center gap-2'>
                  <span className='w-2 h-2 rounded-full bg-green-500'></span>
                  <span className='text-gray-600 dark:text-gray-400'>{stats.done} done</span>
                </div>
                <div className='flex items-center gap-2'>
                  <span className='w-2 h-2 rounded-full bg-red-500'></span>
                  <span className='text-gray-600 dark:text-gray-400'>{stats.overdue} overdue</span>
                </div>
              </div>

              <div className='flex items-center gap-2'>
                <Link href={`/projects/${params.id}/settings`} className='p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'>
                  <Settings size={20} />
                </Link>
                <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className='p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'>
                  {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className='p-4 sm:p-6'>
        {selectedTasks.length > 0 && (
          <div className='bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-6 flex flex-wrap items-center gap-4'>
            <div className='flex items-center gap-2'>
              <span className='text-sm font-medium text-blue-700 dark:text-blue-400'>
                {selectedTasks.length} task{selectedTasks.length > 1 ? 's' : ''} selected
              </span>
            </div>
            <div className='flex flex-wrap items-center gap-2'>
              <button onClick={selectAllTasks} className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors'>
                Select All ({filteredTasks.length})
              </button>
              <button onClick={clearSelection} className='px-3 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors'>
                Clear Selection
              </button>
              <div className='h-4 w-px bg-blue-200 dark:bg-blue-700'></div>
              <button onClick={() => setShowBatchActions(!showBatchActions)} className='px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2'>
                <Move size={14} />
                Move To...
              </button>
              <button onClick={batchDeleteTasks} className='px-3 py-1.5 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center gap-2'>
                <Trash2 size={14} />
                Delete
              </button>
            </div>
            {showBatchActions && (
              <div className='flex flex-wrap gap-2'>
                {COLUMNS.map((col) => (
                  <button key={col.id} onClick={() => batchMoveTasks(col.id as TaskStatus)} className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors'>
                    {col.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className='flex flex-col sm:flex-row gap-4 mb-6'>
          <div className='flex-1 relative'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400' size={18} />
            <input
              type='text'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Search tasks...'
              className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
          </div>
          <div className='flex items-center gap-2'>
            <Filter className='text-gray-400' size={18} />
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value as TaskPriority | 'ALL')}
              className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
            >
              <option value='ALL'>All Priorities</option>
              <option value='HIGH'>High</option>
              <option value='MEDIUM'>Medium</option>
              <option value='LOW'>Low</option>
            </select>
          </div>
        </div>

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6'>
            {COLUMNS.map((column) => {
              const columnTasks = getTasksByStatus(column.id as TaskStatus);
              const Icon = column.icon;

              return (
                <div key={column.id} className='flex flex-col'>
                  <div className='flex items-center justify-between mb-4'>
                    <div className='flex items-center gap-2'>
                      <div className={`w-3 h-3 rounded-full ${column.color}`}></div>
                      <h2 className='font-semibold text-gray-900 dark:text-white'>{column.title}</h2>
                      <span className='bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs font-medium px-2 py-0.5 rounded-full'>{columnTasks.length}</span>
                    </div>
                    <button
                      onClick={() => {
                        setAddTaskColumn(column.id as TaskStatus);
                        setNewTask({ ...newTask, status: column.id as TaskStatus });
                        setShowTaskModal(true);
                      }}
                      className='p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors'
                    >
                      <Plus size={18} />
                    </button>
                  </div>

                  <div className='bg-gray-100 dark:bg-gray-800 rounded-xl p-3 flex-1 min-h-[400px]'>
                    {columnTasks.length === 0 ? (
                      <div className='flex flex-col items-center justify-center py-12 text-gray-400 dark:text-gray-500'>
                        <Icon size={32} className='mb-2 opacity-50' />
                        <p className='text-sm'>No tasks yet</p>
                        <p className='text-xs'>Click + to add one</p>
                      </div>
                    ) : (
                      <SortableContext items={columnTasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                        <div className='space-y-3'>
                          {columnTasks.map((task) => (
                            <div key={task.id} className={`relative ${selectedTasks.includes(task.id) ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-gray-900' : ''}`}>
                              <input type='checkbox' checked={selectedTasks.includes(task.id)} onChange={() => toggleTaskSelection(task.id)} className='absolute top-3 left-3 w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer z-10' onClick={(e) => e.stopPropagation()} />
                              <SortableTask
                                task={task}
                                onClick={() => setSelectedTask(task)}
                                onDelete={() => confirmDeleteTask(task.id)}
                                onAssign={() => {
                                  setTaskToAssign(task);
                                  setShowAssignModal(true);
                                }}
                              />
                            </div>
                          ))}
                        </div>
                      </SortableContext>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </DndContext>
      </main>

      {showTaskModal && (
        <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'>
          <div className='bg-white dark:bg-gray-800 rounded-xl w-full max-w-md p-6'>
            <h3 className='text-xl font-semibold text-gray-900 dark:text-white mb-4'>Create New Task</h3>
            <form onSubmit={createTask}>
              <div className='mb-4'>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Title <span className='text-red-500'>*</span>
                </label>
                <input
                  type='text'
                  value={newTask.title}
                  onChange={(e) => {
                    setNewTask({ ...newTask, title: e.target.value });
                    if (formErrors.title) setFormErrors({});
                  }}
                  className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${formErrors.title ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                  placeholder='Enter task title'
                />
                {formErrors.title && <p className='text-red-500 text-xs mt-1'>{formErrors.title}</p>}
              </div>
              <div className='mb-4'>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Description</label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none'
                  placeholder='Enter task description'
                  rows={3}
                />
              </div>
              <div className='grid grid-cols-2 gap-4 mb-6'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Priority</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as TaskPriority })}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                  >
                    <option value='LOW'>Low</option>
                    <option value='MEDIUM'>Medium</option>
                    <option value='HIGH'>High</option>
                  </select>
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Due Date</label>
                  <input
                    type='date'
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>
              </div>
              <div className='flex gap-3 justify-end'>
                <button
                  type='button'
                  onClick={() => {
                    setShowTaskModal(false);
                    setAddTaskColumn(null);
                    setFormErrors({});
                    setNewTask({
                      title: '',
                      description: '',
                      priority: 'MEDIUM',
                      status: 'TODO',
                      dueDate: '',
                    });
                  }}
                  className='px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'
                >
                  Cancel
                </button>
                <button type='submit' className='px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors'>
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAssignModal && taskToAssign && project.members && (
        <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'>
          <div className='bg-white dark:bg-gray-800 rounded-xl w-full max-w-md p-6'>
            <h3 className='text-xl font-semibold text-gray-900 dark:text-white mb-4'>Assign Task</h3>
            <p className='text-gray-600 dark:text-gray-400 mb-4'>Assign "{taskToAssign.title}" to a team member</p>
            <div className='space-y-2 mb-6 max-h-64 overflow-y-auto'>
              <button onClick={() => assignTask(taskToAssign.id, null)} className='w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left'>
                <UserPlus size={20} className='text-gray-400' />
                <span className='text-gray-600 dark:text-gray-400'>Unassigned</span>
              </button>
              {project.members.map((member) => (
                <button key={member.id} onClick={() => assignTask(taskToAssign.id, member.id)} className='w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left'>
                  <Avatar name={member.name} email={member.email} size='md' />
                  <div>
                    <p className='font-medium text-gray-900 dark:text-white'>{member.name || member.email}</p>
                    {member.name && <p className='text-xs text-gray-500 dark:text-gray-400'>{member.email}</p>}
                  </div>
                  {taskToAssign.assigneeId === member.id && (
                    <div className='ml-auto'>
                      <CheckCircle size={18} className='text-green-500' />
                    </div>
                  )}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                setShowAssignModal(false);
                setTaskToAssign(null);
              }}
              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'
            >
              Close
            </button>
          </div>
        </div>
      )}

      {selectedTask && <TaskDetail task={selectedTask} onClose={() => setSelectedTask(null)} onUpdate={updateTask} onDelete={confirmDeleteTask} members={project.members || []} />}

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title='Delete Task'
        message='Are you sure you want to delete this task? This action cannot be undone.'
        onConfirm={deleteTask}
        onCancel={() => {
          setShowDeleteConfirm(false);
          setTaskToDelete(null);
        }}
      />
    </div>
  );
}

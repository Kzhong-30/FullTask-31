'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { X, Trash2, Calendar, MessageSquare, CheckSquare, Plus, Clock, Edit3, User, CheckCircle, UserPlus } from 'lucide-react';
import { Task, TaskStatus, TaskPriority } from '@/types';
import { Avatar } from './Avatar';

interface ProjectMember {
  id: string;
  email: string;
  name?: string | null;
}

interface Comment {
  id: string;
  content: string;
  authorId: string;
  taskId: string;
  createdAt: string;
}

interface TaskDetailProps {
  task: Task;
  onClose: () => void;
  onUpdate: (task: Task) => void;
  onDelete: (taskId: string) => void;
  members?: ProjectMember[];
}

export function TaskDetail({ task, onClose, onUpdate, onDelete, members = [] }: TaskDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [editForm, setEditForm] = useState({
    title: task.title,
    description: task.description || '',
    priority: task.priority,
    status: task.status,
    dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
  });
  const [newSubTask, setNewSubTask] = useState('');
  const [newComment, setNewComment] = useState('');

  const saveChanges = async () => {
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editForm,
          dueDate: editForm.dueDate || null,
        }),
      });
      const updatedTask = await res.json();
      onUpdate(updatedTask);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const addSubTask = async () => {
    if (!newSubTask.trim()) return;
    try {
      const res = await fetch('/api/subtasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newSubTask, taskId: task.id }),
      });
      const subTask = await res.json();
      const updatedTask = {
        ...task,
        subTasks: [...task.subTasks, subTask],
      };
      onUpdate(updatedTask);
      setNewSubTask('');
    } catch (error) {
      console.error('Failed to add subtask:', error);
    }
  };

  const toggleSubTask = async (subTaskId: string, completed: boolean) => {
    try {
      await fetch('/api/subtasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: subTaskId, completed: !completed }),
      });
      const updatedTask = {
        ...task,
        subTasks: task.subTasks.map((st) => (st.id === subTaskId ? { ...st, completed: !completed } : st)),
      };
      onUpdate(updatedTask);
    } catch (error) {
      console.error('Failed to toggle subtask:', error);
    }
  };

  const deleteSubTask = async (subTaskId: string) => {
    try {
      await fetch('/api/subtasks', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: subTaskId }),
      });
      const updatedTask = {
        ...task,
        subTasks: task.subTasks.filter((st) => st.id !== subTaskId),
      };
      onUpdate(updatedTask);
    } catch (error) {
      console.error('Failed to delete subtask:', error);
    }
  };

  const addComment = async () => {
    if (!newComment.trim()) return;
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newComment, taskId: task.id, authorId: 'user-1' }),
      });
      const comment = await res.json();
      const updatedTask = {
        ...task,
        comments: [comment, ...task.comments],
      };
      onUpdate(updatedTask);
      setNewComment('');
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  const assignTask = async (memberId: string | null) => {
    try {
      await fetch(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assigneeId: memberId }),
      });
      const updatedTask = {
        ...task,
        assigneeId: memberId,
        assignee: memberId ? members.find((m) => m.id === memberId) || null : null,
      };
      onUpdate(updatedTask);
      setShowAssignModal(false);
    } catch (error) {
      console.error('Failed to assign task:', error);
    }
  };

  const priorityColors: Record<TaskPriority, string> = {
    LOW: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    MEDIUM: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    HIGH: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  };

  const statusColors: Record<TaskStatus, string> = {
    TODO: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    IN_PROGRESS: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    DONE: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  };

  return (
    <div className='fixed inset-0 z-50 flex justify-end'>
      <div className='absolute inset-0 bg-black/50' onClick={onClose}></div>
      <div className='relative w-full max-w-lg bg-white dark:bg-gray-800 h-full overflow-y-auto shadow-xl'>
        <div className='sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between'>
          <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>Task Details</h2>
          <div className='flex items-center gap-2'>
            <button onClick={() => onDelete(task.id)} className='p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'>
              <Trash2 size={18} />
            </button>
            <button onClick={onClose} className='p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className='p-6 space-y-6'>
          {isEditing ? (
            <div className='space-y-4'>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Title</label>
                <input
                  type='text'
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Description (Markdown supported)</label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none'
                  rows={4}
                />
              </div>
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value as TaskStatus })}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                  >
                    <option value='TODO'>To Do</option>
                    <option value='IN_PROGRESS'>In Progress</option>
                    <option value='DONE'>Done</option>
                  </select>
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Priority</label>
                  <select
                    value={editForm.priority}
                    onChange={(e) => setEditForm({ ...editForm, priority: e.target.value as TaskPriority })}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                  >
                    <option value='LOW'>Low</option>
                    <option value='MEDIUM'>Medium</option>
                    <option value='HIGH'>High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Due Date</label>
                <input
                  type='date'
                  value={editForm.dueDate}
                  onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
              <div className='flex gap-3'>
                <button onClick={() => setIsEditing(false)} className='flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'>
                  Cancel
                </button>
                <button onClick={saveChanges} className='flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors'>
                  Save Changes
                </button>
              </div>
            </div>
          ) : (
            <>
              <div>
                <div className='flex items-start justify-between mb-2'>
                  <h3 className='text-lg font-semibold text-gray-900 dark:text-white'>{task.title}</h3>
                  <button onClick={() => setIsEditing(true)} className='p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors'>
                    <Edit3 size={16} />
                  </button>
                </div>
                <div className='flex items-center gap-2 mt-2'>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusColors[task.status]}`}>{task.status.replace('_', ' ')}</span>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${priorityColors[task.priority]}`}>{task.priority}</span>
                </div>
              </div>

              {task.dueDate && (
                <div className='flex items-center gap-2 text-gray-600 dark:text-gray-400'>
                  <Calendar size={16} />
                  <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                </div>
              )}

              {members.length > 0 && (
                <div>
                  <h4 className='text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2'>
                    <User size={16} />
                    Assignee
                  </h4>
                  <button onClick={() => setShowAssignModal(true)} className='flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors w-full text-left'>
                    {task.assignee ? (
                      <>
                        <Avatar name={task.assignee.name} email={task.assignee.email} size='md' />
                        <div>
                          <p className='font-medium text-gray-900 dark:text-white'>{task.assignee.name || task.assignee.email}</p>
                          {task.assignee.name && <p className='text-xs text-gray-500 dark:text-gray-400'>{task.assignee.email}</p>}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className='w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center'>
                          <UserPlus size={16} className='text-gray-400' />
                        </div>
                        <span className='text-gray-500 dark:text-gray-400'>Click to assign</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {task.description && (
                <div>
                  <h4 className='text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Description</h4>
                  <div className='prose prose-sm dark:prose-invert max-w-none text-gray-600 dark:text-gray-400'>
                    <ReactMarkdown>{task.description}</ReactMarkdown>
                  </div>
                </div>
              )}

              <div>
                <div className='flex items-center justify-between mb-3'>
                  <h4 className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                    <CheckSquare size={16} />
                    Subtasks ({task.subTasks.filter((s) => s.completed).length}/{task.subTasks.length})
                  </h4>
                </div>
                <div className='flex gap-2 mb-3'>
                  <input
                    type='text'
                    value={newSubTask}
                    onChange={(e) => setNewSubTask(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addSubTask()}
                    placeholder='Add a subtask...'
                    className='flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                  <button onClick={addSubTask} className='p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors'>
                    <Plus size={16} />
                  </button>
                </div>
                <div className='space-y-2'>
                  {task.subTasks.map((subTask) => (
                    <div key={subTask.id} className='flex items-center gap-3 p-2 bg-gray-50 dark:bg-gray-700 rounded-lg'>
                      <input type='checkbox' checked={subTask.completed} onChange={() => toggleSubTask(subTask.id, subTask.completed)} className='w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500' />
                      <span className={`flex-1 text-sm ${subTask.completed ? 'line-through text-gray-400' : 'text-gray-700 dark:text-gray-300'}`}>{subTask.title}</span>
                      <button onClick={() => deleteSubTask(subTask.id)} className='p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors'>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className='text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2'>
                  <MessageSquare size={16} />
                  Comments ({task.comments.length})
                </h4>
                <div className='flex gap-2 mb-4'>
                  <input
                    type='text'
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addComment()}
                    placeholder='Add a comment...'
                    className='flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                  <button onClick={addComment} className='p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors'>
                    <Plus size={16} />
                  </button>
                </div>
                <div className='space-y-3'>
                  {task.comments.map((comment) => {
                    const author = getAuthorInfo(comment.authorId, members);
                    return (
                      <div key={comment.id} className='p-3 bg-gray-50 dark:bg-gray-700 rounded-lg'>
                        <div className='flex items-center gap-2 mb-1'>
                          <Avatar name={author.name} email={author.email} size='sm' />
                          <div className='flex items-center justify-between flex-1'>
                            <span className='text-xs font-medium text-gray-900 dark:text-white'>{author.name || author.email}</span>
                            <span className='text-xs text-gray-500 dark:text-gray-400'>{new Date(comment.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                        <p className='text-sm text-gray-600 dark:text-gray-300'>{comment.content}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 className='text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2'>
                  <Clock size={16} />
                  Activity
                </h4>
                <div className='space-y-2 text-sm text-gray-500 dark:text-gray-400'>
                  <div className='flex items-center gap-2'>
                    <span className='w-2 h-2 rounded-full bg-blue-500'></span>
                    <span>Created on {new Date(task.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <span className='w-2 h-2 rounded-full bg-green-500'></span>
                    <span>Last updated on {new Date(task.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {showAssignModal && (
          <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4'>
            <div className='bg-white dark:bg-gray-800 rounded-xl w-full max-w-md p-6'>
              <h3 className='text-xl font-semibold text-gray-900 dark:text-white mb-4'>Assign Task</h3>
              <p className='text-gray-600 dark:text-gray-400 mb-4'>Assign "{task.title}" to a team member</p>
              <div className='space-y-2 mb-6 max-h-64 overflow-y-auto'>
                <button onClick={() => assignTask(null)} className='w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left'>
                  <UserPlus size={20} className='text-gray-400' />
                  <span className='text-gray-600 dark:text-gray-400'>Unassigned</span>
                </button>
                {members.map((member) => (
                  <button key={member.id} onClick={() => assignTask(member.id)} className='w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left'>
                    <Avatar name={member.name} email={member.email} size='md' />
                    <div>
                      <p className='font-medium text-gray-900 dark:text-white'>{member.name || member.email}</p>
                      {member.name && <p className='text-xs text-gray-500 dark:text-gray-400'>{member.email}</p>}
                    </div>
                    {task.assigneeId === member.id && (
                      <div className='ml-auto'>
                        <CheckCircle size={18} className='text-green-500' />
                      </div>
                    )}
                  </button>
                ))}
              </div>
              <button onClick={() => setShowAssignModal(false)} className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'>
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

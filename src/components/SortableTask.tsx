'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, User, Trash2, UserPlus } from 'lucide-react';
import { Task, TaskPriority } from '@/types';
import { Avatar } from './Avatar';

interface SortableTaskProps {
  task: Task;
  onClick: () => void;
  onDelete?: () => void;
  onAssign?: () => void;
}

const priorityColors: Record<TaskPriority, string> = {
  LOW: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  MEDIUM: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  HIGH: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export function SortableTask({ task, onClick, onDelete, onAssign }: SortableTaskProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });

  const style = {
    transform: isDragging ? CSS.Transform.toString(transform) || undefined : CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    scale: isDragging ? 1.02 : 1,
  };

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE';

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} onClick={onClick} className={`bg-white dark:bg-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md cursor-pointer transition-all border border-gray-200 dark:border-gray-600 ${isDragging ? 'shadow-lg ring-2 ring-blue-500' : ''}`}>
      <div className='flex items-start justify-between mb-3'>
        <h4 className='font-medium text-gray-900 dark:text-white pr-4'>{task.title}</h4>
        <div className='flex items-center gap-1 -mr-1'>
          {onAssign && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAssign();
              }}
              className='p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors text-gray-400 hover:text-blue-500'
              title='Assign task'
            >
              <UserPlus size={14} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className='p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors text-gray-400 hover:text-red-500'
              title='Delete task'
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      <div className='flex items-center justify-between'>
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${priorityColors[task.priority]}`}>{task.priority}</span>

        <div className='flex items-center gap-2'>
          {task.assignee ? (
            <Avatar name={task.assignee.name} email={task.assignee.email} size='sm' />
          ) : task.assigneeId ? (
            <div className='w-6 h-6 rounded-full bg-gray-300 dark:bg-gray-500 flex items-center justify-center'>
              <User size={12} className='text-white' />
            </div>
          ) : null}
          {task.dueDate && (
            <span className={`text-xs flex items-center gap-1 ${isOverdue ? 'text-red-500 font-medium' : 'text-gray-500 dark:text-gray-400'}`}>
              <Calendar size={12} />
              {new Date(task.dueDate).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      {task.subTasks.length > 0 && (
        <div className='mt-3 pt-3 border-t border-gray-200 dark:border-gray-600'>
          <div className='flex items-center gap-2'>
            <div className='flex-1 bg-gray-200 dark:bg-gray-600 rounded-full h-1.5'>
              <div
                className='bg-blue-500 h-1.5 rounded-full transition-all'
                style={{
                  width: `${(task.subTasks.filter((s) => s.completed).length / task.subTasks.length) * 100}%`,
                }}
              ></div>
            </div>
            <span className='text-xs text-gray-500 dark:text-gray-400'>
              {task.subTasks.filter((s) => s.completed).length}/{task.subTasks.length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

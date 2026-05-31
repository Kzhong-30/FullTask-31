'use client';

import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ isOpen, title, message, confirmText = 'Delete', cancelText = 'Cancel', onConfirm, onCancel }: ConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'>
      <div className='bg-white dark:bg-gray-800 rounded-xl w-full max-w-md p-6 shadow-xl'>
        <div className='flex items-center gap-4 mb-4'>
          <div className='w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center'>
            <AlertTriangle size={24} className='text-red-500' />
          </div>
          <h3 className='text-xl font-semibold text-gray-900 dark:text-white'>{title}</h3>
        </div>
        <p className='text-gray-600 dark:text-gray-400 mb-6'>{message}</p>
        <div className='flex gap-3 justify-end'>
          <button onClick={onCancel} className='px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'>
            {cancelText}
          </button>
          <button onClick={onConfirm} className='px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors'>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

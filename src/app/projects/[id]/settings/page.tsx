'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Trash2, Mail, User } from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useToast } from '@/components/Toast';

interface Project {
  id: string;
  name: string;
  description?: string | null;
  members: { id: string; email: string; name?: string | null }[];
}

export default function ProjectSettingsPage({ params }: { params: { id: string } }) {
  const { showToast } = useToast();
  const [project, setProject] = useState<Project | null>(null);
  const [editForm, setEditForm] = useState({ name: '', description: '' });
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [showDeleteProjectConfirm, setShowDeleteProjectConfirm] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProject();
  }, [params.id]);

  const fetchProject = async () => {
    try {
      const res = await fetch(`/api/projects/${params.id}`);
      const data = await res.json();
      setProject(data);
      setEditForm({
        name: data.name,
        description: data.description || '',
      });
    } catch (error) {
      showToast('Failed to load project', 'error');
    } finally {
      setLoading(false);
    }
  };

  const saveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.name.trim()) {
      showToast('Project name is required', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/projects/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      setProject(data);
      showToast('Project settings saved successfully', 'success');
    } catch (error) {
      showToast('Failed to update project', 'error');
    } finally {
      setSaving(false);
    }
  };

  const addMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = newMemberEmail.trim();
    if (!email) {
      showToast('Email is required', 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please enter a valid email address', 'error');
      return;
    }
    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          projectId: params.id,
        }),
      });
      const member = await res.json();
      if (project) {
        setProject({
          ...project,
          members: [...project.members, member],
        });
      }
      setNewMemberEmail('');
      showToast('Member added successfully', 'success');
    } catch (error) {
      showToast('Failed to add member', 'error');
    }
  };

  const removeMember = async () => {
    if (!memberToDelete) return;
    try {
      await fetch(`/api/members/${memberToDelete}`, {
        method: 'DELETE',
      });
      if (project) {
        setProject({
          ...project,
          members: project.members.filter((m) => m.id !== memberToDelete),
        });
      }
      setMemberToDelete(null);
      showToast('Member removed successfully', 'success');
    } catch (error) {
      showToast('Failed to remove member', 'error');
    }
  };

  const deleteProject = async () => {
    try {
      await fetch(`/api/projects/${params.id}`, { method: 'DELETE' });
      showToast('Project deleted successfully', 'success');
      window.location.href = '/';
    } catch (error) {
      showToast('Failed to delete project', 'error');
    }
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
          <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-2'>Project not found</h2>
          <Link href='/' className='text-blue-600 hover:text-blue-700'>
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors'>
      <header className='bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700'>
        <div className='max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
          <div className='flex items-center gap-4'>
            <Link href={`/projects/${params.id}`} className='p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'>
              <ArrowLeft size={20} />
            </Link>
            <h1 className='text-xl font-bold text-gray-900 dark:text-white'>Project Settings</h1>
          </div>
        </div>
      </header>

      <main className='max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8'>
        <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6'>
          <h2 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>Project Details</h2>
          <form onSubmit={saveProject} className='space-y-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Project Name <span className='text-red-500'>*</span>
              </label>
              <input
                type='text'
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Description</label>
              <textarea
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none'
                rows={3}
              />
            </div>
            <button type='submit' disabled={saving} className='px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg transition-colors'>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6'>
          <h2 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>Team Members ({project.members.length})</h2>

          <form onSubmit={addMember} className='flex gap-3 mb-6'>
            <div className='flex-1 relative'>
              <Mail className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400' size={18} />
              <input
                type='email'
                value={newMemberEmail}
                onChange={(e) => setNewMemberEmail(e.target.value)}
                placeholder='Enter email to invite member'
                className='w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
              />
            </div>
            <button type='submit' className='flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors'>
              <Plus size={18} />
              Add Member
            </button>
          </form>

          <div className='space-y-3'>
            {project.members.length === 0 ? (
              <p className='text-gray-500 dark:text-gray-400 text-center py-4'>No team members yet. Add one above!</p>
            ) : (
              project.members.map((member) => (
                <div key={member.id} className='flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg'>
                  <div className='flex items-center gap-3'>
                    <div className='w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center'>
                      <User size={18} className='text-white' />
                    </div>
                    <div>
                      <p className='font-medium text-gray-900 dark:text-white'>{member.email}</p>
                      {member.name && <p className='text-sm text-gray-500 dark:text-gray-400'>{member.name}</p>}
                    </div>
                  </div>
                  <button onClick={() => setMemberToDelete(member.id)} className='p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'>
                    <Trash2 size={18} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className='bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800 p-6'>
          <h2 className='text-lg font-semibold text-red-700 dark:text-red-400 mb-2'>Danger Zone</h2>
          <p className='text-red-600 dark:text-red-300 text-sm mb-4'>Once you delete a project, there is no going back. Please be certain.</p>
          <button onClick={() => setShowDeleteProjectConfirm(true)} className='px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors'>
            Delete Project
          </button>
        </div>
      </main>

      <ConfirmDialog
        isOpen={showDeleteProjectConfirm}
        title='Delete Project'
        message={`Are you sure you want to delete "${project.name}"? This action cannot be undone and all tasks, subtasks, and comments will be permanently removed.`}
        onConfirm={deleteProject}
        onCancel={() => setShowDeleteProjectConfirm(false)}
      />

      <ConfirmDialog isOpen={!!memberToDelete} title='Remove Team Member' message='Are you sure you want to remove this team member from the project?' onConfirm={removeMember} onCancel={() => setMemberToDelete(null)} />
    </div>
  );
}

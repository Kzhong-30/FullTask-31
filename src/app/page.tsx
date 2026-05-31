'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { Sun, Moon, Plus, Calendar, Users } from 'lucide-react';

interface Project {
  id: string;
  name: string;
  description?: string | null;
  createdAt: string;
  _count?: {
    tasks: number;
    members: number;
  };
}

export default function Home() {
  const { theme, setTheme } = useTheme();
  const [projects, setProjects] = useState<Project[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects');
      const data = await res.json();
      setProjects(data);
    } catch (error) {
      console.error('Failed to fetch projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const createProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProject),
      });
      const data = await res.json();
      setProjects([data, ...projects]);
      setShowModal(false);
      setNewProject({ name: '', description: '' });
    } catch (error) {
      console.error('Failed to create project:', error);
    }
  };

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors'>
      <header className='bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center'>
          <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>📋 Kanban Board</h1>
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className='p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors'>
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <main className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <div className='flex justify-between items-center mb-8'>
          <div>
            <h2 className='text-3xl font-bold text-gray-900 dark:text-white'>My Projects</h2>
            <p className='text-gray-500 dark:text-gray-400 mt-1'>Manage your projects with Kanban boards</p>
          </div>
          <button onClick={() => setShowModal(true)} className='flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors'>
            <Plus size={20} />
            New Project
          </button>
        </div>

        {loading ? (
          <div className='flex items-center justify-center py-12'>
            <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600'></div>
          </div>
        ) : projects.length === 0 ? (
          <div className='text-center py-16 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700'>
            <div className='text-6xl mb-4'>📁</div>
            <h3 className='text-xl font-semibold text-gray-900 dark:text-white mb-2'>No projects yet</h3>
            <p className='text-gray-500 dark:text-gray-400 mb-6'>Create your first project to get started</p>
            <button onClick={() => setShowModal(true)} className='inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors'>
              <Plus size={20} />
              Create Project
            </button>
          </div>
        ) : (
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {projects.map((project) => (
              <Link key={project.id} href={`/projects/${project.id}`} className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all hover:border-blue-300 dark:hover:border-blue-500 group'>
                <h3 className='text-xl font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors'>{project.name}</h3>
                <p className='text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-2'>{project.description || 'No description'}</p>
                <div className='flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400'>
                  <span className='flex items-center gap-1'>
                    <Calendar size={14} />
                    {new Date(project.createdAt).toLocaleDateString()}
                  </span>
                  <span className='flex items-center gap-1'>
                    <Users size={14} />
                    {project._count?.members || 0} members
                  </span>
                  <span className='flex items-center gap-1'>
                    <span className='w-2 h-2 rounded-full bg-blue-500'></span>
                    {project._count?.tasks || 0} tasks
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'>
          <div className='bg-white dark:bg-gray-800 rounded-xl w-full max-w-md p-6'>
            <h3 className='text-xl font-semibold text-gray-900 dark:text-white mb-4'>Create New Project</h3>
            <form onSubmit={createProject}>
              <div className='mb-4'>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Project Name</label>
                <input
                  type='text'
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                  placeholder='Enter project name'
                  required
                />
              </div>
              <div className='mb-6'>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Description</label>
                <textarea
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none'
                  placeholder='Enter project description (optional)'
                  rows={3}
                />
              </div>
              <div className='flex gap-3 justify-end'>
                <button type='button' onClick={() => setShowModal(false)} className='px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'>
                  Cancel
                </button>
                <button type='submit' className='px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors'>
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Project {
  id: string;
  name: string;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  projectId: string;
  assigneeId?: string | null;
  subTasks: SubTask[];
  comments: Comment[];
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  taskId: string;
  createdAt: Date;
}

export interface Comment {
  id: string;
  content: string;
  authorId: string;
  taskId: string;
  createdAt: Date;
}

export interface ProjectMember {
  id: string;
  email: string;
  name?: string | null;
  projectId: string;
  createdAt: Date;
}

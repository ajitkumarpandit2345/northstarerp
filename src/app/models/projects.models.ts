export type ProjectStatus = 'Active' | 'At Risk' | 'Completed';
export type TaskStatus = 'To Do' | 'In Progress' | 'Done';

export interface ErpProject {
  id: string;
  code: string;
  name: string;
  owner: string;
  budget: number;
  spent: number;
  progressPct: number;
  dueDate: string;
  status: ProjectStatus;
}

export interface ProjectTask {
  id: string;
  projectName: string;
  title: string;
  assignee: string;
  dueDate: string;
  status: TaskStatus;
}

export interface ProjectsStateSnapshot {
  projects: ErpProject[];
  tasks: ProjectTask[];
}

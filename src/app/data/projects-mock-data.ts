import { ErpProject, ProjectTask } from '../models/projects.models';

export const INITIAL_PROJECTS: ErpProject[] = [
  { id: 'prj-1', code: 'PRJ-2026-01', name: 'Pune Plant Barcode Rollout', owner: 'Pooja Deshmukh', budget: 480000, spent: 340000, progressPct: 74, dueDate: '2027-01-15', status: 'Active' },
  { id: 'prj-2', code: 'PRJ-2026-02', name: 'Metro Retail EDI Integration', owner: 'Neha Verma', budget: 320000, spent: 295000, progressPct: 82, dueDate: '2026-12-28', status: 'At Risk' },
  { id: 'prj-3', code: 'PRJ-2026-03', name: 'GST E-Invoicing Automation', owner: 'Rakesh Nair', budget: 210000, spent: 205000, progressPct: 100, dueDate: '2026-12-10', status: 'Completed' }
];

export const INITIAL_PROJECT_TASKS: ProjectTask[] = [
  { id: 'tsk-1', projectName: 'Pune Plant Barcode Rollout', title: 'Configure handheld scanner profiles', assignee: 'Arjun Malhotra', dueDate: '2026-12-23', status: 'In Progress' },
  { id: 'tsk-2', projectName: 'Metro Retail EDI Integration', title: 'UAT sign-off with Metro IT', assignee: 'Neha Verma', dueDate: '2026-12-24', status: 'To Do' },
  { id: 'tsk-3', projectName: 'GST E-Invoicing Automation', title: 'Production NIC API cutover', assignee: 'Rakesh Nair', dueDate: '2026-12-10', status: 'Done' }
];

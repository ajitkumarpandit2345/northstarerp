import { Injectable, computed, signal } from '@angular/core';
import { INITIAL_PROJECTS, INITIAL_PROJECT_TASKS } from '../data/projects-mock-data';
import { ErpProject, ProjectsStateSnapshot, TaskStatus } from '../models/projects.models';
import { buildConicDonut, loadStoredState, saveStoredState } from './erp-storage.utils';

const STORAGE_KEY = 'northstar-erp-projects-v1';

@Injectable({ providedIn: 'root' })
export class ProjectsDataService {
  private readonly state = signal<ProjectsStateSnapshot>(loadStoredState(STORAGE_KEY, () => this.defaults()));

  readonly projects = computed(() => this.state().projects);
  readonly tasks = computed(() => this.state().tasks);

  readonly activeCount = computed(() => this.projects().filter(p => p.status !== 'Completed').length);
  readonly atRiskCount = computed(() => this.projects().filter(p => p.status === 'At Risk').length);
  readonly totalBudget = computed(() => this.projects().reduce((s, p) => s + p.budget, 0));
  readonly openTasksCount = computed(() => this.tasks().filter(t => t.status !== 'Done').length);

  readonly taskBreakdown = computed(() => {
    const count = (st: TaskStatus) => this.tasks().filter(t => t.status === st).length;
    return buildConicDonut([
      { label: 'In Progress', value: count('In Progress'), color: '#3979e8', dotClass: 'dot-one' },
      { label: 'Done', value: count('Done'), color: '#20aa83', dotClass: 'dot-two' },
      { label: 'To Do', value: count('To Do'), color: '#f0b75e', dotClass: 'dot-three' },
      { label: 'Buffer', value: 0, color: '#a999e8', dotClass: 'dot-four' }
    ]);
  });

  readonly actionItems = computed(() => [
    { symbol: '!', tone: 'alert-red', title: `${this.atRiskCount()} project(s) at risk`, detail: 'Metro Retail EDI budget 92% consumed.', meta: 'Projects · Review' },
    { symbol: '▧', tone: 'alert-blue', title: `${this.openTasksCount()} open task(s)`, detail: 'Track upcoming December milestones.', meta: 'Delivery · Sprint' },
    { symbol: '✓', tone: 'alert-violet', title: '1 project completed', detail: 'GST E-Invoicing Automation delivered.', meta: 'Milestones · Done' }
  ]);

  addProject(input: { name: string; owner: string; budget: number; dueDate: string }): void {
    const cur = this.state();
    const prj: ErpProject = {
      id: `prj-${Date.now()}`,
      code: `PRJ-2026-0${cur.projects.length + 1}`,
      ...input,
      spent: 0,
      progressPct: 10,
      status: 'Active'
    };
    this.commit({ ...cur, projects: [prj, ...cur.projects] });
  }

  cycleTaskStatus(id: string): void {
    const cycle: TaskStatus[] = ['To Do', 'In Progress', 'Done'];
    const cur = this.state();
    this.commit({
      ...cur,
      tasks: cur.tasks.map(t => (t.id === id ? { ...t, status: cycle[(cycle.indexOf(t.status) + 1) % cycle.length] } : t))
    });
  }

  resetDemoData(): void {
    this.commit(this.defaults());
  }

  private defaults(): ProjectsStateSnapshot {
    return { projects: [...INITIAL_PROJECTS], tasks: [...INITIAL_PROJECT_TASKS] };
  }

  private commit(next: ProjectsStateSnapshot): void {
    this.state.set(next);
    saveStoredState(STORAGE_KEY, next);
  }
}

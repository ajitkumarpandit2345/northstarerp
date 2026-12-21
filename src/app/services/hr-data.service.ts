import { Injectable, computed, signal } from '@angular/core';
import { INITIAL_EMPLOYEES, INITIAL_LEAVES } from '../data/hr-mock-data';
import { Department, Employee, HrStateSnapshot } from '../models/hr.models';
import { buildConicDonut, loadStoredState, saveStoredState } from './erp-storage.utils';

const STORAGE_KEY = 'northstar-erp-hr-v1';

@Injectable({ providedIn: 'root' })
export class HrDataService {
  private readonly state = signal<HrStateSnapshot>(loadStoredState(STORAGE_KEY, () => this.defaults()));

  readonly employees = computed(() => this.state().employees);
  readonly leaves = computed(() => this.state().leaves);
  readonly payrollProcessed = computed(() => this.state().payrollProcessed);

  readonly monthlyPayroll = computed(() => this.employees().reduce((s, e) => s + e.monthlyNet, 0));
  readonly pendingLeavesCount = computed(() => this.leaves().filter(l => l.status === 'Pending').length);

  readonly deptBreakdown = computed(() => {
    const count = (d: Department) => this.employees().filter(e => e.department === d).length;
    return buildConicDonut([
      { label: 'Operations', value: count('Operations'), color: '#3979e8', dotClass: 'dot-one' },
      { label: 'Sales', value: count('Sales'), color: '#20aa83', dotClass: 'dot-two' },
      { label: 'Finance', value: count('Finance'), color: '#f0b75e', dotClass: 'dot-three' },
      { label: 'Engineering', value: count('Engineering'), color: '#a999e8', dotClass: 'dot-four' }
    ]);
  });

  readonly actionItems = computed(() => [
    { symbol: '!', tone: 'alert-amber', title: `${this.pendingLeavesCount()} leave request(s) pending`, detail: 'Review and approve team leave requests.', meta: 'Attendance · Action due' },
    { symbol: '₹', tone: 'alert-blue', title: this.payrollProcessed() ? 'Dec 2026 payroll processed' : 'Dec 2026 payroll ready', detail: 'Net payout calculated with PF & TDS.', meta: 'Payroll · Monthly' },
    { symbol: '✓', tone: 'alert-violet', title: '96.2% attendance rate', detail: 'Across all 4 departments this month.', meta: 'HR · Summary' }
  ]);

  addEmployee(input: { name: string; role: string; department: Department; monthlyNet: number }): void {
    const cur = this.state();
    const emp: Employee = {
      id: `emp-${Date.now()}`,
      empCode: `EMP-${123 + cur.employees.length}`,
      ...input,
      status: 'Active'
    };
    this.commit({ ...cur, employees: [emp, ...cur.employees] });
  }

  approveLeave(id: string): void {
    const cur = this.state();
    this.commit({ ...cur, leaves: cur.leaves.map(l => (l.id === id ? { ...l, status: 'Approved' } : l)) });
  }

  runPayroll(): void {
    this.commit({ ...this.state(), payrollProcessed: true });
  }

  resetDemoData(): void {
    this.commit(this.defaults());
  }

  private defaults(): HrStateSnapshot {
    return { employees: [...INITIAL_EMPLOYEES], leaves: [...INITIAL_LEAVES], payrollProcessed: false };
  }

  private commit(next: HrStateSnapshot): void {
    this.state.set(next);
    saveStoredState(STORAGE_KEY, next);
  }
}

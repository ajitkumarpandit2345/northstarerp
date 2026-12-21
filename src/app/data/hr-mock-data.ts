import { Employee, LeaveRequest } from '../models/hr.models';

export const INITIAL_EMPLOYEES: Employee[] = [
  { id: 'emp-1', empCode: 'EMP-101', name: 'Ajit Pandit', role: 'Administrator', department: 'Operations', monthlyNet: 145000, status: 'Active' },
  { id: 'emp-2', empCode: 'EMP-104', name: 'Neha Verma', role: 'Sales Lead', department: 'Sales', monthlyNet: 98000, status: 'Active' },
  { id: 'emp-3', empCode: 'EMP-109', name: 'Rakesh Nair', role: 'Finance Controller', department: 'Finance', monthlyNet: 112000, status: 'Active' },
  { id: 'emp-4', empCode: 'EMP-115', name: 'Pooja Deshmukh', role: 'Plant Engineer', department: 'Engineering', monthlyNet: 86000, status: 'On Leave' },
  { id: 'emp-5', empCode: 'EMP-122', name: 'Arjun Malhotra', role: 'Warehouse Supervisor', department: 'Operations', monthlyNet: 64000, status: 'Active' }
];

export const INITIAL_LEAVES: LeaveRequest[] = [
  { id: 'lv-1', employeeName: 'Pooja Deshmukh', department: 'Engineering', leaveType: 'Earned', days: 3, fromDate: '2026-12-21', status: 'Approved' },
  { id: 'lv-2', employeeName: 'Neha Verma', department: 'Sales', leaveType: 'Casual', days: 2, fromDate: '2026-12-24', status: 'Pending' },
  { id: 'lv-3', employeeName: 'Arjun Malhotra', department: 'Operations', leaveType: 'Sick', days: 1, fromDate: '2026-12-22', status: 'Pending' }
];

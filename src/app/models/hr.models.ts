export type Department = 'Operations' | 'Sales' | 'Finance' | 'Engineering';

export interface Employee {
  id: string;
  empCode: string;
  name: string;
  role: string;
  department: Department;
  monthlyNet: number;
  status: 'Active' | 'On Leave';
}

export interface LeaveRequest {
  id: string;
  employeeName: string;
  department: Department;
  leaveType: 'Casual' | 'Earned' | 'Sick';
  days: number;
  fromDate: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface HrStateSnapshot {
  employees: Employee[];
  leaves: LeaveRequest[];
  payrollProcessed: boolean;
}

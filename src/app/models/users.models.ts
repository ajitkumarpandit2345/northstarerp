export type UserRoleName = 'Administrator' | 'Sales Manager' | 'Finance Controller' | 'Warehouse Lead';

export interface ErpUser {
  id: string;
  name: string;
  email: string;
  role: UserRoleName;
  twoFactorEnabled: boolean;
  lastActive: string;
  status: 'Active' | 'Invited' | 'Suspended';
}

export interface ErpRole {
  id: string;
  name: UserRoleName;
  modulesAccess: string;
  membersCount: number;
}

export interface UsersStateSnapshot {
  users: ErpUser[];
  roles: ErpRole[];
}

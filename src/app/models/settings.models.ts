export interface CompanyProfile {
  companyName: string;
  gstin: string;
  financialYear: string;
  currency: string;
  defaultGstRate: number;
  headOffice: string;
}

export interface NumberSeriesConfig {
  id: string;
  document: string;
  prefix: string;
  nextNumber: number;
}

export interface NotificationPreference {
  id: string;
  label: string;
  channel: string;
  enabled: boolean;
}

export interface SettingsStateSnapshot {
  profile: CompanyProfile;
  series: NumberSeriesConfig[];
  notifications: NotificationPreference[];
}

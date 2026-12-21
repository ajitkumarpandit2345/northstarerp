export interface AutomationRule {
  id: string;
  name: string;
  module: 'Inventory' | 'Finance' | 'CRM' | 'Sales';
  trigger: string;
  runsCount: number;
  status: 'Active' | 'Paused';
}

export interface AiSuggestion {
  id: string;
  title: string;
  module: string;
  impact: string;
  confidencePct: number;
  status: 'Pending' | 'Applied' | 'Dismissed';
}

export interface AiAutomationStateSnapshot {
  rules: AutomationRule[];
  suggestions: AiSuggestion[];
}

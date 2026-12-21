import { AiSuggestion, AutomationRule } from '../models/ai-automation.models';

export const INITIAL_AUTOMATION_RULES: AutomationRule[] = [
  { id: 'rul-1', name: 'Auto-create PR on low stock', module: 'Inventory', trigger: 'On-hand <= Reorder level', runsCount: 42, status: 'Active' },
  { id: 'rul-2', name: 'Overdue invoice WhatsApp/Email nudge', module: 'Finance', trigger: 'Due date + 3 days', runsCount: 68, status: 'Active' },
  { id: 'rul-3', name: 'Lead score & owner routing', module: 'CRM', trigger: 'New inbound lead', runsCount: 115, status: 'Active' },
  { id: 'rul-4', name: 'Quote expiry reminder', module: 'Sales', trigger: 'Valid until - 2 days', runsCount: 19, status: 'Paused' }
];

export const INITIAL_AI_SUGGESTIONS: AiSuggestion[] = [
  { id: 'sug-1', title: 'Reorder 250 kg 304 Stainless Sheet', module: 'Inventory', impact: 'Prevents Jan 2 production halt', confidencePct: 94, status: 'Pending' },
  { id: 'sug-2', title: 'Convert Apex Precision Works lead', module: 'CRM', impact: '₹5.40L high-intent deal', confidencePct: 89, status: 'Pending' },
  { id: 'sug-3', title: 'Follow up Omni Trade House (INV-1215)', module: 'Finance', impact: 'Recover ₹4.18L overdue', confidencePct: 92, status: 'Applied' }
];


export interface Transaction {
  id: string;
  date: string;
  desc: string;
  source: 'Plaid' | 'OCR' | 'Manual';
  cat: string;
  amount: number;
}

export interface Financials {
  income: number;
  deductions: number;
  withheld: number;
  refund: number;
  confidence?: number; // 0-1, represents data completeness
}

export interface FieldSource {
  fieldId: string; // e.g., 'wages', 'mortgage_interest'
  value: number;
  sourceType: 'Document' | 'Bank' | 'Inference';
  sourceId: string; // ID of doc or tx
  label: string; // "W-2 from Acme"
  timestamp: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string; // HTML supported
  isTyping?: boolean;
  suggestions?: string[]; // Proactive chips
}

export interface TaxDocument {
  id: string;
  name: string;
  type: 'W-2' | '1099' | 'Receipt' | 'Other';
  date: string;
  status: 'Verified' | 'Pending' | 'Processing';
  url?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  filingStatus: 'Single' | 'Married Filing Jointly' | 'Married Filing Separately' | 'Head of Household';
}

export interface StrategySimulation {
  iraContribution: number;
  hsaContribution: number;
  charitableDonation: number;
  businessExpenses: number;
  homeOffice: number;
}

export enum AppView {
  LANDING = 'LANDING',
  AUTH = 'AUTH',
  ONBOARDING = 'ONBOARDING',
  APP = 'APP',
}

export enum AppMode {
  DASHBOARD = 'DASHBOARD',
  FILING = 'FILING',
  DOCUMENTS = 'DOCUMENTS',
  SIMULATOR = 'SIMULATOR',
  LINEAGE = 'LINEAGE',
}

export interface Step {
  id: string;
  label: string;
  icon: string;
}

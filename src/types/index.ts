export interface Batch {
  id: string;
  brand: string;
  spec: string;
  batchNo: string;
  quantity: number;
  remaining: number;
  expiryDate: string;
  suggestedDate: string;
  purchasePrice: number;
  productType: string;
}

export interface ConsumptionRecord {
  id: string;
  batchId: string;
  customerName: string;
  appointmentDate: string;
  status: 'dealt' | 'not_dealt';
  failReason: string;
  handling: 'employee_purchase' | 'old_customer_followup' | 'combined_project' | 'normal';
}

export interface DailyTarget {
  date: string;
  targetCount: number;
  actualCount: number;
}

export interface ProjectMappingItem {
  productType: string;
  projects: string[];
  reasons: string[];
}

export interface ScriptCardItem {
  id: string;
  productType: string;
  script: string;
  complianceNote: string;
}

export interface ColumnMapping {
  brand: number;
  spec: number;
  batchNo: number;
  quantity: number;
  expiryDate: number;
  purchasePrice: number;
  productType: number;
}

export type UrgencyLevel = 'critical' | 'warning' | 'caution' | 'safe';

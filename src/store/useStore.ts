import { create } from 'zustand';
import type { Batch, ConsumptionRecord, DailyTarget, ColumnMapping } from '@/types';

interface StoreState {
  batches: Batch[];
  records: ConsumptionRecord[];
  dailyTargets: DailyTarget[];
  hidePrice: boolean;
  columnMapping: ColumnMapping | null;
  excelHeaders: string[];
  excelRawRows: Record<string, string | number | undefined>[];
  selectedDate: string | null;
  selectedBatchId: string | null;
  selectedProductType: string | null;

  setBatches: (batches: Batch[]) => void;
  addBatches: (batches: Batch[]) => void;
  updateBatch: (id: string, updates: Partial<Batch>) => void;
  deleteBatch: (id: string) => void;
  clearBatches: () => void;

  addRecord: (record: ConsumptionRecord) => void;
  updateRecord: (id: string, updates: Partial<ConsumptionRecord>) => void;
  deleteRecord: (id: string) => void;

  setDailyTarget: (date: string, targetCount: number) => void;

  setHidePrice: (hide: boolean) => void;
  setColumnMapping: (mapping: ColumnMapping) => void;
  setExcelData: (headers: string[], rows: Record<string, string | number | undefined>[]) => void;
  clearExcelData: () => void;

  setSelectedDate: (date: string | null) => void;
  setSelectedBatchId: (id: string | null) => void;
  setSelectedProductType: (type: string | null) => void;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

function computeSuggestedDate(expiryDate: string): string {
  const d = new Date(expiryDate);
  if (isNaN(d.getTime())) return expiryDate;
  d.setDate(d.getDate() - 30);
  return d.toISOString().split('T')[0];
}

const STORAGE_KEY = 'ha_expiry_dashboard';

function loadFromStorage(): Partial<StoreState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const data = JSON.parse(raw);
    return {
      batches: data.batches || [],
      records: data.records || [],
      dailyTargets: data.dailyTargets || [],
      hidePrice: data.hidePrice || false,
    };
  } catch {
    return {};
  }
}

function saveToStorage(state: Partial<StoreState>) {
  try {
    const data = {
      batches: state.batches || [],
      records: state.records || [],
      dailyTargets: state.dailyTargets || [],
      hidePrice: state.hidePrice || false,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

export const useStore = create<StoreState>((set, get) => ({
  batches: [],
  records: [],
  dailyTargets: [],
  hidePrice: false,
  columnMapping: null,
  excelHeaders: [],
  excelRawRows: [],
  selectedDate: null,
  selectedBatchId: null,
  selectedProductType: null,

  ...loadFromStorage(),

  setBatches: (batches) => {
    set({ batches });
    saveToStorage({ ...get(), batches });
  },

  addBatches: (newBatches) => {
    const batches = [...get().batches, ...newBatches];
    set({ batches });
    saveToStorage({ ...get(), batches });
  },

  updateBatch: (id, updates) => {
    const batches = get().batches.map((b) => (b.id === id ? { ...b, ...updates } : b));
    set({ batches });
    saveToStorage({ ...get(), batches });
  },

  deleteBatch: (id) => {
    const batches = get().batches.filter((b) => b.id !== id);
    const records = get().records.filter((r) => r.batchId !== id);
    set({ batches, records });
    saveToStorage({ ...get(), batches, records });
  },

  clearBatches: () => {
    set({ batches: [], records: [] });
    saveToStorage({ ...get(), batches: [], records: [] });
  },

  addRecord: (record) => {
    const records = [...get().records, record];
    const batch = get().batches.find((b) => b.id === record.batchId);
    if (batch && record.status === 'dealt') {
      const newRemaining = Math.max(0, batch.remaining - 1);
      const batches = get().batches.map((b) =>
        b.id === record.batchId ? { ...b, remaining: newRemaining } : b
      );
      set({ records, batches });
      saveToStorage({ ...get(), records, batches });
    } else {
      set({ records });
      saveToStorage({ ...get(), records });
    }
  },

  updateRecord: (id, updates) => {
    const records = get().records.map((r) => (r.id === id ? { ...r, ...updates } : r));
    set({ records });
    saveToStorage({ ...get(), records });
  },

  deleteRecord: (id) => {
    const records = get().records.filter((r) => r.id !== id);
    set({ records });
    saveToStorage({ ...get(), records });
  },

  setDailyTarget: (date, targetCount) => {
    const targets = get().dailyTargets;
    const existing = targets.find((t) => t.date === date);
    let dailyTargets: DailyTarget[];
    if (existing) {
      dailyTargets = targets.map((t) => (t.date === date ? { ...t, targetCount } : t));
    } else {
      dailyTargets = [...targets, { date, targetCount, actualCount: 0 }];
    }
    set({ dailyTargets });
    saveToStorage({ ...get(), dailyTargets });
  },

  setHidePrice: (hide) => {
    set({ hidePrice: hide });
    saveToStorage({ ...get(), hidePrice: hide });
  },

  setColumnMapping: (mapping) => set({ columnMapping: mapping }),
  setExcelData: (headers, rows) => set({ excelHeaders: headers, excelRawRows: rows }),
  clearExcelData: () => set({ excelHeaders: [], excelRawRows: [], columnMapping: null }),

  setSelectedDate: (date) => set({ selectedDate: date }),
  setSelectedBatchId: (id) => set({ selectedBatchId: id }),
  setSelectedProductType: (type) => set({ selectedProductType: type }),
}));

export { generateId, computeSuggestedDate };

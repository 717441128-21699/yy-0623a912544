import { useState, useMemo } from 'react';
import { Target, Plus, User, Calendar, TrendingUp, Tag } from 'lucide-react';
import { useStore, generateId } from '@/store/useStore';
import { handlingOptions, statusOptions } from '@/data/constants';
import type { ConsumptionRecord, Batch } from '@/types';

export default function ConsumptionTracker() {
  const batches = useStore((s) => s.batches);
  const records = useStore((s) => s.records);
  const dailyTargets = useStore((s) => s.dailyTargets);
  const addRecord = useStore((s) => s.addRecord);
  const setDailyTarget = useStore((s) => s.setDailyTarget);

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  const todayTarget = useMemo(
    () => dailyTargets.find((t) => t.date === today),
    [dailyTargets, today]
  );

  const todayActual = useMemo(
    () => records.filter((r) => r.appointmentDate === today && r.status === 'dealt').length,
    [records, today]
  );

  const targetCount = todayTarget?.targetCount ?? 0;
  const progressPercent = targetCount > 0 ? Math.min(100, (todayActual / targetCount) * 100) : 0;

  const availableBatches = useMemo(
    () => batches.filter((b) => b.remaining > 0),
    [batches]
  );

  const [showForm, setShowForm] = useState(false);
  const [formBatchId, setFormBatchId] = useState('');
  const [formCustomer, setFormCustomer] = useState('');
  const [formDate, setFormDate] = useState(today);
  const [formStatus, setFormStatus] = useState<'dealt' | 'not_dealt'>('dealt');
  const [formFailReason, setFormFailReason] = useState('');
  const [formHandling, setFormHandling] = useState<ConsumptionRecord['handling']>('normal');
  const [targetInput, setTargetInput] = useState(targetCount.toString());

  const handleSetTarget = () => {
    const n = parseInt(targetInput, 10);
    if (!isNaN(n) && n >= 0) {
      setDailyTarget(today, n);
    }
  };

  const handleAddRecord = () => {
    if (!formBatchId || !formCustomer.trim() || !formDate) return;
    addRecord({
      id: generateId(),
      batchId: formBatchId,
      customerName: formCustomer.trim(),
      appointmentDate: formDate,
      status: formStatus,
      failReason: formStatus === 'not_dealt' ? formFailReason : '',
      handling: formHandling,
    });
    setFormBatchId('');
    setFormCustomer('');
    setFormDate(today);
    setFormStatus('dealt');
    setFormFailReason('');
    setFormHandling('normal');
    setShowForm(false);
  };

  const statusLabel = (v: string) => statusOptions.find((o) => o.value === v)?.label ?? v;
  const handlingLabel = (v: string) => handlingOptions.find((o) => o.value === v)?.label ?? v;

  const handlingColor = (h: string) => {
    switch (h) {
      case 'employee_purchase': return 'bg-coral-50 text-coral-600 border-coral-200';
      case 'old_customer_followup': return 'bg-brand-50 text-brand-600 border-brand-200';
      case 'combined_project': return 'bg-amber-50 text-amber-500 border-amber-200';
      default: return 'bg-warm-100 text-warm-700 border-warm-300';
    }
  };

  const statusBadge = (s: string) =>
    s === 'dealt'
      ? 'bg-brand-50 text-brand-600 border-brand-200'
      : 'bg-coral-50 text-coral-600 border-coral-200';

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-brand-500" />
          <span className="text-sm font-medium text-warm-800">今日目标</span>
          <input
            type="number"
            min={0}
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            className="w-16 px-2 py-1 text-sm border border-warm-300 rounded-md bg-white text-warm-800 focus:outline-none focus:ring-1 focus:ring-brand-400"
          />
          <span className="text-xs text-warm-500">支</span>
          <button
            onClick={handleSetTarget}
            className="px-2 py-1 text-xs bg-brand-500 text-white rounded-md hover:bg-brand-600 transition-colors"
          >
            设定
          </button>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2.5 bg-warm-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-500 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs text-warm-600 whitespace-nowrap">
            {todayActual}/{targetCount}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-warm-600">消耗记录 ({records.length})</span>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1 px-2 py-1 text-xs text-brand-600 hover:bg-brand-50 rounded-md transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          添加
        </button>
      </div>

      {showForm && (
        <div className="p-3 bg-warm-50 rounded-lg border border-warm-200 space-y-2">
          <select
            value={formBatchId}
            onChange={(e) => setFormBatchId(e.target.value)}
            className="w-full px-2 py-1.5 text-sm border border-warm-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-brand-400"
          >
            <option value="">选择批次</option>
            {availableBatches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.brand} {b.spec} ({b.batchNo}) 余{b.remaining}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="顾客姓名"
            value={formCustomer}
            onChange={(e) => setFormCustomer(e.target.value)}
            className="w-full px-2 py-1.5 text-sm border border-warm-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-brand-400"
          />
          <input
            type="date"
            value={formDate}
            onChange={(e) => setFormDate(e.target.value)}
            className="w-full px-2 py-1.5 text-sm border border-warm-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-brand-400"
          />
          <div className="flex items-center gap-3">
            {statusOptions.map((opt) => (
              <label key={opt.value} className="flex items-center gap-1 text-sm text-warm-700">
                <input
                  type="radio"
                  name="status"
                  value={opt.value}
                  checked={formStatus === opt.value}
                  onChange={() => setFormStatus(opt.value as 'dealt' | 'not_dealt')}
                  className="accent-brand-500"
                />
                {opt.label}
              </label>
            ))}
          </div>
          {formStatus === 'not_dealt' && (
            <input
              type="text"
              placeholder="未成交原因"
              value={formFailReason}
              onChange={(e) => setFormFailReason(e.target.value)}
              className="w-full px-2 py-1.5 text-sm border border-warm-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-brand-400"
            />
          )}
          <select
            value={formHandling}
            onChange={(e) => setFormHandling(e.target.value as ConsumptionRecord['handling'])}
            className="w-full px-2 py-1.5 text-sm border border-warm-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-brand-400"
          >
            {handlingOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowForm(false)}
              className="px-3 py-1 text-xs text-warm-600 hover:bg-warm-100 rounded-md"
            >
              取消
            </button>
            <button
              onClick={handleAddRecord}
              className="px-3 py-1 text-xs bg-brand-500 text-white rounded-md hover:bg-brand-600 transition-colors"
            >
              确认
            </button>
          </div>
        </div>
      )}

      <div className="space-y-1.5 max-h-64 overflow-y-auto scrollbar-thin">
        {records.length === 0 && (
          <p className="text-xs text-warm-400 text-center py-4">暂无消耗记录</p>
        )}
        {records.map((r) => {
          const batch = batches.find((b) => b.id === r.batchId);
          return (
            <div
              key={r.id}
              className="flex items-center gap-2 px-2.5 py-2 bg-warm-50 rounded-lg border border-warm-100"
            >
              <User className="w-3.5 h-3.5 text-warm-400 shrink-0" />
              <span className="text-sm text-warm-800 truncate min-w-0">{r.customerName}</span>
              <Calendar className="w-3 h-3 text-warm-400 shrink-0" />
              <span className="text-xs text-warm-500 whitespace-nowrap">{r.appointmentDate}</span>
              <span className={`badge border ${statusBadge(r.status)}`}>
                {statusLabel(r.status)}
              </span>
              <span className={`badge border ${handlingColor(r.handling)}`}>
                <Tag className="w-3 h-3 mr-0.5" />
                {handlingLabel(r.handling)}
              </span>
              {batch && (
                <span className="text-xs text-warm-400 ml-auto whitespace-nowrap">
                  {batch.brand} {batch.batchNo}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

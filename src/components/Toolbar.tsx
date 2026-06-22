import { useStore } from '@/store/useStore';
import { exportActionList } from '@/utils/exportCsv';
import { Eye, EyeOff, Download, Gauge, BarChart3 } from 'lucide-react';

export default function Toolbar() {
  const { batches, records, hidePrice, setHidePrice } = useStore();
  const totalRemaining = batches.reduce((sum, b) => sum + b.remaining, 0);
  const totalQuantity = batches.reduce((sum, b) => sum + b.quantity, 0);

  const urgentBatches = batches.filter((b) => {
    const days = Math.ceil(
      (new Date(b.suggestedDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    return days <= 7 && b.remaining > 0;
  });
  const urgentRemaining = urgentBatches.reduce((sum, b) => sum + b.remaining, 0);

  const avgDaysLeft =
    batches.length > 0
      ? Math.round(
          batches.reduce((sum, b) => {
            const days = Math.ceil(
              (new Date(b.suggestedDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
            );
            return sum + Math.max(days, 0);
          }, 0) / batches.filter((b) => b.remaining > 0).length
        )
      : 0;

  const dailyPressure =
    avgDaysLeft > 0 && totalRemaining > 0
      ? (totalRemaining / avgDaysLeft).toFixed(1)
      : '0';

  const consumedCount = records.filter((r) => r.status === 'dealt').length;
  const pressurePercent = totalQuantity > 0 ? Math.round((consumedCount / totalQuantity) * 100) : 0;

  const getPressureColor = () => {
    if (urgentRemaining > 0) return 'text-coral-500';
    if (avgDaysLeft <= 30) return 'text-amber-400';
    return 'text-brand-500';
  };

  const getPressureLevel = () => {
    if (urgentRemaining > 0) return '高压';
    if (avgDaysLeft <= 30) return '中等';
    return '可控';
  };

  return (
    <div className="flex items-center gap-4 px-4 py-3 bg-white border-b border-warm-200 shadow-sm">
      <div className="flex items-center gap-1.5">
        <Gauge size={16} className={getPressureColor()} />
        <span className="text-xs text-warm-600">消耗压力</span>
        <span className={`text-sm font-bold ${getPressureColor()}`}>
          {getPressureLevel()}
        </span>
      </div>

      <div className="h-4 w-px bg-warm-200" />

      <div className="flex items-center gap-1.5">
        <BarChart3 size={14} className="text-warm-500" />
        <span className="text-xs text-warm-600">日均需消耗</span>
        <span className="text-sm font-bold text-warm-800 font-mono">{dailyPressure}</span>
        <span className="text-xs text-warm-500">支</span>
      </div>

      <div className="h-4 w-px bg-warm-200" />

      <div className="flex items-center gap-1.5">
        <span className="text-xs text-warm-600">总进度</span>
        <div className="w-24 h-1.5 bg-warm-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-400 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(pressurePercent, 100)}%` }}
          />
        </div>
        <span className="text-xs font-mono text-warm-600">{pressurePercent}%</span>
      </div>

      <div className="flex-1" />

      <button
        onClick={() => setHidePrice(!hidePrice)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
          hidePrice
            ? 'bg-coral-50 text-coral-600 border border-coral-200'
            : 'bg-warm-50 text-warm-600 border border-warm-200'
        }`}
      >
        {hidePrice ? <EyeOff size={14} /> : <Eye size={14} />}
        {hidePrice ? '价格已隐藏' : '显示价格'}
      </button>

      <button
        onClick={() => exportActionList(batches, records, hidePrice)}
        disabled={batches.length === 0}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-brand-500 text-white hover:bg-brand-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <Download size={14} />
        导出行动清单
      </button>
    </div>
  );
}

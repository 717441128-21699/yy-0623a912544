import { Target, Zap, Layers, Filter } from 'lucide-react';
import { projectMappings } from '@/data/constants';
import { useStore } from '@/store/useStore';
import type { UrgencyLevel } from '@/types';
import { cn } from '@/lib/utils';

function getUrgencyLevel(expiryDate: string): UrgencyLevel {
  const now = new Date();
  const exp = new Date(expiryDate);
  const days = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (days <= 7) return 'critical';
  if (days <= 30) return 'warning';
  if (days <= 90) return 'caution';
  return 'safe';
}

const urgencyBorder: Record<UrgencyLevel, string> = {
  critical: 'border-l-coral-500',
  warning: 'border-l-amber-400',
  caution: 'border-l-yellow-400',
  safe: 'border-l-brand-500',
};

const urgencyBadge: Record<UrgencyLevel, string> = {
  critical: 'badge-urgent',
  warning: 'badge-warning',
  caution: 'badge-caution',
  safe: 'badge-safe',
};

const urgencyLabel: Record<UrgencyLevel, string> = {
  critical: '紧急',
  warning: '临近',
  caution: '关注',
  safe: '充裕',
};

const typeIcons = [Target, Zap, Layers, Filter, Target];

export default function ProjectMatch() {
  const { batches, selectedProductType, setSelectedProductType } = useStore();
  const activeType = selectedProductType ?? projectMappings[0].productType;
  const mapping = projectMappings.find((m) => m.productType === activeType) ?? projectMappings[0];

  const typeBatches = batches.filter((b) => b.productType === activeType);
  const totalRemaining = typeBatches.reduce((sum, b) => sum + b.remaining, 0);

  const closestExpiry = typeBatches.length
    ? typeBatches.reduce((earliest, b) =>
        new Date(b.expiryDate) < new Date(earliest.expiryDate) ? b : earliest
      )
    : null;

  const overallUrgency: UrgencyLevel = closestExpiry
    ? getUrgencyLevel(closestExpiry.expiryDate)
    : 'safe';

  return (
    <div>
      <div className="flex gap-2 mb-5 overflow-x-auto scrollbar-thin pb-1">
        {projectMappings.map((m, i) => {
          const Icon = typeIcons[i % typeIcons.length];
          const isActive = m.productType === activeType;
          return (
            <button
              key={m.productType}
              onClick={() => setSelectedProductType(m.productType)}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200',
                isActive
                  ? 'bg-brand-500 text-white shadow-soft'
                  : 'bg-warm-50 text-warm-700 hover:bg-warm-100'
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {m.productType}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3 mb-4 px-1">
        <div className="text-xs text-warm-600">
          可用批次 <span className="font-semibold text-warm-800">{typeBatches.length}</span>
        </div>
        <div className="text-xs text-warm-400">|</div>
        <div className="text-xs text-warm-600">
          剩余库存 <span className="font-semibold text-warm-800">{totalRemaining}</span>
        </div>
        <div className="text-xs text-warm-400">|</div>
        <span className={cn('badge', urgencyBadge[overallUrgency])}>
          {urgencyLabel[overallUrgency]}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {mapping.projects.map((project, i) => {
          const reason = mapping.reasons[i] ?? '';
          const projectBatches = typeBatches.filter(
            (b) => b.remaining > 0
          );
          const projectRemaining = projectBatches.reduce((s, b) => s + b.remaining, 0);
          const nearest = projectBatches.length
            ? projectBatches.reduce((e, b) =>
                new Date(b.expiryDate) < new Date(e.expiryDate) ? b : e
              )
            : null;
          const urgency: UrgencyLevel = nearest
            ? getUrgencyLevel(nearest.expiryDate)
            : 'safe';

          return (
            <div
              key={project}
              className={cn(
                'border-l-[3px] rounded-lg bg-warm-50/60 p-3.5 transition-all duration-200 hover:shadow-card-hover',
                urgencyBorder[urgency]
              )}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-semibold text-warm-900">{project}</span>
                <span className={cn('badge text-[10px]', urgencyBadge[urgency])}>
                  {urgencyLabel[urgency]}
                </span>
              </div>
              <p className="text-xs text-warm-600 leading-relaxed mb-2">{reason}</p>
              <div className="flex items-center gap-2 text-[11px] text-warm-500">
                <Layers className="w-3 h-3" />
                <span>可用 {projectRemaining} 支</span>
                {nearest && (
                  <>
                    <span className="text-warm-300">·</span>
                    <span>最近到期 {nearest.expiryDate}</span>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

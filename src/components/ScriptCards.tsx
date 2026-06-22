import { useState } from 'react';
import { MessageSquare, ShieldAlert, AlertCircle, CheckCircle2 } from 'lucide-react';
import { scriptCards, productTypes } from '@/data/constants';
import { useStore } from '@/store/useStore';
import { cn } from '@/lib/utils';

export default function ScriptCards() {
  const [activeType, setActiveType] = useState<string>('全部');
  const batches = useStore((s) => s.batches);

  const filteredCards =
    activeType === '全部'
      ? scriptCards
      : scriptCards.filter((c) => c.productType === activeType);

  const getBatchCount = (productType: string) =>
    batches.filter((b) => b.productType === productType).length;

  const getAvailableCount = (productType: string) =>
    batches
      .filter((b) => b.productType === productType)
      .reduce((sum, b) => sum + b.remaining, 0);

  const tabOptions = ['全部', ...productTypes];

  return (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-4">
        {tabOptions.map((type) => {
          const count = type === '全部' ? batches.length : getBatchCount(type);
          const isActive = activeType === type;
          return (
            <button
              key={type}
              onClick={() => setActiveType(type)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                isActive
                  ? 'bg-brand-500 text-white shadow-soft'
                  : 'bg-warm-100 text-warm-700 hover:bg-warm-200'
              )}
            >
              {type}
              {count > 0 && (
                <span
                  className={cn(
                    'ml-1.5 px-1.5 py-0.5 rounded-full text-[10px]',
                    isActive ? 'bg-brand-600 text-brand-100' : 'bg-warm-200 text-warm-600'
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="space-y-3 max-h-[480px] overflow-y-auto scrollbar-thin pr-1">
        {filteredCards.map((card) => {
          const available = getAvailableCount(card.productType);
          return (
            <div
              key={card.id}
              className="rounded-lg border border-warm-200 overflow-hidden"
            >
              <div className="flex items-center justify-between px-3 py-2 bg-brand-50 border-b border-warm-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-500" />
                  <span className="text-sm font-semibold text-brand-700">
                    {card.productType}
                  </span>
                </div>
                <span
                  className={cn(
                    'text-[11px] px-2 py-0.5 rounded-full font-medium',
                    available > 0
                      ? 'bg-brand-100 text-brand-600'
                      : 'bg-warm-100 text-warm-500'
                  )}
                >
                  可用 {available} 支
                </span>
              </div>

              <div className="px-3 py-2.5 bg-brand-50/40">
                <p className="text-sm text-warm-800 leading-relaxed">
                  {card.script}
                </p>
              </div>

              <div className="border-l-[3px] border-l-coral-400 bg-coral-50 px-3 py-2.5">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-coral-500 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[11px] font-semibold text-coral-600 tracking-wide">
                      合规提醒
                    </span>
                    <p className="text-xs text-coral-700 leading-relaxed mt-0.5">
                      {card.complianceNote}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {filteredCards.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-warm-400">
            <AlertCircle className="w-8 h-8 mb-2" />
            <span className="text-sm">暂无该类型的话术卡片</span>
          </div>
        )}
      </div>
    </div>
  );
}

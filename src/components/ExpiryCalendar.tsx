import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, AlertTriangle, Clock } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { Batch, UrgencyLevel } from '@/types';
import { cn } from '@/lib/utils';

function getUrgencyLevel(batch: Batch): UrgencyLevel {
  const days = Math.ceil(
    (new Date(batch.suggestedDate).getTime() - new Date().getTime()) / (86400000)
  );
  if (days <= 7) return 'critical';
  if (days <= 30) return 'warning';
  if (days <= 60) return 'caution';
  return 'safe';
}

function getUrgencyColor(level: UrgencyLevel): string {
  switch (level) {
    case 'critical': return '#E8655A';
    case 'warning': return '#F5A623';
    case 'caution': return '#F5D623';
    case 'safe': return '#2BA89E';
  }
}

function getUrgencyBadgeClass(level: UrgencyLevel): string {
  switch (level) {
    case 'critical': return 'badge badge-urgent';
    case 'warning': return 'badge badge-warning';
    case 'caution': return 'badge badge-caution';
    case 'safe': return 'badge badge-safe';
  }
}

function getUrgencyLabel(level: UrgencyLevel): string {
  switch (level) {
    case 'critical': return '紧急';
    case 'warning': return '警告';
    case 'caution': return '注意';
    case 'safe': return '安全';
  }
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function generateCalendarGrid(year: number, month: number): (Date | null)[][] {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();
  const cells: (Date | null)[] = [];

  for (let i = firstDay - 1; i >= 0; i--) {
    const d = new Date(year, month - 1, prevMonthDays - i);
    cells.push(d);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    cells.push(new Date(year, month, i));
  }
  const remaining = 42 - cells.length;
  for (let i = 1; i <= remaining; i++) {
    cells.push(new Date(year, month + 1, i));
  }

  const rows: (Date | null)[][] = [];
  for (let i = 0; i < 6; i++) {
    rows.push(cells.slice(i * 7, (i + 1) * 7));
  }
  return rows;
}

export default function ExpiryCalendar() {
  const { batches, selectedDate, setSelectedDate, setSelectedBatchId } = useStore();
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());

  const grid = useMemo(
    () => generateCalendarGrid(currentYear, currentMonth),
    [currentYear, currentMonth]
  );

  const batchMap = useMemo(() => {
    const map: Record<string, { batch: Batch; level: UrgencyLevel }[]> = {};
    batches.forEach((b) => {
      const key = b.suggestedDate;
      if (!map[key]) map[key] = [];
      map[key].push({ batch: b, level: getUrgencyLevel(b) });
    });
    return map;
  }, [batches]);

  const selectedBatches = useMemo(() => {
    if (!selectedDate) return [];
    return batchMap[selectedDate] || [];
  }, [selectedDate, batchMap]);

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleDateClick = (dateStr: string) => {
    setSelectedDate(selectedDate === dateStr ? null : dateStr);
  };

  const isCurrentMonth = (date: Date) =>
    date.getFullYear() === currentYear && date.getMonth() === currentMonth;

  const isToday = (date: Date) => formatDate(date) === formatDate(new Date());

  return (
    <div>
      <div className="flex items-center justify-end mb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={prevMonth}
            className="p-1.5 rounded-lg hover:bg-warm-100 transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-warm-700" />
          </button>
          <span className="text-sm font-medium text-warm-800 min-w-[100px] text-center">
            {currentYear}年{currentMonth + 1}月
          </span>
          <button
            onClick={nextMonth}
            className="p-1.5 rounded-lg hover:bg-warm-100 transition-colors"
          >
            <ChevronRight className="w-4 h-4 text-warm-700" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-0 mb-1">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-warm-500 py-1.5">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-px bg-warm-200 rounded-lg overflow-hidden">
        {grid.flat().map((date, idx) => {
          if (!date) return <div key={idx} className="bg-warm-50" />;
          const dateStr = formatDate(date);
          const dayBatches = batchMap[dateStr] || [];
          const inMonth = isCurrentMonth(date);
          const today = isToday(date);
          const isSelected = selectedDate === dateStr;
          const dominantLevel = dayBatches.length > 0
            ? dayBatches.reduce<UrgencyLevel>((worst, curr) => {
                const order: UrgencyLevel[] = ['critical', 'warning', 'caution', 'safe'];
                return order.indexOf(worst) < order.indexOf(curr.level) ? worst : curr.level;
              }, 'safe')
            : null;

          return (
            <button
              key={idx}
              onClick={() => handleDateClick(dateStr)}
              className={cn(
                'relative bg-warm-50 p-1.5 min-h-[52px] flex flex-col items-center transition-all',
                !inMonth && 'opacity-40',
                isSelected && 'ring-2 ring-brand-400 ring-inset bg-brand-50',
                !isSelected && today && 'bg-brand-50/50'
              )}
            >
              <span
                className={cn(
                  'text-xs leading-tight',
                  today ? 'font-bold text-brand-600' : inMonth ? 'text-warm-800' : 'text-warm-400'
                )}
              >
                {date.getDate()}
              </span>
              {dayBatches.length > 0 && (
                <div className="flex items-center gap-0.5 mt-0.5">
                  {dominantLevel && (
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: getUrgencyColor(dominantLevel) }}
                    />
                  )}
                  <span
                    className="text-[10px] font-medium px-1 rounded-full text-white leading-none"
                    style={{ backgroundColor: getUrgencyColor(dominantLevel!) }}
                  >
                    {dayBatches.length}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {selectedDate && selectedBatches.length > 0 && (
        <div className="mt-4 border-t border-warm-200 pt-3">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-medium text-warm-800">
              {selectedDate} 到期批次
            </span>
            <span className="text-xs text-warm-500">({selectedBatches.length}条)</span>
          </div>
          <div className="space-y-2 max-h-[240px] overflow-y-auto">
            {selectedBatches.map(({ batch, level }) => (
              <div
                key={batch.id}
                onClick={() => setSelectedBatchId(batch.id)}
                className="flex items-start gap-2 p-2 rounded-lg bg-white shadow-card hover:shadow-card-hover cursor-pointer transition-shadow"
              >
                <AlertTriangle
                  className="w-4 h-4 mt-0.5 shrink-0"
                  style={{ color: getUrgencyColor(level) }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-sm font-medium text-warm-900 truncate">
                      {batch.brand} {batch.spec}
                    </span>
                    <span className={getUrgencyBadgeClass(level)}>
                      {getUrgencyLabel(level)}
                    </span>
                  </div>
                  <div className="text-xs text-warm-500 space-y-0.5">
                    <div>批号: {batch.batchNo} | 剩余: {batch.remaining}/{batch.quantity}</div>
                    <div>到期: {batch.expiryDate} | 建议消耗: {batch.suggestedDate}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedDate && selectedBatches.length === 0 && (
        <div className="mt-4 border-t border-warm-200 pt-3 text-center text-xs text-warm-400 py-4">
          该日期无到期批次
        </div>
      )}
    </div>
  );
}

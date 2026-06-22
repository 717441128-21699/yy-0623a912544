import { useState } from 'react';
import Toolbar from '@/components/Toolbar';
import DataImport from '@/components/DataImport';
import ExpiryCalendar from '@/components/ExpiryCalendar';
import ProjectMatch from '@/components/ProjectMatch';
import ScriptCards from '@/components/ScriptCards';
import ConsumptionTracker from '@/components/ConsumptionTracker';
import { useStore } from '@/store/useStore';
import { Droplets, Calendar, Target, MessageSquare, TrendingUp, ChevronDown, ChevronUp } from 'lucide-react';

export default function Home() {
  const { batches } = useStore();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const hasData = batches.length > 0;

  const toggleSection = (key: string) => {
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-screen bg-warm-50 flex flex-col">
      <header className="bg-white border-b border-warm-200 px-6 py-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
          <Droplets size={18} className="text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-warm-900 tracking-tight">玻尿酸效期营销协同看板</h1>
          <p className="text-xs text-warm-500">导入库存 · 跟踪消耗 · 合规推荐</p>
        </div>
        {hasData && (
          <div className="ml-4 flex items-center gap-2">
            <span className="badge badge-safe">{batches.length} 个批次</span>
            <span className="badge bg-warm-50 text-warm-600 border border-warm-200">
              剩余 {batches.reduce((s, b) => s + b.remaining, 0)} 支
            </span>
          </div>
        )}
      </header>

      <Toolbar />

      <main className="flex-1 p-4 overflow-auto">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 max-w-[1920px] mx-auto">
          <div className="xl:col-span-2 space-y-4">
            <Section
              title="数据导入"
              icon={<Droplets size={15} className="text-brand-500" />}
              sectionKey="import"
              collapsed={collapsed}
              onToggle={toggleSection}
            >
              <DataImport />
            </Section>

            <Section
              title="效期日历"
              icon={<Calendar size={15} className="text-brand-500" />}
              sectionKey="calendar"
              collapsed={collapsed}
              onToggle={toggleSection}
              disabled={!hasData}
            >
              <ExpiryCalendar />
            </Section>

            <Section
              title="项目匹配"
              icon={<Target size={15} className="text-brand-500" />}
              sectionKey="project"
              collapsed={collapsed}
              onToggle={toggleSection}
              disabled={!hasData}
            >
              <ProjectMatch />
            </Section>
          </div>

          <div className="space-y-4">
            <Section
              title="话术卡片"
              icon={<MessageSquare size={15} className="text-brand-500" />}
              sectionKey="scripts"
              collapsed={collapsed}
              onToggle={toggleSection}
              disabled={!hasData}
            >
              <ScriptCards />
            </Section>

            <Section
              title="消耗跟踪"
              icon={<TrendingUp size={15} className="text-brand-500" />}
              sectionKey="consumption"
              collapsed={collapsed}
              onToggle={toggleSection}
              disabled={!hasData}
            >
              <ConsumptionTracker />
            </Section>
          </div>
        </div>

        {!hasData && (
          <div className="mt-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 text-brand-600 text-sm">
              <Droplets size={16} />
              请先导入 Excel 库存表以激活所有功能区域
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Section({
  title,
  icon,
  sectionKey,
  collapsed,
  onToggle,
  disabled,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  sectionKey: string;
  collapsed: Record<string, boolean>;
  onToggle: (key: string) => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const isCollapsed = collapsed[sectionKey];

  return (
    <div className={`section-card ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      <div
        className="flex items-center justify-between px-4 py-3 cursor-pointer select-none"
        onClick={() => onToggle(sectionKey)}
      >
        <div className="section-title">
          {icon}
          <span>{title}</span>
        </div>
        {isCollapsed ? (
          <ChevronDown size={16} className="text-warm-400" />
        ) : (
          <ChevronUp size={16} className="text-warm-400" />
        )}
      </div>
      {!isCollapsed && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}

import React, { useState } from 'react';
import {
  Network,
  ChevronDown,
  ChevronRight,
  Layers,
  ChevronsUpDown,
} from 'lucide-react';
import { OFFICIAL_WBS_DATA } from '../../data/officialWbs';
import { useProject } from '../../context/ProjectContext';
import { WbsActivityStatus } from '../../types';

function getWbsStatusStyle(status: WbsActivityStatus) {
  switch (status) {
    case 'Completed':
      return {
        badge: 'bg-emerald-600 text-white border-emerald-700',
        bar: 'bg-emerald-600',
      };
    case 'In Progress':
      return {
        badge: 'bg-blue-600 text-white border-blue-700',
        bar: 'bg-blue-600',
      };
    default:
      return {
        badge: 'bg-slate-600 text-white border-slate-700',
        bar: 'bg-slate-400',
      };
  }
}

export const WbsModule: React.FC = () => {
  const { dynamicMetrics, simulatedDate } = useProject();
  const { wbsProgress } = dynamicMetrics;

  // All 9 main work packages expanded initially
  const [expandedPackages, setExpandedPackages] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    OFFICIAL_WBS_DATA.workPackages.forEach((wp) => {
      initial[wp.code] = true;
    });
    return initial;
  });

  const totalWorkPackages = OFFICIAL_WBS_DATA.workPackages.length;
  const totalSubPackages = OFFICIAL_WBS_DATA.workPackages.reduce(
    (sum, wp) => sum + wp.subPackages.length,
    0
  );
  const allExpanded = OFFICIAL_WBS_DATA.workPackages.every(
    (wp) => expandedPackages[wp.code]
  );

  const togglePackage = (code: string) => {
    setExpandedPackages((prev) => ({
      ...prev,
      [code]: !prev[code],
    }));
  };

  const handleToggleAll = () => {
    const nextState = !allExpanded;
    const updated: Record<string, boolean> = {};
    OFFICIAL_WBS_DATA.workPackages.forEach((wp) => {
      updated[wp.code] = nextState;
    });
    setExpandedPackages(updated);
  };

  const rootStyle = getWbsStatusStyle(wbsProgress.root.status);

  return (
    <div className="space-y-6 pb-12">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <Network className="w-5 h-5 text-[#D99A24]" />
              Work Breakdown Structure (WBS)
            </h2>
            <span className="text-xs bg-[#EAF0F7] text-[#102653] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
              {totalWorkPackages} Work Packages • {totalSubPackages} Sub-Packages
            </span>
            <span className="text-xs bg-emerald-50 text-emerald-700 font-mono font-semibold px-2.5 py-0.5 rounded-full border border-emerald-200">
              As of {simulatedDate}: {wbsProgress.root.completedTasks}/{wbsProgress.root.totalTasks} Activities Completed
              {wbsProgress.root.progressPercentage !== null ? ` • ${wbsProgress.root.progressPercentage}%` : ''}
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Project deliverable hierarchy as of {simulatedDate}
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleAll}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#CBD5E1] text-xs font-semibold text-[#102653] transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <ChevronsUpDown className="w-4 h-4 text-[#D99A24]" />
          <span>{allExpanded ? 'Collapse All Packages' : 'Expand All Packages'}</span>
        </button>
      </div>

      {/* Hierarchical WBS Diagram Container (horizontal scroll isolated to diagram only) */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-3 sm:p-4 shadow-sm">
        <div className="w-full overflow-x-auto rounded-xl bg-[#f8fafc] border border-[#E2E8F0] shadow-inner">
          <div className="min-w-[1320px] p-6 lg:p-8">
            {/* Level 1 – Main Project Root Box */}
            <div className="flex flex-col items-center">
              <div className="bg-[#1D1856] text-white border-2 border-[#C99B3B] rounded-xl px-7 py-4 shadow-md text-center max-w-2xl w-full">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold tracking-wider uppercase text-[#F3CF7A] mb-1">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Level 1 • {OFFICIAL_WBS_DATA.code}</span>
                </div>
                <h3 className="text-base font-bold tracking-tight text-white">
                  {OFFICIAL_WBS_DATA.code} {OFFICIAL_WBS_DATA.name}
                </h3>

                {/* Dynamic Overall WBS Status */}
                <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-center gap-3 text-[11px]">
                  <span className={`px-2 py-0.5 rounded font-bold border ${rootStyle.badge}`}>
                    {wbsProgress.root.status}
                  </span>
                  {wbsProgress.root.progressPercentage !== null && (
                    <span className="font-mono text-[#F3CF7A] font-bold">
                      {wbsProgress.root.progressPercentage}% Complete
                    </span>
                  )}
                  <span className="font-mono text-slate-300">
                    ({wbsProgress.root.completedTasks}/{wbsProgress.root.totalTasks} Activities Completed)
                  </span>
                </div>
                {wbsProgress.root.progressPercentage !== null && (
                  <div className="mt-2 w-full max-w-md mx-auto h-2 bg-white/15 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${rootStyle.bar}`}
                      style={{ width: `${wbsProgress.root.progressPercentage}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Vertical Stem from Level 1 down to Level 2 Horizontal Crossbar */}
              <div className="w-[2px] h-7 bg-[#1D1856]/70" />
            </div>

            {/* Level 2 (9 Main Work Packages) & Level 3 (Sub-Work Packages) */}
            <div className="grid grid-cols-9 gap-3 items-start">
              {OFFICIAL_WBS_DATA.workPackages.map((wp, index) => {
                const isExpanded = Boolean(expandedPackages[wp.code]);
                const isFirst = index === 0;
                const isLast = index === OFFICIAL_WBS_DATA.workPackages.length - 1;
                const wpNode = wbsProgress.workPackages[wp.code];
                const wpStyle = getWbsStatusStyle(wpNode?.status || 'Not Started');

                return (
                  <div key={wp.code} className="flex flex-col items-stretch">
                    {/* Tree Connector Lines above each Level 2 Box */}
                    <div className="relative h-6">
                      {!isFirst && (
                        <div className="absolute top-0 -left-1.5 right-1/2 h-[2px] bg-[#1D1856]/70" />
                      )}
                      {!isLast && (
                        <div className="absolute top-0 left-1/2 -right-1.5 h-[2px] bg-[#1D1856]/70" />
                      )}
                      <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] bg-[#1D1856]/70" />
                    </div>

                    {/* Level 2 – Main Work Package Interactive Box */}
                    <button
                      type="button"
                      onClick={() => togglePackage(wp.code)}
                      aria-expanded={isExpanded}
                      className={`group w-full text-left rounded-xl border-2 ${wp.headerBg} ${wp.borderColor} p-3 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 cursor-pointer flex flex-col justify-between min-h-[128px]`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1.5">
                          <span
                            className={`inline-block text-[11px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-white/80 border ${wp.borderColor} ${wp.accentColor}`}
                          >
                            {wp.code}
                          </span>
                          <span className={`${wp.accentColor} opacity-80 group-hover:opacity-100 transition-opacity`}>
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </span>
                        </div>

                        <div className={`text-xs font-bold leading-snug ${wp.accentColor}`}>
                          {wp.name}
                        </div>
                      </div>

                      {/* Dynamic Work Package Status */}
                      {wpNode && (
                        <div className="mt-2.5 pt-2 border-t border-slate-900/10 space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${wpStyle.badge}`}>
                              {wpNode.status}
                            </span>
                            {wpNode.progressPercentage !== null && (
                              <span className={`text-[10px] font-mono font-extrabold ${wp.accentColor}`}>
                                {wpNode.progressPercentage}%
                              </span>
                            )}
                          </div>
                          {wpNode.progressPercentage !== null && (
                            <div className="w-full h-1.5 bg-white/70 rounded-full overflow-hidden border border-slate-900/10">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${wpStyle.bar}`}
                                style={{ width: `${wpNode.progressPercentage}%` }}
                              />
                            </div>
                          )}
                          <div className="text-[9px] font-mono text-slate-600 flex justify-between">
                            <span>{wpNode.completedTasks}/{wpNode.totalTasks} tasks</span>
                            {wpNode.inProgressTasks > 0 && (
                              <span className="text-blue-700 font-semibold">{wpNode.inProgressTasks} active</span>
                            )}
                          </div>
                        </div>
                      )}
                    </button>

                    {/* Level 3 – Sub-Work Packages underneath each Main Package */}
                    {isExpanded && (
                      <div className="flex flex-col items-stretch">
                        {wp.subPackages.map((sub) => {
                          const subNode = wbsProgress.subPackages[sub.code];
                          const subStyle = getWbsStatusStyle(subNode?.status || 'Not Started');

                          return (
                            <div key={sub.code} className="flex flex-col items-stretch">
                              <div className="w-[2px] h-2.5 mx-auto bg-slate-400/80" />

                              <div
                                className={`rounded-lg border ${wp.bodyBg} ${wp.borderColor} px-2.5 py-2 shadow-xs hover:shadow-sm transition-shadow`}
                              >
                                <div className="flex items-center justify-between gap-1 mb-0.5">
                                  <div className={`text-[10px] font-mono font-bold ${wp.accentColor} opacity-90`}>
                                    {sub.code}
                                  </div>
                                  {subNode && subNode.progressPercentage !== null && (
                                    <span className="text-[9px] font-mono font-bold text-slate-700">
                                      {subNode.progressPercentage}%
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] font-medium text-slate-800 leading-snug mb-1.5">
                                  {sub.name}
                                </div>
                                {subNode && (
                                  <div className="space-y-1">
                                    {subNode.progressPercentage !== null && (
                                      <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
                                        <div
                                          className={`h-full rounded-full ${subStyle.bar}`}
                                          style={{ width: `${subNode.progressPercentage}%` }}
                                        />
                                      </div>
                                    )}
                                    <div className="flex items-center justify-between gap-1">
                                      <span className={`text-[8px] font-bold px-1 py-0.2 rounded border ${subStyle.badge}`}>
                                        {subNode.status}
                                      </span>
                                      <span className="text-[8px] font-mono text-slate-500">
                                        {subNode.linkedTaskIds.join(', ')}
                                      </span>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Collapsed summary cue when toggled closed */}
                    {!isExpanded && (
                      <div className="flex flex-col items-center">
                        <div className="w-[2px] h-2 bg-slate-300" />
                        <button
                          type="button"
                          onClick={() => togglePackage(wp.code)}
                          className={`w-full rounded-lg border border-dashed ${wp.borderColor} ${wp.bodyBg} px-2 py-1.5 text-[10px] font-medium ${wp.accentColor} opacity-80 hover:opacity-100 transition-opacity cursor-pointer text-center`}
                        >
                          {wp.subPackages.length} sub-packages hidden
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

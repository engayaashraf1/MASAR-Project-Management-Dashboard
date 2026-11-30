import React, { useState, useMemo } from 'react';
import { 
  ShieldAlert, 
  Plus, 
  AlertTriangle, 
  CheckCircle2, 
  Trash2, 
  Edit3, 
  Filter, 
  Download, 
  Info,
  Shield,
  Layers,
  Search
} from 'lucide-react';
import { RiskItem, RiskLevel } from '../../types';
import { useProject } from '../../context/ProjectContext';
import { classifyRiskLevel, getRiskClassificationStyle } from '../../utils/riskClassification';

interface RiskManagementModuleProps {
  onOpenRiskModal: () => void;
  onEditRisk: (risk: RiskItem) => void;
}

export const RiskManagementModule: React.FC<RiskManagementModuleProps> = ({
  onOpenRiskModal,
  onEditRisk,
}) => {
  const { risks, deleteRisk, currentRole, simulatedDate, dynamicMetrics } = useProject();
  const { riskMonitoringMap } = dynamicMetrics;

  const [selectedCell, setSelectedCell] = useState<{ prob: number; imp: number } | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<'ALL' | RiskLevel>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [riskToDelete, setRiskToDelete] = useState<string | null>(null);

  // Filtered risks
  const filteredRisks = useMemo(() => {
    return risks.filter(r => {
      const calculatedScore = r.probability * r.impact;
      const calculatedLevel = classifyRiskLevel(calculatedScore);
      if (selectedCell && (r.probability !== selectedCell.prob || r.impact !== selectedCell.imp)) {
        return false;
      }
      if (selectedCategory !== 'ALL' && r.category !== selectedCategory) return false;
      if (selectedLevel !== 'ALL' && calculatedLevel !== selectedLevel) return false;
      if (selectedStatus !== 'ALL' && r.status !== selectedStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return r.id.toLowerCase().includes(q) || 
               r.description.toLowerCase().includes(q) || 
               (r.trigger && r.trigger.toLowerCase().includes(q)) ||
               r.owner.toLowerCase().includes(q) ||
               r.mitigationPlan.toLowerCase().includes(q);
      }
      return true;
    });
  }, [risks, selectedCell, selectedCategory, selectedLevel, selectedStatus, searchQuery]);

  // Risk exposure KPIs (classified consistently using Probability * Impact)
  const criticalCount = risks.filter(r => classifyRiskLevel(r.probability * r.impact) === 'Critical').length;
  const highCount = risks.filter(r => classifyRiskLevel(r.probability * r.impact) === 'High').length;
  const moderateCount = risks.filter(r => classifyRiskLevel(r.probability * r.impact) === 'Moderate').length;
  const lowCount = risks.filter(r => classifyRiskLevel(r.probability * r.impact) === 'Low').length;
  const inMitigationCount = risks.filter(r => r.status === 'In Mitigation').length;
  const resolvedCount = risks.filter(r => r.status === 'Resolved' || r.status === 'Closed').length;
  const monitoringEntries = Object.values(riskMonitoringMap);
  const triggerAlertCount = monitoringEntries.filter(m => m.state === 'Trigger Alert').length;
  const activeWatchCount = monitoringEntries.filter(m => m.state === 'Active Watch').length;

  // 5x5 Matrix Grid (Prob 5 to 1, Impact 1 to 5)
  const matrixCells = useMemo(() => {
    const grid: {
      prob: number;
      imp: number;
      score: number;
      level: RiskLevel;
      color: string;
      badgeColor: string;
      count: number;
      risks: RiskItem[];
    }[][] = [];
    
    for (let p = 5; p >= 1; p--) {
      const row = [];
      for (let i = 1; i <= 5; i++) {
        const score = p * i;
        const style = getRiskClassificationStyle(score);

        const matchingRisks = risks.filter(r => r.probability === p && r.impact === i);
        row.push({
          prob: p,
          imp: i,
          score,
          level: style.level,
          color: style.matrixCellClass,
          badgeColor: style.matrixBadgeClass,
          count: matchingRisks.length,
          risks: matchingRisks,
        });
      }
      grid.push(row);
    }
    return grid;
  }, [risks]);

  const handleExportCSV = () => {
    const headers = ['Risk ID', 'Category', 'Description', 'Trigger Condition', 'Probability (1-5)', 'Impact (1-5)', 'Score', 'Level', 'Owner', 'Strategy', 'Mitigation Plan', 'Status'];
    const rows = filteredRisks.map(r => [
      `"${r.id}"`,
      `"${r.category}"`,
      `"${r.description.replace(/"/g, '""')}"`,
      `"${(r.trigger || '').replace(/"/g, '""')}"`,
      r.probability,
      r.impact,
      r.score,
      `"${r.level}"`,
      `"${r.owner}"`,
      `"${r.responseStrategy}"`,
      `"${r.mitigationPlan.replace(/"/g, '""')}"`,
      `"${r.status}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `MASAR_Project_Risk_Register_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const confirmDeleteRisk = () => {
    if (riskToDelete) {
      deleteRisk(riskToDelete);
      setRiskToDelete(null);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#D99A24]" />
              MASAR Risk Register & 5×5 Heatmap Matrix
            </h2>
            <span className="text-xs bg-amber-50 text-amber-800 font-mono font-semibold px-2.5 py-0.5 rounded-full border border-amber-200">
              {risks.length} Logged Risks
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-[#F4F6F9] text-[#243247] border border-[#E2E8F0] hover:bg-[#EAF0F7] hover:text-[#102653] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Risk Register</span>
          </button>

          <button
            onClick={onOpenRiskModal}
            className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-[#102653] font-bold text-xs shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Log Risk</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs">
          <span className="text-[10px] text-[#64748B] uppercase tracking-wider block font-semibold">Total Risks Identified</span>
          <div className="text-2xl font-black text-[#102653] font-mono mt-1">{risks.length}</div>
          <div className="text-[10px] text-[#64748B] mt-1">
            {lowCount} Low • {moderateCount} Mod • {highCount} High • {criticalCount} Crit
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs">
          <span className="text-[10px] text-[#64748B] uppercase tracking-wider block font-semibold">Critical Exposure (15–25)</span>
          <div className="text-2xl font-black text-[#DC2626] font-mono mt-1">{criticalCount}</div>
          <div className="text-[10px] text-[#243247] mt-1">
            <span className="text-[#EA580C] font-semibold">High: {highCount}</span> •{' '}
            <span className="text-[#B07A14] font-semibold">Mod: {moderateCount}</span> •{' '}
            <span className="text-[#16A34A] font-semibold">Low: {lowCount}</span>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs">
          <span className="text-[10px] text-[#64748B] uppercase tracking-wider block font-semibold">Currently In Mitigation</span>
          <div className="text-2xl font-black text-[#B07A14] font-mono mt-1">{inMitigationCount}</div>
          <div className="text-[10px] text-amber-800 mt-1">Action plans deployed</div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs">
          <span className="text-[10px] text-[#64748B] uppercase tracking-wider block font-semibold">Resolved / Closed</span>
          <div className="text-2xl font-black text-emerald-700 font-mono mt-1">{resolvedCount}</div>
          <div className="text-[10px] text-emerald-700 mt-1">Threat neutralized successfully</div>
        </div>

        <div className={`rounded-xl p-4 shadow-xs border ${
          triggerAlertCount > 0 ? 'bg-rose-50 border-rose-200' : 'bg-white border-[#E2E8F0]'
        }`}>
          <span className="text-[10px] text-[#64748B] uppercase tracking-wider block font-semibold">
            Schedule Monitor ({simulatedDate})
          </span>
          <div className={`text-2xl font-black font-mono mt-1 ${
            triggerAlertCount > 0 ? 'text-rose-700' : 'text-[#B07A14]'
          }`}>
            {triggerAlertCount} Alerts
          </div>
          <div className="text-[10px] text-[#64748B] mt-1">
            {activeWatchCount} Active Watch • Live schedule check
          </div>
        </div>
      </div>

      {/* 5×5 Probability × Impact Heatmap Matrix Section */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E2E8F0] mb-5 gap-2">
          <div>
            <h3 className="font-bold text-sm text-[#102653] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#D99A24]" />
              5×5 Probability × Impact Risk Exposure Matrix
            </h3>
          </div>
          <div className="text-[11px] font-mono text-[#64748B]">
            Risk Score = Probability × Impact • Click any cell to filter
          </div>
        </div>

        {/* Matrix Grid Visual */}
        <div className="flex flex-col items-center">
          <div className="w-full max-w-4xl">
            
            {/* Probability Y-Axis Label + Grid */}
            <div className="flex items-stretch gap-2">
              {/* Navy Y Axis Label */}
              <div className="w-9 flex items-center justify-center rounded-xl bg-[#102653] border border-[#1B3A75] shrink-0">
                <span className="-rotate-90 whitespace-nowrap text-[11px] font-bold text-white uppercase tracking-widest">
                  Probability
                </span>
              </div>

              {/* Grid 5x5 */}
              <div className="flex-1 space-y-2">
                {matrixCells.map((row, rIdx) => {
                  const probValue = 5 - rIdx;
                  return (
                    <div key={probValue} className="flex items-stretch gap-2">
                      {/* Navy Prob row label */}
                      <div className="w-9 rounded-xl bg-[#102653] border border-[#1B3A75] font-mono text-xs font-bold text-white flex items-center justify-center shrink-0">
                        {probValue}
                      </div>

                      {/* Cells */}
                      <div className="flex-1 grid grid-cols-5 gap-2">
                        {row.map((cell) => {
                          const isSelected = selectedCell?.prob === cell.prob && selectedCell?.imp === cell.imp;
                          return (
                            <button
                              key={cell.imp}
                              type="button"
                              onClick={() => {
                                if (isSelected) setSelectedCell(null);
                                else setSelectedCell({ prob: cell.prob, imp: cell.imp });
                              }}
                              title={`Probability ${cell.prob} × Impact ${cell.imp} = Score ${cell.score} (${cell.level})`}
                              className={`min-h-[84px] rounded-xl border-2 flex flex-col justify-between p-2 transition-all relative cursor-pointer text-left ${cell.color} ${
                                isSelected ? 'ring-2 ring-[#102653] scale-[1.03] z-10 shadow-xl' : 'hover:brightness-105 hover:shadow-md'
                              }`}
                            >
                              <div className="w-full flex items-center justify-between gap-1">
                                <span className="text-xs font-mono font-extrabold leading-none">
                                  {cell.score}
                                </span>
                                {cell.count > 0 && (
                                  <span className="text-[10px] font-mono font-bold opacity-85">
                                    ({cell.count})
                                  </span>
                                )}
                              </div>

                              {cell.count > 0 ? (
                                <div className="w-full flex flex-wrap items-center justify-center gap-1 mt-1.5">
                                  {cell.risks.map((riskItem) => (
                                    <span
                                      key={riskItem.id}
                                      title={`${riskItem.id}: ${riskItem.description}`}
                                      className={`px-1.5 py-0.5 rounded font-mono font-bold text-[10px] leading-none shadow-xs ${cell.badgeColor}`}
                                    >
                                      {riskItem.id}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <div className="w-full text-center text-[11px] font-bold opacity-55 mt-1">
                                  —
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {/* X Axis Impact Numbers */}
                <div className="flex items-center gap-2 pt-1">
                  <div className="w-9 shrink-0" />
                  <div className="flex-1 grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map(imp => (
                      <div
                        key={imp}
                        className="py-1.5 rounded-xl bg-[#102653] border border-[#1B3A75] text-center font-mono text-xs font-bold text-white"
                      >
                        {imp}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Navy Impact X Axis Label */}
                <div className="flex items-center gap-2">
                  <div className="w-9 shrink-0" />
                  <div className="flex-1 py-1.5 rounded-xl bg-[#102653] border border-[#1B3A75] text-center text-[11px] font-bold text-white uppercase tracking-widest">
                    Impact Severity →
                  </div>
                </div>
              </div>
            </div>

            {/* Clear Legend Below Matrix */}
            <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs font-semibold">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-md bg-[#16A34A] border border-[#86EFAC]/70 inline-block shrink-0" />
                <span className="text-[#243247]">Green – Low (1–4)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-md bg-[#FACC15] border border-[#FEF08A]/85 inline-block shrink-0" />
                <span className="text-[#243247]">Yellow – Moderate (5–9)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-md bg-[#EA580C] border border-[#FDBA74]/75 inline-block shrink-0" />
                <span className="text-[#243247]">Orange – High (10–14)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-md bg-[#DC2626] border border-[#FCA5A5]/70 inline-block shrink-0" />
                <span className="text-[#243247]">Red – Critical (15–25)</span>
              </div>
            </div>

          </div>
        </div>

        {selectedCell && (
          <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-amber-800 font-medium">
            <span>
              Filtering by: Probability {selectedCell.prob} × Impact {selectedCell.imp} (Score {selectedCell.prob * selectedCell.imp} – {getRiskClassificationStyle(selectedCell.prob * selectedCell.imp).label})
            </span>
            <button
              onClick={() => setSelectedCell(null)}
              className="font-bold underline text-[#102653] hover:text-[#D99A24] cursor-pointer"
            >
              Clear Matrix Filter
            </button>
          </div>
        )}
      </div>

      {/* Risk Register Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
        
        {/* Table Toolbar */}
        <div className="p-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#D99A24]" />
            <h3 className="font-bold text-sm text-[#102653]">Project Risk Register</h3>
            <span className="text-xs bg-white text-[#102653] border border-[#CBD5E1] font-mono font-semibold px-2 py-0.5 rounded-full">
              {filteredRisks.length} Items
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                placeholder="Search risks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white border border-[#CBD5E1] text-[#243247] placeholder-[#64748B] rounded-lg pl-8 pr-2.5 py-1.5 focus:outline-none focus:border-[#D99A24]"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-white border border-[#CBD5E1] text-[#102653] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Categories</option>
              <option value="Technical">Technical</option>
              <option value="Operational">Operational</option>
              <option value="Financial">Financial</option>
              <option value="Scope">Scope</option>
              <option value="Strategic">Strategic</option>
              <option value="Compliance">Compliance</option>
            </select>

            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as 'ALL' | RiskLevel)}
              className="bg-white border border-[#CBD5E1] text-[#102653] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Levels</option>
              <option value="Critical">Critical (15–25)</option>
              <option value="High">High (10–14)</option>
              <option value="Moderate">Moderate (5–9)</option>
              <option value="Low">Low (1–4)</option>
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-white border border-[#CBD5E1] text-[#102653] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="In Mitigation">In Mitigation</option>
              <option value="Monitored">Monitored</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#243247]">
            <thead className="bg-[#EAF0F7]/70 text-[#102653] uppercase font-semibold text-[10px] tracking-wider border-b border-[#E2E8F0]">
              <tr>
                <th className="py-3 px-3.5">Risk ID</th>
                <th className="py-3 px-2">Category</th>
                <th className="py-3 px-3 min-w-[240px]">Risk Event & Description</th>
                <th className="py-3 px-2 text-center">P × I</th>
                <th className="py-3 px-2 text-center">Score</th>
                <th className="py-3 px-3">Level</th>
                <th className="py-3 px-3">Owner</th>
                <th className="py-3 px-3 min-w-[220px]">Mitigation Plan</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 min-w-[170px]">Schedule Monitor</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredRisks.map((risk) => {
                const monitor = riskMonitoringMap[risk.id];
                return (
                <tr key={risk.id} className="hover:bg-[#EAF0F7]/50 transition-colors">
                  <td className="py-3 px-3.5 font-mono font-bold text-[#102653]">
                    {risk.id}
                  </td>
                  <td className="py-3 px-2">
                    <span className="px-2 py-0.5 rounded bg-[#EAF0F7] border border-[#CBD5E1] text-[10px] text-[#102653] font-medium">
                      {risk.category}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-[#102653]">{risk.description}</div>
                    {risk.trigger && (
                      <div className="text-[10px] text-amber-800 mt-1 flex items-start gap-1">
                        <span className="font-semibold text-[#B07A14] shrink-0">Trigger:</span>
                        <span>{risk.trigger}</span>
                      </div>
                    )}
                    {risk.contingencyPlan && (
                      <div className="text-[10px] text-[#64748B] mt-0.5 italic">
                        Contingency: {risk.contingencyPlan}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-2 text-center font-mono text-[#243247]">
                    {risk.probability} × {risk.impact}
                  </td>
                  <td className="py-3 px-2 text-center font-mono font-bold">
                    <span className={`inline-flex items-center justify-center min-w-[28px] px-1.5 py-0.5 rounded font-mono font-bold ${getRiskClassificationStyle(risk.score).registerBadgeClass}`}>
                      {risk.score}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`inline-block whitespace-nowrap px-2 py-0.5 rounded text-[10px] font-bold ${getRiskClassificationStyle(risk.score).registerBadgeClass}`}>
                      {getRiskClassificationStyle(risk.score).label}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-[#243247] font-medium">
                    {risk.owner}
                  </td>
                  <td className="py-3 px-3 text-[#243247] leading-relaxed text-[11px]">
                    <span className="font-semibold text-[#102653]">{risk.responseStrategy}: </span>
                    {risk.mitigationPlan}
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      risk.status === 'Resolved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      risk.status === 'In Mitigation' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                      risk.status === 'Active' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}>
                      {risk.status}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    {monitor ? (
                      <div className="space-y-1">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${
                          monitor.state === 'Trigger Alert'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : monitor.state === 'Active Watch'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : monitor.state === 'Controls Verified'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          {monitor.state}
                        </span>
                        <div className="text-[10px] text-[#64748B] leading-snug">
                          {monitor.summary}
                        </div>
                      </div>
                    ) : (
                      <span className="text-[10px] text-[#64748B]">—</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onEditRisk(risk)}
                        className="p-1 rounded bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#E2E8F0] text-[#243247] hover:text-[#102653]"
                        title="Edit Risk"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {currentRole === 'project_manager' && (
                        <button
                          onClick={() => setRiskToDelete(risk.id)}
                          className="p-1 rounded bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700"
                          title="Delete Risk"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>

      {/* Delete Confirmation Modal */}
      {riskToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-sm w-full p-5 text-[#243247] shadow-2xl">
            <div className="flex items-center gap-2 text-rose-700 mb-2">
              <Trash2 className="w-5 h-5" />
              <h3 className="font-bold text-base">Delete Risk {riskToDelete}?</h3>
            </div>
            <p className="text-xs text-[#64748B] mb-4">
              Are you sure you want to remove this risk from the project governance register?
            </p>
            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setRiskToDelete(null)}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-[#243247] hover:bg-[#F4F6F9]"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteRisk}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

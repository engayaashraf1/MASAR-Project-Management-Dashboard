import React, { useState, useEffect } from 'react';
import { X, Save, AlertTriangle, Shield, User, FileText } from 'lucide-react';
import { RiskItem, RiskCategory, RiskResponseStrategy, RiskStatus } from '../../types';
import { useProject } from '../../context/ProjectContext';
import { getRiskClassificationStyle } from '../../utils/riskClassification';

interface RiskModalProps {
  isOpen: boolean;
  onClose: () => void;
  riskToEdit?: RiskItem | null;
}

const CATEGORIES: RiskCategory[] = ['Technical', 'Operational', 'Financial', 'Scope', 'Strategic', 'Compliance'];
const STRATEGIES: RiskResponseStrategy[] = ['Mitigate', 'Avoid', 'Transfer', 'Accept'];
const STATUSES: RiskStatus[] = ['Active', 'In Mitigation', 'Monitored', 'Resolved', 'Closed'];

export const RiskModal: React.FC<RiskModalProps> = ({
  isOpen,
  onClose,
  riskToEdit,
}) => {
  const { addRisk, updateRisk, teamMembers } = useProject();

  const [description, setDescription] = useState('');
  const [trigger, setTrigger] = useState('');
  const [category, setCategory] = useState<RiskCategory>('Technical');
  const [probability, setProbability] = useState<number>(3);
  const [impact, setImpact] = useState<number>(3);
  const [owner, setOwner] = useState(teamMembers[0].name);
  const [responseStrategy, setResponseStrategy] = useState<RiskResponseStrategy>('Mitigate');
  const [mitigationPlan, setMitigationPlan] = useState('');
  const [contingencyPlan, setContingencyPlan] = useState('');
  const [status, setStatus] = useState<RiskStatus>('Active');
  const [error, setError] = useState('');

  useEffect(() => {
    if (riskToEdit) {
      setDescription(riskToEdit.description);
      setTrigger(riskToEdit.trigger || '');
      setCategory(riskToEdit.category);
      setProbability(riskToEdit.probability);
      setImpact(riskToEdit.impact);
      setOwner(riskToEdit.owner);
      setResponseStrategy(riskToEdit.responseStrategy);
      setMitigationPlan(riskToEdit.mitigationPlan);
      setContingencyPlan(riskToEdit.contingencyPlan || '');
      setStatus(riskToEdit.status);
    } else {
      setDescription('');
      setTrigger('');
      setCategory('Technical');
      setProbability(3);
      setImpact(3);
      setOwner(teamMembers[0].name);
      setResponseStrategy('Mitigate');
      setMitigationPlan('');
      setContingencyPlan('');
      setStatus('Active');
    }
    setError('');
  }, [riskToEdit, isOpen, teamMembers]);

  if (!isOpen) return null;

  const score = probability * impact;
  const riskStyle = getRiskClassificationStyle(score);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setError('Risk description is required.');
      return;
    }
    if (!mitigationPlan.trim()) {
      setError('Mitigation plan is required.');
      return;
    }

    if (riskToEdit) {
      updateRisk(riskToEdit.id, {
        description: description.trim(),
        trigger: trigger.trim(),
        category,
        probability,
        impact,
        owner,
        responseStrategy,
        mitigationPlan: mitigationPlan.trim(),
        contingencyPlan: contingencyPlan.trim(),
        status,
      });
    } else {
      addRisk({
        description: description.trim(),
        trigger: trigger.trim(),
        category,
        probability,
        impact,
        owner,
        responseStrategy,
        mitigationPlan: mitigationPlan.trim(),
        contingencyPlan: contingencyPlan.trim(),
        status,
        updatedDate: new Date().toISOString().substring(0, 10),
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-xl w-full shadow-2xl text-[#243247] my-8 overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#102653] text-[#D99A24] flex items-center justify-center font-bold text-xs">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#102653]">
                {riskToEdit ? `Edit Risk: ${riskToEdit.id}` : 'Log New Project Risk'}
              </h3>
              <p className="text-[11px] text-[#64748B]">
                MASAR Ain Shams Risk Governance & Response Matrix
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="block text-[#243247] font-semibold mb-1">
              Risk Description & Event Statement *
            </label>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the uncertainty and its potential impact on schedule, cost or scope..."
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg p-2.5 text-[#243247] placeholder-[#64748B] focus:outline-none focus:bg-white focus:border-[#D99A24] text-xs leading-relaxed"
            />
          </div>

          {/* Trigger Condition */}
          <div>
            <label className="block text-[#243247] font-semibold mb-1">
              Trigger Condition (Documented indicator signaling risk is occurring)
            </label>
            <input
              type="text"
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
              placeholder="e.g., Delay in Ain Shams approval, API breaking change, low pilot engagement..."
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#243247] placeholder-[#64748B] focus:outline-none focus:bg-white focus:border-[#D99A24] text-xs"
            />
          </div>

          {/* Category & Owner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#243247] font-semibold mb-1">Risk Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as RiskCategory)}
                className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#102653] focus:outline-none focus:bg-white focus:border-[#D99A24] text-xs"
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#243247] font-semibold mb-1">Risk Owner</label>
              <select
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#102653] focus:outline-none focus:bg-white focus:border-[#D99A24] text-xs"
              >
                {teamMembers.map(m => (
                  <option key={m.id} value={m.name}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Probability × Impact Matrix Calculator */}
          <div className="bg-[#EAF0F7]/70 p-4 rounded-xl border border-[#E2E8F0] space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#102653]">Probability × Impact Scoring</span>
              <div className="flex items-center gap-2">
                <span className="text-[#64748B] font-mono">Score: <strong className="text-[#102653]">{score}</strong></span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${riskStyle.registerBadgeClass}`}>
                  {riskStyle.label} Risk
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[#64748B] text-[11px] font-medium mb-1">
                  Probability (1 = Rare, 5 = Almost Certain)
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={probability}
                  onChange={(e) => setProbability(Number(e.target.value))}
                  className="w-full accent-[#D99A24] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[#64748B] font-mono mt-1">
                  <span>1 (20%)</span>
                  <span className="font-bold text-[#B07A14]">{probability}</span>
                  <span>5 (90%)</span>
                </div>
              </div>

              <div>
                <label className="block text-[#64748B] text-[11px] font-medium mb-1">
                  Impact (1 = Negligible, 5 = Catastrophic)
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={impact}
                  onChange={(e) => setImpact(Number(e.target.value))}
                  className="w-full accent-rose-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[#64748B] font-mono mt-1">
                  <span>1 (Low)</span>
                  <span className="font-bold text-rose-700">{impact}</span>
                  <span>5 (Severe)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Strategy & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#243247] font-semibold mb-1">Response Strategy</label>
              <select
                value={responseStrategy}
                onChange={(e) => setResponseStrategy(e.target.value as RiskResponseStrategy)}
                className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#102653] focus:outline-none focus:bg-white focus:border-[#D99A24] text-xs"
              >
                {STRATEGIES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#243247] font-semibold mb-1">Risk Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as RiskStatus)}
                className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#102653] focus:outline-none focus:bg-white focus:border-[#D99A24] text-xs"
              >
                {STATUSES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Mitigation Plan */}
          <div>
            <label className="block text-[#243247] font-semibold mb-1">
              Mitigation / Preventive Action Plan *
            </label>
            <textarea
              rows={2}
              required
              value={mitigationPlan}
              onChange={(e) => setMitigationPlan(e.target.value)}
              placeholder="Specific actions taken to reduce probability or impact..."
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg p-2.5 text-[#243247] placeholder-[#64748B] focus:outline-none focus:bg-white focus:border-[#D99A24] text-xs leading-relaxed"
            />
          </div>

          {/* Contingency Plan */}
          <div>
            <label className="block text-[#243247] font-semibold mb-1">
              Contingency Plan (If Risk Occurs)
            </label>
            <input
              type="text"
              value={contingencyPlan}
              onChange={(e) => setContingencyPlan(e.target.value)}
              placeholder="Fallback plan if the risk materializes..."
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#243247] placeholder-[#64748B] focus:outline-none focus:bg-white focus:border-[#D99A24] text-xs"
            />
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#E2E8F0] bg-white text-[#243247] hover:bg-[#F4F6F9] transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-[#102653] font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{riskToEdit ? 'Save Changes' : 'Log Risk'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle, DollarSign, Calendar, Tag, FileText, Building2 } from 'lucide-react';
import { ExpenseRecord, ExpenseCategory } from '../../types';
import { useProject } from '../../context/ProjectContext';

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenseToEdit?: ExpenseRecord | null;
}

const CATEGORIES: ExpenseCategory[] = [
  'Software & Cloud Infrastructure',
  'Technical Personnel & Development',
  'Content Development & Curriculum',
  'Lab Equipment & Campus Facilities',
  'Marketing, Training & Events',
  'Quality Audits & Contingency',
];

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  isOpen,
  onClose,
  expenseToEdit,
}) => {
  const { addExpense, updateExpense, budgetMetrics } = useProject();

  const [wbsPackage, setWbsPackage] = useState('3.0');
  const [category, setCategory] = useState<ExpenseCategory>(CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [plannedAmount, setPlannedAmount] = useState(100000);
  const [actualAmount, setActualAmount] = useState(0);
  const [committedAmount, setCommittedAmount] = useState(100000);
  const [paymentDate, setPaymentDate] = useState('2027-07-01');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [vendor, setVendor] = useState('');
  const [status, setStatus] = useState<'Approved' | 'Paid' | 'Pending' | 'Committed'>('Approved');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (expenseToEdit) {
      setWbsPackage(expenseToEdit.wbsPackage);
      setCategory(expenseToEdit.category);
      setDescription(expenseToEdit.description);
      setPlannedAmount(expenseToEdit.plannedAmount);
      setActualAmount(expenseToEdit.actualAmount);
      setCommittedAmount(expenseToEdit.committedAmount);
      setPaymentDate(expenseToEdit.paymentDate);
      setInvoiceNumber(expenseToEdit.invoiceNumber);
      setVendor(expenseToEdit.vendor);
      setStatus(expenseToEdit.status);
      setNotes(expenseToEdit.notes || '');
    } else {
      setWbsPackage('3.10');
      setCategory(CATEGORIES[0]);
      setDescription('');
      setPlannedAmount(120000);
      setActualAmount(0);
      setCommittedAmount(120000);
      setPaymentDate('2027-08-01');
      setInvoiceNumber(`INV-2027-${Math.floor(100 + Math.random() * 900)}`);
      setVendor('');
      setStatus('Approved');
      setNotes('');
    }
    setError('');
  }, [expenseToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setError('Expense description is required.');
      return;
    }
    if (!vendor.trim()) {
      setError('Vendor name is required.');
      return;
    }

    if (expenseToEdit) {
      updateExpense(expenseToEdit.id, {
        wbsPackage: wbsPackage.trim(),
        category,
        description: description.trim(),
        plannedAmount: Number(plannedAmount),
        actualAmount: Number(actualAmount),
        committedAmount: Number(committedAmount),
        paymentDate,
        invoiceNumber: invoiceNumber.trim(),
        vendor: vendor.trim(),
        status,
        notes: notes.trim(),
      });
    } else {
      addExpense({
        wbsPackage: wbsPackage.trim() || '3.0',
        category,
        description: description.trim(),
        plannedAmount: Number(plannedAmount),
        actualAmount: Number(actualAmount),
        committedAmount: Number(committedAmount),
        paymentDate,
        invoiceNumber: invoiceNumber.trim() || `INV-${Date.now().toString().slice(-4)}`,
        vendor: vendor.trim(),
        status,
        notes: notes.trim(),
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
              <DollarSign className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#102653]">
                {expenseToEdit ? `Edit Expense: ${expenseToEdit.id}` : 'Record MASAR Project Expense'}
              </h3>
              <p className="text-[11px] text-[#64748B]">
                Budget Allocation: EGP {budgetMetrics.approvedBudget.toLocaleString()} Approved Fund (Remaining: EGP {budgetMetrics.remainingBudget.toLocaleString()})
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
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="block text-[#243247] font-medium mb-1">
              Expense Description *
            </label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Server hosting & security compliance audit"
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#243247] placeholder-[#64748B] focus:outline-none focus:border-[#D99A24] focus:bg-white text-xs"
            />
          </div>

          {/* Category & WBS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[#243247] font-medium mb-1">
                Budget Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#102653] focus:outline-none focus:border-[#D99A24] focus:bg-white text-xs"
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#243247] font-medium mb-1">
                WBS Package
              </label>
              <input
                type="text"
                value={wbsPackage}
                onChange={(e) => setWbsPackage(e.target.value)}
                placeholder="e.g. 3.2"
                className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#102653] font-mono focus:outline-none focus:border-[#D99A24] focus:bg-white text-xs"
              />
            </div>
          </div>

          {/* Amounts Box */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#EAF0F7]/70 p-3 rounded-xl border border-[#E2E8F0]">
            <div>
              <label className="block text-[#64748B] text-[11px] font-medium mb-1">Planned (EGP)</label>
              <input
                type="number"
                min="0"
                step="1000"
                value={plannedAmount}
                onChange={(e) => setPlannedAmount(Number(e.target.value))}
                className="w-full bg-white border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 text-[#102653] font-mono text-xs focus:outline-none focus:border-[#D99A24]"
              />
            </div>

            <div>
              <label className="block text-[#64748B] text-[11px] font-medium mb-1">Committed (EGP)</label>
              <input
                type="number"
                min="0"
                step="1000"
                value={committedAmount}
                onChange={(e) => setCommittedAmount(Number(e.target.value))}
                className="w-full bg-white border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 text-[#B07A14] font-mono font-semibold text-xs focus:outline-none focus:border-[#D99A24]"
              />
            </div>

            <div>
              <label className="block text-[#64748B] text-[11px] font-medium mb-1">Actual Paid (EGP)</label>
              <input
                type="number"
                min="0"
                step="1000"
                value={actualAmount}
                onChange={(e) => setActualAmount(Number(e.target.value))}
                className="w-full bg-white border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 text-emerald-700 font-mono font-semibold text-xs focus:outline-none focus:border-[#D99A24]"
              />
            </div>
          </div>

          {/* Vendor & Invoice */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#243247] font-medium mb-1">
                Vendor / Supplier Name *
              </label>
              <input
                type="text"
                required
                value={vendor}
                onChange={(e) => setVendor(e.target.value)}
                placeholder="e.g. Telecom Egypt Cloud Services"
                className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#243247] placeholder-[#64748B] focus:outline-none focus:border-[#D99A24] focus:bg-white text-xs"
              />
            </div>

            <div>
              <label className="block text-[#243247] font-medium mb-1">
                Invoice / PO Reference
              </label>
              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                placeholder="INV-2027-XXX"
                className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#102653] font-mono focus:outline-none focus:border-[#D99A24] focus:bg-white text-xs"
              />
            </div>
          </div>

          {/* Payment Date & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#243247] font-medium mb-1">
                Payment / Scheduled Date
              </label>
              <input
                type="date"
                min="2027-01-01"
                max="2027-12-31"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-[#102653] font-mono focus:outline-none focus:border-[#D99A24] focus:bg-white text-xs"
              />
            </div>

            <div>
              <label className="block text-[#243247] font-medium mb-1">
                Financial Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#102653] focus:outline-none focus:border-[#D99A24] focus:bg-white text-xs"
              >
                <option value="Approved">Approved</option>
                <option value="Paid">Paid</option>
                <option value="Committed">Committed</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-[#243247] font-medium mb-1">
              Supporting Notes & Documentation Link
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Contract signed with Ain Shams procurement unit."
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#243247] placeholder-[#64748B] focus:outline-none focus:border-[#D99A24] focus:bg-white text-xs"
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
              className="px-5 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-[#102653] font-bold transition-all shadow-sm flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{expenseToEdit ? 'Save Changes' : 'Record Expense'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { 
  DollarSign, 
  Plus, 
  TrendingUp, 
  PieChart, 
  FileText, 
  Download, 
  Trash2, 
  Edit3, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  Filter, 
  ArrowUpRight,
  AlertCircle
} from 'lucide-react';
import { ExpenseRecord, ExpenseCategory } from '../../types';
import { useProject } from '../../context/ProjectContext';

interface BudgetModuleProps {
  onOpenExpenseModal: () => void;
  onEditExpense: (expense: ExpenseRecord) => void;
}

export const BudgetModule: React.FC<BudgetModuleProps> = ({
  onOpenExpenseModal,
  onEditExpense,
}) => {
  const { 
    projectInfo, 
    expenses, 
    budgetMetrics, 
    deleteExpense, 
    currentRole 
  } = useProject();

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expenseToDelete, setExpenseToDelete] = useState<string | null>(null);

  // Filtered expenses
  const filteredExpenses = useMemo(() => {
    return expenses.filter(exp => {
      const matchCat = selectedCategory === 'ALL' || exp.category === selectedCategory;
      const matchStatus = selectedStatus === 'ALL' || exp.status === selectedStatus;
      const matchSearch = !searchQuery.trim() || 
        exp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exp.vendor.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exp.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exp.wbsPackage.includes(searchQuery);
      return matchCat && matchStatus && matchSearch;
    });
  }, [expenses, selectedCategory, selectedStatus, searchQuery]);

  // Category aggregations
  const categoryBreakdown = useMemo(() => {
    const map = new Map<ExpenseCategory, { planned: number; actual: number; committed: number; count: number }>();
    
    expenses.forEach(exp => {
      const existing = map.get(exp.category) || { planned: 0, actual: 0, committed: 0, count: 0 };
      existing.planned += exp.plannedAmount;
      existing.actual += exp.actualAmount;
      existing.committed += exp.committedAmount;
      existing.count += 1;
      map.set(exp.category, existing);
    });

    return Array.from(map.entries()).map(([category, stats]) => {
      const unpaidCommitted = Math.max(0, stats.committed - stats.actual);
      const totalObligation = stats.actual + unpaidCommitted;
      const base = budgetMetrics.approvedBudget || 1;
      return {
        category,
        ...stats,
        unpaidCommitted,
        totalObligation,
        percentOfTotal: Math.round((stats.actual / base) * 1000) / 10,
        committedPercentOfTotal: Math.round((unpaidCommitted / base) * 1000) / 10,
        obligationPercentOfTotal: Math.round((totalObligation / base) * 1000) / 10,
      };
    });
  }, [expenses, budgetMetrics.approvedBudget]);

  // Monthly expenditure aggregation
  const monthlySpending = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, idx) => {
      const prefix = `2027-${String(idx + 1).padStart(2, '0')}`;
      const actualInMonth = expenses
        .filter(e => e.paymentDate.startsWith(prefix))
        .reduce((sum, e) => sum + e.actualAmount, 0);
      const plannedInMonth = expenses
        .filter(e => e.paymentDate.startsWith(prefix))
        .reduce((sum, e) => sum + e.plannedAmount, 0);
      return { month, actual: actualInMonth, planned: plannedInMonth };
    });
  }, [expenses]);

  const maxMonthSpend = Math.max(...monthlySpending.map(m => Math.max(m.actual, m.planned)), 100000);

  const handleExportCSV = () => {
    const headers = ['Expense ID', 'WBS Package', 'Category', 'Description', 'Vendor', 'Invoice/PO', 'Payment Date', 'Planned (EGP)', 'Committed (EGP)', 'Actual (EGP)', 'Status'];
    const rows = filteredExpenses.map(e => [
      `"${e.id}"`,
      `"${e.wbsPackage}"`,
      `"${e.category}"`,
      `"${e.description.replace(/"/g, '""')}"`,
      `"${e.vendor}"`,
      `"${e.invoiceNumber}"`,
      `"${e.paymentDate}"`,
      e.plannedAmount,
      e.committedAmount,
      e.actualAmount,
      `"${e.status}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `MASAR_Project_Budget_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const confirmDeleteExpense = () => {
    if (expenseToDelete) {
      deleteExpense(expenseToDelete);
      setExpenseToDelete(null);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Module Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-600" />
              MASAR Financial & Budget Management
            </h2>
            <span className="text-xs bg-emerald-50 text-emerald-700 font-mono px-2.5 py-0.5 rounded-full border border-emerald-200 font-bold">
              {budgetMetrics.approvedBudget.toLocaleString()} EGP Approved
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-[#F4F6F9] text-[#243247] border border-[#E2E8F0] hover:bg-[#EAF0F7] hover:text-[#102653] text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Financial Ledger (CSV)</span>
          </button>

          {currentRole === 'project_manager' ? (
            <button
              onClick={onOpenExpenseModal}
              className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-[#102653] font-bold text-xs shadow-sm transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Record Expense</span>
            </button>
          ) : (
            <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Budget Ledger Read-Only (PM: Aya Ashraf)</span>
            </div>
          )}
        </div>
      </div>

      {/* Financial KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        
        {/* Approved Budget */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
          <span className="text-[10px] text-[#64748B] font-medium uppercase tracking-wider block">Approved Budget</span>
          <div className="text-lg lg:text-xl font-black text-[#102653] font-mono mt-1">
            EGP {budgetMetrics.approvedBudget.toLocaleString()}
          </div>
          <div className="text-[10px] text-emerald-700 font-medium mt-1">
            MCIT & Ain Shams Grant
          </div>
        </div>

        {/* Actual Paid Out */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
          <span className="text-[10px] text-[#64748B] font-medium uppercase tracking-wider block">Actual Paid Out</span>
          <div className="text-lg lg:text-xl font-black text-emerald-700 font-mono mt-1">
            EGP {budgetMetrics.actualExpenditure.toLocaleString()}
          </div>
          <div className="text-[10px] text-[#64748B] mt-1">
            {Math.round((budgetMetrics.actualExpenditure / (budgetMetrics.approvedBudget || 1)) * 1000) / 10}% of budget
          </div>
        </div>

        {/* Committed Costs */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
          <span className="text-[10px] text-[#64748B] font-medium uppercase tracking-wider block">Committed / POs</span>
          <div className="text-lg lg:text-xl font-black text-blue-700 font-mono mt-1">
            EGP {budgetMetrics.committedCosts.toLocaleString()}
          </div>
          <div className="text-[10px] text-[#64748B] mt-1">
            {Math.round((budgetMetrics.committedCosts / (budgetMetrics.approvedBudget || 1)) * 1000) / 10}% in open POs
          </div>
        </div>

        {/* Total Committed & Spent */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
          <span className="text-[10px] text-[#64748B] font-medium uppercase tracking-wider block">Total Obligations</span>
          <div className="text-lg lg:text-xl font-black text-[#B07A14] font-mono mt-1">
            EGP {budgetMetrics.totalCommitment.toLocaleString()}
          </div>
          <div className="text-[10px] text-amber-800 font-medium mt-1">
            {budgetMetrics.utilizationPercentage}% Utilized
          </div>
        </div>

        {/* Remaining Capital */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
          <span className="text-[10px] text-[#64748B] font-medium uppercase tracking-wider block">Remaining Available</span>
          <div className={`text-lg lg:text-xl font-black font-mono mt-1 ${budgetMetrics.remainingBudget < 0 ? 'text-rose-700' : 'text-[#102653]'}`}>
            EGP {budgetMetrics.remainingBudget.toLocaleString()}
          </div>
          <div className="text-[10px] text-[#64748B] mt-1">
            {Math.round((budgetMetrics.remainingBudget / (budgetMetrics.approvedBudget || 1)) * 1000) / 10}% unallocated reserve
          </div>
        </div>

        {/* Cost Variance */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
          <span className="text-[10px] text-[#64748B] font-medium uppercase tracking-wider block">Planned Variance</span>
          <div className={`text-lg lg:text-xl font-black font-mono mt-1 ${budgetMetrics.costVariance >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
            {budgetMetrics.costVariance >= 0 ? '+' : '-'}EGP {Math.abs(budgetMetrics.costVariance).toLocaleString()}
          </div>
          <div className="text-[10px] text-[#64748B] mt-1">
            {budgetMetrics.costVariance >= 0 ? 'Favorable vs. Planned' : 'Over Planned Estimate'}
          </div>
        </div>

      </div>

      {/* Budget Baseline & Cost Preservation Notice */}
      <div className="bg-[#EAF0F7] border border-[#CBD5E1] rounded-xl px-4 py-3 flex items-start gap-3 text-xs text-[#243247]">
        <AlertCircle className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-[#102653]">Approved Budget Baseline: EGP {budgetMetrics.approvedBudget.toLocaleString()}.</span>{' '}
          EGP {budgetMetrics.actualExpenditure.toLocaleString()} paid + EGP {budgetMetrics.committedCosts.toLocaleString()} committed = EGP {budgetMetrics.totalCommitment.toLocaleString()} total obligations (Reserve: EGP {budgetMetrics.remainingBudget.toLocaleString()}).
        </div>
      </div>

      {/* Visualizations: Monthly Spend + Allocation by Category */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Monthly Expenditure (Planned vs Actual) */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-sm text-[#102653]">Monthly Cash Flow & Planned Spending</h3>
            </div>
            <div className="flex items-center gap-3 text-[10px]">
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 inline-block" />
                <span className="text-[#243247]">Actual Spent</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 inline-block" />
                <span className="text-[#243247]">Planned Target</span>
              </div>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-end py-4">
            <div className="h-48 flex items-end justify-between gap-1 sm:gap-2 px-1 pt-6">
              {monthlySpending.map((m, idx) => {
                const actualHeight = Math.max((m.actual / maxMonthSpend) * 100, 4);
                const plannedHeight = Math.max((m.planned / maxMonthSpend) * 100, 4);

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                    <div className="w-full flex items-end justify-center gap-0.5 h-full">
                      {/* Actual bar */}
                      <div 
                        className="w-1/2 bg-emerald-600 rounded-t-sm transition-all duration-300 group-hover:brightness-110"
                        style={{ height: `${actualHeight}%` }}
                        title={`${m.month} Actual: EGP ${m.actual.toLocaleString()}`}
                      />
                      {/* Planned bar */}
                      <div 
                        className="w-1/2 bg-blue-600/80 rounded-t-sm transition-all duration-300 group-hover:brightness-110"
                        style={{ height: `${plannedHeight}%` }}
                        title={`${m.month} Planned: EGP ${m.planned.toLocaleString()}`}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-[#64748B]">
                      {m.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-[#E2E8F0] text-[11px] text-[#64748B] flex items-center justify-between">
            <span>Projected high burn in Q3–Q4 for campus pilot equipment</span>
            <span className="font-mono text-emerald-700 font-bold">
              Total: {(budgetMetrics.approvedBudget / 1000000).toFixed(1).replace(/\.0$/, '')}M EGP
            </span>
          </div>
        </div>

        {/* Chart 2: Category Breakdown */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-[#D99A24]" />
              <h3 className="font-bold text-sm text-[#102653]">Disbursement by Expense Category</h3>
            </div>
            <span className="text-[11px] text-[#64748B] font-mono">6 Categories</span>
          </div>

          <div className="flex-1 py-4 space-y-3 overflow-y-auto max-h-56">
            {categoryBreakdown.map((item, idx) => (
              <div key={idx} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#243247] font-medium truncate max-w-[220px]">
                    {item.category}
                  </span>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-emerald-700 font-bold">
                      EGP {item.totalObligation.toLocaleString()}
                    </span>
                    <span className="text-[#64748B]">
                      ({item.obligationPercentOfTotal}%)
                    </span>
                  </div>
                </div>

                <div className="w-full h-2 bg-[#E2E8F0] rounded-full overflow-hidden flex">
                  <div 
                    className="h-full bg-emerald-600" 
                    style={{ width: `${Math.min(item.percentOfTotal, 100)}%` }} 
                    title={`Paid Out: EGP ${item.actual.toLocaleString()} (${item.percentOfTotal}% of budget)`}
                  />
                  <div 
                    className="h-full bg-blue-600" 
                    style={{ width: `${Math.min(item.committedPercentOfTotal, Math.max(0, 100 - item.percentOfTotal))}%` }} 
                    title={`Open POs: EGP ${item.unpaidCommitted.toLocaleString()} (${item.committedPercentOfTotal}% of budget)`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#E2E8F0] text-[11px] text-[#64748B] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded bg-emerald-600 inline-block" />
              <span>Paid Out</span>
              <span className="w-2 h-2 rounded bg-blue-600 inline-block ml-2" />
              <span>Committed PO</span>
            </div>
            <span className="text-[#64748B]">Currency: EGP</span>
          </div>
        </div>

      </div>

      {/* Expense Records Ledger Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
        
        {/* Table Toolbar */}
        <div className="p-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#D99A24]" />
            <h3 className="font-bold text-sm text-[#102653]">Project Expense & Voucher Ledger</h3>
            <span className="text-xs bg-white text-[#102653] border border-[#CBD5E1] font-mono px-2 py-0.5 rounded-full">
              {filteredExpenses.length} Records
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-white border border-[#CBD5E1] text-[#102653] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Categories</option>
              <option value="Software & Cloud Infrastructure">Software & Cloud</option>
              <option value="Technical Personnel & Development">Personnel & Dev</option>
              <option value="Content Development & Curriculum">Content & Curriculum</option>
              <option value="Lab Equipment & Campus Facilities">Lab Equipment</option>
              <option value="Marketing, Training & Events">Marketing & Events</option>
              <option value="Quality Audits & Contingency">Audits & Contingency</option>
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-white border border-[#CBD5E1] text-[#102653] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Committed">Committed</option>
              <option value="Approved">Approved</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#243247]">
            <thead className="bg-[#EAF0F7]/70 text-[#102653] uppercase font-semibold text-[10px] tracking-wider border-b border-[#E2E8F0]">
              <tr>
                <th className="py-3 px-3.5">Voucher ID</th>
                <th className="py-3 px-2">WBS</th>
                <th className="py-3 px-3 min-w-[200px]">Description & Vendor</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Invoice / PO</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3 text-right">Actual (EGP)</th>
                <th className="py-3 px-3 text-right">Committed (EGP)</th>
                <th className="py-3 px-3">Status</th>
                {currentRole === 'project_manager' && <th className="py-3 px-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredExpenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-[#EAF0F7]/50 transition-colors">
                  <td className="py-3 px-3.5 font-mono font-bold text-[#102653]">
                    {exp.id}
                  </td>
                  <td className="py-3 px-2 font-mono text-[#64748B]">
                    {exp.wbsPackage}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-[#102653]">{exp.description}</div>
                    <div className="text-[10px] text-[#64748B] mt-0.5">{exp.vendor}</div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-[#EAF0F7] border border-[#CBD5E1] text-[10px] text-[#102653]">
                      {exp.category}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-[#243247]">
                    {exp.invoiceNumber}
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-[#243247]">
                    {exp.paymentDate}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700">
                    {exp.actualAmount > 0 ? `EGP ${exp.actualAmount.toLocaleString()}` : '—'}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[#B07A14] font-semibold">
                    EGP {exp.committedAmount.toLocaleString()}
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                      exp.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      exp.status === 'Committed' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                      exp.status === 'Approved' ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}>
                      {exp.status}
                    </span>
                  </td>
                  {currentRole === 'project_manager' && (
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onEditExpense(exp)}
                          className="p-1 rounded bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#E2E8F0] text-[#243247] hover:text-[#102653]"
                          title="Edit Expense"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setExpenseToDelete(exp.id)}
                          className="p-1 rounded bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700"
                          title="Delete Expense"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* Delete Confirmation Modal */}
      {expenseToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-sm w-full p-5 text-[#243247] shadow-2xl">
            <div className="flex items-center gap-2 text-rose-700 mb-2">
              <Trash2 className="w-5 h-5" />
              <h3 className="font-bold text-base">Delete Expense {expenseToDelete}?</h3>
            </div>
            <p className="text-xs text-[#64748B] mb-4">
              Are you sure you want to remove this financial voucher from the project budget ledger?
            </p>
            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setExpenseToDelete(null)}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-[#243247] hover:bg-[#F4F6F9]"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteExpense}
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

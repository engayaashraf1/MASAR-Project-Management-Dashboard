import { RiskLevel } from '../types';

export interface RiskClassificationStyle {
  level: RiskLevel;
  label: string;
  colorName: 'Green' | 'Yellow' | 'Orange' | 'Red';
  hex: string;
  matrixCellClass: string;
  matrixBadgeClass: string;
  registerBadgeClass: string;
}

/**
 * Classifies a 5x5 risk score (Probability * Impact, 1..25) into four levels:
 * - 1–4:   Low (Green)
 * - 5–9:   Moderate (Yellow)
 * - 10–14: High (Orange)
 * - 15–25: Critical (Red)
 */
export function classifyRiskLevel(score: number): RiskLevel {
  if (score >= 15) return 'Critical';
  if (score >= 10) return 'High';
  if (score >= 5) return 'Moderate';
  return 'Low';
}

export function getRiskClassificationStyle(score: number): RiskClassificationStyle {
  if (score >= 15) {
    return {
      level: 'Critical',
      label: 'Critical',
      colorName: 'Red',
      hex: '#DC2626',
      matrixCellClass: 'bg-[#DC2626] border-[#FCA5A5]/70 text-white',
      matrixBadgeClass: 'bg-[#102653]/90 text-white border border-white/30',
      registerBadgeClass: 'bg-[#DC2626] text-white border border-[#FCA5A5]/60',
    };
  }
  if (score >= 10) {
    return {
      level: 'High',
      label: 'High',
      colorName: 'Orange',
      hex: '#EA580C',
      matrixCellClass: 'bg-[#EA580C] border-[#FDBA74]/75 text-white',
      matrixBadgeClass: 'bg-[#102653]/90 text-white border border-white/30',
      registerBadgeClass: 'bg-[#EA580C] text-white border border-[#FDBA74]/70',
    };
  }
  if (score >= 5) {
    return {
      level: 'Moderate',
      label: 'Moderate',
      colorName: 'Yellow',
      hex: '#FACC15',
      matrixCellClass: 'bg-[#FACC15] border-[#FEF08A]/85 text-slate-950',
      matrixBadgeClass: 'bg-[#102653] text-white border border-slate-900/40',
      registerBadgeClass: 'bg-[#FACC15] text-slate-950 border border-[#FEF08A]/80',
    };
  }
  return {
    level: 'Low',
    label: 'Low',
    colorName: 'Green',
    hex: '#16A34A',
    matrixCellClass: 'bg-[#16A34A] border-[#86EFAC]/70 text-white',
    matrixBadgeClass: 'bg-[#102653]/90 text-white border border-white/30',
    registerBadgeClass: 'bg-[#16A34A] text-white border border-[#86EFAC]/60',
  };
}

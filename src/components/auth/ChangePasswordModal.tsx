import React, { useState } from 'react';
import { ShieldCheck, Lock, AlertTriangle, Eye, EyeOff, Check, X } from 'lucide-react';
import { useProject } from '../../context/ProjectContext';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  isMandatory?: boolean; // If true, cannot dismiss until password is changed
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  isOpen,
  onClose,
  isMandatory = false,
}) => {
  const { currentUser, changePassword } = useProject();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    // Complexity checks: must have uppercase, lowercase, and number or special char
    const hasUpper = /[A-Z]/.test(newPassword);
    const hasLower = /[a-z]/.test(newPassword);
    const hasDigitOrSpecial = /[0-9!@#$%^&*]/.test(newPassword);

    if (!hasUpper || !hasLower || !hasDigitOrSpecial) {
      setError('Password must contain at least one uppercase letter, one lowercase letter, and one number or special character.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await changePassword(currentUser.id, newPassword, isMandatory ? undefined : currentPassword);
      if (!res.success) {
        setError(res.error || 'Failed to update password.');
      } else {
        onClose();
      }
    } catch {
      setError('An unexpected error occurred while updating password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-md w-full p-6 text-[#243247] shadow-2xl relative">
        
        {!isMandatory && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-[#EAF0F7] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-[#D99A24]/40 flex items-center justify-center text-[#D99A24]">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-[#102653]">
              {isMandatory ? 'Set Your Personal Password' : 'Change Account Password'}
            </h3>
            <p className="text-xs text-[#64748B]">
              Account: <strong className="text-[#102653]">@{currentUser.username}</strong> ({currentUser.name})
            </p>
          </div>
        </div>

        {isMandatory && (
          <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-[#D99A24]/40 text-amber-900 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#D99A24]" />
            <div>
              <strong>Password Update Required:</strong> Please set a personal password to continue.
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          
          {!isMandatory && (
            <div>
              <label className="block text-[#243247] font-semibold mb-1">
                Current Password <span className="text-rose-600">*</span>
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#243247] text-xs placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#D99A24]"
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[#243247] font-semibold">
                New Secure Password <span className="text-rose-600">*</span>
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[11px] text-[#64748B] hover:text-[#102653] flex items-center gap-1 font-medium"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showPassword ? 'Hide' : 'Show'}</span>
              </button>
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 characters (upper, lower, digits/symbols)"
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#243247] text-xs placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#D99A24]"
            />
          </div>

          <div>
            <label className="block text-[#243247] font-semibold mb-1">
              Confirm New Password <span className="text-rose-600">*</span>
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Retype your new password"
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#243247] text-xs placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#D99A24]"
            />
          </div>

          <div className="p-2.5 rounded-lg bg-[#EAF0F7] border border-[#CBD5E1] text-[11px] text-[#64748B] space-y-1">
            <span className="font-semibold text-[#102653] block">Password Requirements:</span>
            <div className="flex items-center gap-1.5">
              <Check className={`w-3 h-3 ${newPassword.length >= 8 ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span>At least 8 characters long</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Check className={`w-3 h-3 ${/[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword) ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span>Uppercase & lowercase letters</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Check className={`w-3 h-3 ${/[0-9!@#$%^&*]/.test(newPassword) ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span>At least one number or special symbol</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            {!isMandatory && (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-[#E2E8F0] text-[#243247] hover:bg-[#F4F6F9] transition-colors font-medium"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save New Password'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

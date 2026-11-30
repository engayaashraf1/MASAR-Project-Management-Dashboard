import React, { useState } from 'react';
import { 
  UserPlus, 
  X, 
  ShieldCheck, 
  KeyRound, 
  Mail, 
  User, 
  Building, 
  Briefcase, 
  Clock, 
  AlertTriangle, 
  Check, 
  Copy,
  Sparkles
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import { UserRole } from '../../types';
import { generateSecureTempPassword } from '../../services/authService';

interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddMemberModal: React.FC<AddMemberModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { addTeamMember, teamMembers } = useProject();

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [primaryResponsibility, setPrimaryResponsibility] = useState('');
  const [department, setDepartment] = useState('Career Hub Operations');
  const [systemRole, setSystemRole] = useState<UserRole>('team_member');
  const [capacityHours, setCapacityHours] = useState(40);
  const [tempPassword, setTempPassword] = useState(generateSecureTempPassword());
  
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdResult, setCreatedResult] = useState<{
    name: string;
    username: string;
    tempPassword: string;
    systemRole: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Auto-generate username suggestion from name
  const handleNameChange = (val: string) => {
    setName(val);
    if (!username || username === name.toLowerCase().replace(/[^a-z0-9]/g, '.')) {
      const suggested = val.trim().toLowerCase().replace(/\s+/g, '.').replace(/[^a-z0-9.]/g, '');
      setUsername(suggested);
      if (!email || email.includes('@masar-hub.edu.eg')) {
        setEmail(suggested ? `${suggested}@masar-hub.edu.eg` : '');
      }
    }
  };

  const handleRegeneratePassword = () => {
    setTempPassword(generateSecureTempPassword());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await addTeamMember({
        name: name.trim(),
        username: username.trim().toLowerCase(),
        email: email.trim().toLowerCase(),
        role: role.trim() || primaryResponsibility.trim(),
        primaryResponsibility: primaryResponsibility.trim(),
        department: department.trim(),
        systemRole,
        tempPassword,
        capacityHoursPerWeek: capacityHours,
      });

      if (!res.success) {
        setError(res.error || 'Failed to create member account.');
      } else {
        setCreatedResult({
          name: name.trim(),
          username: username.trim().toLowerCase(),
          tempPassword: res.tempPassword || tempPassword,
          systemRole,
        });
      }
    } catch {
      setError('An error occurred during account creation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCredentials = () => {
    if (!createdResult) return;
    const text = `MASAR Hub Account Credentials:\nName: ${createdResult.name}\nUsername: ${createdResult.username}\nTemporary Password: ${createdResult.tempPassword}\nSystem Role: ${createdResult.systemRole === 'project_manager' ? 'Project Manager' : 'Team Member'}\nPortal URL: https://masar-hub.ainshams.edu.eg\n(You will be prompted to change your password on first login).`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleFinish = () => {
    setCreatedResult(null);
    setName('');
    setUsername('');
    setEmail('');
    setRole('');
    setPrimaryResponsibility('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-lg w-full p-6 text-[#243247] shadow-2xl relative">
        
        <button
          onClick={createdResult ? handleFinish : onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-[#F4F6F9] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Title */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-[#D99A24]">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-[#102653]">Add New Team Member & Account</h3>
            <p className="text-xs text-[#64748B]">
              Create team account and assign primary role.
            </p>
          </div>
        </div>

        {/* Success Confirmation View */}
        {createdResult ? (
          <div className="space-y-4 py-2">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-emerald-700">
                <Check className="w-4 h-4" />
                <span>Account Created Successfully!</span>
              </div>
              <p className="text-[#243247] text-xs leading-relaxed">
                Account is now active. Share these initial credentials with the team member:
              </p>
            </div>

            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-4 text-xs font-mono space-y-2">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Full Name:</span>
                <span className="text-[#102653] font-bold">{createdResult.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Username:</span>
                <span className="text-[#B07A14] font-bold">@{createdResult.username}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Temporary Password:</span>
                <span className="text-emerald-700 font-bold">{createdResult.tempPassword}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">System Role:</span>
                <span className="text-blue-700 font-bold">
                  {createdResult.systemRole === 'project_manager' ? 'Project Manager' : 'Team Member'}
                </span>
              </div>
              <div className="pt-2 border-t border-[#E2E8F0] text-[11px] text-[#64748B] font-sans italic">
                * User will be required to change this temporary password upon first login.
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={handleCopyCredentials}
                className="px-3.5 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-[#64748B]" />}
                <span>{copied ? 'Credentials Copied!' : 'Copy Credentials'}</span>
              </button>

              <button
                type="button"
                onClick={handleFinish}
                className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold text-xs cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Input Form */
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#243247] font-semibold mb-1">
                  Full Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tamer Nabil"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] text-xs"
                />
              </div>

              <div>
                <label className="block text-[#243247] font-semibold mb-1">
                  Unique Username <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. tamer.nabil"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#102653] font-mono font-semibold placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#243247] font-semibold mb-1">
                  Official Email <span className="text-rose-600">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="tamer.nabil@masar-hub.edu.eg"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] text-xs"
                />
              </div>

              <div>
                <label className="block text-[#243247] font-semibold mb-1">
                  Department / Unit
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Career Coaching & Events"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#243247] font-semibold mb-1">
                Primary Responsibility / Lead Area <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Student Onboarding & Career Coaching Lead"
                value={primaryResponsibility}
                onChange={(e) => setPrimaryResponsibility(e.target.value)}
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] text-xs"
              />
              <span className="text-[10px] text-[#64748B] mt-1 block">
                Primary coordination domain (tasks can still be cross-assigned across all milestones).
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#243247] font-semibold mb-1">
                  System Role <span className="text-rose-600">*</span>
                </label>
                <select
                  value={systemRole}
                  onChange={(e) => setSystemRole(e.target.value as UserRole)}
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24] text-xs font-semibold"
                >
                  <option value="team_member">Team Member (Task execution)</option>
                  <option value="project_manager">Project Manager (Full admin)</option>
                </select>
              </div>

              <div>
                <label className="block text-[#243247] font-semibold mb-1">
                  Weekly Capacity (Hours)
                </label>
                <input
                  type="number"
                  min="10"
                  max="60"
                  value={capacityHours}
                  onChange={(e) => setCapacityHours(Number(e.target.value))}
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24] text-xs font-mono"
                />
              </div>
            </div>

            {/* Generated Temporary Password Box */}
            <div className="p-3 bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[#243247] font-semibold flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[#D99A24]" />
                  Initial Temporary Password
                </span>
                <button
                  type="button"
                  onClick={handleRegeneratePassword}
                  className="text-[11px] font-semibold text-[#B07A14] hover:underline cursor-pointer"
                >
                  Regenerate
                </button>
              </div>
              <input
                type="text"
                readOnly
                value={tempPassword}
                className="w-full bg-white border border-[#CBD5E1] rounded-lg px-3 py-1.5 font-mono font-semibold text-emerald-700 text-xs select-all"
              />
              <span className="text-[10px] text-[#64748B] block">
                User will be prompted to replace this temporary password on their first login.
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#F4F6F9] border border-[#E2E8F0] text-[#243247] hover:bg-[#EAF0F7] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold transition-all disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? 'Creating Account...' : 'Create Member Account'}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};

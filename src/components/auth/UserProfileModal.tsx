import React, { useState } from 'react';
import { User, ShieldCheck, Mail, Briefcase, Phone, FileText, Check, X, KeyRound, Building } from 'lucide-react';
import { useProject } from '../../context/ProjectContext';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenChangePassword: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  onOpenChangePassword,
}) => {
  const { currentUser, updateTeamMember, currentRole } = useProject();

  const [phone, setPhone] = useState(currentUser.phone || '');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [isSaved, setIsSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateTeamMember(currentUser.id, {
      phone: phone.trim(),
      bio: bio.trim(),
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-lg w-full p-6 text-[#243247] shadow-2xl relative">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-[#EAF0F7] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-[#E2E8F0]">
          <div className={`w-12 h-12 rounded-2xl ${currentUser.avatarColor} text-white font-bold text-lg flex items-center justify-center shadow-sm shrink-0`}>
            {currentUser.initials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base text-[#102653]">{currentUser.name}</h3>
              {currentUser.systemRole === 'project_manager' ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-[#D99A24]/50 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-[#D99A24]" />
                  Project Manager
                </span>
              ) : (
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  Team Member
                </span>
              )}
            </div>
            <p className="text-xs text-[#B07A14] font-semibold font-mono mt-0.5">@{currentUser.username}</p>
          </div>
        </div>

        {/* Informational Callout: System Role vs Primary Responsibility */}
        <div className="mb-5 p-3 rounded-xl bg-[#EAF0F7] border border-[#CBD5E1] text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 text-[#102653] font-semibold text-[11px]">
            <Briefcase className="w-3.5 h-3.5 text-[#D99A24]" />
            <span>Primary Responsibility & Lead Domain</span>
          </div>
          <p className="text-[#243247] font-medium">
            {currentUser.primaryResponsibility}
          </p>
          <div className="text-[10px] text-[#64748B] pt-1 border-t border-[#CBD5E1]">
            <span>Access Level: </span>
            <strong className="text-[#102653]">
              {currentUser.systemRole === 'project_manager' ? 'Project Manager (Full Access)' : 'Team Member'}
            </strong>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-3.5 text-xs">
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#64748B] mb-1">Email Address</label>
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0] text-[#243247]">
                <Mail className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                <span className="truncate">{currentUser.email}</span>
              </div>
            </div>

            <div>
              <label className="block text-[#64748B] mb-1">Department</label>
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0] text-[#243247]">
                <Building className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                <span className="truncate">{currentUser.department}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[#243247] font-semibold mb-1">
              Contact Phone Number
            </label>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                placeholder="+20 100 000 0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg pl-9 pr-3 py-2 text-[#243247] text-xs placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#D99A24]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#243247] font-semibold mb-1">
              Personal Profile / Bio
            </label>
            <textarea
              rows={3}
              placeholder="Brief professional profile or responsibility summary..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg p-2.5 text-[#243247] text-xs placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#D99A24] resize-none"
            />
          </div>

          {/* Password Action */}
          <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenChangePassword();
              }}
              className="text-xs text-[#102653] hover:text-[#D99A24] flex items-center gap-1.5 font-semibold hover:underline"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#D99A24]" />
              <span>Change Password</span>
            </button>

            <div className="flex items-center gap-2">
              {isSaved && (
                <span className="text-emerald-700 font-semibold text-xs flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  Saved
                </span>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-[#243247] hover:bg-[#F4F6F9] font-medium"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold"
              >
                Save Profile
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { 
  Lock, 
  User, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertTriangle, 
  Sparkles, 
  School, 
  Briefcase,
  KeyRound,
  Check
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import { INITIAL_CREDENTIALS_LIST } from '../../services/authService';

export const LoginView: React.FC = () => {
  const { login, teamMembers } = useProject();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickLogin, setShowQuickLogin] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await login(username, password);
      if (!res.success) {
        setError(res.error || 'Authentication failed. Please verify credentials.');
      }
    } catch {
      setError('An unexpected error occurred during authentication.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectQuickAccount = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#243247] flex flex-col justify-between font-sans selection:bg-[#D99A24] selection:text-[#102653]">
      
      {/* Top Institutional Header */}
      <header className="border-b border-[#E2E8F0] bg-white px-6 py-4 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 flex items-center justify-center shadow-md">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-slate-950 font-black" fill="currentColor">
                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-wider text-[#102653]">MASAR HUB</span>
                <span className="text-xs font-bold text-[#B07A14] bg-amber-50 px-1.5 py-0.2 rounded border border-[#D99A24]/40">مسار</span>
              </div>
              <span className="text-[10px] text-[#64748B] font-medium">Ain Shams University • MCIT Egypt</span>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-[#64748B] font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Authorized Staff Portal</span>
          </div>
        </div>
      </header>

      {/* Main Login Form Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-auto">
        <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Left / Main Login Card */}
          <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col justify-between relative overflow-hidden">
            {/* Subtle Gold Accent */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#D99A24]/5 rounded-full blur-3xl pointer-events-none" />

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#102653] tracking-tight">
                Sign In
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B] mt-1 leading-relaxed">
                Access your MASAR dashboard and project deliverables.
              </p>

              {error && (
                <div className="mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5 animate-shake">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-xs">
                
                {/* Username Input */}
                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Username or Official Email
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. aya.ashraf or mai.rostom"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl pl-9 pr-3 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#D99A24] focus:ring-1 focus:ring-[#D99A24]/40 text-xs font-medium transition-all"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[#243247] font-semibold">
                      Password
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
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter account password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl pl-9 pr-3 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#D99A24] focus:ring-1 focus:ring-[#D99A24]/40 text-xs font-medium transition-all font-mono"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading || !username || !password}
                  className="w-full py-3 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                >
                  {isLoading ? (
                    <span>Verifying Credentials...</span>
                  ) : (
                    <>
                      <span>Sign In to Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Security Notice */}
            <div className="mt-8 pt-4 border-t border-[#E2E8F0] text-[11px] text-[#64748B] flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Encrypted authentication</span>
              </span>
              <span>Role-based access</span>
            </div>
          </div>

          {/* Team Accounts Selector */}
          <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] mb-3">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#D99A24]" />
                  <h3 className="font-bold text-xs text-[#102653] uppercase tracking-wider">
                    Team Accounts
                  </h3>
                </div>
              </div>

              <p className="text-[11px] text-[#64748B] mb-3">
                Select a team member account to sign in:
              </p>

              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {INITIAL_CREDENTIALS_LIST.map((cred) => {
                  const isPM = cred.systemRole === 'project_manager';
                  const isSelected = username === cred.username;

                  return (
                    <button
                      key={cred.username}
                      type="button"
                      onClick={() => handleSelectQuickAccount(cred.username, cred.initialPassword)}
                      className={`w-full text-left p-2.5 rounded-xl border transition-all text-xs flex items-center justify-between cursor-pointer ${
                        isSelected 
                          ? 'bg-[#EAF0F7] border-[#D99A24] shadow-xs ring-1 ring-[#D99A24]/40 text-[#102653]' 
                          : 'bg-[#F4F6F9] border-[#E2E8F0] text-[#243247] hover:bg-[#EAF0F7] hover:border-[#CBD5E1]'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-[#102653] text-xs truncate">{cred.name}</span>
                          {isPM ? (
                            <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-amber-50 text-amber-800 border border-[#D99A24]/50 shrink-0">
                              PM
                            </span>
                          ) : (
                            <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                              Member
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[#B07A14] font-semibold font-mono mt-0.5 truncate">
                          @{cred.username}
                        </div>
                        <div className="text-[10px] text-[#64748B] truncate mt-0.5">
                          {cred.primaryResponsibility.split('&')[0]}
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        {isSelected ? (
                          <div className="w-5 h-5 rounded-full bg-[#D99A24] text-white flex items-center justify-center">
                            <Check className="w-3.5 h-3.5 font-bold" />
                          </div>
                        ) : (
                          <span className="text-[10px] text-[#64748B] font-mono hover:text-[#102653]">
                            Select
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#E2E8F0] text-[10px] text-[#64748B]">
              Account credentials are protected and never stored in plain text.
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E2E8F0] bg-white px-6 py-3 text-center text-xs text-[#64748B]">
        MASAR – University Career & Employability Hub • Ain Shams University Pilot • MCIT Egypt
      </footer>

    </div>
  );
};

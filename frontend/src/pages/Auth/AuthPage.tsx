import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { Cpu, ArrowRight, ShieldCheck, CheckCircle2, User } from 'lucide-react';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setUserRole } = useApp();

  const initialRole = (searchParams.get('role') as UserRole) || 'builder';
  const [role, setRole] = useState<UserRole>(initialRole);
  const [email, setEmail] = useState('demo.builder@tractionlab.internal');
  const [name, setName] = useState('Alex Rivera');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUserRole(role);
    if (role === 'buyer') {
      navigate('/marketplace');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1A18] flex flex-col justify-center items-center p-6 relative">
      {/* Ambient glow */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-[#C59341]/10 blur-[120px] pointer-events-none" />

      <div className="max-w-md w-full p-8 md:p-10 rounded-[28px] border border-[#E8DFC8] bg-white shadow-gallery-elevated relative z-10">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[#FAF5ED] border border-[#E8DFC8] flex items-center justify-center shadow-sm">
              <Cpu className="w-4 h-4 text-[#C59341]" />
            </div>
            <span className="font-display font-bold text-[#1C1A18] tracking-tight">Traction<span className="text-[#C59341]">Lab</span></span>
          </Link>
          <h1 className="font-serif italic text-3xl font-normal text-[#1C1A18] tracking-tight">
            Sign In to Workspace
          </h1>
          <p className="text-[#5C554B] text-xs mt-1 font-light">
            Isolated authentication adapter for interactive verification.
          </p>
        </div>

        {/* Role Toggle */}
        <div className="p-1 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8] flex mb-6 text-xs">
          <button
            type="button"
            onClick={() => setRole('builder')}
            className={`flex-1 py-2 rounded-lg font-medium transition-all ${
              role === 'builder'
                ? 'bg-[#1C1A18] text-[#FAF7F2] font-semibold shadow-sm'
                : 'text-[#7D756C] hover:text-[#1C1A18]'
            }`}
          >
            I am a Builder
          </button>
          <button
            type="button"
            onClick={() => setRole('buyer')}
            className={`flex-1 py-2 rounded-lg font-medium transition-all ${
              role === 'buyer'
                ? 'bg-[#1C1A18] text-[#FAF7F2] font-semibold shadow-sm'
                : 'text-[#7D756C] hover:text-[#1C1A18]'
            }`}
          >
            I am an Acquirer
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
          <div>
            <label className="text-[#7D756C] block mb-1 font-semibold">FULL NAME</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="gallery-input w-full p-2.5 rounded-xl"
            />
          </div>

          <div>
            <label className="text-[#7D756C] block mb-1 font-semibold">WORK EMAIL</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="gallery-input w-full p-2.5 rounded-xl"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="btn-gold w-full py-3.5 rounded-full text-xs font-semibold flex items-center justify-center gap-2 shadow-gallery-sm"
            >
              <span>Continue as {role === 'builder' ? 'Builder' : 'Buyer'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

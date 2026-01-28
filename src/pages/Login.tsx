import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import { ShieldCheck, Flower2} from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await signInWithEmailAndPassword(auth, email, password);
      onLogin(); // Redirect to Admin Dashboard on success
    } catch (err: any) {
      setError("Verification failed. Please check your credentials.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-32 animate-in zoom-in-95 duration-1000">
      <div className="bg-white p-16 rounded-[4rem] border border-slate-100 shadow-3xl text-center space-y-12 relative overflow-hidden">
        {/* Decorative Background Floral Element */}
        <div className="absolute -top-20 -left-20 opacity-5 text-indigo-600 rotate-12">
            <Flower2 size={200} />
        </div>

        <div className="relative z-10">
           <div className="w-24 h-24 bg-slate-950 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 rotate-12 shadow-2xl">
              <ShieldCheck className="text-white" size={48} />
           </div>
           <h2 className="text-4xl font-black uppercase italic tracking-tighter">Auth Required</h2>
           <p className="text-[9px] font-bold uppercase tracking-[0.4em] text-slate-300 mt-6 leading-relaxed">
             System Identity Verification Required for <br />Private Registry Control.
           </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10 text-left">
           <div className="space-y-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Registry Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="facilitator@protocol.bloom" 
                className="w-full px-8 py-5 bg-slate-50 border-none rounded-[1.5rem] font-bold focus:ring-2 focus:ring-indigo-100 outline-none transition-all" 
                required 
              />
           </div>
           <div className="space-y-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Secure Passkey</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" 
                className="w-full px-8 py-5 bg-slate-50 border-none rounded-[1.5rem] font-bold focus:ring-2 focus:ring-indigo-100 outline-none transition-all" 
                required 
              />
           </div>

           {error && (
             <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest text-center">
               {error}
             </p>
           )}

           <button 
             type="submit" 
             disabled={loading}
             className="w-full h-20 bg-indigo-600 text-white rounded-full uppercase tracking-widest font-black italic shadow-xl hover:bg-indigo-700 transition-all disabled:opacity-50"
           >
             {loading ? 'Verifying...' : 'Initialize Access'}
           </button>
        </form>
      </div>
    </div>
  );
}
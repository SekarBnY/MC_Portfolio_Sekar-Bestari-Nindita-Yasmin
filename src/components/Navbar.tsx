import { type User } from 'firebase/auth';
import { Flower2, ShieldCheck, LogIn} from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  user: User | null;
}

export default function Navbar({ currentPage, setCurrentPage, user }: NavbarProps) {
  const isAdmin = user && !user.isAnonymous;

  return (
    <nav className="sticky top-0 z-50 bg-[#FCFBFA]/80 backdrop-blur-xl border-b border-slate-100 px-8 py-5">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo */}
        <div 
          className="flex items-center gap-4 cursor-pointer group" 
          onClick={() => setCurrentPage('overview')}
        >
          <div className="relative">
            <div className="w-10 h-10 rounded-full border border-dashed border-indigo-200 group-hover:rotate-90 transition-transform duration-700"></div>
            <Flower2 className="absolute inset-0 m-auto text-indigo-600" size={18} />
          </div>
          <div className="hidden sm:block">
            <span className="block font-black uppercase tracking-[0.2em] text-[10px] text-slate-900 leading-none">Moderator</span>
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Protocol & Bloom</span>
          </div>
        </div>

        {/* Links */}
        <div className="flex items-center gap-10">
          <div className="hidden md:flex gap-8">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'profile', label: 'Profile' },
              { id: 'archive', label: 'Archive' }
            ].map(page => (
              <button 
                key={page.id}
                onClick={() => setCurrentPage(page.id)}
                className={`text-[10px] font-black uppercase tracking-[0.3em] transition-all relative py-2 ${
                  currentPage === page.id ? 'text-indigo-600' : 'text-slate-400 hover:text-indigo-900'
                }`}
              >
                {page.label}
                {currentPage === page.id && (
                  <div className="absolute -bottom-1 left-0 w-full h-0.5 bg-indigo-600 rounded-full"></div>
                )}
              </button>
            ))}
          </div>
          
          {/* Admin / Login Button */}
          {isAdmin ? (
            <button 
              onClick={() => setCurrentPage('admin')} 
              className={`p-2 rounded-full transition-all ${
                currentPage === 'admin' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-300 hover:text-indigo-600'
              }`}
            >
              <ShieldCheck size={20} />
            </button>
          ) : (
            <button 
              onClick={() => setCurrentPage('login')} 
              className="text-slate-300 hover:text-indigo-600 transition-colors"
            >
              <LogIn size={20} />
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
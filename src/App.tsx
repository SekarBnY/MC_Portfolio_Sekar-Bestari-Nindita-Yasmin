import { useState, useEffect } from 'react';
import { onAuthStateChanged, signInAnonymously, signInWithCustomToken, type User } from 'firebase/auth';
import { collection, onSnapshot } from 'firebase/firestore';
import { auth, db, appId, type EventEntry } from './firebase';

// Components
import Navbar from './components/Navbar';
import Overview from './pages/Overview';
import Archive from './pages/Archive';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<EventEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('overview');

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof (window as any).__initial_auth_token !== 'undefined' && (window as any).__initial_auth_token) {
          await signInWithCustomToken(auth, (window as any).__initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) { console.error("Auth error:", err); }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const eventsRef = collection(db, 'artifacts', appId, 'public', 'data', 'events');
    const unsubscribe = onSnapshot(eventsRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      } as EventEntry));
      
      // Sort events by date descending
      setEvents(data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    }, (err) => {
      console.error("Firestore snapshot error:", err);
    });
    return () => unsubscribe();
  }, [user]);

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-white text-[10px] font-black uppercase tracking-[0.4em] text-slate-300">
      Synchronizing...
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FCFBFA] text-slate-900 font-sans selection:bg-indigo-600 selection:text-white">
      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} user={user} />
      
      <main className="max-w-7xl mx-auto px-8 py-12 relative z-10">
        {currentPage === 'overview' && (
          <Overview events={events.filter(e => e.visibility === 'public')} />
        )}
        
        {currentPage === 'profile' && (
          <Profile events={events} />
        )}
        
        {currentPage === 'archive' && (
          <Archive events={events.filter(e => e.visibility === 'public')} />
        )}
        
        {currentPage === 'admin' && (
          <AdminDashboard events={events} />
        )}
        
        {currentPage === 'login' && (
          <Login onLogin={() => setCurrentPage('admin')} />
        )}
      </main>
    </div>
  );
}
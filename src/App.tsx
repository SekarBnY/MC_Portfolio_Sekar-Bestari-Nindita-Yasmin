import { useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInAnonymously, 
  signInWithCustomToken, 
  type User
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  onSnapshot, 
  serverTimestamp 
} from 'firebase/firestore';
import { X, Loader2, Edit } from 'lucide-react';

// --- Imports from our local firebase.ts (The Canvas code) ---
// Note: We import the shared appId and types from there
import { auth, db, appId, type EventEntry } from './firebase';

// Sub-components
import Navbar from './components/Navbar';
import Overview from './pages/Overview';
import Archive from './pages/Archive';
import Profile from './pages/Profile';
import Login from './pages/Login';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<EventEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('overview'); 
  const [editingEvent, setEditingEvent] = useState<EventEntry | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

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
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    // We use the appId exported from firebase.ts
    const eventsRef = collection(db, 'artifacts', appId, 'public', 'data', 'events');
    const unsubscribe = onSnapshot(eventsRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as EventEntry));
      setEvents(data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    });
    return () => unsubscribe();
  }, [user]);

  const handleSaveEvent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    const formData = new FormData(e.currentTarget);
    
    const eventData = {
      title: formData.get('title') as string,
      organizer: formData.get('organizer') as string,
      eventType: formData.get('eventType') as any,
      role: formData.get('role') as any,
      tone: formData.get('tone') as any,
      date: formData.get('date') as string,
      description: formData.get('description') as string,
      audienceCount: Number(formData.get('audienceCount')) || 0,
      featured: formData.get('featured') === 'on',
      visibility: formData.get('visibility') as any,
      media: { coverImage: '', gallery: [], videoLinks: [] },
      updatedAt: serverTimestamp(),
    };

    try {
      const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'events');
      if (editingEvent?.id) {
        await updateDoc(doc(colRef, editingEvent.id), eventData);
      } else {
        await addDoc(colRef, { ...eventData, createdAt: serverTimestamp() });
      }
      setIsModalOpen(false);
      setEditingEvent(null);
    } catch (err) { console.error("Save error:", err); }
    finally { setIsSaving(false); }
  };

  if (loading) return (
    <div className="min-h-screen bg-white flex items-center justify-center font-black uppercase tracking-[0.4em] text-slate-300">
      Synchronizing...
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FCFBFA] text-slate-900 font-sans selection:bg-indigo-600 selection:text-white">
      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} user={user} />

      <main className="max-w-7xl mx-auto px-8 py-12 relative z-10">
        {currentPage === 'overview' && <Overview events={events.filter(e => e.visibility === 'public')} />}
        {currentPage === 'profile' && <Profile events={events} />}
        {currentPage === 'archive' && <Archive events={events.filter(e => e.visibility === 'public')} />}
        {currentPage === 'login' && <Login onLogin={() => setCurrentPage('admin')} />}
        
        {currentPage === 'admin' && (
           <div className="space-y-12 py-12 text-left">
              <div className="flex justify-between items-center border-b border-slate-100 pb-8 text-left">
                 <h1 className="text-4xl font-black italic uppercase tracking-tighter">Registry Control</h1>
                 <button 
                   onClick={() => { setEditingEvent(null); setIsModalOpen(true); }}
                   className="px-8 py-4 bg-indigo-600 text-white rounded-full font-bold uppercase text-[10px] tracking-widest shadow-xl hover:bg-indigo-700 transition-all"
                 >
                   + New Record
                 </button>
              </div>
              <div className="grid gap-4">
                 {events.map(event => (
                   <div key={event.id} className="bg-white border border-slate-100 p-6 rounded-[2rem] flex items-center justify-between shadow-sm">
                      <div className="text-left">
                         <h3 className="font-black uppercase italic text-xl">{event.title}</h3>
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                           {event.organizer} • {event.audienceCount?.toLocaleString() || 0} Audience
                         </p>
                      </div>
                      <button onClick={() => { setEditingEvent(event); setIsModalOpen(true); }} className="p-4 rounded-xl border border-slate-50 text-slate-400 hover:text-indigo-600 transition-all">
                        <Edit size={18}/>
                      </button>
                   </div>
                 ))}
              </div>
           </div>
        )}
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in">
          <div className="bg-white rounded-[3rem] w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl relative text-left">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-10 right-10 text-slate-300 hover:text-slate-950 transition-colors"><X size={24} /></button>
            <form onSubmit={handleSaveEvent} className="p-16 space-y-12">
               <h2 className="text-5xl font-black italic uppercase tracking-tighter">Engagement Log</h2>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-10 text-left">
                 <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Event Title</label>
                    <input name="title" defaultValue={editingEvent?.title} className="w-full px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] font-bold outline-none" required />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Organizing Body</label>
                    <input name="organizer" defaultValue={editingEvent?.organizer} className="w-full px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] font-bold outline-none" required />
                 </div>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <select name="eventType" defaultValue={editingEvent?.eventType} className="w-full px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] font-bold"><option value="academic">Academic</option><option value="professional">Professional</option><option value="social">Social</option></select>
                <select name="role" defaultValue={editingEvent?.role} className="w-full px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] font-bold"><option value="Moderator">Moderator</option><option value="MC">MC</option></select>
                <select name="tone" defaultValue={editingEvent?.tone} className="w-full px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] font-bold"><option value="formal">Formal</option><option value="semi-formal">Semi-formal</option><option value="fun">Fun</option></select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-2">
                   <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Audience Count</label>
                   <input name="audienceCount" type="number" defaultValue={editingEvent?.audienceCount} placeholder="e.g. 500" className="w-full px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] font-bold" />
                </div>
                <div className="space-y-2">
                   <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Execution Date</label>
                   <input name="date" type="date" defaultValue={editingEvent?.date} className="w-full px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] font-bold" required />
                </div>
              </div>
               <textarea name="description" defaultValue={editingEvent?.description} className="w-full h-44 px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] font-medium leading-relaxed resize-none outline-none" placeholder="Description" required />
               <button type="submit" disabled={isSaving} className="w-full py-6 bg-indigo-600 text-white rounded-full font-black uppercase italic tracking-widest shadow-xl flex items-center justify-center gap-3">
                 {isSaving ? <Loader2 className="animate-spin" size={20} /> : 'Synchronize Registry'}
               </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
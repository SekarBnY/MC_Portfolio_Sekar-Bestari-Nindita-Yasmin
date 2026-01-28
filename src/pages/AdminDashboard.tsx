import React, { useState } from 'react';
import { db, auth, appId, type EventEntry } from '../firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { Plus, Edit, Trash2, LogOut, X, Eye, EyeOff, Loader2, FileText } from 'lucide-react';

interface AdminDashboardProps {
  events: EventEntry[];
}

export default function AdminDashboard({ events }: AdminDashboardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventEntry | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleLogout = () => signOut(auth);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this entry from the permanent registry?")) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'events', id));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const formData = new FormData(e.currentTarget);
      
      const eventData = {
        title: formData.get('title') as string,
        organizer: formData.get('organizer') as string,
        eventType: formData.get('eventType') as any,
        role: formData.get('role') as any,
        tone: formData.get('tone') as any,
        date: formData.get('date') as string,
        description: formData.get('description') as string,
        featured: formData.get('featured') === 'on',
        visibility: formData.get('visibility') as any,
        media: {
          coverImage: '',
          gallery: [],
          videoLinks: [],
        },
        updatedAt: serverTimestamp(),
      };

      const eventsRef = collection(db, 'artifacts', appId, 'public', 'data', 'events');
      if (editingEvent?.id) {
        await updateDoc(doc(eventsRef, editingEvent.id), eventData);
      } else {
        await addDoc(eventsRef, { ...eventData, createdAt: serverTimestamp() });
      }

      setIsModalOpen(false);
      setEditingEvent(null);
    } catch (err) {
      console.error("Submission failed:", err);
      alert("Failed to synchronize registry. Check console for details.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-16 py-20 max-w-6xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-8 pb-12 border-b border-slate-200">
        <div className="text-left">
          <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-slate-200 bg-slate-50 text-slate-400">
            Registry Control
          </span>
          <h1 className="text-5xl font-black tracking-tighter italic uppercase mt-4 text-slate-950 text-left">
            Event Archive
          </h1>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => { setEditingEvent(null); setIsModalOpen(true); }}
            className="h-16 px-10 bg-indigo-600 text-white rounded-full font-bold uppercase text-[10px] tracking-widest shadow-lg hover:bg-indigo-700 transition-all flex items-center gap-2"
          >
            <Plus size={18} /> New Entry
          </button>
          <button onClick={handleLogout} className="h-16 px-10 rounded-full border border-slate-100 font-black uppercase text-[10px] tracking-widest text-slate-400 hover:text-rose-600 transition-all">
            <LogOut size={18} />
          </button>
        </div>
      </div>

      <div className="grid gap-4">
        {events.map(event => (
          <div key={event.id} className="group bg-white border border-slate-100 p-8 rounded-[2rem] hover:border-indigo-600 transition-all flex flex-col md:flex-row md:items-center gap-10 shadow-sm">
            <div className="w-24 h-24 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 group-hover:text-indigo-600 transition-colors overflow-hidden">
               {/* Fixed: Use event.media.coverImage to resolve Error 2339 */}
               {event.media?.coverImage ? (
                 <img src={event.media.coverImage} className="w-full h-full object-cover" alt={event.title} />
               ) : (
                 <FileText size={24} />
               )}
            </div>
            <div className="flex-grow space-y-1 text-left">
              <div className="flex items-center gap-4">
                 {event.visibility === 'public' ? (
                   <span className="text-[8px] font-black text-emerald-600 tracking-widest uppercase flex items-center gap-1.5"><Eye size={10}/> Public</span>
                 ) : (
                   <span className="text-[8px] font-black text-slate-300 tracking-widest uppercase flex items-center gap-1.5"><EyeOff size={10}/> Private</span>
                 )}
              </div>
              <h3 className="text-2xl font-black tracking-tight uppercase italic">{event.title}</h3>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                {event.organizer} • {event.role} • {new Date(event.date).toLocaleDateString()}
              </p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => { setEditingEvent(event); setIsModalOpen(true); }}
                className="w-12 h-12 rounded-xl border border-slate-100 flex items-center justify-center text-slate-300 hover:text-indigo-600 transition-all"
              >
                <Edit size={18} />
              </button>
              <button onClick={() => event.id && handleDelete(event.id)} className="w-12 h-12 rounded-xl border border-slate-100 flex items-center justify-center text-slate-300 hover:text-rose-600 transition-all">
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in">
          <div className="bg-white rounded-[3rem] w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl relative text-left">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-10 right-10 text-slate-300 hover:text-slate-950 transition-colors">
                <X size={24} />
            </button>
            
            <form onSubmit={handleSubmit} className="p-16 space-y-12">
              <h2 className="text-5xl font-black italic uppercase tracking-tighter">
                {editingEvent ? 'Edit Milestone' : 'New Entry'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <input name="title" defaultValue={editingEvent?.title} placeholder="Title" className="w-full px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] focus:ring-2 focus:ring-indigo-600/10 font-bold outline-none" required />
                <input name="organizer" defaultValue={editingEvent?.organizer} placeholder="Organizer" className="w-full px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] focus:ring-2 focus:ring-indigo-600/10 font-bold outline-none" required />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <select name="eventType" defaultValue={editingEvent?.eventType} className="w-full px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] font-bold outline-none">
                  <option value="academic">Academic</option>
                  <option value="professional">Professional</option>
                  <option value="social">Social</option>
                </select>
                <select name="role" defaultValue={editingEvent?.role} className="w-full px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] font-bold outline-none">
                  <option value="Moderator">Moderator</option>
                  <option value="MC">MC</option>
                </select>
                <select name="tone" defaultValue={editingEvent?.tone} className="w-full px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] font-bold outline-none">
                  <option value="formal">Formal</option>
                  <option value="semi-formal">Semi-formal</option>
                  <option value="fun">Fun</option>
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <input name="date" type="date" defaultValue={editingEvent?.date} className="w-full px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] font-bold outline-none" required />
                <select name="visibility" defaultValue={editingEvent?.visibility} className="w-full px-6 py-5 bg-slate-50 border-none rounded-[1.5rem] font-bold outline-none">
                  <option value="public">Published</option>
                  <option value="private">Private</option>
                </select>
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
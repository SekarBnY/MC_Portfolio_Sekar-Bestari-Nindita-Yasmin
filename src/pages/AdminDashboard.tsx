import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit, Trash2, X, Loader2, 
  EyeOff, 
  Image as ImageIcon, Trash, AlertCircle,
  Sparkles
} from 'lucide-react';
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { db, appId, type EventEntry } from '../firebase';

interface AdminDashboardProps {
  events: EventEntry[];
}

export default function AdminDashboard({ events }: AdminDashboardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventEntry | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  // State for dynamic media links
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [additionalLinks, setAdditionalLinks] = useState<string[]>([]);
  const [newLink, setNewLink] = useState('');

  // Synchronize internal state when opening the modal
  useEffect(() => {
    if (editingEvent) {
      setCoverImageUrl(editingEvent.media?.coverImage || '');
      setAdditionalLinks(editingEvent.media?.gallery || []);
    } else {
      setCoverImageUrl('');
      setAdditionalLinks([]);
    }
  }, [editingEvent, isModalOpen]);

  const addLink = () => {
    if (newLink.trim()) {
      setAdditionalLinks([...additionalLinks, newLink.trim()]);
      setNewLink('');
    }
  };

  const removeLink = (index: number) => {
    setAdditionalLinks(additionalLinks.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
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
      media: {
        coverImage: coverImageUrl,
        gallery: additionalLinks,
        videoLinks: additionalLinks.filter(l => l.includes('youtube') || l.includes('vimeo'))
      },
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
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Permanently remove this engagement from the registry?")) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'events', id));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-700 text-left">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
        <div>
          <h1 className="text-4xl font-black italic uppercase tracking-tighter">Registry Control</h1>
          <p className="text-slate-400 text-sm font-medium mt-1 uppercase tracking-widest">Master record management</p>
        </div>
        <button 
          onClick={() => { setEditingEvent(null); setIsModalOpen(true); }}
          className="flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-full font-bold uppercase text-[10px] tracking-widest shadow-xl hover:bg-indigo-700 transition-all active:scale-95"
        >
          <Plus size={16} /> New Record
        </button>
      </div>

      <div className="grid gap-4">
        {events.map(event => (
          <div key={event.id} className="group bg-white border border-slate-100 p-8 rounded-[2.5rem] flex flex-col md:flex-row md:items-center justify-between gap-8 hover:border-indigo-600 transition-all shadow-sm">
            <div className="flex items-center gap-6 text-left">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 overflow-hidden flex items-center justify-center text-slate-300">
                {event.media?.coverImage ? (
                  <img src={event.media.coverImage} className="w-full h-full object-cover" alt="" />
                ) : (
                  <ImageIcon size={24} />
                )}
              </div>
              <div>
                <h3 className="text-2xl font-black italic uppercase tracking-tight">{event.title}</h3>
                <div className="flex flex-wrap gap-4 mt-1">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{event.organizer}</span>
                  <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400">Audience: {event.audienceCount?.toLocaleString()}</span>
                  {event.visibility === 'private' && <EyeOff size={12} className="text-rose-400" />}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => { setEditingEvent(event); setIsModalOpen(true); }} className="w-12 h-12 rounded-xl border border-slate-50 flex items-center justify-center text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 transition-all"><Edit size={18} /></button>
              <button onClick={() => event.id && handleDelete(event.id)} className="w-12 h-12 rounded-xl border border-slate-50 flex items-center justify-center text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-all"><Trash2 size={18} /></button>
            </div>
          </div>
        ))}
        {events.length === 0 && (
          <div className="py-20 text-center border-2 border-dashed border-slate-100 rounded-[3rem] text-slate-300">
            <AlertCircle className="mx-auto mb-4" size={32} />
            <p className="text-[10px] font-black uppercase tracking-widest">No engagements recorded</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in">
          <div className="bg-white rounded-[3.5rem] w-full max-w-5xl max-h-[95vh] overflow-y-auto shadow-2xl relative text-left">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-10 right-10 text-slate-300 hover:text-slate-950 transition-colors">
              <X size={24} />
            </button>
            <form onSubmit={handleSave} className="p-12 md:p-16 space-y-16">
              <header className="space-y-4">
                <h2 className="text-5xl font-black italic uppercase tracking-tighter">Engagement Log</h2>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.3em]">Institutional Registry Entry</p>
              </header>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Event Title</label>
                  <input name="title" defaultValue={editingEvent?.title} className="w-full px-6 py-5 bg-slate-50 border-none rounded-2xl font-bold outline-none focus:ring-2 focus:ring-indigo-600/20 transition-all" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Organizing Body</label>
                  <input name="organizer" defaultValue={editingEvent?.organizer} className="w-full px-6 py-5 bg-slate-50 border-none rounded-2xl font-bold outline-none focus:ring-2 focus:ring-indigo-600/20 transition-all" required />
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Audience Size</label>
                  <input name="audienceCount" type="number" defaultValue={editingEvent?.audienceCount} placeholder="e.g. 1500" className="w-full px-6 py-5 bg-slate-50 border-none rounded-2xl font-bold outline-none focus:ring-2 focus:ring-indigo-600/20 transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Execution Date</label>
                  <input name="date" type="date" defaultValue={editingEvent?.date} className="w-full px-6 py-5 bg-slate-50 border-none rounded-2xl font-bold outline-none focus:ring-2 focus:ring-indigo-600/20 transition-all" required />
                </div>
              </div>

              {/* Media Section */}
              <div className="space-y-8 bg-slate-50 p-10 rounded-[3rem]">
                <div className="flex items-center gap-3 text-indigo-600">
                  <ImageIcon size={18} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Media & Assets</span>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Cover Image URL (Google Drive Direct Link preferred)</label>
                  <div className="flex gap-4">
                    <input 
                      value={coverImageUrl}
                      onChange={(e) => setCoverImageUrl(e.target.value)}
                      placeholder="https://lh3.googleusercontent.com/d/..." 
                      className="flex-grow px-6 py-5 bg-white border-none rounded-2xl font-bold outline-none focus:ring-2 focus:ring-indigo-600/20 transition-all" 
                    />
                    <div className="w-16 h-16 rounded-2xl bg-white border border-slate-100 overflow-hidden shrink-0">
                      {coverImageUrl && <img src={coverImageUrl} className="w-full h-full object-cover" alt="Preview" />}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Gallery & Documentation Links</label>
                  <div className="flex gap-4">
                    <input 
                      value={newLink}
                      onChange={(e) => setNewLink(e.target.value)}
                      placeholder="Add Image or Video URL" 
                      className="flex-grow px-6 py-5 bg-white border-none rounded-2xl font-bold outline-none focus:ring-2 focus:ring-indigo-600/20 transition-all" 
                    />
                    <button 
                      type="button" 
                      onClick={addLink}
                      className="px-6 bg-slate-900 text-white rounded-2xl hover:bg-indigo-600 transition-colors"
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                    {additionalLinks.map((link, i) => (
                      <div key={i} className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-slate-100 text-[10px] font-medium text-slate-400">
                        <span className="truncate max-w-[200px]">{link}</span>
                        <button type="button" onClick={() => removeLink(i)} className="text-rose-400 hover:text-rose-600"><Trash size={14} /></button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Type</label>
                  <select name="eventType" defaultValue={editingEvent?.eventType} className="w-full px-6 py-5 bg-slate-50 border-none rounded-2xl font-bold outline-none"><option value="academic">Academic</option><option value="professional">Professional</option><option value="social">Social</option></select>
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Role</label>
                  <select name="role" defaultValue={editingEvent?.role} className="w-full px-6 py-5 bg-slate-50 border-none rounded-2xl font-bold outline-none"><option value="Moderator">Moderator</option><option value="MC">MC</option></select>
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Tone</label>
                  <select name="tone" defaultValue={editingEvent?.tone} className="w-full px-6 py-5 bg-slate-50 border-none rounded-2xl font-bold outline-none"><option value="formal">Formal</option><option value="semi-formal">Semi-formal</option><option value="fun">Fun</option></select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Event Narrative</label>
                <textarea name="description" defaultValue={editingEvent?.description} className="w-full h-40 px-6 py-5 bg-slate-50 border-none rounded-2xl font-medium resize-none outline-none focus:ring-2 focus:ring-indigo-600/20 transition-all" required />
              </div>

              <div className="flex flex-wrap gap-12 border-t border-slate-100 pt-10">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input type="checkbox" name="featured" defaultChecked={editingEvent?.featured} className="w-5 h-5 rounded text-indigo-600 border-slate-200" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-indigo-600 transition-colors">Featured Engagement</span>
                </label>
                <div className="flex items-center gap-4">
                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Privacy:</span>
                   <select name="visibility" defaultValue={editingEvent?.visibility} className="bg-transparent font-black text-[10px] uppercase tracking-widest text-indigo-600 outline-none">
                     <option value="public">Published (Archive)</option>
                     <option value="private">Private (Vault)</option>
                   </select>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSaving} 
                className="w-full py-8 bg-slate-950 text-white rounded-[2rem] font-black uppercase italic tracking-widest shadow-2xl hover:bg-indigo-600 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="animate-spin" size={20} /> : <><Sparkles size={20} /> Synchronize Registry</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
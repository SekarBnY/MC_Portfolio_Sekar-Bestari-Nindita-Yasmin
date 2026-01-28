import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, Edit, Trash2, X, Loader2, 
  EyeOff, Image as ImageIcon, Trash, AlertCircle,
  Sparkles, Upload, Film, CheckCircle2
} from 'lucide-react';
import { 
  collection, doc, addDoc, updateDoc, deleteDoc, serverTimestamp 
} from 'firebase/firestore';
import { 
  ref, uploadBytesResumable, getDownloadURL 
} from 'firebase/storage';
import { db, storage, appId, type EventEntry } from '../firebase';

interface AdminDashboardProps {
  events: EventEntry[];
}

export default function AdminDashboard({ events }: AdminDashboardProps) {
  // Modal & Loading States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventEntry | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  
  // Media State
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [videoLinks, setVideoLinks] = useState<string[]>([]);
  const [newVideoLink, setNewVideoLink] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Synchronize internal state when opening the modal for Add vs Edit
  useEffect(() => {
    if (editingEvent) {
      setCoverImageUrl(editingEvent.media?.coverImage || '');
      setGalleryUrls(editingEvent.media?.gallery || []);
      setVideoLinks(editingEvent.media?.videoLinks || []);
    } else {
      setCoverImageUrl('');
      setGalleryUrls([]);
      setVideoLinks([]);
    }
  }, [editingEvent, isModalOpen]);

  // --- CRUD: DELETE ---
  const handleDelete = async (id: string) => {
    if (!window.confirm("Permanently remove this engagement from the registry?")) return;
    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'events', id);
      await deleteDoc(docRef);
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete the record.");
    }
  };

  // --- MEDIA: UPLOAD ---
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsSaving(true);
    const newUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const storageRef = ref(storage, `events/${appId}/${Date.now()}_${file.name}`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      await new Promise((resolve, reject) => {
        uploadTask.on('state_changed', 
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setUploadProgress(progress);
          }, 
          (error) => reject(error), 
          async () => {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            newUrls.push(downloadURL);
            resolve(true);
          }
        );
      });
    }

    setGalleryUrls(prev => [...prev, ...newUrls]);
    if (!coverImageUrl && newUrls.length > 0) setCoverImageUrl(newUrls[0]);
    setIsSaving(false);
    setUploadProgress(0);
  };

  // --- MEDIA: LINKS ---
  const addVideoLink = () => {
    if (newVideoLink.trim()) {
      setVideoLinks(prev => [...prev, newVideoLink.trim()]);
      setNewVideoLink('');
    }
  };

  // --- CRUD: SAVE (CREATE & UPDATE) ---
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
        gallery: galleryUrls,
        videoLinks: videoLinks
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

  return (
    <div className="space-y-12 animate-in fade-in duration-700 text-left">
      {/* Header */}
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

      {/* List / Read View */}
      <div className="grid gap-4">
        {events.map(event => (
          <div key={event.id} className="group bg-white border border-slate-100 p-8 rounded-[2.5rem] flex flex-col md:flex-row md:items-center justify-between gap-8 hover:border-indigo-600 transition-all shadow-sm">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 overflow-hidden flex items-center justify-center">
                {event.media?.coverImage ? (
                  <img src={event.media.coverImage} className="w-full h-full object-cover" alt="" />
                ) : (
                  <ImageIcon size={24} className="text-slate-200" />
                )}
              </div>
              <div>
                <h3 className="text-2xl font-black italic uppercase tracking-tight">{event.title}</h3>
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{event.organizer} • {event.date}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => { setEditingEvent(event); setIsModalOpen(true); }} className="w-12 h-12 rounded-xl border border-slate-50 flex items-center justify-center text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 transition-all"><Edit size={18} /></button>
              <button onClick={() => event.id && handleDelete(event.id)} className="w-12 h-12 rounded-xl border border-slate-50 flex items-center justify-center text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-all"><Trash2 size={18} /></button>
            </div>
          </div>
        ))}
      </div>

      {/* Create/Update Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
          <div className="bg-white rounded-[3.5rem] w-full max-w-5xl max-h-[95vh] overflow-y-auto shadow-2xl relative">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-10 right-10 text-slate-300 hover:text-slate-950">
              <X size={24} />
            </button>
            
            <form onSubmit={handleSave} className="p-12 md:p-16 space-y-12">
              <h2 className="text-5xl font-black italic uppercase tracking-tighter">
                {editingEvent ? 'Update Record' : 'New Engagement'}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <input name="title" defaultValue={editingEvent?.title} placeholder="Event Title" className="w-full px-6 py-5 bg-slate-50 rounded-2xl font-bold border-none" required />
                <input name="organizer" defaultValue={editingEvent?.organizer} placeholder="Organizing Body" className="w-full px-6 py-5 bg-slate-50 rounded-2xl font-bold border-none" required />
                <input name="date" type="date" defaultValue={editingEvent?.date} className="w-full px-6 py-5 bg-slate-50 rounded-2xl font-bold border-none" required />
                <input name="audienceCount" type="number" defaultValue={editingEvent?.audienceCount} placeholder="Audience Size" className="w-full px-6 py-5 bg-slate-50 rounded-2xl font-bold border-none" />
              </div>

              {/* Media Section: Images & Links */}
              <div className="space-y-8 bg-slate-50 p-10 rounded-[3rem]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 flex items-center gap-2">
                    <Upload size={14} /> Attachments & Gallery
                  </span>
                  {uploadProgress > 0 && <span className="text-[10px] font-black text-indigo-600">Uploading: {Math.round(uploadProgress)}%</span>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* File Upload Area */}
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 rounded-3xl p-10 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-indigo-400 bg-white"
                  >
                    <ImageIcon className="text-slate-300" size={32} />
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Click to upload images</p>
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} multiple accept="image/*" className="hidden" />
                  </div>

                  {/* Video Links Area */}
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <input 
                        value={newVideoLink} 
                        onChange={(e) => setNewVideoLink(e.target.value)}
                        placeholder="YouTube / Vimeo Link" 
                        className="flex-grow px-6 py-5 bg-white rounded-2xl text-xs font-bold border-none" 
                      />
                      <button type="button" onClick={addVideoLink} className="p-5 bg-slate-900 text-white rounded-2xl"><Plus size={20}/></button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {videoLinks.map((link, i) => (
                        <div key={i} className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg text-[9px] font-bold border border-slate-200 shadow-sm">
                          <Film size={12} /> <span className="truncate max-w-[100px]">{link}</span>
                          <button type="button" onClick={() => setVideoLinks(videoLinks.filter((_, idx) => idx !== i))}><X size={12}/></button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Preview Gallery */}
                <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
                  {galleryUrls.map((url, i) => (
                    <div key={i} className={`relative group aspect-square rounded-xl overflow-hidden border-2 ${coverImageUrl === url ? 'border-indigo-600' : 'border-transparent'}`}>
                      <img src={url} className="w-full h-full object-cover" alt="" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2">
                        <button type="button" onClick={() => setCoverImageUrl(url)} className="text-white"><CheckCircle2 size={16}/></button>
                        <button type="button" onClick={() => setGalleryUrls(galleryUrls.filter(u => u !== url))} className="text-rose-400"><Trash size={16}/></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <textarea name="description" defaultValue={editingEvent?.description} placeholder="Event Narrative" className="w-full h-40 px-6 py-5 bg-slate-50 rounded-2xl border-none font-medium" required />

              <button 
                type="submit" 
                disabled={isSaving} 
                className="w-full py-8 bg-slate-950 text-white rounded-[2.5rem] font-black uppercase italic tracking-widest hover:bg-indigo-600 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="animate-spin" size={24} /> : <><Sparkles size={24} /> Synchronize Registry</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
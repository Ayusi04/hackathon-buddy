import React, { useEffect, useState } from 'react';
import { AlertCircle, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  deletePlatformContentDoc,
  loadPlatformContentDocs,
  PlatformContentRecord,
  savePlatformContentDoc,
} from '../../services/userDataService';
import { authFetch } from '../../utils/authFetch';

export function AdminDashboardView() {
  const { firebaseUser, role } = useAuth();
  const [verifiedOnServer, setVerifiedOnServer] = useState<boolean | null>(null);
  const [items, setItems] = useState<PlatformContentRecord[]>([]);
  const [kind, setKind] = useState<'announcement' | 'event' | 'resource'>('announcement');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [link, setLink] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    authFetch('/api/admin/overview')
      .then((r) => setVerifiedOnServer(r.ok))
      .catch(() => setVerifiedOnServer(false));

    loadPlatformContentDocs()
      .then(setItems)
      .catch(() => {});
  }, []);

  if (role !== 'ADMIN' || verifiedOnServer === false) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="p-6 rounded-3xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-300 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>Administrator privileges verified by the backend are required to view this console.</span>
        </div>
      </div>
    );
  }

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser?.uid || !title.trim() || !body.trim()) return;
    setError(null);
    setSaving(true);
    try {
      const id = `${kind}-${Date.now()}`;
      await savePlatformContentDoc(firebaseUser.uid, {
        id,
        kind,
        title: title.trim(),
        body: body.trim(),
        link: link.trim(),
      });
      setItems((prev) => [
        { id, kind, title: title.trim(), body: body.trim(), link: link.trim(), createdBy: firebaseUser.uid },
        ...prev,
      ]);
      setTitle('');
      setBody('');
      setLink('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save platform content.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deletePlatformContentDoc(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      <div className="glass-panel-elevated rounded-3xl p-6 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-[#44315F] dark:text-[#B8DFFF] font-rounded">
          <ShieldCheck className="w-4 h-4" />
          <span>Server-Verified Administrator Console</span>
        </div>
        <h1 className="text-2xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] font-display">
          Platform Content & Approved Resources
        </h1>
        <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85">
          Publish official hackathon announcements, curated tech events, and verified student resources.
        </p>
      </div>

      <form
        onSubmit={handlePublish}
        className="glass-panel rounded-3xl p-6 space-y-4"
      >
        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-500">{error}</div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as 'announcement' | 'event' | 'resource')}
            className="px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
          >
            <option value="announcement">Announcement</option>
            <option value="event">Curated Hackathon / Event</option>
            <option value="resource">Approved Resource</option>
          </select>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="md:col-span-2 px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
          />
        </div>
        <textarea
          required
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          placeholder="Details, dates, or summary..."
          className="w-full px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
        />
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="Official URL (optional)"
            className="flex-1 px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
          />
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Publishing...' : 'Publish Content'}</span>
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="glass-panel rounded-2xl p-4 flex items-start justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="text-[11px] font-mono text-[#44315F] dark:text-[#FFF0A8] font-bold">{item.kind.toUpperCase()}</div>
              <h3 className="text-sm font-bold text-[#44315F] dark:text-[#FCFAFF] font-display">{item.title}</h3>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85">{item.body}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleDelete(item.id)}
              className="text-[#6A528C] dark:text-[#DCD2FF] hover:text-red-500 cursor-pointer"
              aria-label="Delete item"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

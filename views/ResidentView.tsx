import React, { useState, useEffect, useRef } from 'react';
import { User, Issue, IssueCategory, IssuePriority } from '../types';
import { db } from '../services/db';
import { uploadIssuePhoto } from '../services/storage';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { ChatWidget } from '../components/ChatWidget';
import { Plus, MessageSquare, ClipboardList } from 'lucide-react';

const CATEGORY_IMAGES: Record<IssueCategory, string> = {
  [IssueCategory.ELECTRICAL]: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=600&h=400&auto=format&fit=crop',
  [IssueCategory.PLUMBING]: 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?q=80&w=600&h=400&auto=format&fit=crop',
  [IssueCategory.CARPENTRY]: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?q=80&w=600&h=400&auto=format&fit=crop',
  [IssueCategory.CLEANING]: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=600&h=400&auto=format&fit=crop',
  [IssueCategory.OTHER]: 'https://images.unsplash.com/photo-1505798577917-a65157d3320a?q=80&w=600&h=400&auto=format&fit=crop',
};

export const ResidentView: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'issues' | 'create' | 'chat'>('issues');
  const [myIssues, setMyIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(false);

  const [category, setCategory] = useState<IssueCategory>(IssueCategory.ELECTRICAL);
  const [priority, setPriority] = useState<IssuePriority>(IssuePriority.MEDIUM);
  const [description, setDescription] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState('');
  const previewObjectUrlRef = useRef<string | null>(null);

  const loadIssues = async () => {
    try {
        const issues = await db.getIssues();
        const myOwn = issues.filter(i => i.residentId === currentUser.id);
        setMyIssues(myOwn.sort((a, b) => b.createdAt - a.createdAt));
    } catch (e) {
        console.error(e);
    }
  };

  useEffect(() => {
    loadIssues();
    const interval = setInterval(loadIssues, 5000);
    return () => clearInterval(interval);
  }, [currentUser.id]);

  useEffect(() => {
    return () => {
      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
      }
    };
  }, []);

  const clearPhotoSelection = () => {
    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
      previewObjectUrlRef.current = null;
    }
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    setPhotoError('');
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError('');
    const file = e.target.files?.[0];
    if (!file) {
      clearPhotoSelection();
      return;
    }
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose an image file.');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('Image must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }
    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
    }
    const objectUrl = URL.createObjectURL(file);
    previewObjectUrlRef.current = objectUrl;
    setPhotoFile(file);
    setPhotoPreviewUrl(objectUrl);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setPhotoError('');

    try {
      let photoUrl =
        CATEGORY_IMAGES[category] || CATEGORY_IMAGES[IssueCategory.OTHER];

      if (photoFile) {
        photoUrl = await uploadIssuePhoto(photoFile);
      }

      await db.addIssue({
        residentId: currentUser.id,
        residentName: currentUser.name,
        category,
        priority,
        description,
        photoUrl,
      });

      setDescription('');
      setPriority(IssuePriority.MEDIUM);
      clearPhotoSelection();
      setActiveTab('issues');
      loadIssues();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not submit request.';
      setPhotoError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="tab-bar">
        <button
          onClick={() => setActiveTab('issues')}
          className={`tab flex items-center gap-2 ${activeTab === 'issues' ? 'tab-active' : ''}`}
        >
          <ClipboardList className="w-4 h-4" />
          My Requests
        </button>
        <button
          onClick={() => setActiveTab('create')}
          className={`tab flex items-center gap-2 ${activeTab === 'create' ? 'tab-active' : ''}`}
        >
          <Plus className="w-4 h-4" />
          New Request
        </button>
        <button
          onClick={() => setActiveTab('chat')}
          className={`tab flex items-center gap-2 ${activeTab === 'chat' ? 'tab-active' : ''}`}
        >
          <MessageSquare className="w-4 h-4" />
          Contact Admin
        </button>
      </div>

      {activeTab === 'issues' && (
        <div key="issues" className="grid grid-cols-1 md:grid-cols-2 gap-4 motion-panel">
          {myIssues.length === 0 ? (
            <div className="col-span-full empty-state">
              <p className="mb-3">No maintenance requests found.</p>
              <button onClick={() => setActiveTab('create')} className="btn-primary">
                Create your first request
              </button>
            </div>
          ) : (
            myIssues.map(issue => (
              <div key={issue.id} className="panel overflow-hidden">
                <div className="h-44 bg-steel-100 relative border-b border-steel-200">
                   <img src={issue.photoUrl} alt="Issue" className="w-full h-full object-cover" />
                   <div className="absolute top-2 right-2 flex gap-1.5">
                     <PriorityBadge priority={issue.priority} />
                     <StatusBadge status={issue.status} />
                   </div>
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-steel-500">
                      {issue.category}
                    </span>
                    <span className="font-mono text-[11px] text-steel-400">
                      {new Date(issue.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-steel-900 font-medium mb-2">{issue.description}</p>

                  {issue.resolutionNotes && (
                    <div className="mt-2 bg-status-resolvedBg p-2 rounded-control text-xs text-status-resolved border border-status-resolvedBorder">
                      <strong className="font-mono uppercase tracking-wider">Resolution:</strong>{' '}
                      {issue.resolutionNotes}
                    </div>
                  )}

                  {issue.assignedToName && (
                    <p className="text-xs text-steel-500 mt-2 font-mono">
                      Assigned to: <span className="font-semibold text-steel-700">{issue.assignedToName}</span>
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'create' && (
        <div key="create" className="max-w-2xl mx-auto panel overflow-hidden motion-panel">
          <div className="panel-header">
            <h2 className="font-display text-xl font-bold uppercase tracking-wide text-steel-900">
              Submit Maintenance Request
            </h2>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="label-field">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as IssueCategory)}
                  className="input-field"
                >
                  {Object.values(IssueCategory).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-field">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as IssuePriority)}
                  className="input-field"
                >
                  {Object.values(IssuePriority).map(p => (
                    <option key={p} value={p}>{p} Priority</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="label-field">Photo (optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="input-field py-2 file:mr-3 file:py-1 file:px-2 file:rounded-control file:border-0 file:bg-steel-100 file:text-sm file:font-semibold file:text-steel-700"
              />
              <p className="mt-1.5 text-xs text-steel-500">
                JPEG or PNG, max 5 MB. If omitted, a category stock image is used.
              </p>
              {photoPreviewUrl && (
                <div className="mt-3 flex items-start gap-3">
                  <img
                    src={photoPreviewUrl}
                    alt="Preview"
                    className="h-28 w-40 object-cover rounded-control border border-steel-200"
                  />
                  <button type="button" onClick={clearPhotoSelection} className="btn-ghost text-xs">
                    Remove photo
                  </button>
                </div>
              )}
              {photoError && (
                <p className="mt-2 text-sm text-status-open">{photoError}</p>
              )}
            </div>

            <div>
              <label className="label-field">Description</label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input-field"
                placeholder="Describe the issue in detail..."
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'chat' && (
        <div key="chat" className="max-w-3xl mx-auto motion-panel">
          <ChatWidget currentUser={currentUser} />
        </div>
      )}
    </div>
  );
};

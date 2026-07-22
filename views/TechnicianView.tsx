import React, { useState, useEffect } from 'react';
import { User, Issue, IssueStatus, IssuePriority } from '../types';
import { db } from '../services/db';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { ChatWidget } from '../components/ChatWidget';
import { CheckCircle, Clock, MessageSquare, List } from 'lucide-react';

export const TechnicianView: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'tasks' | 'chat'>('tasks');
  const [assignedIssues, setAssignedIssues] = useState<Issue[]>([]);

  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');

  const loadIssues = async () => {
    const issues = await db.getIssues();
    const myTasks = issues.filter(i => i.assignedTo === currentUser.id);
    setAssignedIssues(myTasks.sort((a, b) => {
      const priorityWeight = { [IssuePriority.HIGH]: 3, [IssuePriority.MEDIUM]: 2, [IssuePriority.LOW]: 1 };
      if (priorityWeight[a.priority] !== priorityWeight[b.priority]) {
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      }
      if (a.status === IssueStatus.RESOLVED && b.status !== IssueStatus.RESOLVED) return 1;
      if (a.status !== IssueStatus.RESOLVED && b.status === IssueStatus.RESOLVED) return -1;
      return b.updatedAt - a.updatedAt;
    }));
  };

  useEffect(() => {
    loadIssues();
    const interval = setInterval(loadIssues, 5000);
    return () => clearInterval(interval);
  }, [currentUser.id]);

  const handleStatusChange = async (issue: Issue) => {
    if (issue.status === IssueStatus.ASSIGNED) {
      await db.updateIssueStatus(issue.id, IssueStatus.IN_PROGRESS);
      loadIssues();
    } else if (issue.status === IssueStatus.IN_PROGRESS) {
      setResolvingId(issue.id);
    }
  };

  const submitResolution = async (issueId: string) => {
    if (!resolutionNote.trim()) return;
    await db.updateIssueStatus(issueId, IssueStatus.RESOLVED, resolutionNote);
    setResolvingId(null);
    setResolutionNote('');
    loadIssues();
  };

  return (
    <div className="space-y-6">
      <div className="tab-bar">
        <button
          onClick={() => setActiveTab('tasks')}
          className={`tab flex items-center gap-2 ${activeTab === 'tasks' ? 'tab-active' : ''}`}
        >
          <List className="w-4 h-4" />
          My Assignments
        </button>
        <button
          onClick={() => setActiveTab('chat')}
          className={`tab flex items-center gap-2 ${activeTab === 'chat' ? 'tab-active' : ''}`}
        >
          <MessageSquare className="w-4 h-4" />
          Contact Admin
        </button>
      </div>

      {activeTab === 'tasks' && (
        <div key="tasks" className="space-y-3 motion-panel">
          {assignedIssues.length === 0 ? (
            <div className="empty-state">
              <p>No tasks assigned yet.</p>
            </div>
          ) : (
            assignedIssues.map(issue => {
              const isHigh = issue.priority === IssuePriority.HIGH && issue.status !== IssueStatus.RESOLVED;
              return (
              <div
                key={issue.id}
                className={`panel flex flex-col md:flex-row gap-5 p-0 overflow-hidden ${
                  isHigh ? 'border-l-4 border-l-status-open' : ''
                }`}
              >
                <div className="w-full md:w-44 h-32 md:h-auto bg-steel-100 border-b md:border-b-0 md:border-r border-steel-200 overflow-hidden flex-shrink-0">
                  <img src={issue.photoUrl} alt="Issue" className="w-full h-full object-cover min-h-[8rem]" />
                </div>

                <div className="flex-grow p-5 pt-4 md:pt-5">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <div className="flex items-center flex-wrap gap-2 mb-1.5">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-steel-500">
                          {issue.category}
                        </span>
                        <PriorityBadge priority={issue.priority} />
                      </div>
                      <h3 className="text-lg font-semibold text-steel-900">{issue.description}</h3>
                      <p className="text-sm text-steel-500 mt-1 font-mono">
                        Resident: {issue.residentName}
                      </p>
                    </div>
                    <StatusBadge status={issue.status} />
                  </div>

                  {resolvingId === issue.id ? (
                    <div className="mt-4 panel bg-steel-50 p-4 motion-panel">
                      <label className="label-field">Resolution Notes</label>
                      <textarea
                        className="input-field"
                        rows={2}
                        placeholder="What did you fix? (e.g. Replaced faulty wiring)"
                        value={resolutionNote}
                        onChange={(e) => setResolutionNote(e.target.value)}
                      />
                      <div className="flex gap-2 mt-3 justify-end">
                        <button
                          onClick={() => setResolvingId(null)}
                          className="btn-ghost"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => submitResolution(issue.id)}
                          className="btn-primary bg-status-resolved border-status-resolved hover:bg-[#3f6212]"
                        >
                          Complete Task
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-5 flex items-center gap-3">
                      {issue.status === IssueStatus.ASSIGNED && (
                        <button
                          onClick={() => handleStatusChange(issue)}
                          className="btn-primary"
                        >
                          <Clock className="w-4 h-4" />
                          Start Work
                        </button>
                      )}

                      {issue.status === IssueStatus.IN_PROGRESS && (
                        <button
                          onClick={() => handleStatusChange(issue)}
                          className="btn-primary bg-status-resolved border-status-resolved hover:bg-[#3f6212]"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Resolve...
                        </button>
                      )}

                      {issue.status === IssueStatus.RESOLVED && (
                        <div className="flex flex-col">
                           <span className="flex items-center text-status-resolved text-sm font-semibold">
                            <CheckCircle className="w-5 h-5 mr-2" />
                            Completed
                          </span>
                          <span className="text-xs text-steel-500 ml-7 font-mono">
                            &ldquo;{issue.resolutionNotes}&rdquo;
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
            })
          )}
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

import React, { useState, useEffect } from 'react';
import { User, Issue, UserRole, IssueStatus } from '../types';
import { db } from '../services/db';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { ChatWidget } from '../components/ChatWidget';
import { generateMaintenanceReport } from '../services/geminiService';
import { runSystemDiagnostics } from '../utils/testSuite';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import {
  Sparkles, User as UserIcon, Search, Activity, CheckCircle, AlertTriangle, Database
} from 'lucide-react';
import { supabase } from '../services/supabaseClient';

const CATEGORY_COLORS = ['#D97706', '#475569', '#B91C1C', '#4D7C0F', '#334155'];

export const AdminView: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'issues' | 'chat'>('dashboard');
  const [issues, setIssues] = useState<Issue[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [isDbConnected, setIsDbConnected] = useState<boolean | null>(null);

  const [chatTarget, setChatTarget] = useState<User | undefined>(undefined);

  const [aiSummary, setAiSummary] = useState<string>("");
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  const loadData = async () => {
    try {
        const [loadedIssues, loadedUsers] = await Promise.all([
            db.getIssues(),
            db.getUsers()
        ]);
        setIssues(loadedIssues);
        setUsers(loadedUsers);
    } catch (e) {
        console.error(e);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);

    supabase.from('profiles').select('count').limit(1).then(({ error }) => {
        setIsDbConnected(!error);
    });

    return () => clearInterval(interval);
  }, []);

  const statusCounts = [
    { name: 'Open', value: issues.filter(i => i.status === IssueStatus.OPEN).length, color: '#B91C1C' },
    { name: 'In Progress', value: issues.filter(i => [IssueStatus.ASSIGNED, IssueStatus.IN_PROGRESS].includes(i.status)).length, color: '#475569' },
    { name: 'Resolved', value: issues.filter(i => i.status === IssueStatus.RESOLVED).length, color: '#4D7C0F' },
  ];

  const categoryCounts = issues.reduce((acc, curr) => {
    const found = acc.find(x => x.name === curr.category);
    if (found) found.value++;
    else acc.push({ name: curr.category, value: 1 });
    return acc;
  }, [] as { name: string, value: number }[]);

  const handleAssign = async (issueId: string, techId: string) => {
    const tech = users.find(u => u.id === techId);
    await db.assignIssue(issueId, techId, tech?.name);
    loadData();
  };

  const handleGenerateReport = async () => {
    setIsLoadingAi(true);
    const summary = await generateMaintenanceReport(issues.filter(i => i.status !== IssueStatus.RESOLVED));
    setAiSummary(summary);
    setIsLoadingAi(false);
  };

  const handleDiagnostics = async () => {
      setIsRunningTests(true);
      const results = await runSystemDiagnostics();
      setIsRunningTests(false);
      alert(results.message);
  };

  const handleSeedData = async () => {
    if (!confirm("This will add sample data (Technicians and Issues) to the live database. Continue?")) return;
    setIsSeeding(true);
    try {
      await db.seedSampleData();
      await loadData();
      alert("Sample data loaded successfully!");
    } catch (e) {
      alert("Failed to seed data. Check console.");
      console.error(e);
    } finally {
      setIsSeeding(false);
    }
  };

  const technicians = users.filter(u => u.role === UserRole.TECHNICIAN);

  const filteredIssues = issues.filter(i => {
    const matchesStatus = filterStatus === 'ALL' || i.status === filterStatus;
    const matchesSearch = i.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          i.residentName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-steel-300">
        <div className="tab-bar border-b-0 flex-1">
          {(['dashboard', 'issues', 'chat'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`tab capitalize ${activeTab === tab ? 'tab-active' : ''}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center flex-wrap gap-2 pb-2.5">
            <div
              className={`chip ${
                isDbConnected
                  ? 'bg-status-resolvedBg text-status-resolved border-status-resolvedBorder'
                  : 'bg-status-openBg text-status-open border-status-openBorder'
              }`}
            >
                {isDbConnected ? <CheckCircle className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                {isDbConnected ? 'DB Connected' : 'DB Error'}
            </div>

            <button
                onClick={handleSeedData}
                disabled={isSeeding}
                className="btn-ghost text-xs font-mono uppercase tracking-wider"
            >
               <Database className="w-3.5 h-3.5" />
               {isSeeding ? 'Loading...' : 'Load Sample'}
            </button>

            <button
                onClick={handleDiagnostics}
                disabled={isRunningTests}
                className="btn-ghost text-xs font-mono uppercase tracking-wider"
            >
                <Activity className={`w-3.5 h-3.5 ${isRunningTests ? 'animate-pulse' : ''}`} />
                {isRunningTests ? 'Checking...' : 'Diagnostics'}
            </button>
        </div>
      </div>

      {activeTab === 'dashboard' && (
        <div key="dashboard" className="space-y-5 motion-panel">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {statusCounts.map((stat) => (
              <div
                key={stat.name}
                className="panel p-5 border-l-4"
                style={{ borderLeftColor: stat.color }}
              >
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-steel-500">
                  {stat.name} Issues
                </h3>
                <p className="font-display text-4xl font-bold text-steel-900 mt-2">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="panel overflow-hidden">
            <div className="panel-header flex justify-between items-center gap-3">
              <h3 className="font-display text-lg font-bold uppercase tracking-wide text-steel-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-600" />
                Gemini AI Insights
              </h3>
              <button
                onClick={handleGenerateReport}
                disabled={isLoadingAi}
                className="btn-secondary text-xs"
              >
                {isLoadingAi ? 'Analyzing...' : 'Generate Report'}
              </button>
            </div>
            <div className="p-5 min-h-[80px] text-steel-700 text-sm whitespace-pre-line bg-steel-50/60">
              {aiSummary || "Click 'Generate Report' to get an AI-powered summary of open maintenance requests and priority actions."}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="panel p-5 h-80">
              <h4 className="font-display text-base font-semibold uppercase tracking-wide text-steel-800 mb-4">
                Issues by Status
              </h4>
              <ResponsiveContainer width="100%" height="85%">
                <BarChart data={statusCounts}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#D1D6DC" />
                  <XAxis dataKey="name" tick={{ fill: '#67707D', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#67707D', fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                    {statusCounts.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="panel p-5 h-80">
              <h4 className="font-display text-base font-semibold uppercase tracking-wide text-steel-800 mb-4">
                Issues by Category
              </h4>
              <ResponsiveContainer width="100%" height="85%">
                <PieChart>
                  <Pie
                    data={categoryCounts}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="#D97706"
                    paddingAngle={5}
                    dataKey="value"
                    label
                  >
                    {categoryCounts.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'issues' && (
        <div key="issues" className="panel overflow-hidden motion-panel">
          <div className="panel-header flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h3 className="font-display text-lg font-bold uppercase tracking-wide text-steel-900">
              Issue Management
            </h3>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-steel-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-9 w-full sm:w-48"
                />
              </div>
              <select
                className="input-field w-auto"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                {Object.keys(IssueStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-steel-200">
              <thead className="bg-steel-50">
                <tr>
                  {['Priority', 'Issue', 'Category', 'Status', 'Resident', 'Assigned To'].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3 text-left font-mono text-[11px] font-semibold text-steel-500 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-steel-100">
                {filteredIssues.map((issue) => (
                  <tr key={issue.id} className="hover:bg-steel-50/80">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                       <PriorityBadge priority={issue.priority} compact />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-sm text-steel-900 font-medium max-w-xs truncate" title={issue.description}>
                        {issue.description}
                      </div>
                      <div className="text-[11px] font-mono text-steel-400">
                        {new Date(issue.createdAt).toLocaleDateString()}
                      </div>
                      {issue.resolutionNotes && (
                        <div className="text-xs text-status-resolved mt-1">Fixed: {issue.resolutionNotes}</div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-sm font-mono text-steel-500">
                      {issue.category}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <StatusBadge status={issue.status} />
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-sm text-steel-600">
                      {issue.residentName}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-sm text-steel-500">
                      <select
                        className="input-field py-1.5 w-36"
                        value={issue.assignedTo || ''}
                        onChange={(e) => handleAssign(issue.id, e.target.value)}
                      >
                        <option value="">Unassigned</option>
                        {technicians.map(tech => (
                          <option key={tech.id} value={tech.id}>{tech.name}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'chat' && (
        <div key="chat" className="panel flex flex-col md:flex-row h-auto md:h-[600px] overflow-hidden motion-panel">
          <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-steel-200 flex flex-col max-h-56 md:max-h-none">
             <div className="panel-header">
                <h3 className="font-display text-base font-semibold uppercase tracking-wide text-steel-800">
                  Conversations
                </h3>
             </div>
             <div className="flex-grow overflow-y-auto">
                {users.filter(u => u.id !== currentUser.id).map(user => (
                  <button
                    key={user.id}
                    onClick={() => setChatTarget(user)}
                    className={`w-full text-left px-4 py-3 border-b border-steel-100 hover:bg-steel-50 transition-colors flex items-center gap-3 ${
                      chatTarget?.id === user.id ? 'bg-amber-50 border-l-4 border-l-amber-600' : ''
                    }`}
                  >
                    <div className="h-8 w-8 rounded-control bg-steel-200 flex items-center justify-center text-steel-700 border border-steel-300">
                      <UserIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-steel-900">{user.name}</p>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-steel-500">
                        {user.role}
                      </p>
                    </div>
                  </button>
                ))}
             </div>
          </div>

          <div className="w-full md:w-2/3 bg-steel-50/50 p-3 md:p-4 min-h-[400px]">
             <ChatWidget currentUser={currentUser} targetUser={chatTarget} />
          </div>
        </div>
      )}
    </div>
  );
};

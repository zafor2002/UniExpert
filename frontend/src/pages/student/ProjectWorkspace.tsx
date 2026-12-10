import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ExternalLink, Plus, Trash2, Video } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { api, errorText } from '../../api/client';
import ChatPanel from '../../components/shared/ChatPanel';
import EmptyState from '../../components/shared/EmptyState';
import LoadState from '../../components/shared/LoadState';
import PageHeader from '../../components/shared/PageHeader';
import { LiveMeetingModal } from '../../components/meeting/LiveMeetingModal';
import { useLoad } from '../../lib/useLoad';
import { formatDay } from '../../lib/format';
import { cn } from '../../lib/utils';
import type { AdvisoryProposal } from '../../types';

type Tab = 'milestones' | 'discussion' | 'links';

interface Link {
  id: string;
  title: string;
  url: string;
  added_by: string;
}

const Milestones: React.FC<{ project: AdvisoryProposal }> = ({ project }) => {
  const { refresh } = useApp();
  const [title, setTitle] = useState('');
  const [due, setDue] = useState('');
  const done = project.milestones.filter((m) => m.isCompleted).length;

  const run = async (work: () => Promise<unknown>) => {
    try {
      await work();
      await refresh();
      return true;
    } catch (e) {
      toast.error(errorText(e));
      return false;
    }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await run(() => api.addMilestone(project.id, { title: title.trim(), due_date: due }))) {
      setTitle('');
      setDue('');
    }
  };

  return (
    <section className="card p-5 sm:p-6 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base">Milestones</h2>
        <span className="status-badge-available">{done} of {project.milestones.length} done</span>
      </div>
      {project.milestones.length === 0 && <p className="text-sm text-[#64748B]">No milestones yet. Add the first one below.</p>}
      {project.milestones.map((m) => (
        <div key={m.id} className="flex items-start gap-3 p-3.5 rounded-xl border border-[#E2E8F0]">
          <input
            type="checkbox"
            className="mt-1 accent-[#059669]"
            aria-label={`Done: ${m.title}`}
            checked={m.isCompleted}
            onChange={(e) => run(() => api.updateMilestone(project.id, m.id, { is_completed: e.target.checked }))}
          />
          <div className="flex-1 min-w-0">
            <p className={cn('text-sm font-semibold', m.isCompleted && 'line-through text-[#64748B]')}>{m.title}</p>
            {m.description && <p className="text-xs text-[#64748B]">{m.description}</p>}
          </div>
          <span className="text-xs font-mono text-[#64748B] whitespace-nowrap">{formatDay(m.dueDate)}</span>
          <button type="button" aria-label={`Delete ${m.title}`} className="text-[#94A3B8] hover:text-[#DC2626]" onClick={() => run(() => api.deleteMilestone(project.id, m.id))}>
            <Trash2 size={15} />
          </button>
        </div>
      ))}
      <form onSubmit={add} className="grid sm:grid-cols-[1fr_auto_auto] gap-2 pt-2">
        <input className="input" placeholder="New milestone" aria-label="Milestone title" required value={title} onChange={(e) => setTitle(e.target.value)} />
        <input type="date" className="input" aria-label="Due date" required value={due} onChange={(e) => setDue(e.target.value)} />
        <button type="submit" className="btn-secondary text-xs"><Plus size={14} /> Add</button>
      </form>
    </section>
  );
};

const Links: React.FC<{ projectId: string }> = ({ projectId }) => {
  const links = useLoad<Link[]>(() => api.getLinks(projectId), [projectId]);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');

  const run = async (work: () => Promise<unknown>) => {
    try {
      await work();
      await links.reload();
      return true;
    } catch (e) {
      toast.error(errorText(e));
      return false;
    }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await run(() => api.addLink(projectId, { title: title.trim(), url: url.trim() }))) {
      setTitle('');
      setUrl('');
    }
  };

  return (
    <section className="card p-5 sm:p-6 space-y-3">
      <div>
        <h2 className="text-base">Shared links</h2>
        <p className="text-xs text-[#64748B]">Repository, documents, datasets and slides.</p>
      </div>
      <LoadState loading={links.loading} error={links.error} onRetry={links.reload} />
      {links.data?.length === 0 && <p className="text-sm text-[#64748B]">Nothing shared yet.</p>}
      {links.data?.map((l) => (
        <div key={l.id} className="flex items-center gap-3 p-3.5 rounded-xl border border-[#E2E8F0]">
          <a href={l.url} target="_blank" rel="noreferrer" className="flex-1 min-w-0">
            <span className="text-sm font-semibold text-[#2563EB] flex items-center gap-1.5">{l.title} <ExternalLink size={13} /></span>
            <span className="block text-xs text-[#64748B] truncate">{l.url}</span>
          </a>
          <span className="hidden sm:block text-xs text-[#64748B]">{l.added_by}</span>
          <button type="button" aria-label={`Remove ${l.title}`} className="text-[#94A3B8] hover:text-[#DC2626]" onClick={() => run(() => api.deleteLink(projectId, l.id))}>
            <Trash2 size={15} />
          </button>
        </div>
      ))}
      <form onSubmit={add} className="grid sm:grid-cols-[1fr_2fr_auto] gap-2 pt-2">
        <input className="input" placeholder="Title" aria-label="Link title" required value={title} onChange={(e) => setTitle(e.target.value)} />
        <input type="url" className="input" placeholder="https://…" aria-label="Link address" required value={url} onChange={(e) => setUrl(e.target.value)} />
        <button type="submit" className="btn-secondary text-xs"><Plus size={14} /> Add</button>
      </form>
    </section>
  );
};

export const ProjectWorkspace: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { currentUser, currentRole, proposals, loading } = useApp();
  const projects = proposals.filter((p) => p.state === 'accepted');
  const [chosen, setChosen] = useState(params.get('project') ?? '');
  const project = projects.find((p) => p.id === chosen) ?? projects[0];
  const asked = params.get('tab');
  const [tab, setTab] = useState<Tab>(asked === 'discussion' || asked === 'chat' ? 'discussion' : 'milestones');
  const [meeting, setMeeting] = useState(false);

  if (loading) return <LoadState loading />;
  if (!project) {
    return (
      <EmptyState
        title="No active project"
        description={currentRole === 'student' ? 'A workspace opens when an advisor accepts your proposal.' : 'A workspace opens when you accept a proposal.'}
        action={{ label: 'View requests', onClick: () => navigate(currentRole === 'student' ? '/student/proposals' : '/faculty/proposals') }}
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto w-full space-y-5 pb-12">
      <PageHeader
        title={project.projectTitle}
        description={`Student: ${project.studentName} · Advisor: ${project.expertName}${project.coAdvisorName ? ` · Co-advisor: ${project.coAdvisorName}` : ''}`}
        actions={
          <button type="button" onClick={() => setMeeting(true)} className="btn-primary text-xs">
            <Video size={14} /> Video meeting
          </button>
        }
      />
      {projects.length > 1 && (
        <select className="input max-w-md" aria-label="Project" value={project.id} onChange={(e) => setChosen(e.target.value)}>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.projectTitle}</option>)}
        </select>
      )}
      <div className="flex border-b border-[#E2E8F0] gap-5 text-sm">
        {([['milestones', 'Milestones'], ['discussion', 'Discussion'], ['links', 'Links']] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={cn('pb-2.5 border-b-2', tab === key ? 'border-[#2563EB] font-semibold' : 'border-transparent text-[#64748B]')}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'milestones' && <Milestones project={project} />}
      {tab === 'discussion' && (
        <section className="card overflow-hidden h-[520px] flex flex-col">
          <ChatPanel key={project.id} channelId={`project-${project.id}`} className="flex-1" />
        </section>
      )}
      {tab === 'links' && <Links projectId={project.id} />}

      {meeting && (
        <LiveMeetingModal
          isOpen
          onClose={() => setMeeting(false)}
          roomId={`project-${project.id}`}
          roomTitle={project.projectTitle}
          currentUser={currentUser}
        />
      )}
    </div>
  );
};

export default ProjectWorkspace;

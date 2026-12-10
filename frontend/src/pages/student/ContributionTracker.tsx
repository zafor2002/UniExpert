import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { api } from '@/api/client';
import PageHeader from '../../components/shared/PageHeader';
import EmptyState from '../../components/shared/EmptyState';
import LoadState from '../../components/shared/LoadState';
import EndorsementList from '../../components/shared/EndorsementList';
import { useLoad } from '../../lib/useLoad';

export const ContributionTracker: React.FC = () => {
  const navigate = useNavigate();
  const { proposals, loading } = useApp();
  const projects = proposals.filter((p) => p.state === 'accepted');
  const [chosen, setChosen] = useState('');
  const project = projects.find((p) => p.id === chosen) ?? projects[0];
  const endorsements = useLoad(
    () => (project ? api.getContributionEndorsements(project.id) : Promise.resolve([])),
    [project?.id]
  );

  if (loading) return <LoadState loading />;
  if (!project) {
    return (
      <EmptyState
        title="No active project"
        description="Your supervisor records contribution shares after accepting your proposal."
        action={{ label: 'My requests', onClick: () => navigate('/student/proposals') }}
      />
    );
  }

  const done = project.milestones.filter((m) => m.isCompleted).length;

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6 pb-12">
      <PageHeader
        title="Contributions"
        description="Each member's share as endorsed by your supervisor."
        actions={<span className="status-badge-neutral"><ShieldCheck size={13} /> Recorded in the audit chain</span>}
      />
      {projects.length > 1 && (
        <select className="input max-w-md" aria-label="Project" value={project.id} onChange={(e) => setChosen(e.target.value)}>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.projectTitle}</option>)}
        </select>
      )}
      <section className="card p-5 space-y-1">
        <h2 className="text-base">{project.projectTitle}</h2>
        <p className="text-xs text-[#64748B]">
          Team: {project.teamMembers.join(', ') || project.studentName} · Milestones done: {done} of {project.milestones.length}
        </p>
      </section>
      <LoadState loading={endorsements.loading} error={endorsements.error} onRetry={endorsements.reload} />
      {!endorsements.loading && endorsements.data?.length === 0 && (
        <p className="card p-5 text-sm text-[#64748B]">No endorsement yet. Your supervisor adds one after reviewing a milestone.</p>
      )}
      {!endorsements.loading && <EndorsementList endorsements={endorsements.data ?? []} />}
    </div>
  );
};

export default ContributionTracker;

import React, { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { api, errorText } from '../../api/client';
import { useLoad } from '../../lib/useLoad';
import EndorsementList from './EndorsementList';
import type { AdvisoryProposal } from '../../types';

/** The supervisor records each member's share for a milestone. */
const EndorseDialog: React.FC<{ project: AdvisoryProposal; onClose: () => void }> = ({ project, onClose }) => {
  const names = project.teamMembers.length ? project.teamMembers : [project.studentName];
  const [milestone, setMilestone] = useState(project.milestones[0]?.title ?? 'Progress review');
  const [rows, setRows] = useState(() =>
    names.map((name, i) => ({
      member_id: `${project.id}-m${i}`,
      member_name: name,
      role: 'Member',
      points: '',
      percentage: String(Math.floor(100 / names.length) + (i < 100 % names.length ? 1 : 0)),
      qualitative_feedback: '',
    }))
  );
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const history = useLoad(() => api.getContributionEndorsements(project.id), [project.id]);
  const total = rows.reduce((sum, r) => sum + Number(r.percentage || 0), 0);

  const set = (i: number, field: 'points' | 'percentage' | 'qualitative_feedback', value: string) =>
    setRows((all) => all.map((r, n) => (n === i ? { ...r, [field]: value } : r)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (total !== 100) {
      toast.error('The shares must add up to 100%.');
      return;
    }
    setBusy(true);
    try {
      await api.endorseContributions(project.id, {
        milestone_title: milestone.trim(),
        ratings: rows.map((r) => ({ ...r, points: Number(r.points), percentage: Number(r.percentage) })),
        signature_confirmed: true,
      });
      toast.success('Endorsement saved to the audit chain');
      onClose();
    } catch (err) {
      toast.error(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-slate-900/40 z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <Dialog.Title className="text-base font-semibold">Endorse contributions</Dialog.Title>
              <Dialog.Description className="text-xs text-[#64748B]">{project.projectTitle}</Dialog.Description>
            </div>
            <Dialog.Close className="p-1 rounded-lg text-[#64748B] hover:bg-[#F1F5F9]" aria-label="Close">
              <X size={18} />
            </Dialog.Close>
          </div>

          <form onSubmit={submit} className="space-y-3">
            <div>
              <label className="label" htmlFor="milestone">Milestone or review period</label>
              <input id="milestone" className="input" list="milestones" required value={milestone} onChange={(e) => setMilestone(e.target.value)} />
              <datalist id="milestones">{project.milestones.map((m) => <option key={m.id} value={m.title} />)}</datalist>
            </div>
            {rows.map((r, i) => (
              <fieldset key={r.member_id} className="p-3 rounded-xl border border-[#E2E8F0] space-y-2">
                <legend className="px-1 text-sm font-semibold">{r.member_name}</legend>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" className="input" min={0} max={100} required placeholder="Points (0–100)" aria-label={`Points for ${r.member_name}`} value={r.points} onChange={(e) => set(i, 'points', e.target.value)} />
                  <input type="number" className="input" min={0} max={100} required placeholder="Share %" aria-label={`Share for ${r.member_name}`} value={r.percentage} onChange={(e) => set(i, 'percentage', e.target.value)} />
                </div>
                <input className="input" placeholder="Feedback (optional)" aria-label={`Feedback for ${r.member_name}`} value={r.qualitative_feedback} onChange={(e) => set(i, 'qualitative_feedback', e.target.value)} />
              </fieldset>
            ))}
            <p className={`text-xs ${total === 100 ? 'text-[#059669]' : 'text-[#DC2626]'}`}>Total share: {total}%</p>
            <label className="flex items-start gap-2 text-xs">
              <input type="checkbox" className="mt-0.5" required checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
              I have reviewed each member's work and confirm these figures.
            </label>
            <div className="flex justify-end">
              <button type="submit" disabled={busy || !confirmed} className="btn-primary text-xs">Save endorsement</button>
            </div>
          </form>

          {!!history.data?.length && (
            <div className="space-y-2">
              <h3 className="text-sm">Earlier endorsements</h3>
              <EndorsementList endorsements={history.data} />
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default EndorseDialog;

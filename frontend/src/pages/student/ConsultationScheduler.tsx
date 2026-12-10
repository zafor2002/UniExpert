import React, { useState } from 'react';
import { Download, Video } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { api, errorText } from '../../api/client';
import { LiveMeetingModal } from '../../components/meeting/LiveMeetingModal';
import PageHeader from '../../components/shared/PageHeader';
import LoadState from '../../components/shared/LoadState';
import { useLoad } from '../../lib/useLoad';
import { formatDay } from '../../lib/format';
import { downloadIcs, type Slot } from '../../lib/slots';
import { cn } from '../../lib/utils';

export const ConsultationScheduler: React.FC = () => {
  const { experts, proposals, currentUser, loading } = useApp();

  // The student's own advisors come first
  const mine = [...new Set(proposals.flatMap((p) => [p.expertId, p.coAdvisorId]).filter(Boolean))];
  const ordered = [...experts].sort((a, b) => Number(mine.includes(b.id)) - Number(mine.includes(a.id)));
  const [chosenId, setChosenId] = useState('');
  const advisorId = chosenId || ordered[0]?.id || '';
  const advisor = experts.find((e) => e.id === advisorId);

  const slots = useLoad<Slot[]>(() => (advisorId ? api.getSlots(advisorId) : Promise.resolve([])), [advisorId]);
  const bookings = useLoad<Slot[]>(() => api.getMyConsultations());
  const [slotId, setSlotId] = useState('');
  const [agenda, setAgenda] = useState('');
  const [busy, setBusy] = useState(false);
  const [room, setRoom] = useState<Slot | null>(null);

  const run = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await work();
      toast.success(done);
      setSlotId('');
      setAgenda('');
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      await Promise.all([slots.reload(), bookings.reload()]);
      setBusy(false);
    }
  };

  const book = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotId) {
      toast.error('Choose a time first.');
      return;
    }
    run(() => api.bookSlot(slotId, agenda.trim()), 'Consultation booked');
  };

  return (
    <div className="max-w-5xl mx-auto w-full space-y-6 pb-12">
      <PageHeader title="Consultation" description="Book an office hour with an advisor and join the video room." />

      <section className="card p-5 sm:p-6 space-y-3">
        <h2 className="text-base">Your bookings</h2>
        <LoadState loading={bookings.loading} error={bookings.error} onRetry={bookings.reload} />
        {bookings.data?.length === 0 && <p className="text-sm text-[#64748B]">No consultation booked yet.</p>}
        {bookings.data?.map((s) => (
          <div key={s.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E2E8F0]">
            <div className="text-xs">
              <p className="font-semibold text-sm">{s.faculty_name}</p>
              <p className="text-[#64748B]">{formatDay(s.date)} · {s.start_time}–{s.end_time}</p>
              {s.agenda && <p className="text-[#475569] mt-0.5">{s.agenda}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-accent text-xs" onClick={() => setRoom(s)}>
                <Video size={13} /> Join room
              </button>
              <button type="button" className="btn-secondary text-xs" onClick={() => downloadIcs(s, s.faculty_name)}>
                <Download size={13} /> Calendar file
              </button>
              <button type="button" disabled={busy} className="btn-secondary text-xs" onClick={() => run(() => api.cancelSlot(s.id), 'Booking cancelled')}>
                Cancel
              </button>
            </div>
          </div>
        ))}
      </section>

      {loading ? (
        <LoadState loading />
      ) : (
        <form onSubmit={book} className="card p-5 sm:p-6 space-y-4">
          <h2 className="text-base">Book a new time</h2>
          <div className="max-w-md">
            <label className="label" htmlFor="advisor">Advisor</label>
            <select id="advisor" className="input" value={advisorId} onChange={(e) => { setChosenId(e.target.value); setSlotId(''); }}>
              {ordered.map((x) => (
                <option key={x.id} value={x.id}>
                  {mine.includes(x.id) ? '★ ' : ''}{x.name} — {x.department}
                </option>
              ))}
            </select>
            {advisor?.officeRoom && <p className="text-xs text-[#64748B] mt-1">Office: {advisor.officeRoom}</p>}
          </div>

          <LoadState loading={slots.loading} error={slots.error} onRetry={slots.reload} />
          {!slots.loading && slots.data?.length === 0 && (
            <p className="text-sm text-[#64748B]">This advisor has not published any free times yet.</p>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {!slots.loading && slots.data?.map((s) => (
              <button
                key={s.id}
                type="button"
                disabled={s.is_booked}
                onClick={() => setSlotId(s.id)}
                className={cn(
                  'p-3 rounded-xl border text-left text-xs',
                  s.is_booked ? 'bg-[#F8FAFC] text-[#94A3B8] cursor-not-allowed' : slotId === s.id ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/15' : 'bg-white hover:bg-[#F8FAFC]',
                )}
              >
                <span className="block font-semibold">{formatDay(s.date)}</span>
                <span className="block font-mono mt-0.5">{s.start_time}–{s.end_time}</span>
                <span className="block mt-1">{s.is_booked ? 'Booked' : 'Free'}</span>
              </button>
            ))}
          </div>

          <div>
            <label className="label" htmlFor="agenda">What do you want to discuss?</label>
            <textarea id="agenda" rows={3} className="input" value={agenda} onChange={(e) => setAgenda(e.target.value)} required />
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={busy || !slotId} className="btn-primary text-xs">Book consultation</button>
          </div>
        </form>
      )}

      {room && (
        <LiveMeetingModal
          isOpen
          onClose={() => setRoom(null)}
          roomId={`consult-${room.id}`}
          roomTitle={`Consultation with ${room.faculty_name}`}
          currentUser={currentUser}
        />
      )}
    </div>
  );
};

export default ConsultationScheduler;

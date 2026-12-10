import React, { useState } from 'react';
import { Plus, Trash2, Video } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { api, errorText } from '../../api/client';
import PageHeader from '../../components/shared/PageHeader';
import LoadState from '../../components/shared/LoadState';
import { LiveMeetingModal } from '../../components/meeting/LiveMeetingModal';
import { useLoad } from '../../lib/useLoad';
import { formatDay } from '../../lib/format';
import type { Slot } from '../../lib/slots';

export const CalendarSettings: React.FC = () => {
  const { currentUser } = useApp();
  const slots = useLoad<Slot[]>(() => api.getMyConsultations());
  const [form, setForm] = useState({ date: '', start_time: '', end_time: '' });
  const [room, setRoom] = useState<Slot | null>(null);

  const run = async (work: () => Promise<unknown>, done: string) => {
    try {
      await work();
      toast.success(done);
      await slots.reload();
      return true;
    } catch (e) {
      toast.error(errorText(e));
      return false;
    }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await run(() => api.addSlot(form), 'Time published')) setForm({ ...form, start_time: '', end_time: '' });
  };

  return (
    <div className="max-w-3xl mx-auto w-full space-y-6 pb-12">
      <PageHeader title="Office Hours" description="Publish free times. Students book them from their Consultation screen." />

      <form onSubmit={add} className="card p-5 grid sm:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end">
        {([['date', 'Date', 'date'], ['start_time', 'From', 'time'], ['end_time', 'To', 'time']] as const).map(([name, label, type]) => (
          <div key={name}>
            <label className="label" htmlFor={name}>{label}</label>
            <input id={name} type={type} required className="input" value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
          </div>
        ))}
        <button type="submit" className="btn-primary text-xs h-[42px]"><Plus size={14} /> Add</button>
      </form>

      <section className="card p-5 space-y-3">
        <h2 className="text-base">Upcoming times</h2>
        <LoadState loading={slots.loading} error={slots.error} onRetry={slots.reload} />
        {slots.data?.length === 0 && <p className="text-sm text-[#64748B]">No times published yet.</p>}
        {slots.data?.map((s) => (
          <div key={s.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E2E8F0]">
            <div className="text-xs">
              <p className="text-sm font-semibold">{formatDay(s.date)} · {s.start_time}–{s.end_time}</p>
              <p className="text-[#64748B]">{s.is_booked ? `Booked by ${s.booked_by_name}` : 'Free'}</p>
              {s.agenda && <p className="text-[#475569] mt-0.5">{s.agenda}</p>}
            </div>
            <div className="flex gap-2">
              {s.is_booked ? (
                <>
                  <button type="button" className="btn-accent text-xs" onClick={() => setRoom(s)}><Video size={13} /> Join room</button>
                  <button type="button" className="btn-secondary text-xs" onClick={() => run(() => api.cancelSlot(s.id), 'Booking cancelled')}>Cancel booking</button>
                </>
              ) : (
                <button type="button" className="btn-secondary text-xs" onClick={() => run(() => api.deleteSlot(s.id), 'Time removed')}><Trash2 size={13} /> Remove</button>
              )}
            </div>
          </div>
        ))}
      </section>

      {room && (
        <LiveMeetingModal
          isOpen
          onClose={() => setRoom(null)}
          roomId={`consult-${room.id}`}
          roomTitle={`Consultation with ${room.booked_by_name}`}
          currentUser={currentUser}
        />
      )}
    </div>
  );
};

export default CalendarSettings;

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { api, errorText } from '../../api/client';
import PageHeader from '../../components/shared/PageHeader';
import LoadState from '../../components/shared/LoadState';
import ProfileForm, { type Field } from '../../components/shared/ProfileForm';
import { useLoad } from '../../lib/useLoad';
import type { Publication } from '../../types';

const FIELDS: Field[] = [
  { name: 'name', label: 'Full name' },
  { name: 'department', label: 'Department' },
  { name: 'title', label: 'Position' },
  { name: 'office_room', label: 'Office room' },
  { name: 'h_index', label: 'h-index', type: 'number' },
  { name: 'bio', label: 'About your research', type: 'textarea' },
  { name: 'research_areas', label: 'Research areas', type: 'tags' },
  { name: 'skills', label: 'Skills', type: 'tags', hint: 'These and your publications decide your match score.' },
];

const EMPTY = { title: '', venue: '', year: '', citations: '' };

export const ResearchPortfolio: React.FC = () => {
  const { refresh, refreshProfile } = useApp();
  const profile = useLoad(() => api.getProfile());
  const [form, setForm] = useState(EMPTY);
  const publications: Publication[] = profile.data?.publications ?? [];

  const reloadAll = async () => {
    await Promise.all([profile.reload(), refreshProfile(), refresh()]);
  };

  const savePublications = async (next: Publication[], done: string) => {
    try {
      await api.updateProfile({ publications: next });
      await reloadAll();
      toast.success(done);
      return true;
    } catch (e) {
      toast.error(errorText(e));
      return false;
    }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const entry = {
      id: crypto.randomUUID(),
      title: form.title.trim(),
      venue: form.venue.trim(),
      year: Number(form.year),
      citations: Number(form.citations || 0),
    };
    if (await savePublications([entry, ...publications], 'Publication added')) setForm(EMPTY);
  };

  return (
    <div className="max-w-3xl mx-auto w-full space-y-6 pb-12">
      <PageHeader title="Research Portfolio" description="What students and the matching engine see about you." />
      <LoadState loading={profile.loading} error={profile.error} onRetry={profile.reload} />
      {profile.data && (
        <>
          <ProfileForm fields={FIELDS} initial={profile.data} onSaved={reloadAll} />

          <section className="card p-5 sm:p-6 space-y-3">
            <h2 className="text-base">Publications ({publications.length})</h2>
            {publications.map((p, i) => (
              <div key={p.id ?? i} className="flex items-start gap-3 p-3.5 rounded-xl border border-[#E2E8F0]">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">{p.title}</p>
                  <p className="text-xs text-[#64748B]">{p.venue} · {p.year} · {p.citations ?? 0} citations</p>
                </div>
                <button type="button" aria-label={`Remove ${p.title}`} className="text-[#94A3B8] hover:text-[#DC2626]" onClick={() => savePublications(publications.filter((_, n) => n !== i), 'Publication removed')}>
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            <form onSubmit={add} className="grid sm:grid-cols-2 gap-2 pt-2">
              <input className="input sm:col-span-2" placeholder="Title" aria-label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <input className="input sm:col-span-2" placeholder="Journal or conference" aria-label="Venue" required value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
              <input type="number" className="input" placeholder="Year" aria-label="Year" min={1970} max={2100} required value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} />
              <input type="number" className="input" placeholder="Citations" aria-label="Citations" min={0} value={form.citations} onChange={(e) => setForm({ ...form, citations: e.target.value })} />
              <button type="submit" className="btn-secondary text-xs sm:col-span-2"><Plus size={14} /> Add publication</button>
            </form>
          </section>
        </>
      )}
    </div>
  );
};

export default ResearchPortfolio;

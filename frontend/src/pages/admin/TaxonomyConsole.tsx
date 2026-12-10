import React, { useState } from 'react';
import { Plus, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import PageHeader from '../../components/shared/PageHeader';
import LoadState from '../../components/shared/LoadState';
import { api, errorText } from '../../api/client';
import { useLoad } from '../../lib/useLoad';

interface Taxonomy {
  built_in: string[];
  custom: { id: string; name: string; aliases: string }[];
}

export default function TaxonomyConsole() {
  const taxonomy = useLoad<Taxonomy>(() => api.getTaxonomy());
  const [name, setName] = useState('');
  const [aliases, setAliases] = useState('');

  const run = async (work: () => Promise<unknown>, done: string) => {
    try {
      await work();
      await taxonomy.reload();
      toast.success(done);
      return true;
    } catch (e) {
      toast.error(errorText(e));
      return false;
    }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await run(() => api.addTaxonomyTerm({ name: name.trim(), aliases: aliases.trim() }), 'Skill added')) {
      setName('');
      setAliases('');
    }
  };

  const reindex = async () => {
    try {
      const result = await api.reindex();
      toast.success(`Indexed ${result.indexed} experts in ${result.milliseconds} ms`);
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6 pb-12">
      <PageHeader
        title="Skill Taxonomy"
        description="The words the system recognises as skills in a problem statement."
        actions={<button type="button" onClick={reindex} className="btn-secondary text-xs"><RefreshCw size={13} /> Rebuild index</button>}
      />
      <form onSubmit={add} className="card p-5 grid sm:grid-cols-[1fr_1.5fr_auto] gap-3 items-end">
        <div>
          <label className="label" htmlFor="name">New skill</label>
          <input id="name" className="input" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="aliases">Other spellings (comma separated)</label>
          <input id="aliases" className="input" value={aliases} onChange={(e) => setAliases(e.target.value)} />
        </div>
        <button type="submit" className="btn-primary text-xs h-[42px]"><Plus size={14} /> Add</button>
      </form>

      <LoadState loading={taxonomy.loading} error={taxonomy.error} onRetry={taxonomy.reload} />
      {taxonomy.data && (
        <>
          <section className="card p-5 space-y-2">
            <h2 className="text-sm">Added by your institution ({taxonomy.data.custom.length})</h2>
            {taxonomy.data.custom.length === 0 && <p className="text-xs text-[#64748B]">None yet.</p>}
            {taxonomy.data.custom.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#E2E8F0]">
                <span className="text-sm">
                  <strong>{t.name}</strong>
                  {t.aliases && <span className="text-xs text-[#64748B]"> — {t.aliases}</span>}
                </span>
                <button type="button" aria-label={`Remove ${t.name}`} className="text-[#94A3B8] hover:text-[#DC2626]" onClick={() => run(() => api.deleteTaxonomyTerm(t.id), 'Skill removed')}>
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </section>
          <section className="card p-5 space-y-2">
            <h2 className="text-sm">Built in ({taxonomy.data.built_in.length})</h2>
            <div className="flex flex-wrap gap-1.5">
              {taxonomy.data.built_in.map((s) => <span key={s} className="skill-chip-neutral">{s}</span>)}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

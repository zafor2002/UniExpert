import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { api, errorText } from '../../api/client';
import TagInput from './TagInput';

export interface Field {
  name: string;
  label: string;
  type?: 'text' | 'number' | 'textarea' | 'tags';
  hint?: string;
}

interface ProfileFormProps {
  fields: Field[];
  initial: Record<string, any>;
  onSaved?: () => void | Promise<void>;
}

/** Edits some fields of the signed-in user's profile. */
const ProfileForm: React.FC<ProfileFormProps> = ({ fields, initial, onSaved }) => {
  const [values, setValues] = useState<Record<string, any>>(() =>
    Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? (f.type === 'tags' ? [] : '')]))
  );
  const [busy, setBusy] = useState(false);
  const set = (name: string, value: unknown) => setValues((v) => ({ ...v, [name]: value }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = Object.fromEntries(
        fields
          .filter((f) => !(f.type === 'number' && values[f.name] === ''))
          .map((f) => [f.name, f.type === 'number' ? Number(values[f.name]) : values[f.name]])
      );
      await api.updateProfile(payload);
      await onSaved?.();
      toast.success('Profile saved');
    } catch (err) {
      toast.error(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="card p-5 sm:p-6 space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        {fields.map((f) => (
          <div key={f.name} className={f.type === 'textarea' || f.type === 'tags' ? 'sm:col-span-2' : ''}>
            <label className="label" htmlFor={f.name}>{f.label}</label>
            {f.type === 'tags' ? (
              <TagInput id={f.name} values={values[f.name]} onChange={(v) => set(f.name, v)} />
            ) : f.type === 'textarea' ? (
              <textarea id={f.name} rows={4} className="input" value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} />
            ) : (
              <input id={f.name} type={f.type ?? 'text'} min={f.type === 'number' ? 0 : undefined} className="input" value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} />
            )}
            {f.hint && <p className="text-[11px] text-[#64748B] mt-1">{f.hint}</p>}
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <button type="submit" disabled={busy} className="btn-primary text-xs">{busy ? 'Saving…' : 'Save profile'}</button>
      </div>
    </form>
  );
};

export default ProfileForm;

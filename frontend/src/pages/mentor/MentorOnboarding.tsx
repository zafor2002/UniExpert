import React from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import PageHeader from '../../components/shared/PageHeader';
import LoadState from '../../components/shared/LoadState';
import ProfileForm, { type Field } from '../../components/shared/ProfileForm';
import { useLoad } from '../../lib/useLoad';

const FIELDS: Field[] = [
  { name: 'name', label: 'Full name' },
  { name: 'title', label: 'Job title and company' },
  { name: 'department', label: 'Department or sector' },
  { name: 'slots_total', label: 'Maximum teams you can mentor', type: 'number' },
  { name: 'bio', label: 'Your experience', type: 'textarea' },
  { name: 'research_areas', label: 'Areas of work', type: 'tags' },
  { name: 'skills', label: 'Skills', type: 'tags', hint: 'These decide which students are matched to you.' },
];

export const MentorOnboarding: React.FC = () => {
  const { refresh, refreshProfile } = useApp();
  const profile = useLoad(() => api.getProfile());

  return (
    <div className="max-w-3xl mx-auto w-full space-y-6 pb-12">
      <PageHeader title="My Profile" description="What students see when they are matched with you." />
      <LoadState loading={profile.loading} error={profile.error} onRetry={profile.reload} />
      {profile.data && (
        <ProfileForm
          fields={FIELDS}
          initial={profile.data}
          onSaved={async () => {
            await Promise.all([profile.reload(), refreshProfile(), refresh()]);
          }}
        />
      )}
    </div>
  );
};

export default MentorOnboarding;

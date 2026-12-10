import React from 'react';
import { useApp } from '../../context/AppContext';
import PageHeader from '../../components/shared/PageHeader';
import ProfileForm, { type Field } from '../../components/shared/ProfileForm';
import LoadState from '../../components/shared/LoadState';
import { api } from '../../api/client';
import { useLoad } from '../../lib/useLoad';

const FIELDS: Field[] = [
  { name: 'name', label: 'Full name' },
  { name: 'department', label: 'Department' },
  { name: 'student_id', label: 'Student ID' },
  { name: 'degree', label: 'Degree' },
  { name: 'batch', label: 'Batch', type: 'number' },
  { name: 'section', label: 'Section' },
  { name: 'github', label: 'GitHub link' },
  { name: 'linkedin', label: 'LinkedIn link' },
  { name: 'skills', label: 'Skills', type: 'tags', hint: 'Used to find gaps your co-advisor should cover.' },
];

export const StudentProfile: React.FC = () => {
  const { refreshProfile } = useApp();
  const profile = useLoad(() => api.getProfile());

  return (
    <div className="max-w-3xl mx-auto w-full space-y-6 pb-12">
      <PageHeader title="My Profile" description={profile.data?.email} />
      <LoadState loading={profile.loading} error={profile.error} onRetry={profile.reload} />
      {profile.data && (
        <ProfileForm
          fields={FIELDS}
          initial={profile.data}
          onSaved={async () => {
            await Promise.all([profile.reload(), refreshProfile()]);
          }}
        />
      )}
    </div>
  );
};

export default StudentProfile;

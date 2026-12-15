'use client';

import { useGetPersonnelWidgetQuery } from '@/features/hospitalAdmin/hospitalAdminApi';
import { StatStrip } from '@/components/shared/StatStrip';

export const StaffStats = () => {
  const { data, isLoading, isError } = useGetPersonnelWidgetQuery();

  if (isError) {
    return <p className="text-sm text-destructive">Staff numbers could not be loaded. Refresh the page to try again.</p>;
  }

  return (
    <StatStrip
      loading={isLoading}
      stats={[
        { label: 'Staff accounts', value: data?.total_personnel ?? 0, href: '/hospital-admin/staff-management' },
        { label: 'Active', value: data?.active_duty ?? 0 },
        { label: 'Disabled', value: data?.inactive ?? 0, hint: 'cannot sign in' },
        { label: 'Waiting for approval', value: data?.access_requests ?? 0, attention: true },
      ]}
    />
  );
};

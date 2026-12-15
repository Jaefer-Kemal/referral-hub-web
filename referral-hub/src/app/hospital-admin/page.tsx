import React from 'react';
import Link from 'next/link';
import { StaffStats } from '@/components/hospital-admin/staff-management/StaffStats';
import { HospitalAdminDashboardRecents } from '@/components/hospital-admin/HospitalAdminDashboardRecents';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/shared/PageHeader';

const HospitalAdminDashboard = () => {
  return (
    <div className="container mx-auto space-y-6">
      <PageHeader
        title="Hospital overview"
        description="Staff accounts and what has happened at your hospital recently."
        actions={
          <Button asChild>
            <Link href="/hospital-admin/staff-management">Manage staff</Link>
          </Button>
        }
      />
      <StaffStats />
      <HospitalAdminDashboardRecents />
    </div>
  );
};

export default HospitalAdminDashboard;

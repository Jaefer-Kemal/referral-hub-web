import React from "react";
import { StatsCards } from "@/components/receptionist/StatsCards";
import { ExpectedPatientsTable } from "@/components/receptionist/ExpectedPatientsTable";
import { PageHeader } from "@/components/shared/PageHeader";

const ReceptionistDashboard = () => {
  return (
    <div className="container mx-auto max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader
        title="Arrivals"
        description="Patients the hospital has accepted and scheduled. Check them in when they arrive, then assign a doctor."
      />
      <StatsCards />
      <ExpectedPatientsTable />
    </div>
  );
};

export default ReceptionistDashboard;

"use client";

import { useGetScheduleQuery } from "@/features/receptionist/receptionistApi";
import { StatStrip } from "@/components/shared/StatStrip";

export function StatsCards() {
  const { data: schedule = [], isLoading } = useGetScheduleQuery();

  const checkedIn = schedule.filter(
    (item) => item.arrival_status === "ARRIVED" || item.arrival_status === "ADMITTED",
  ).length;
  const missed = schedule.filter((item) => item.arrival_status === "MISSED").length;
  const waiting = schedule.length - checkedIn - missed;

  return (
    <StatStrip
      loading={isLoading}
      stats={[
        { label: "Expected", value: schedule.length, hint: "today and the next two days" },
        { label: "Not arrived yet", value: waiting },
        { label: "Checked in", value: checkedIn },
        { label: "Missed", value: missed, attention: true },
      ]}
    />
  );
}

// Turns raw audit-log entries into plain sentences for the admin screens.
// The server's action_type is coarse (most writes are logged as CREATE_REFERRAL),
// so the resource path is the more reliable signal.

const BY_RESOURCE: Array<[RegExp, string]> = [
  [/notifications_read/, "Read notifications"],
  [/notifications_send/, "Sent a notification"],
  [/referrals_submit$/, "Submitted a referral"],
  [/^doctor_referrals$/, "Started a referral"],
  [/referrals_revise$/, "Returned a referral for changes"],
  [/review-checklist/, "Worked through the review checklist"],
  [/liaison_referrals_forward/, "Sent a referral to the receiving hospital"],
  [/liaison_referrals_reject/, "Declined a referral"],
  [/_referrals_read$/, "Opened a referral"],
  [/referrals_accept$/, "Accepted a referral"],
  [/referrals_reject$/, "Declined a referral"],
  [/referrals_redirect$/, "Redirected a referral to another hospital"],
  [/ml-severity-override/, "Changed an AI urgency score"],
  [/emergency-schedule/, "Booked an emergency appointment"],
  [/referrals_arrive$/, "Checked a patient in"],
  [/assign-doctor/, "Assigned a doctor"],
  [/revoke-doctor/, "Removed a doctor"],
  [/clinical_updates/, "Added a clinical update"],
  [/clinical_outcome/, "Recorded the outcome"],
  [/schedule_batch/, "Ran batch scheduling"],
  [/capacity_overrides/, "Changed daily capacity"],
  [/specialist_referrals_department/, "Moved a referral to another department"],
  [/network-routes/, "Changed referral routes"],
  [/admin_config/, "Changed system settings"],
  [/^patients/, "Looked up or registered a patient"],
  [/users|staff/, "Changed a staff account"],
  [/auth_login/, "Signed in"],
  [/auth_logout/, "Signed out"],
];

const BY_ACTION: Record<string, string> = {
  OVERRIDE_ML_SCORE: "Changed an AI urgency score",
  MANUAL_EMERGENCY_SCHEDULE: "Booked an emergency appointment",
  BATCH_SCHEDULE_RUN: "Ran batch scheduling",
  ASSIGN_DOCTOR: "Assigned a doctor",
  ADD_CLINICAL_UPDATE: "Added a clinical update",
  CONFIRM_ARRIVAL: "Checked a patient in",
  OVERRIDE_QUEUE: "Changed a patient's place in the queue",
  UPDATE_SYSTEM_CONFIG: "Changed system settings",
  RECORD_OUTCOME: "Recorded the outcome",
  ACCEPT_REFERRAL: "Accepted a referral",
  REJECT_REFERRAL: "Declined a referral",
  APPROVE_REFERRAL: "Sent a referral to the receiving hospital",
  LOGIN: "Signed in",
  LOGOUT: "Signed out",
};

function humanize(value: string): string {
  const words = value.toLowerCase().replace(/[_-]+/g, " ").trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : "Activity";
}

/** "Accepted a referral", "Checked a patient in", … */
export function describeAudit(actionType?: string | null, resource?: string | null): string {
  const res = (resource || "").trim();
  if (res) {
    for (const [pattern, text] of BY_RESOURCE) if (pattern.test(res)) return text;
  }
  const action = (actionType || "").toUpperCase();
  if (BY_ACTION[action]) return BY_ACTION[action];
  return humanize(res || action);
}

/** Routine reads that clutter an activity summary. */
export function isRoutineAudit(resource?: string | null): boolean {
  return /notifications_read|_referrals_read$|review-checklist/.test(resource || "");
}

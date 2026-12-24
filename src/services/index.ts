import type { Model } from "../data/demo";
export const authService = (m: Model) => m.profile,
  eventService = (m: Model) => m.events,
  categoryService = (m: Model) => m.categories,
  registrationService = (m: Model) => m.entries,
  participantService = (m: Model) =>
    Array.from(new Map(m.entries.map((r) => [r.email, r])).values()),
  teamService = (m: Model) => m.entries.filter((r) => r.team),
  paymentService = registrationService,
  ticketService = (m: Model) =>
    m.entries.filter((r) => r.paid && r.status === "Confirmed"),
  attendanceService = (m: Model) => m.entries.filter((r) => r.attendance),
  certificateService = (m: Model) => m.entries.filter((r) => r.certificate),
  announcementService = (m: Model) => m.notices,
  analyticsService = (m: Model) => ({
    revenue: m.entries.reduce((n, r) => n + (r.paid ? r.amount : 0), 0),
    attendance: attendanceService(m).length,
  });

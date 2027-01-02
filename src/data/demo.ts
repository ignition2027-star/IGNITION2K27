import catalog from "./catalog.json";
export interface Category {
  id: string;
  name: string;
  image: string;
  description: string;
  hidden?: boolean;
}
export interface Contest extends Category {
  coordinators?: string;
  thumbnail?: string;
  paymentQr?: string;
  ruleBook?: string;
  category: string;
  feeLabel?: string;
  mode?: string;
  prize?: string;
  day: string;
  time: string;
  venue: string;
  fee: number;
  size: number;
  // Smallest team, counting the leader. Unset means 1 for solo events, else 2.
  min?: number;
  limit: number;
  deadline: string;
  rules: string;
  closed?: boolean;
}
export interface Person {
  name: string;
  email: string;
  college: string;
  mobile: string;
  branch: string;
  year: string;
}
export interface Entry extends Person {
  id: string;
  event: string;
  team: string;
  members: string[];
  status: string;
  paid: boolean;
  amount: number;
  utr?: string;
  proof?: string;
  audience?: string;
  feeLabel?: string;
  order: string;
  date: string;
  attendance?: string;
  certificate?: string;
  score?: number;
  round?: string;
  winner?: boolean;
}
export interface Staff {
  id: string;
  name: string;
  email: string;
  event: string;
  role: string;
  inactive?: boolean;
  results?: boolean;
}
export interface ClubAdmin {
  email: string;
  name: string;
  club: string;
  active: boolean;
  login: boolean;
  lastSignIn: string | null;
}
export interface Activity {
  id: number;
  at: string;
  actor: string;
  club: string | null;
  action: string;
  detail: string;
}
export interface Notice {
  id: string;
  name: string;
  description: string;
  event: string;
  hidden?: boolean;
}
export const categories: Category[] = catalog.categories;
export const events: Contest[] = catalog.events;
export const profile = {
  name: "",
  email: "",
  mobile: "",
  college: "",
  branch: "",
  year: "",
};
export const entries: Entry[] = [];
export const staff: Staff[] = [];
export const notices: Notice[] = [
  {
    id: "1",
    name: "Festival dates",
    description: "Join us on 7 and 8 January 2027. Event timings are TBA.",
    event: "",
  },
];
export const settings = {
  name: "IGNITION 2K27",
  email: "ignition.mech@anits.edu.in",
  logo: "/branding/ignition-crimson-transparent.webp",
  closed: false,
  alerts: true,
};
export const initial = {
  categories: categories as Category[],
  events,
  entries,
  staff,
  notices,
  settings,
  profile,
  occupied: {} as Record<string, number>,
  cart: [] as string[],
  user: "",
  // The main admin. A club admin has a club id instead.
  admin: false,
  club: "",
  access: [] as ClubAdmin[],
  activity: [] as Activity[],
  crew: "",
};
export type Model = typeof initial;

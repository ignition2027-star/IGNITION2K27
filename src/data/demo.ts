export interface Category {
  id: string;
  name: string;
  image: string;
  description: string;
  hidden?: boolean;
}
export interface Contest extends Category {
  category: string;
  day: string;
  time: string;
  venue: string;
  fee: number;
  size: number;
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
export interface Notice {
  id: string;
  name: string;
  description: string;
  event: string;
  hidden?: boolean;
}
export const categories = [
  "Innovation Arena",
  "Skill Forge",
  "Robo Rush",
  "Game Grid",
  "Idea Pitch",
  "Cineverse",
  "Brain Battle",
  "Instant Thrills",
].map((name, i) => {
  const id = name.toLowerCase().replace(" ", "-");
  return {
    id,
    name,
    image: "/generated/" + id + ".webp",
    description: [
      "Showcase a working prototype.",
      "Put workshop skills to the test.",
      "Build and pilot a robot.",
      "Compete in digital games.",
      "Pitch a solution to a real problem.",
      "Explore visual storytelling.",
      "Test logic and strategy.",
      "Race against the clock.",
    ][i],
  };
});
export const events: Contest[] = [
  "Prototype Expo",
  "Precision Build",
  "Obstacle Run",
  "Arcade Cup",
  "Startup Pitch",
  "Short Film",
  "Chess Challenge",
  "Speed Trial",
  "Line Follower",
].map((name, i) => {
  const c = categories[i === 8 ? 2 : i];
  return {
    ...c,
    id: c.id + "-" + i,
    name,
    category: c.id,
    day: [0, 1, 2, 4].includes(i) ? "07" : "08",
    fee: i % 2 ? 100 : 150,
    size: [0, 2, 4, 5, 8].includes(i) ? 4 : 1,
    time: "",
    venue: "",
    limit: 100,
    deadline: "",
    rules: "TBA",
  };
});
export const profile = {
  name: "Demo Student",
  email: "student@example.test",
  college: "Sample Institute",
  branch: "Mechanical",
  year: "2",
  mobile: "0000000000",
};
export const entries: Entry[] = Array.from({ length: 15 }, (_, i) => {
  const e = events[i % 9];
  return {
    ...profile,
    ...(i
      ? {
          name: "Student " + i,
          email: "student" + i + "@example.test",
          college: "Demo College " + ((i % 3) + 1),
        }
      : {}),
    id: "DEMO-" + (100 + i),
    event: e.id,
    team: e.size > 1 ? "Team " + (i + 1) : "",
    members:
      e.size > 1 ? ["Member " + i + " · member" + i + "@example.test"] : [],
    status: i % 5 === 4 ? "Pending" : "Confirmed",
    paid: i % 5 !== 4,
    amount: e.fee,
    order: "TX-" + (100 + i),
    date: "2026-12-" + (10 + (i % 6)),
    attendance: i % 3 === 1 ? "09:30" : "",
    certificate: i === 0 ? "Participation" : "",
  };
});
export const staff: Staff[] = [
  {
    id: "1",
    name: "Demo coordinator",
    email: "crew@example.test",
    event: events[0].id,
    role: "Student",
    results: true,
  },
];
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
  cart: [] as string[],
  user: "",
  admin: false,
  crew: "",
};
export type Model = typeof initial;

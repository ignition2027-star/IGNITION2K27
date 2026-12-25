import { z } from "zod";
export function isAnits(name: string) {
  return /\banits\b|anil\s+neerukonda\s+institute/i.test(name);
}
export function validCollegeEmail(college: string, email: string) {
  return (
    z.email().safeParse(email).success &&
    (!isAnits(college) || /@anits\.edu\.in$/i.test(email))
  );
}

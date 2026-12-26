/** The pages a payment gateway expects to find, in footer order. */
export const policies = {
  pricing: "Pricing",
  terms: "Terms & Conditions",
  privacy: "Privacy Policy",
  refunds: "Cancellation & Refund Policy",
  delivery: "Shipping & Delivery Policy",
} as const;
export const isPolicy = (page: string): page is keyof typeof policies =>
  Object.hasOwn(policies, page);

export const address = [
  "Department of Mechanical Engineering",
  "Anil Neerukonda Institute of Technology and Sciences (ANITS)",
  "Sangivalasa, Bheemunipatnam Mandal",
  "Visakhapatnam, Andhra Pradesh 531162, India",
];

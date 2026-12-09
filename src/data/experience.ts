export type Role = {
  company: string;
  months: number;          // length of the role, drives the "month gauge"
  remote: boolean;
  location: string;
  /* Everything below is optional. The Experience section shows a line only when it is filled in,
     so nothing is shown that has not been supplied. */
  title?: string;          // e.g. the job title
  dates?: string;          // e.g. "Jun 2025 – Sep 2025"
  bullets?: string[];      // 2-3 short points on what was done
  tech?: string[];         // badges
};

export const experience: Role[] = [
  {
    company: "Internmo",
    months: 4,
    remote: true,
    location: "Gurugram, Haryana",
    // title, dates, bullets and tech have not been supplied yet: add them here and they appear on the timeline.
  },
];

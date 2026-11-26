/**
 * Slots for editable website text stored in Supabase `site_copy`.
 * Follows the same slot + fallback architecture as `media.ts`.
 * Keys must match `^[a-z0-9]+(-[a-z0-9]+)*$` (kebab-case).
 */

import { brandStatement, consultation, experience, founders, origin } from "@/data/brand";

export type CopySlot = {
  key: string;
  section: "Our Story" | "Café & Kitchen" | "Founders" | "Consultation" | "General";
  label: string;
  hint?: string;
  multiline?: boolean;
  fallback: () => string;
};

export const copySlots: CopySlot[] = [
  // --- Our Story ---
  {
    key: "origin-heading",
    section: "Our Story",
    label: "Origin Heading",
    hint: "Section title for the founding story on Our Story page.",
    fallback: () => origin?.heading ?? "How Re Workshop began",
  },
  {
    key: "origin-paragraph-lead",
    section: "Our Story",
    label: "Origin Story - First Paragraph",
    hint: "Dr. Swati's journey reversing her chronic health conditions.",
    multiline: true,
    fallback: () => origin?.paragraphs[0] ?? "",
  },
  {
    key: "origin-paragraph-purpose",
    section: "Our Story",
    label: "Origin Story - Second Paragraph",
    hint: "The mission and kitchen concept statement.",
    multiline: true,
    fallback: () => origin?.paragraphs[1] ?? "",
  },

  // --- Café & Kitchen ---
  {
    key: "kitchen-heading-big",
    section: "Café & Kitchen",
    label: "Kitchen Headline - Accent Part",
    hint: "Highlighted large text (default: 'An Open kitchen').",
    fallback: () => experience.headingParts[0],
  },
  {
    key: "kitchen-heading-rest",
    section: "Café & Kitchen",
    label: "Kitchen Headline - Rest of Line",
    hint: "Following line (default: 'that resets your body.').",
    fallback: () => experience.headingParts[1],
  },
  {
    key: "kitchen-pointer-watch-title",
    section: "Café & Kitchen",
    label: "Pointer 1 Title (Kitchen)",
    fallback: () => experience.pointers.watch.title,
  },
  {
    key: "kitchen-pointer-watch-body",
    section: "Café & Kitchen",
    label: "Pointer 1 Description",
    multiline: true,
    fallback: () => experience.pointers.watch.body,
  },
  {
    key: "kitchen-pointer-menu-title",
    section: "Café & Kitchen",
    label: "Pointer 2 Title (Dishes & Drinks)",
    fallback: () => experience.pointers.menu.title,
  },
  {
    key: "kitchen-pointer-menu-body",
    section: "Café & Kitchen",
    label: "Pointer 2 Description",
    multiline: true,
    fallback: () => experience.pointers.menu.body,
  },
  {
    key: "kitchen-pointer-code-title",
    section: "Café & Kitchen",
    label: "Pointer 3 Title (No-Compromise Code)",
    fallback: () => experience.pointers.code.title,
  },
  {
    key: "kitchen-pointer-code-body",
    section: "Café & Kitchen",
    label: "Pointer 3 Description",
    multiline: true,
    fallback: () => experience.pointers.code.body,
  },
  {
    key: "kitchen-pointer-home-title",
    section: "Café & Kitchen",
    label: "Pointer 4 Title (Take Grains Home)",
    fallback: () => experience.pointers.home.title,
  },
  {
    key: "kitchen-pointer-home-body",
    section: "Café & Kitchen",
    label: "Pointer 4 Description",
    multiline: true,
    fallback: () => experience.pointers.home.body,
  },

  // --- Founders ---
  {
    key: "founder-swati-name",
    section: "Founders",
    label: "Dr. Swati - Display Name",
    fallback: () => founders.people[0]?.name ?? "Dr. (Mrs.) Swati Chhajed",
  },
  {
    key: "founder-swati-lead",
    section: "Founders",
    label: "Dr. Swati - Lead Headline",
    multiline: true,
    fallback: () => founders.people[0]?.lead ?? "",
  },
  {
    key: "founder-swati-bio",
    section: "Founders",
    label: "Dr. Swati - Bio",
    multiline: true,
    fallback: () => founders.people[0]?.bio ?? "",
  },
  {
    key: "founder-anshumala-name",
    section: "Founders",
    label: "Mrs. Anshumala - Display Name",
    fallback: () => founders.people[1]?.name ?? "Mrs. Anshumala Dhagat",
  },
  {
    key: "founder-anshumala-lead",
    section: "Founders",
    label: "Mrs. Anshumala - Lead Headline",
    multiline: true,
    fallback: () => founders.people[1]?.lead ?? "",
  },
  {
    key: "founder-anshumala-bio",
    section: "Founders",
    label: "Mrs. Anshumala - Bio",
    multiline: true,
    fallback: () => founders.people[1]?.bio ?? "",
  },
  {
    key: "founder-samay-name",
    section: "Founders",
    label: "Mr. Samay - Display Name",
    fallback: () => founders.people[2]?.name ?? "Mr. Samay Shrivastava",
  },
  {
    key: "founder-samay-lead",
    section: "Founders",
    label: "Mr. Samay - Lead Headline",
    multiline: true,
    fallback: () => founders.people[2]?.lead ?? "",
  },
  {
    key: "founder-samay-bio",
    section: "Founders",
    label: "Mr. Samay - Bio",
    multiline: true,
    fallback: () => founders.people[2]?.bio ?? "",
  },

  // --- Consultation & General ---
  {
    key: "consultation-title",
    section: "Consultation",
    label: "Consultation Title",
    fallback: () => consultation.title,
  },
  {
    key: "consultation-topic",
    section: "Consultation",
    label: "Consultation Subtitle",
    fallback: () => consultation.topic,
  },
  {
    key: "consultation-story",
    section: "Consultation",
    label: "Consultation Story / Copy",
    multiline: true,
    fallback: () => consultation.story,
  },
  {
    key: "brand-statement",
    section: "General",
    label: "Brand Statement",
    hint: "Highlighted slogan on busy routine & nutrition.",
    multiline: true,
    fallback: () => brandStatement,
  },
];

export const copySlotsByKey = new Map<string, CopySlot>(copySlots.map((slot) => [slot.key, slot]));

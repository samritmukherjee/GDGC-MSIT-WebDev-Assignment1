export interface MarqueeItem {
  label: string;
  color: string;
}

export type ManifestoWord = readonly [string, 0 | 1];

export type StatPatternKind = "curve" | "bars" | "grid" | "steps";

export interface ChapterStat {
  to: number;
  suffix: string;
  label: string;
  detail: string;
  pattern: StatPatternKind;
  code: string;
  color: string;
  tint: string;
  glyph: string;
  image: string;
  imageAlt: string;
}

export type DomainId = "web" | "app" | "ai" | "cloud" | "design" | "dsa";

export interface LearningDomain {
  id: DomainId;
  n: string;
  t: string;
  d: string;
  tools: readonly string[];
  lv: string;
  c: string;
  tint: string;
}

export interface ChapterEvent {
  d: string;
  m: string;
  tg: string;
  t: string;
  p: string;
  c: string;
  image: string;
  alt: string;
}

export interface YearMilestone {
  step: string;
  month: string;
  title: string;
  desc: string;
  color: string;
}

export interface CampusPathway {
  step: string;
  open: string;
  close: string;
  audience: string;
  tag: string;
  title: string;
  summary: string;
  points: readonly string[];
  cta: string;
  color: string;
  tint: string;
}

export type BracketPair = readonly [string, string];

export interface ShippedProject {
  id: string;
  n: string;
  t: string;
  d: string;
  tc: string;
  y: string;
  c: string;
  image?: string;
}

export interface CrewMember {
  frame: string;
  role: string;
  initials: string;
  dept: string;
  brackets: BracketPair;
  stat: string;
  label: string;
  color: string;
  tint: string;
  photo: string | null;
}

export type MemberQuote = readonly [quote: string, role: string, cohort: string];

export type FaqItem = readonly [question: string, answer: string];

export type AuthModalTab = "join" | "login" | "admin";

export interface AuthModalState {
  eventName: string;
  initialTab?: AuthModalTab;
  notice?: string;
}

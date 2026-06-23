export type Source = {
  doc: string;
  clause?: string | null;
  page?: number | null;
  image?: string;
  note?: string;
};

export type Responsibility = {
  topic: string;
  party: "tenant" | "landlord" | string;
  source: Source;
};

export type ResolvedTerm = {
  key: string;
  label: string;
  value: string;
  detail?: string;
  source: Source;
  supersedes?: string;
  excluded?: string[];
  included?: string[];
  struck?: { label: string; source: Source }[];
  responsibilities?: Responsibility[];
};

export type Strikethrough = {
  doc: string;
  page: number;
  label: string;
  description: string;
  image: string;
};

export type LeaseDocument = {
  id: string;
  title: string;
  type: string;
  date: string;
  filenameDate?: string | null;
  pages: number;
  file: string;
  note?: string;
};

export type LeaseRecord = {
  id: string;
  tenant: { name: string; rep?: string; guarantor?: string };
  landlord: { current: string; history: string[]; source: Source };
  property: { address: string; unit?: string; areas?: string; source: Source };
  baseLeaseDate: string;
  headline: string;
  nextActionableDate: {
    date: string;
    kind: string;
    label: string;
    explanation: string;
    source: Source;
  };
  terms: ResolvedTerm[];
  strikethroughs: Strikethrough[];
  documents: LeaseDocument[];
};

export type MockTenant = {
  id: string;
  tenant: string;
  property: string;
  nextDate: string;
  kind: string;
};

export type Manifest = {
  generatedNote: string;
  records: { id: string; tenant: string; property: string; file: string }[];
  mockTenants: MockTenant[];
  dataQuirks: string[];
};

export type OverviewRow = {
  id: string;
  tenant: string;
  property: string;
  nextDate: string;
  kind: string;
  daysRemaining: number;
  status: "urgent" | "upcoming" | "ok";
  href: string | null;
  demo?: boolean;
};

export type EmailItem = {
  id: string;
  from: string;
  fromName: string;
  to: string;
  subject: string;
  received: string;
  propertyHint: string;
  tenantHint: string;
  issueType: string;
  recordId: string;
  body: string;
  expectedAnswer: {
    responsibleParty: string;
    summary: string;
    citations: Source[];
  };
};

export type LeaseRow = {
  record: LeaseRecord;
  nextDate: string;
  daysRemaining: number;
  status: "urgent" | "upcoming" | "ok";
};

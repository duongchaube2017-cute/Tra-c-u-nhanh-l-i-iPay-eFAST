export type StaffRole =
  | 'all'
  | 'gdv'
  | 'tindung'
  | 'hotro'
  | 'efast';

export type ServiceChannel =
  | 'all'
  | 'ipay-login'
  | 'ekyc-sth'
  | 'shield'
  | 'tiet-kiem-vay'
  | 'chuyen-tien-phi'
  | 'efast'
  | 'vbi-digigold';

export type ResolutionLevel = 'customer' | 'counter' | 'itd-bss';

export interface ErrorCase {
  id: string;
  code: string;
  title: string;
  channel: Exclude<ServiceChannel, 'all'>;
  channelLabel: string;
  roles: Exclude<StaffRole, 'all'>[];
  resolutionLevel: ResolutionLevel;
  resolutionLabel: string;
  errorMessage: string;
  reality: string;
  rootCause: string;
  steps: string[];
  advisoryNote: string;
  customerScript: string;
  systems: string[];
  escalationContact: string;
  referenceDoc: string;
  sampleImage?: string;
}

export interface ErrorCodeRow {
  code: string;
  group: 'shield' | 'ekyc' | 'restriction' | 'vcoms' | 'core-app' | 'efast';
  groupLabel: string;
  meaning: string;
  action: string;
  handler: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  keyPoints?: string[];
  owner?: string;
}

export interface PortalLink {
  id: string;
  title: string;
  description: string;
  url: string;
  category: 'official' | 'support-tool' | 'document';
  ctaLabel: string;
}

export interface EmailTemplate {
  id: string;
  title: string;
  recipient: string;
  subject: string;
  body: string;
  whenToUse: string;
}

export interface ContactNode {
  id: string;
  name: string;
  scope: string;
  contact: string;
  channelType: string;
}

export interface ContentData {
  appMeta: {
    brandName: string;
    officialWebsite: string;
    hotline: string;
    disclaimer: string;
  };
  roles: { id: StaffRole; label: string }[];
  channels: { id: ServiceChannel; label: string }[];
  errorCases: ErrorCase[];
  errorCodes: ErrorCodeRow[];
  faqs: FaqItem[];
  portalLinks: PortalLink[];
  emailTemplates: EmailTemplate[];
  contacts: ContactNode[];
}

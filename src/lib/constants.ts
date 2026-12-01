export const JURISDICTIONS = [
  "Lagos State",
  "Abuja (FCT)",
  "Rivers State",
  "Ogun State",
  "Kano State",
  "Oyo State",
  "Federal (Nigeria)",
] as const;

export const USER_TYPES = [
  "Regular person",
  "Tenant",
  "Landlord",
  "Employee",
  "Employer",
  "Service Provider",
  "Client",
  "Business Partner",
  "Lawyer",
  "Business Owner",
] as const;

export const DOC_TYPES = [
  "Tenancy Agreement",
  "Employment Contract",
  "NDA",
  "Affidavit",
  "Business Partnership Agreement",
  "Service Agreement",
] as const;

export const SUGGESTER_DOC_TYPES = [
  "Tenancy Agreement",
  "Employment Contract",
  "NDA",
  "Partnership Agreement",
  "Service Agreement",
] as const;

export const SUGGESTER_JURISDICTIONS = [
  "Lagos State",
  "Abuja (FCT)",
  "Rivers State",
  "Federal (Nigeria)",
] as const;

export const SCAN_ROLES = [
  "Tenant",
  "Landlord",
  "Employee",
  "Employer",
  "Service Provider",
  "Client",
  "Business Partner",
] as const;

export const PLAIN_LANGUAGES = [
  "Simple English",
  "Nigerian Pidgin",
  "Yoruba",
  "Igbo",
  "Hausa",
] as const;

export const PLAIN_ROLES = [
  "Tenant",
  "Landlord",
  "Employee",
  "Employer",
  "Regular person",
] as const;

export const NEGOTIATION_POSITIONS = [
  "Tenant (less leverage)",
  "Tenant (strong leverage)",
  "Job seeker",
  "Experienced hire",
  "Service provider",
  "Client/buyer",
] as const;

export const NEGOTIATION_GOALS = [
  "Better terms overall",
  "Longer duration/stability",
  "Lower financial obligation",
  "More exit flexibility",
  "IP/confidentiality protection",
] as const;

export const FEATURE_LABELS: Record<string, string> = {
  draft: "Draft Document",
  scan: "Scan & Flag",
  plain: "Plain English",
  negotiate: "Negotiation Coach",
  clauses: "Clause Suggester",
};

export const DISCLAIMER =
  "Veto is a proof of concept. It is not a law firm, does not provide legal advice or legal representation, and creates no lawyer-client relationship. Output is AI-generated, may be inaccurate or incomplete, and must not be relied on. Consult a qualified Nigerian lawyer before signing or acting on any legal document.";

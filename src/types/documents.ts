export type ToolSlug =
  | 'biodata'
  | 'application-letter'
  | 'fresher-resume'
  | 'rent-receipt';

export type BioDataTheme = 'maroon-gold' | 'royal-blue' | 'emerald';
export type PhotoFrameShape = 'circle' | 'rounded';

export interface BioDataState {
  theme: BioDataTheme;
  headingTitle: string;
  showHoroscope: boolean;
  photoDataUrl: string;
  photoFrame: PhotoFrameShape;
  // Personal
  fullName: string;
  dateOfBirth: string;
  timeOfBirth: string;
  placeOfBirth: string;
  height: string;
  complexion: string;
  religionCaste: string;
  motherTongue: string;
  maritalStatus: string;
  education: string;
  occupation: string;
  companyName: string;
  annualIncome: string;
  workLocation: string;
  // Family
  fatherName: string;
  fatherOccupation: string;
  motherName: string;
  motherOccupation: string;
  siblings: string;
  familyType: string;
  nativePlace: string;
  // Horoscope / Rashi
  rashi: string;
  nakshatra: string;
  gotra: string;
  manglik: string;
  // Contact
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  residentialAddress: string;
  // Partner expectation (optional short line)
  partnerExpectation: string;
}

export type LetterPresetId =
  | 'bonafide'
  | 'bank-kyc'
  | 'medical-leave'
  | 'bank-closing'
  | 'tc-character';

export interface ApplicationLetterState {
  presetId: LetterPresetId;
  senderName: string;
  senderDetails: string;
  senderAddress: string;
  senderPhone: string;
  senderEmail: string;
  recipientTitle: string;
  recipientInstitution: string;
  recipientAddress: string;
  date: string;
  subject: string;
  salutation: string;
  reasonDetails: string;
  additionalReference: string;
  customBody: string;
  useCustomBody: boolean;
  closingPhrase: string;
}

export type ResumeLayout = 'classic-ats' | 'modern-accent';

export interface ResumeEducationRow {
  id: string;
  qualification: string;
  institution: string;
  boardUniversity: string;
  year: string;
  score: string;
}

export interface ResumeProjectItem {
  id: string;
  title: string;
  roleTech: string;
  duration: string;
  description: string;
}

export interface FresherResumeState {
  layout: ResumeLayout;
  fullName: string;
  targetRole: string;
  phone: string;
  email: string;
  cityState: string;
  linkedin: string;
  githubPortfolio: string;
  careerObjective: string;
  education: ResumeEducationRow[];
  technicalSkills: string;
  softSkills: string;
  languages: string;
  projects: ResumeProjectItem[];
  certifications: string;
  achievements: string;
  declaration: string;
  declarationDate: string;
  declarationPlace: string;
}

export type ReceiptMode = 'hra-rent' | 'cash-memo';
export type RentFrequency = 'monthly' | 'quarterly';

export interface CashMemoItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface RentReceiptState {
  mode: ReceiptMode;
  // HRA fields
  tenantName: string;
  landlordName: string;
  landlordPan: string;
  propertyAddress: string;
  monthlyRent: number;
  frequency: RentFrequency;
  periodStartMonth: string; // YYYY-MM
  receiptCount: number; // 1 to 12 for monthly, 1 to 4 for quarterly
  paymentMode: string;
  receiptDate: string;
  receiptCity: string;
  // Cash Memo fields
  businessName: string;
  businessTagline: string;
  businessAddress: string;
  businessPhone: string;
  businessGstin: string;
  memoNumber: string;
  memoDate: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  cashPaymentMode: string;
  taxPercent: number;
  discountAmount: number;
  memoNotes: string;
  items: CashMemoItem[];
}

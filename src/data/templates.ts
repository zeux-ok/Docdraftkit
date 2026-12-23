import type {
  ApplicationLetterState,
  BioDataState,
  FresherResumeState,
  LetterPresetId,
  RentReceiptState,
} from '../types/documents';

export interface LetterPresetMeta {
  id: LetterPresetId;
  label: string;
  shortLabel: string;
  defaultRecipientTitle: string;
  defaultRecipientInstitution: string;
  defaultRecipientAddress: string;
  defaultSubject: string;
  defaultReason: string;
  defaultReferenceLabel: string;
  defaultReferencePlaceholder: string;
  buildBody: (state: ApplicationLetterState) => string;
}

export const LETTER_PRESETS: Record<LetterPresetId, LetterPresetMeta> = {
  bonafide: {
    id: 'bonafide',
    label: 'College / School Bonafide Certificate Request',
    shortLabel: 'Bonafide Certificate',
    defaultRecipientTitle: 'The Principal',
    defaultRecipientInstitution: 'St. Xavier’s Institute of Engineering',
    defaultRecipientAddress: 'Mahim, Mumbai – 400016, Maharashtra',
    defaultSubject: 'Request for Issuance of Bonafide Certificate',
    defaultReason: 'applying for the Post-Matric Scholarship and opening a student savings bank account',
    defaultReferenceLabel: 'Roll / Admission No. & Course',
    defaultReferencePlaceholder: 'e.g., B.E. Computer Engineering, Sem VI, Roll No. 2024CE042',
    buildBody: (s) => {
      const ref = s.senderDetails.trim()
        ? `, currently enrolled as ${s.senderDetails.trim()}`
        : '';
      const purpose = s.reasonDetails.trim() || 'official verification purposes';
      const extra = s.additionalReference.trim()
        ? `\n\nFor your kind reference, ${s.additionalReference.trim()}. I have attached a self-attested copy of my College ID card and current semester fee receipt for verification.`
        : '\n\nI have attached a self-attested copy of my Student ID card and latest fee receipt for your kind verification.';
      return `With due respect, I, ${s.senderName || '[Your Name]'}${ref}, would like to request you to kindly issue a Bonafide Certificate in my name.\n\nI urgently require this certificate for ${purpose}.${extra}\n\nI shall be deeply grateful if you could process my request and issue the certificate at the earliest convenience.`;
    },
  },
  'bank-kyc': {
    id: 'bank-kyc',
    label: 'Bank Account KYC Update / Mobile Number Change Letter',
    shortLabel: 'Bank KYC / Mobile Update',
    defaultRecipientTitle: 'The Branch Manager',
    defaultRecipientInstitution: 'State Bank of India',
    defaultRecipientAddress: 'MG Road Branch, Bengaluru – 560001, Karnataka',
    defaultSubject: 'Request for Re-KYC Update and Registered Mobile Number Change',
    defaultReason: 'my previous SIM card is permanently deactivated and I need to receive OTPs and SMS alerts on my active mobile number',
    defaultReferenceLabel: 'Bank Account Number & CIF',
    defaultReferencePlaceholder: 'e.g., Savings A/c No. 32904511876, CIF 884512093',
    buildBody: (s) => {
      const acc = s.senderDetails.trim() || '[Account Number]';
      const reason = s.reasonDetails.trim() || 'updating my latest contact and identity records';
      const extra = s.additionalReference.trim()
        ? `\n\nNew Details / Reference: ${s.additionalReference.trim()}.`
        : '';
      return `I hold an active bank account with your branch bearing ${acc} in the name of ${s.senderName || '[Your Name]'}. I am writing to formally request an update to my KYC records and registered mobile number linked to this account.\n\nThis update is required because ${reason}.${extra}\n\nI have enclosed self-attested photocopies of my Aadhaar Card, PAN Card, and a copy of my bank passbook front page for verification. Originals are available for inspection.\n\nKindly update my details in the core banking system and confirm once completed.`;
    },
  },
  'medical-leave': {
    id: 'medical-leave',
    label: 'Medical / Sick Leave Application (School/College/Office)',
    shortLabel: 'Medical / Sick Leave',
    defaultRecipientTitle: 'The Head of Department / HR Manager',
    defaultRecipientInstitution: 'Apex Technosystems Pvt. Ltd.',
    defaultRecipientAddress: 'Sector 62, Noida – 201309, Uttar Pradesh',
    defaultSubject: 'Application for Medical / Sick Leave',
    defaultReason: 'acute viral fever and throat infection from 24 December 2026 to 27 December 2026 (4 days), and my doctor has advised strict bed rest',
    defaultReferenceLabel: 'Employee ID / Class & Roll No.',
    defaultReferencePlaceholder: 'e.g., Employee ID AT-1492 (Software Trainee) or Class XII-B, Roll 18',
    buildBody: (s) => {
      const idText = s.senderDetails.trim() ? ` (${s.senderDetails.trim()})` : '';
      const reason = s.reasonDetails.trim() || 'medical reasons requiring rest and recovery';
      const extra = s.additionalReference.trim()
        ? `\n\nHandover / Contact Note: ${s.additionalReference.trim()}.`
        : '\n\nI will remain reachable on phone in case of any urgent requirement and will ensure all pending tasks are completed promptly upon my return.';
      return `Respectfully, I, ${s.senderName || '[Your Name]'}${idText}, wish to inform you that I am unable to attend duty / classes due to ${reason}.\n\nI have consulted a registered physician and will submit the medical prescription and fitness certificate when I resume.${extra}\n\nI kindly request you to grant me leave for the mentioned period and oblige.`;
    },
  },
  'bank-closing': {
    id: 'bank-closing',
    label: 'Bank Account Closing / Transfer Request',
    shortLabel: 'Account Closing / Transfer',
    defaultRecipientTitle: 'The Branch Manager',
    defaultRecipientInstitution: 'HDFC Bank Ltd.',
    defaultRecipientAddress: 'FC Road Branch, Pune – 411004, Maharashtra',
    defaultSubject: 'Request for Permanent Closure of Savings Bank Account',
    defaultReason: 'I have permanently relocated to another city for work and am already maintaining an active salary account there',
    defaultReferenceLabel: 'Account Number & Transfer Details',
    defaultReferencePlaceholder: 'e.g., A/c No. 50100492817362, transfer balance to IFSC SBIN0001234',
    buildBody: (s) => {
      const acc = s.senderDetails.trim() || '[Account Number]';
      const reason = s.reasonDetails.trim() || 'personal financial consolidation';
      const extra = s.additionalReference.trim()
        ? `\n\nBalance Settlement Instruction: ${s.additionalReference.trim()}.`
        : '\n\nI request you to settle the remaining balance along with accrued interest by issuing a Demand Draft / transferring to my alternate account.';
      return `I, ${s.senderName || '[Your Name]'}, maintain a bank account with your branch bearing ${acc}. Through this letter, I formally request you to close this account permanently.\n\nReason for closure: ${reason}.${extra}\n\nI am returning my unused cheque book leaves, debit card (cut across the chip), and passbook along with self-attested copies of my Aadhaar and PAN card. Kindly confirm that no standing instructions or auto-debit charges remain active and issue a written closure acknowledgement.`;
    },
  },
  'tc-character': {
    id: 'tc-character',
    label: 'Character / Transfer Certificate (TC) Application',
    shortLabel: 'TC / Character Certificate',
    defaultRecipientTitle: 'The Principal',
    defaultRecipientInstitution: 'Delhi Public School',
    defaultRecipientAddress: 'Vasant Kunj, New Delhi – 110070',
    defaultSubject: 'Application for Transfer Certificate (TC) and Character Certificate',
    defaultReason: 'I have completed my final board examinations and require both certificates to complete my undergraduate admission formalities',
    defaultReferenceLabel: 'Class, Session & Admission No.',
    defaultReferencePlaceholder: 'e.g., Class XII Science (2025–26), Admission No. DPS-7841',
    buildBody: (s) => {
      const details = s.senderDetails.trim() ? `, ${s.senderDetails.trim()}` : '';
      const reason = s.reasonDetails.trim() || 'higher education admission requirements';
      const extra = s.additionalReference.trim()
        ? `\n\nAdditional Details: ${s.additionalReference.trim()}.`
        : '\n\nI confirm that all school tuition fees, library books, laboratory dues, and transport charges have been cleared in full.';
      return `With respect, I, ${s.senderName || '[Your Name]'}${details}, submit this application to request the issuance of my Transfer Certificate (TC) along with a Conduct/Character Certificate.\n\nI need these documents because ${reason}.${extra}\n\nCopies of my latest marksheet and No-Dues clearance slip are enclosed herewith. Kindly issue the Transfer Certificate and Character Certificate at your earliest convenience.`;
    },
  },
};

export const LETTER_PRESET_ORDER: LetterPresetId[] = [
  'bonafide',
  'bank-kyc',
  'medical-leave',
  'bank-closing',
  'tc-character',
];

export function formatIndianDateInput(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatReadableDate(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export const DEFAULT_BIODATA_STATE: BioDataState = {
  theme: 'maroon-gold',
  headingTitle: 'MARRIAGE BIO-DATA',
  showHoroscope: true,
  photoDataUrl: '',
  photoFrame: 'rounded',
  fullName: 'Ananya Deshmukh',
  dateOfBirth: '14 August 1998',
  timeOfBirth: '06:45 AM',
  placeOfBirth: 'Pune, Maharashtra',
  height: "5' 4\" (163 cm)",
  complexion: 'Fair',
  religionCaste: 'Hindu – Brahmin (Deshastha)',
  motherTongue: 'Marathi',
  maritalStatus: 'Never Married',
  education: 'M.Tech in Computer Science (VJTI Mumbai)',
  occupation: 'Senior Software Engineer',
  companyName: 'Persistent Systems Ltd.',
  annualIncome: '₹18.5 LPA',
  workLocation: 'Pune, Maharashtra',
  fatherName: 'Mr. Rajesh Deshmukh',
  fatherOccupation: 'Chief Manager, Bank of Maharashtra',
  motherName: 'Mrs. Vandana Deshmukh',
  motherOccupation: 'Homemaker',
  siblings: '1 Younger Brother (Unmarried, Pursuing B.Tech)',
  familyType: 'Nuclear, Moderate Family Values',
  nativePlace: 'Satara, Maharashtra',
  rashi: 'Tula (Libra)',
  nakshatra: 'Swati',
  gotra: 'Kashyap',
  manglik: 'No',
  contactPerson: 'Mr. Rajesh Deshmukh (Father)',
  contactPhone: '+91 98230 00142',
  contactEmail: 'deshmukh.family@example.com',
  residentialAddress: 'Flat 402, Shivshakti Residency, Kothrud, Pune – 411038',
  partnerExpectation:
    'Well-educated, respectful, and family-oriented partner settled in Pune, Mumbai, or Bengaluru with a positive outlook on life.',
};

export const EMPTY_BIODATA_STATE: BioDataState = {
  ...DEFAULT_BIODATA_STATE,
  photoDataUrl: '',
  fullName: '',
  dateOfBirth: '',
  timeOfBirth: '',
  placeOfBirth: '',
  height: '',
  complexion: '',
  religionCaste: '',
  motherTongue: '',
  maritalStatus: 'Never Married',
  education: '',
  occupation: '',
  companyName: '',
  annualIncome: '',
  workLocation: '',
  fatherName: '',
  fatherOccupation: '',
  motherName: '',
  motherOccupation: '',
  siblings: '',
  familyType: '',
  nativePlace: '',
  rashi: '',
  nakshatra: '',
  gotra: '',
  manglik: '',
  contactPerson: '',
  contactPhone: '',
  contactEmail: '',
  residentialAddress: '',
  partnerExpectation: '',
};

export const DEFAULT_LETTER_STATE: ApplicationLetterState = {
  presetId: 'bonafide',
  senderName: 'Rohan Kulkarni',
  senderDetails: 'B.E. Computer Engineering, Sem VI, Roll No. 2024CE042',
  senderAddress: 'Room 14, Shivneri Hostel, Mahim, Mumbai – 400016',
  senderPhone: '+91 98200 11223',
  senderEmail: 'rohan.kulkarni@example.com',
  recipientTitle: LETTER_PRESETS.bonafide.defaultRecipientTitle,
  recipientInstitution: LETTER_PRESETS.bonafide.defaultRecipientInstitution,
  recipientAddress: LETTER_PRESETS.bonafide.defaultRecipientAddress,
  date: formatIndianDateInput(new Date(2026, 11, 23)),
  subject: LETTER_PRESETS.bonafide.defaultSubject,
  salutation: 'Respected Sir / Madam,',
  reasonDetails: LETTER_PRESETS.bonafide.defaultReason,
  additionalReference: 'My semester fees for AY 2026–27 have been fully paid (Receipt No. FEE-88412)',
  customBody: '',
  useCustomBody: false,
  closingPhrase: 'Yours faithfully,',
};

export function getResolvedLetterBody(state: ApplicationLetterState): string {
  if (state.useCustomBody && state.customBody.trim()) {
    return state.customBody.trim();
  }
  return LETTER_PRESETS[state.presetId].buildBody(state);
}

export function getPlainTextLetter(state: ApplicationLetterState): string {
  const dateStr = formatReadableDate(state.date);
  const body = getResolvedLetterBody(state);
  const senderBlock = [
    state.senderName,
    state.senderDetails,
    state.senderAddress,
    state.senderPhone ? `Phone: ${state.senderPhone}` : '',
    state.senderEmail ? `Email: ${state.senderEmail}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const recipientBlock = [
    'To,',
    state.recipientTitle,
    state.recipientInstitution,
    state.recipientAddress,
  ]
    .filter(Boolean)
    .join('\n');

  return [
    senderBlock,
    '',
    `Date: ${dateStr}`,
    '',
    recipientBlock,
    '',
    `Subject: ${state.subject}`,
    '',
    state.salutation,
    '',
    body,
    '',
    'Thanking you,',
    '',
    state.closingPhrase,
    '',
    state.senderName || '[Your Signature]',
    state.senderDetails,
    state.senderPhone ? `Contact: ${state.senderPhone}` : '',
  ]
    .filter((line, idx, arr) => {
      if (line === '' && arr[idx - 1] === '') return false;
      return true;
    })
    .join('\n');
}

export const DEFAULT_RESUME_STATE: FresherResumeState = {
  layout: 'modern-accent',
  fullName: 'Siddharth Verma',
  targetRole: 'Graduate Software Engineer · Java / React / SQL',
  phone: '+91 98765 43210',
  email: 'siddharth.verma@example.com',
  cityState: 'Bengaluru, Karnataka',
  linkedin: 'linkedin.com/in/siddharth-verma-dev',
  githubPortfolio: 'github.com/siddharthverma',
  careerObjective:
    'Detail-oriented Computer Science graduate (2026) with strong foundations in Data Structures, Java, React, and SQL. Seeking an entry-level Software Engineer role to contribute clean, reliable code and grow within a collaborative engineering team.',
  education: [
    {
      id: 'edu-1',
      qualification: 'B.Tech (Computer Science)',
      institution: 'VIT Vellore',
      boardUniversity: 'Vellore Institute of Technology',
      year: '2026',
      score: '8.74 CGPA',
    },
    {
      id: 'edu-2',
      qualification: 'Class XII (Higher Secondary)',
      institution: 'Kendriya Vidyalaya No. 1',
      boardUniversity: 'CBSE',
      year: '2022',
      score: '93.2%',
    },
    {
      id: 'edu-3',
      qualification: 'Class X (Secondary)',
      institution: 'Kendriya Vidyalaya No. 1',
      boardUniversity: 'CBSE',
      year: '2020',
      score: '94.8%',
    },
  ],
  technicalSkills:
    'Languages: Java, Python, JavaScript (ES6+), TypeScript, SQL · Web: React, Node.js, HTML5, Tailwind CSS, REST APIs · Tools: Git, GitHub, Postman, MySQL, VS Code',
  softSkills: 'Analytical Problem Solving, Clear Written Communication, Team Collaboration, Adaptability',
  languages: 'English (Fluent), Hindi (Native)',
  projects: [
    {
      id: 'proj-1',
      title: 'Campus Placement & Interview Tracker',
      roleTech: 'Full-Stack Project · React, Node.js, MySQL',
      duration: 'Jan 2026 – Apr 2026',
      description:
        'Built a responsive web portal for 320+ final-year students to track company eligibility, aptitude dates, and interview rounds with automated email reminders.',
    },
    {
      id: 'proj-2',
      title: 'Expense Split & Budget CLI / Web App',
      roleTech: 'Web App · JavaScript, Tailwind CSS, LocalStorage',
      duration: 'Aug 2025 – Oct 2025',
      description:
        'Designed a hostel bill-splitting tool implementing a minimum-cash-flow algorithm to reduce monthly settlement transactions by up to 45%.',
    },
  ],
  certifications:
    'Oracle Certified Associate – Java SE · NPTEL Joy of Computing Using Python (Elite) · Responsive Web Design (freeCodeCamp)',
  achievements:
    'Finalist, Smart India Hackathon 2025 (Internal Round) · Solved 350+ DSA problems on LeetCode & GeeksforGeeks · Student Coordinator, Coding Club',
  declaration:
    'I hereby declare that all the information furnished above is true, complete, and correct to the best of my knowledge and belief.',
  declarationDate: '23 December 2026',
  declarationPlace: 'Bengaluru',
};

export const EMPTY_RESUME_STATE: FresherResumeState = {
  layout: 'classic-ats',
  fullName: '',
  targetRole: '',
  phone: '',
  email: '',
  cityState: '',
  linkedin: '',
  githubPortfolio: '',
  careerObjective: '',
  education: [
    {
      id: 'edu-g',
      qualification: 'Graduation (B.Tech / B.Com / B.Sc)',
      institution: '',
      boardUniversity: '',
      year: '',
      score: '',
    },
    {
      id: 'edu-12',
      qualification: 'Class XII (HSC)',
      institution: '',
      boardUniversity: '',
      year: '',
      score: '',
    },
    {
      id: 'edu-10',
      qualification: 'Class X (SSC)',
      institution: '',
      boardUniversity: '',
      year: '',
      score: '',
    },
  ],
  technicalSkills: '',
  softSkills: '',
  languages: '',
  projects: [
    {
      id: 'proj-empty-1',
      title: '',
      roleTech: '',
      duration: '',
      description: '',
    },
  ],
  certifications: '',
  achievements: '',
  declaration:
    'I hereby declare that all the information furnished above is true and correct to the best of my knowledge and belief.',
  declarationDate: formatReadableDate(formatIndianDateInput(new Date(2026, 11, 23))),
  declarationPlace: '',
};

export const DEFAULT_RENT_RECEIPT_STATE: RentReceiptState = {
  mode: 'hra-rent',
  tenantName: 'Priya Nair',
  landlordName: 'Mr. Suresh Rao',
  landlordPan: 'ABCPR1234K',
  propertyAddress: 'Flat 204, Lakshmi Enclave, Indiranagar 2nd Stage, Bengaluru – 560038',
  monthlyRent: 18500,
  frequency: 'monthly',
  periodStartMonth: '2026-04',
  receiptCount: 3,
  paymentMode: 'UPI / NEFT Bank Transfer',
  receiptDate: formatIndianDateInput(new Date(2026, 11, 23)),
  receiptCity: 'Bengaluru',
  // Cash Memo defaults
  businessName: 'Shree Ganesh Stationery & Print Hub',
  businessTagline: 'Office Supplies · Laser Printing · Binding & Exam Forms',
  businessAddress: 'Shop 12, Station Road, Near City Bus Stand, Nashik – 422001',
  businessPhone: '+91 98220 44551',
  businessGstin: '',
  memoNumber: 'CM-2027-014',
  memoDate: formatIndianDateInput(new Date(2026, 11, 23)),
  customerName: 'Vikram Joshi',
  customerPhone: '+91 98901 33445',
  customerAddress: 'College Road, Nashik – 422005',
  cashPaymentMode: 'UPI / Cash',
  taxPercent: 0,
  discountAmount: 50,
  memoNotes: 'Goods once sold will not be taken back. Subject to Nashik jurisdiction.',
  items: [
    { id: 'item-1', description: 'A4 JK Copier Paper Ream (500 Sheets)', quantity: 2, rate: 310 },
    { id: 'item-2', description: 'Spiral Binding & Color Print Set', quantity: 3, rate: 180 },
    { id: 'item-3', description: 'Blue Ballpoint Pens (Pack of 10)', quantity: 1, rate: 120 },
  ],
};

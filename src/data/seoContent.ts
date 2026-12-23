import type { ToolSlug } from '../types/documents';

export const BASE_SITE_URL = 'https://docdraftkit.examphotokit.workers.dev/';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ToolSeoContent {
  slug: ToolSlug;
  navLabel: string;
  shortTitle: string;
  metaTitle: string;
  metaDescription: string;
  heroEyebrow: string;
  heroHeading: string;
  heroSubtitle: string;
  guideHeading: string;
  guideParagraphs: string[];
  guideChecklistTitle: string;
  guideChecklist: string[];
  faqs: FaqItem[];
}

export const TOOL_ORDER: ToolSlug[] = [
  'biodata',
  'application-letter',
  'fresher-resume',
  'rent-receipt',
];

export const TOOL_SEO_CONTENT: Record<ToolSlug, ToolSeoContent> = {
  biodata: {
    slug: 'biodata',
    navLabel: 'Bio-Data',
    shortTitle: 'Indian Marriage Bio-Data Maker',
    metaTitle: 'Indian Marriage Bio-Data PDF Maker 2027 – Free Templates | DocDraftKit',
    metaDescription:
      'Create a clean Indian marriage bio-data PDF with photo, family details, and optional horoscope in seconds. 3 traditional & modern A4 templates, zero uploads.',
    heroEyebrow: 'Marriage Bio-Data Builder · Free A4 PDF',
    heroHeading: 'Indian Marriage Bio-Data PDF Maker',
    heroSubtitle:
      'Fill personal, family, and optional horoscope details, crop your photo cleanly, and export a watermark-free A4 PDF directly in your browser.',
    guideHeading: 'How to Format an Indian Marriage Bio-Data with Confidence',
    guideParagraphs: [
      'A well-structured Indian marriage bio-data acts as a respectful first introduction between two families. Unlike a job resume, it balances personal achievements with family background, cultural values, and practical contact information. Keeping the entire layout to a single crisp A4 page makes it easy for parents and relatives to read on WhatsApp, save offline, or print cleanly for family meetings.',
      'Start with a dignified heading such as "Bio-Data" or a traditional invocation that suits your family. Organize your details into four predictable blocks: Personal Details, Family Background, Optional Horoscope Details, and Contact Information. Include your full name, date of birth, height, highest educational qualification, current designation, company name, work city, and approximate annual income range. Avoid writing long paragraphs about hobbies; concise, honest entries read far more thoughtfully.',
      'In the Family Details section, clearly list both parents’ names and occupations, along with siblings’ marital and career status and your native place. If your family follows Vedic matching, enable the Horoscope toggle to add Rashi, Nakshatra, Gotra, and Manglik status—otherwise keep it turned off for a cleaner contemporary look. Always finish with the primary contact person’s name, reliable mobile number, and city so interested families can reach out comfortably.',
      'For photographs, choose a bright, recent portrait in natural daylight with a neat background. Circular and softly rounded frames work best on printed A4 borders because they draw focus to your expression without overpowering the text. Because DocDraftKit renders your photo and PDF strictly inside your browser using HTML5 Canvas and jsPDF, your family phone numbers and pictures never touch an external server.',
    ],
    guideChecklistTitle: 'Quick Bio-Data Etiquette Checklist',
    guideChecklist: [
      'Keep the bio-data to one clean A4 page with balanced margins and generous line spacing.',
      'Double-check spelling of parents’ names, exact date of birth, and working mobile number before sharing.',
      'Pick a high-contrast border theme—Classic Gold/Maroon for traditional families, Royal Blue or Emerald for modern minimalism.',
      'Use a recent solo portrait photo taken in natural lighting with a simple, uncluttered background.',
    ],
    faqs: [
      {
        question: 'Are my photo and family contact numbers uploaded to any server?',
        answer:
          'No. Every field you type and every photo you select stays 100% inside your device browser memory. Photo cropping happens locally on HTML5 Canvas and the final A4 PDF is compiled on your phone or laptop using jsPDF.',
      },
      {
        question: 'Can I hide the Horoscope / Rashi section if we do not need it?',
        answer:
          'Yes. Toggle off "Include Horoscope / Rashi Details" inside the editor and that entire section disappears cleanly from both the live preview and the exported A4 PDF, automatically redistributing the page spacing.',
      },
      {
        question: 'Which bio-data theme should I pick for WhatsApp sharing and printing?',
        answer:
          'All three themes—Classic Gold/Maroon Traditional, Modern Royal Blue Minimal, and Clean Emerald Border—export at crisp A4 dimensions with zero watermarks. Maroon & Gold prints beautifully on matte ivory paper, while Royal Blue and Emerald look sharp on mobile screens.',
      },
      {
        question: 'Does this Indian Marriage Bio-Data Maker work on mobile phones?',
        answer:
          'Yes. Use the Edit Details and Live A4 Preview switch at the top on mobile to inspect your layout comfortably, then tap Download A4 PDF to save directly to your Downloads folder or forward over WhatsApp.',
      },
    ],
  },
  'application-letter': {
    slug: 'application-letter',
    navLabel: 'Letters',
    shortTitle: 'Formal Application & Leave Letter Generator',
    metaTitle: 'Formal Indian Application & Leave Letter Generator 2027 | DocDraftKit',
    metaDescription:
      'Generate ready-to-submit Indian formal letters for Bonafide certificate, Bank KYC update, sick leave, account closing, and TC requests. Copy text or download A4 PDF.',
    heroEyebrow: 'Formal Letter Generator · Ready Indian Formats',
    heroHeading: 'Formal Application & Leave Letter Generator',
    heroSubtitle:
      'Pick a verified Indian template—Bonafide, Bank KYC, Sick Leave, Account Closing, or Transfer Certificate—customize your reason, and copy or export as A4 PDF.',
    guideHeading: 'Standard Indian Formal Application Letter Format & Writing Tips',
    guideParagraphs: [
      'Schools, colleges, banks, and government offices across India expect formal applications to follow a concise, respectful structure. When a letter omits the account number, roll number, clear subject line, or proper closing block, clerks often return it for rewriting—costing an extra visit. Following the established block format ensures your request gets processed smoothly on the first submission.',
      'Begin with the date and sender’s identification block at the top, followed immediately by the recipient’s official designation and full branch or institution address (for example, "The Branch Manager, State Bank of India" or "The Principal"). Next, add a crisp one-line Subject in bold that states the exact action requested, such as "Request for Issuance of Bonafide Certificate" or "Application for KYC Update and Mobile Number Change".',
      'Keep the opening paragraph direct and polite: introduce yourself with your primary identifier (account number, student roll number, class/semester, or employee ID) and state your request clearly. In the second paragraph, briefly mention the genuine reason and list any enclosed supporting documents like Aadhaar copy, PAN card, medical prescription, or fee receipt. Avoid informal contractions, overly emotional phrasing, or unnecessary backstory.',
      'Conclude with a courteous sign-off such as "Thanking you," followed by "Yours faithfully," (when addressing by title like Sir/Madam) and your full name, phone number, and signature space. DocDraftKit lets you copy the plain formatted text in one tap for emails or WhatsApp portals, or download a clean, print-ready A4 PDF ready to sign with a blue or black pen.',
    ],
    guideChecklistTitle: 'Before Submitting Your Application',
    guideChecklist: [
      'Include key reference numbers—Roll Number, Admission ID, Employee Code, or Bank Account Number.',
      'Attach photocopies of supporting documents (Aadhaar, PAN, medical certificate, fee receipt) and self-attest them.',
      'Sign cleanly above your printed name after printing the A4 PDF.',
      'Carry an extra photocopy to collect a dated receiving stamp for bank or college submissions.',
    ],
    faqs: [
      {
        question: 'Which ready-to-use Indian application templates are included?',
        answer:
          'You get five widely used presets: College/School Bonafide Certificate Request, Bank Account KYC Update & Mobile Number Change Letter, Medical/Sick Leave Application, Bank Account Closing/Transfer Request, and Character/Transfer Certificate (TC) Application.',
      },
      {
        question: 'Can I edit individual sentences in the generated letter?',
        answer:
          'Yes. Every detail updates the smart letter automatically as you type, and you can also toggle "Edit Full Letter Text Manually" to fine-tune wording while keeping your A4 PDF and 1-Tap Copy output in sync.',
      },
      {
        question: 'Should I use Copy Text or Download A4 PDF?',
        answer:
          'Use 1-Tap Copy Text when sending the application via official college email, HR portal, or WhatsApp. Use Download A4 PDF when you need a neat printed copy to sign and submit physically at a bank branch, school office, or HR desk.',
      },
      {
        question: 'Is my bank account number or personal address saved online?',
        answer:
          'Never. DocDraftKit operates completely locally inside your browser. No application data is transmitted to any backend server, database, or third-party service.',
      },
    ],
  },
  'fresher-resume': {
    slug: 'fresher-resume',
    navLabel: 'Fresher Resume',
    shortTitle: 'ATS-Friendly One-Page Fresher Resume Builder',
    metaTitle: 'ATS Fresher Resume PDF Builder 2027 – One-Page India Format | DocDraftKit',
    metaDescription:
      'Build a recruiter-approved, selectable-text ATS one-page fresher resume PDF with Education table, Skills, Projects, and Declaration. Zero login, zero watermarks.',
    heroEyebrow: 'ATS Resume Builder · Selectable-Text A4 PDF',
    heroHeading: 'ATS-Friendly One-Page Fresher Resume Builder',
    heroSubtitle:
      'Designed specifically for Indian campus placements, B.Tech/BCA/B.Com/B.Sc graduates, and off-campus job applications. Exports genuine selectable text.',
    guideHeading: 'How to Pass ATS Screening with a One-Page Indian Fresher Resume',
    guideParagraphs: [
      'Most Indian IT services firms, product startups, banking recruiters, and campus placement cells scan incoming fresher resumes through Applicant Tracking Systems (ATS) before a human ever reviews them. Two-column graphics, heavy skill-rating progress bars, and image-based PDFs frequently confuse text parsers and drop important qualifications like your degree, CGPA, or programming languages.',
      'A single-page, single-column A4 resume with genuine selectable text remains the safest format for freshers. Start with a crisp header displaying your full name, phone number, professional email address, current city, LinkedIn profile, and GitHub or portfolio link. Follow this with a focused 2–3 line Career Objective tailored to the target role rather than generic filler sentences.',
      'Indian campus and fresher recruiters strongly value a structured Education table covering Graduation, Class 12th (HSC), and Class 10th (SSC) with board/university name, passing year, and percentage or CGPA. Immediately below, separate Technical Skills (languages, frameworks, tools) from Soft Skills so both keyword scanners and hiring managers can scan your stack in five seconds.',
      'Finally, dedicate strong space to two or three Academic Projects or Internships. Explain what you built, which technologies you used, and one concrete outcome or metric (such as response speed, number of users, or dataset accuracy). End with the traditional Indian Declaration line containing Date and Place, especially for PSU, government, banking, and campus placement drives.',
    ],
    guideChecklistTitle: 'ATS Fresher Resume Rules to Follow',
    guideChecklist: [
      'Always export selectable-text PDF—never take a screenshot or export your resume as a flat image.',
      'Stick strictly to one A4 page; concisely highlight 2–3 real projects rather than padded descriptions.',
      'Match exact technical keywords from the job description (e.g., Java, SQL, React, Excel, Tally).',
      'Use a clean, standard email address (firstname.lastname@gmail.com) and double-check your phone number.',
    ],
    faqs: [
      {
        question: 'Is the exported PDF truly selectable text for ATS parsers?',
        answer:
          'Yes. DocDraftKit generates the fresher resume using native jsPDF text instructions instead of rasterized screenshots. Recruiters and ATS software can select, copy, search, and parse every line cleanly.',
      },
      {
        question: 'What is the difference between Clean Classic ATS and Modern Accent Header?',
        answer:
          'Clean Classic ATS uses traditional monochrome typography ideal for government, PSU, banking, and strict campus templates. Modern Accent Header adds a restrained indigo header rule and cleaner visual hierarchy favored by tech startups and MNCs—both remain 100% ATS-safe.',
      },
      {
        question: 'Can I add or remove academic qualifications and projects?',
        answer:
          'Yes. You can edit 10th, 12th, and Graduation rows directly, add Diploma or Post-Graduation rows, and add or remove multiple academic projects or internships inside the editor.',
      },
      {
        question: 'Should Indian freshers keep the Declaration section?',
        answer:
          'Yes for campus placements, banking exams, core engineering firms, and PSU applications where HR commonly checks for a signed declaration. For private startups or remote roles, you may keep it brief or leave the text blank to omit it.',
      },
    ],
  },
  'rent-receipt': {
    slug: 'rent-receipt',
    navLabel: 'Rent Receipt',
    shortTitle: 'HRA Rent Receipt & Cash Memo PDF Generator',
    metaTitle: 'HRA Rent Receipt & Cash Memo PDF Generator 2027 (INR ₹) | DocDraftKit',
    metaDescription:
      'Generate printable monthly or quarterly HRA rent receipts with Landlord PAN and revenue stamp box, or simple INR cash memos and payment receipts as A4 PDF.',
    heroEyebrow: 'Tax & Billing Receipts · INR Ready A4 PDF',
    heroHeading: 'HRA Rent Receipt & Cash Memo PDF Generator',
    heroSubtitle:
      'Switch cleanly between tax-ready monthly/quarterly HRA rent receipts (with amount in Indian words) and itemized shopkeeper cash memos in INR (₹).',
    guideHeading: 'Complete Guide to HRA Rent Receipts & Simple Cash Memos in India',
    guideParagraphs: [
      'Salaried employees claiming House Rent Allowance (HRA) exemption under Section 10(13A) of the Income Tax Act are usually required by employer HR/payroll teams to submit valid rent receipts during investment proof verification. Every valid Indian HRA receipt should clearly display the tenant’s name, landlord’s name, full rented property address, exact rent amount in figures and words, payment period, payment mode, date, and landlord’s signature.',
      'Remember the ₹1 lakh annual rent rule: if your total yearly rent paid exceeds ₹1,00,000 (above roughly ₹8,334 per month), quoting the landlord’s PAN number on your HRA proofs is mandatory to claim full exemption. Additionally, under the Indian Stamp Act, cash rent payments above ₹5,000 should carry a ₹1 revenue stamp pasted and signed across by the landlord. Choosing the quarterly mode packs 3 months neatly into one compact receipt sheet, saving paper and signatures.',
      'For small shopkeepers, freelancers, tutors, clinics, and service providers, the built-in Cash Memo & Payment Receipt mode produces a professional single-page INR invoice in seconds. List each product or service with quantity and unit rate, optionally apply GST or a flat discount, and the grand total automatically converts into Indian numbering words (Lakhs, Thousands, Rupees Only).',
      'Both receipt formats keep calculations accurate with clean tabular numbers and export crisp, watermark-free A4 PDFs directly from your browser. Since salary rent proofs and customer billing records are sensitive, DocDraftKit performs all calculations and PDF creation locally on your device.',
    ],
    guideChecklistTitle: 'Key Indian Compliance Reminders',
    guideChecklist: [
      'Include Landlord PAN whenever annual rent exceeds ₹1,00,000 (over ₹8,333 per month).',
      'Paste a ₹1 revenue stamp in the marked box for cash rent payments exceeding ₹5,000.',
      'Keep matching bank transfer/UPI statements ready alongside signed HRA rent receipts for payroll audits.',
      'Add a sequential memo number (e.g., CM-2027-001) and payment mode on every customer cash memo.',
    ],
    faqs: [
      {
        question: 'Can I generate multiple monthly or quarterly HRA receipts in one PDF?',
        answer:
          'Yes. Select Monthly (up to 12 receipts, neatly arranged 3 per A4 page) or Quarterly (up to 4 receipts on a single A4 sheet) starting from any month you choose. DocDraftKit computes every date range automatically.',
      },
      {
        question: 'Is Landlord PAN mandatory on HRA rent receipts?',
        answer:
          'Yes if your annual rent exceeds ₹1,00,000 (more than ₹8,333/month). If it is below ₹1,00,000, you can leave the PAN field blank and it will neatly omit or show optional formatting.',
      },
      {
        question: 'Does the cash memo automatically convert INR totals into words?',
        answer:
          'Yes. It uses the Indian numbering system—Thousand, Lakh, and Crore—to convert your grand total automatically into words (for example, "Rupees One Lakh Twenty Five Thousand Only").',
      },
      {
        question: 'Why does the PDF show "Rs." while the web preview shows "₹"?',
        answer:
          'Standard built-in PDF fonts used for guaranteed cross-device selectable text do not include the Unicode Rupee glyph on all older PDF viewers. Using "Rs." inside the downloadable A4 PDF guarantees crisp, error-free printing on Adobe Reader, Chrome, Android, and WhatsApp previews.',
      },
    ],
  },
};

export function getCanonicalUrlForTool(slug: ToolSlug, hasExplicitToolParam: boolean): string {
  if (!hasExplicitToolParam) {
    return BASE_SITE_URL;
  }
  return `${BASE_SITE_URL}?tool=${slug}`;
}

export function buildFaqJsonLd(faqs: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

import { jsPDF } from 'jspdf';
import type {
  ApplicationLetterState,
  BioDataState,
  BioDataTheme,
  FresherResumeState,
  RentReceiptState,
} from '../types/documents';
import { formatReadableDate, getResolvedLetterBody } from '../data/templates';
import { formatInr, generateRentPeriods, numberToIndianWords } from './numberToWords';
import { recropDataUrl } from './photoCrop';

/**
 * Standard PDF Type1 fonts render WinAnsi cleanly; replacing ₹ and smart punctuation
 * ensures 100% crisp, selectable text across Adobe, Chrome, iOS, and Android viewers.
 */
function cleanPdfText(raw: string): string {
  return (raw || '')
    .replace(/₹\s?/g, 'Rs. ')
    .replace(/[–—]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/·/g, ' | ')
    .replace(/•/g, '-')
    .trim();
}

function slugFileName(name: string, fallback: string): string {
  const clean = (name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return clean || fallback;
}

const BIODATA_PALETTE: Record<
  BioDataTheme,
  {
    bgTint: [number, number, number];
    primary: [number, number, number];
    accent: [number, number, number];
    mutedText: [number, number, number];
    divider: [number, number, number];
    font: 'times' | 'helvetica';
  }
> = {
  'maroon-gold': {
    bgTint: [255, 252, 245],
    primary: [115, 22, 34], // Deep Maroon
    accent: [184, 134, 11], // Antique Gold
    mutedText: [88, 66, 62],
    divider: [222, 198, 148],
    font: 'times',
  },
  'royal-blue': {
    bgTint: [250, 252, 255],
    primary: [24, 54, 118], // Royal Blue
    accent: [67, 108, 192],
    mutedText: [71, 85, 105],
    divider: [199, 214, 240],
    font: 'helvetica',
  },
  emerald: {
    bgTint: [248, 253, 250],
    primary: [15, 92, 68], // Clean Emerald
    accent: [28, 138, 102],
    mutedText: [64, 86, 78],
    divider: [184, 220, 206],
    font: 'helvetica',
  },
};

function drawCornerOrnament(
  doc: jsPDF,
  x: number,
  y: number,
  dx: number,
  dy: number,
  color: [number, number, number]
) {
  doc.setDrawColor(color[0], color[1], color[2]);
  doc.setLineWidth(0.6);
  doc.line(x, y, x + dx * 10, y);
  doc.line(x, y, x, y + dy * 10);
  doc.line(x + dx * 2.5, y + dy * 2.5, x + dx * 7, y + dy * 2.5);
  doc.line(x + dx * 2.5, y + dy * 2.5, x + dx * 2.5, y + dy * 7);
}

export async function generateBioDataPdf(data: BioDataState): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = 210;
  const pageH = 297;
  const theme = BIODATA_PALETTE[data.theme];

  // Subtle background tint
  doc.setFillColor(theme.bgTint[0], theme.bgTint[1], theme.bgTint[2]);
  doc.rect(0, 0, pageW, pageH, 'F');

  // Double border frame tailored per theme
  doc.setDrawColor(theme.primary[0], theme.primary[1], theme.primary[2]);
  doc.setLineWidth(data.theme === 'maroon-gold' ? 1.1 : 0.8);
  doc.rect(9, 9, pageW - 18, pageH - 18);

  doc.setDrawColor(theme.accent[0], theme.accent[1], theme.accent[2]);
  doc.setLineWidth(0.35);
  doc.rect(12, 12, pageW - 24, pageH - 24);

  if (data.theme === 'maroon-gold') {
    drawCornerOrnament(doc, 12, 12, 1, 1, theme.accent);
    drawCornerOrnament(doc, pageW - 12, 12, -1, 1, theme.accent);
    drawCornerOrnament(doc, 12, pageH - 12, 1, -1, theme.accent);
    drawCornerOrnament(doc, pageW - 12, pageH - 12, -1, -1, theme.accent);
  }

  // Header band
  let y = 24;
  doc.setFont(theme.font, 'bold');
  doc.setTextColor(theme.accent[0], theme.accent[1], theme.accent[2]);
  doc.setFontSize(9.5);
  const titleText = cleanPdfText(data.headingTitle || 'MARRIAGE BIO-DATA').toUpperCase();
  doc.text(titleText, pageW / 2, y, { align: 'center' });

  y += 8.5;
  doc.setTextColor(theme.primary[0], theme.primary[1], theme.primary[2]);
  doc.setFontSize(22);
  doc.text(cleanPdfText(data.fullName || 'Your Full Name'), pageW / 2, y, { align: 'center' });

  // Subtle decorative hairline under header
  y += 4;
  doc.setDrawColor(theme.accent[0], theme.accent[1], theme.accent[2]);
  doc.setLineWidth(0.5);
  doc.line(58, y, pageW - 58, y);

  y += 7;

  const leftX = 20;
  const contentW = pageW - 40;
  const hasPhoto = Boolean(data.photoDataUrl);
  const photoW = 36;
  const photoH = data.photoFrame === 'circle' ? 36 : 42.5;
  const photoX = pageW - 20 - photoW;
  const photoY = y;

  if (hasPhoto) {
    try {
      const processed = await recropDataUrl(data.photoDataUrl, data.photoFrame, 420);
      if (processed) {
        doc.setDrawColor(theme.accent[0], theme.accent[1], theme.accent[2]);
        doc.setLineWidth(0.6);
        if (data.photoFrame === 'circle') {
          doc.circle(photoX + photoW / 2, photoY + photoH / 2, photoW / 2 + 1.1);
        } else {
          doc.roundedRect(photoX - 1, photoY - 1, photoW + 2, photoH + 2, 3.5, 3.5);
        }
        doc.addImage(processed, 'PNG', photoX, photoY, photoW, photoH, undefined, 'FAST');
      }
    } catch {
      // Skip invalid photo cleanly without crashing PDF export
    }
  }

  const drawSectionHeading = (title: string, width: number) => {
    doc.setFont(theme.font, 'bold');
    doc.setFontSize(11);
    doc.setTextColor(theme.primary[0], theme.primary[1], theme.primary[2]);
    doc.text(cleanPdfText(title), leftX, y);
    y += 1.8;
    doc.setDrawColor(theme.divider[0], theme.divider[1], theme.divider[2]);
    doc.setLineWidth(0.45);
    doc.line(leftX, y, leftX + width, y);
    y += 5.4;
  };

  const drawFieldRow = (label: string, rawValue: string, maxRowWidth: number, labelW = 42) => {
    const value = cleanPdfText(rawValue);
    if (!value) return;
    doc.setFont(theme.font, 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(theme.mutedText[0], theme.mutedText[1], theme.mutedText[2]);
    doc.text(cleanPdfText(label), leftX, y);

    doc.text(':', leftX + labelW - 2.5, y);

    doc.setFont(theme.font, 'normal');
    doc.setTextColor(28, 30, 35);
    const valWidth = Math.max(40, maxRowWidth - labelW - 2);
    const lines = doc.splitTextToSize(value, valWidth);
    doc.text(lines, leftX + labelW + 1.5, y);
    y += Math.max(1, lines.length) * 4.9 + 1.2;
  };

  // PERSONAL DETAILS
  const personalRows: Array<[string, string]> = [
    ['Full Name', data.fullName],
    ['Date of Birth', data.dateOfBirth],
    ['Time of Birth', data.timeOfBirth],
    ['Place of Birth', data.placeOfBirth],
    ['Height', data.height],
    ['Complexion', data.complexion],
    ['Religion / Caste', data.religionCaste],
    ['Mother Tongue', data.motherTongue],
    ['Marital Status', data.maritalStatus],
    ['Education', data.education],
    ['Occupation', data.occupation],
    ['Company / Org.', data.companyName],
    ['Annual Income', data.annualIncome],
    ['Work Location', data.workLocation],
  ];

  const topBlockW = hasPhoto ? contentW - photoW - 7 : contentW;
  drawSectionHeading('PERSONAL DETAILS', topBlockW);

  let photoCleared = !hasPhoto;
  for (const [label, value] of personalRows) {
    if (!value || !value.trim()) continue;
    if (!photoCleared && y > photoY + photoH + 5) {
      photoCleared = true;
    }
    const rowMaxW = photoCleared ? contentW : topBlockW;
    const labelW = photoCleared ? 44 : 36;
    drawFieldRow(label, value, rowMaxW, labelW);
    if (y > pageH - 22) break;
  }

  if (hasPhoto && y < photoY + photoH + 8) {
    y = photoY + photoH + 8;
  }

  y += 3.5;

  // FAMILY DETAILS
  const familyRows: Array<[string, string]> = [
    ["Father's Name", data.fatherName],
    ["Father's Occupation", data.fatherOccupation],
    ["Mother's Name", data.motherName],
    ["Mother's Occupation", data.motherOccupation],
    ['Siblings', data.siblings],
    ['Family Type', data.familyType],
    ['Native Place', data.nativePlace],
  ].filter(([, v]) => Boolean(v && v.trim())) as Array<[string, string]>;

  if (familyRows.length > 0 && y < pageH - 42) {
    drawSectionHeading('FAMILY BACKGROUND', contentW);
    for (const [label, value] of familyRows) {
      drawFieldRow(label, value, contentW, 44);
    }
    y += 3.5;
  }

  // OPTIONAL HOROSCOPE
  if (data.showHoroscope) {
    const horoRows: Array<[string, string]> = [
      ['Rashi (Moon Sign)', data.rashi],
      ['Nakshatra', data.nakshatra],
      ['Gotra', data.gotra],
      ['Manglik', data.manglik],
    ].filter(([, v]) => Boolean(v && v.trim())) as Array<[string, string]>;

    if (horoRows.length > 0 && y < pageH - 36) {
      drawSectionHeading('HOROSCOPE DETAILS', contentW);
      // 2-column compact grid
      const colW = contentW / 2 - 3;
      for (let i = 0; i < horoRows.length; i += 2) {
        const left = horoRows[i];
        const right = horoRows[i + 1];
        doc.setFont(theme.font, 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(theme.mutedText[0], theme.mutedText[1], theme.mutedText[2]);
        doc.text(cleanPdfText(left[0]), leftX, y);
        doc.text(':', leftX + 31, y);
        doc.setFont(theme.font, 'normal');
        doc.setTextColor(28, 30, 35);
        doc.text(cleanPdfText(left[1]), leftX + 34, y, { maxWidth: colW - 35 });

        if (right) {
          const rx = leftX + colW + 6;
          doc.setFont(theme.font, 'bold');
          doc.setTextColor(theme.mutedText[0], theme.mutedText[1], theme.mutedText[2]);
          doc.text(cleanPdfText(right[0]), rx, y);
          doc.text(':', rx + 26, y);
          doc.setFont(theme.font, 'normal');
          doc.setTextColor(28, 30, 35);
          doc.text(cleanPdfText(right[1]), rx + 29, y, { maxWidth: colW - 30 });
        }
        y += 6.2;
      }
      y += 3;
    }
  }

  // CONTACT DETAILS
  const contactRows: Array<[string, string]> = [
    ['Contact Person', data.contactPerson],
    ['Phone Number', data.contactPhone],
    ['Email Address', data.contactEmail],
    ['Residential Address', data.residentialAddress],
  ].filter(([, v]) => Boolean(v && v.trim())) as Array<[string, string]>;

  if (contactRows.length > 0 && y < pageH - 32) {
    drawSectionHeading('CONTACT DETAILS', contentW);
    for (const [label, value] of contactRows) {
      drawFieldRow(label, value, contentW, 44);
    }
    y += 3;
  }

  // PARTNER EXPECTATION (OPTIONAL)
  if (data.partnerExpectation && data.partnerExpectation.trim() && y < pageH - 28) {
    drawSectionHeading('PARTNER PREFERENCES', contentW);
    doc.setFont(theme.font, 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(35, 38, 44);
    const lines = doc.splitTextToSize(cleanPdfText(data.partnerExpectation), contentW);
    doc.text(lines, leftX, y);
  }

  doc.save(`biodata-${slugFileName(data.fullName, 'marriage')}.pdf`);
}

export function generateApplicationLetterPdf(data: ApplicationLetterState): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const left = 22;
  const maxW = 166;
  let y = 24;

  // Sender top block
  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 24, 33);
  if (data.senderName) {
    doc.text(cleanPdfText(data.senderName), left, y);
    y += 5.5;
  }

  doc.setFont('times', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(45, 52, 64);
  const senderLines = [
    data.senderDetails,
    data.senderAddress,
    data.senderPhone ? `Phone: ${data.senderPhone}` : '',
    data.senderEmail ? `Email: ${data.senderEmail}` : '',
  ].filter(Boolean);

  for (const line of senderLines) {
    const wrapped = doc.splitTextToSize(cleanPdfText(line), maxW);
    doc.text(wrapped, left, y);
    y += wrapped.length * 4.8;
  }

  // Hairline rule under sender block
  y += 2;
  doc.setDrawColor(190, 198, 210);
  doc.setLineWidth(0.35);
  doc.line(left, y, left + maxW, y);
  y += 8;

  // Date
  doc.setFont('times', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(20, 24, 33);
  doc.text(`Date: ${cleanPdfText(formatReadableDate(data.date))}`, left, y);
  y += 9;

  // Recipient block
  doc.text('To,', left, y);
  y += 5.4;
  doc.setFont('times', 'bold');
  if (data.recipientTitle) {
    doc.text(cleanPdfText(data.recipientTitle), left, y);
    y += 5.4;
  }
  doc.setFont('times', 'normal');
  if (data.recipientInstitution) {
    doc.text(cleanPdfText(data.recipientInstitution), left, y);
    y += 5.4;
  }
  if (data.recipientAddress) {
    const addrLines = doc.splitTextToSize(cleanPdfText(data.recipientAddress), maxW);
    doc.text(addrLines, left, y);
    y += addrLines.length * 5.2;
  }

  y += 7;

  // Subject
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  const subjLines = doc.splitTextToSize(`Subject: ${cleanPdfText(data.subject)}`, maxW);
  doc.text(subjLines, left, y);
  const subjEndY = y + (subjLines.length - 1) * 5.3 + 1.2;
  doc.setDrawColor(20, 24, 33);
  doc.setLineWidth(0.25);
  doc.line(left, subjEndY, left + Math.min(maxW, 145), subjEndY);
  y += subjLines.length * 5.4 + 7;

  // Salutation
  doc.setFont('times', 'normal');
  doc.setFontSize(11);
  doc.text(cleanPdfText(data.salutation || 'Respected Sir / Madam,'), left, y);
  y += 8;

  // Body paragraphs
  const body = getResolvedLetterBody(data);
  const paragraphs = body.split(/\n\s*\n/).filter(Boolean);
  for (const para of paragraphs) {
    const lines = doc.splitTextToSize(cleanPdfText(para), maxW);
    if (y + lines.length * 5.5 > 265) {
      doc.addPage();
      y = 22;
    }
    doc.text(lines, left, y, { align: 'left' });
    y += lines.length * 5.5 + 4.8;
  }

  y += 4;
  doc.text('Thanking you,', left, y);
  y += 10;
  doc.text(cleanPdfText(data.closingPhrase || 'Yours faithfully,'), left, y);
  y += 14;

  // Signature line
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.3);
  doc.line(left, y, left + 56, y);
  y += 5;

  doc.setFont('times', 'bold');
  doc.text(cleanPdfText(data.senderName || 'Applicant Signature'), left, y);
  y += 5;
  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  if (data.senderDetails) {
    const detLines = doc.splitTextToSize(cleanPdfText(data.senderDetails), maxW);
    doc.text(detLines, left, y);
    y += detLines.length * 4.6;
  }
  if (data.senderPhone) {
    doc.text(`Contact: ${cleanPdfText(data.senderPhone)}`, left, y);
  }

  doc.save(`application-${data.presetId}-${slugFileName(data.senderName, 'letter')}.pdf`);
}

export function generateFresherResumePdf(data: FresherResumeState): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = 210;
  const left = 15;
  const right = pageW - 15;
  const maxW = right - left;
  const isModern = data.layout === 'modern-accent';
  const accent: [number, number, number] = isModern ? [55, 48, 163] : [20, 24, 33];
  const ink: [number, number, number] = [20, 24, 33];
  const muted: [number, number, number] = [71, 85, 105];

  let y = 16;

  if (isModern) {
    doc.setFillColor(55, 48, 163);
    doc.rect(0, 0, pageW, 3.2, 'F');
    y = 17;
  }

  // Name & Target Role
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19.5);
  doc.setTextColor(accent[0], accent[1], accent[2]);
  doc.text(cleanPdfText(data.fullName || 'Your Full Name'), isModern ? left : pageW / 2, y, {
    align: isModern ? 'left' : 'center',
  });
  y += 5.5;

  if (data.targetRole.trim()) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(muted[0], muted[1], muted[2]);
    doc.text(cleanPdfText(data.targetRole), isModern ? left : pageW / 2, y, {
      align: isModern ? 'left' : 'center',
    });
    y += 5.2;
  }

  // Contact Line
  const contactLine = [data.phone, data.email, data.cityState, data.linkedin, data.githubPortfolio]
    .map((v) => cleanPdfText(v))
    .filter(Boolean)
    .join('  |  ');
  if (contactLine) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    doc.setTextColor(muted[0], muted[1], muted[2]);
    const cLines = doc.splitTextToSize(contactLine, maxW);
    doc.text(cLines, isModern ? left : pageW / 2, y, { align: isModern ? 'left' : 'center' });
    y += cLines.length * 4 + 2.5;
  }

  doc.setDrawColor(accent[0], accent[1], accent[2]);
  doc.setLineWidth(isModern ? 0.65 : 0.45);
  doc.line(left, y, right, y);
  y += 6.2;

  const drawSectionTitle = (title: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(accent[0], accent[1], accent[2]);
    doc.text(cleanPdfText(title).toUpperCase(), left, y);
    y += 1.6;
    doc.setDrawColor(isModern ? 199 : 203, isModern ? 210 : 213, isModern ? 254 : 225);
    doc.setLineWidth(0.35);
    doc.line(left, y, right, y);
    y += 4.6;
  };

  // Career Objective
  if (data.careerObjective.trim()) {
    drawSectionTitle('Career Objective');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(ink[0], ink[1], ink[2]);
    const lines = doc.splitTextToSize(cleanPdfText(data.careerObjective), maxW);
    doc.text(lines, left, y);
    y += lines.length * 4.2 + 4.5;
  }

  // Education Table
  const validEdu = data.education.filter(
    (row) => row.qualification.trim() || row.institution.trim() || row.score.trim()
  );
  if (validEdu.length > 0) {
    drawSectionTitle('Education');
    // Column widths summing to 180mm
    const cols = [44, 56, 40, 18, 22];
    const headers = ['Qualification', 'Institution', 'Board / Univ.', 'Year', 'Score'];
    const rowH = 6.5;

    doc.setFillColor(isModern ? 238 : 241, isModern ? 242 : 245, isModern ? 255 : 249);
    doc.rect(left, y - 4, maxW, rowH, 'F');
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.25);
    doc.rect(left, y - 4, maxW, rowH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(ink[0], ink[1], ink[2]);
    let cx = left;
    headers.forEach((h, i) => {
      doc.text(h, cx + 1.8, y + 0.3);
      if (i > 0) doc.line(cx, y - 4, cx, y - 4 + rowH);
      cx += cols[i];
    });
    y += rowH - 1.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    for (const row of validEdu) {
      const cells = [
        cleanPdfText(row.qualification),
        cleanPdfText(row.institution),
        cleanPdfText(row.boardUniversity),
        cleanPdfText(row.year),
        cleanPdfText(row.score),
      ];
      const wrapped = cells.map((cell, i) => doc.splitTextToSize(cell || '-', cols[i] - 3.6));
      const maxLines = Math.max(...wrapped.map((l) => l.length), 1);
      const cellH = Math.max(6.2, maxLines * 3.8 + 2.4);

      doc.setDrawColor(203, 213, 225);
      doc.rect(left, y - 2.5, maxW, cellH);

      let rx = left;
      wrapped.forEach((lines, i) => {
        if (i === 0) doc.setFont('helvetica', 'bold');
        else doc.setFont('helvetica', 'normal');
        doc.setTextColor(ink[0], ink[1], ink[2]);
        doc.text(lines, rx + 1.8, y + 1.4);
        if (i > 0) doc.line(rx, y - 2.5, rx, y - 2.5 + cellH);
        rx += cols[i];
      });
      y += cellH;
    }
    y += 4.5;
  }

  // Skills
  if (data.technicalSkills.trim() || data.softSkills.trim() || data.languages.trim()) {
    drawSectionTitle('Skills & Languages');
    doc.setFontSize(9);
    if (data.technicalSkills.trim()) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(ink[0], ink[1], ink[2]);
      doc.text('Technical Skills:', left, y);
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(cleanPdfText(data.technicalSkills), maxW - 30);
      doc.text(lines, left + 29, y);
      y += lines.length * 4.2 + 1.8;
    }
    if (data.softSkills.trim()) {
      doc.setFont('helvetica', 'bold');
      doc.text('Soft Skills:', left, y);
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(cleanPdfText(data.softSkills), maxW - 30);
      doc.text(lines, left + 29, y);
      y += lines.length * 4.2 + 1.8;
    }
    if (data.languages.trim()) {
      doc.setFont('helvetica', 'bold');
      doc.text('Languages:', left, y);
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(cleanPdfText(data.languages), maxW - 30);
      doc.text(lines, left + 29, y);
      y += lines.length * 4.2 + 1.8;
    }
    y += 3.2;
  }

  // Academic Projects / Internships
  const validProjects = data.projects.filter((p) => p.title.trim() || p.description.trim());
  if (validProjects.length > 0 && y < 252) {
    drawSectionTitle('Academic Projects & Internships');
    for (const proj of validProjects) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.6);
      doc.setTextColor(ink[0], ink[1], ink[2]);
      doc.text(cleanPdfText(proj.title || 'Project Title'), left, y);
      if (proj.duration.trim()) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.4);
        doc.setTextColor(muted[0], muted[1], muted[2]);
        doc.text(cleanPdfText(proj.duration), right, y, { align: 'right' });
      }
      y += 4;
      if (proj.roleTech.trim()) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8.6);
        doc.setTextColor(muted[0], muted[1], muted[2]);
        doc.text(cleanPdfText(proj.roleTech), left, y);
        y += 4;
      }
      if (proj.description.trim()) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.9);
        doc.setTextColor(ink[0], ink[1], ink[2]);
        const dLines = doc.splitTextToSize(`- ${cleanPdfText(proj.description)}`, maxW - 2);
        doc.text(dLines, left + 1.5, y);
        y += dLines.length * 4.1 + 3.2;
      }
    }
    y += 1.5;
  }

  // Certifications & Achievements
  if (data.certifications.trim() && y < 260) {
    drawSectionTitle('Certifications');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.9);
    doc.setTextColor(ink[0], ink[1], ink[2]);
    const cLines = doc.splitTextToSize(cleanPdfText(data.certifications), maxW);
    doc.text(cLines, left, y);
    y += cLines.length * 4.1 + 4;
  }

  if (data.achievements.trim() && y < 262) {
    drawSectionTitle('Achievements & Activities');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.9);
    doc.setTextColor(ink[0], ink[1], ink[2]);
    const aLines = doc.splitTextToSize(cleanPdfText(data.achievements), maxW);
    doc.text(aLines, left, y);
    y += aLines.length * 4.1 + 4.5;
  }

  // Declaration
  if (data.declaration.trim() && y < 276) {
    drawSectionTitle('Declaration');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.7);
    doc.setTextColor(ink[0], ink[1], ink[2]);
    const dLines = doc.splitTextToSize(cleanPdfText(data.declaration), maxW);
    doc.text(dLines, left, y);
    y += dLines.length * 4 + 5;

    doc.setFontSize(8.6);
    doc.text(`Date: ${cleanPdfText(data.declarationDate)}`, left, y);
    doc.text(`(${cleanPdfText(data.fullName || 'Signature')})`, right, y, { align: 'right' });
    y += 4.3;
    doc.text(`Place: ${cleanPdfText(data.declarationPlace)}`, left, y);
  }

  doc.save(`resume-${slugFileName(data.fullName, 'fresher')}.pdf`);
}

export function generateRentReceiptPdf(data: RentReceiptState): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = 210;
  const left = 14;
  const w = pageW - 28;

  if (data.mode === 'hra-rent') {
    const periods = generateRentPeriods(
      data.periodStartMonth,
      data.frequency,
      data.receiptCount,
      data.monthlyRent
    );
    const perPage = 3;
    const cardH = 84;
    const gap = 8;

    periods.forEach((entry, idx) => {
      const slot = idx % perPage;
      if (idx > 0 && slot === 0) doc.addPage();
      const top = 14 + slot * (cardH + gap);

      // Card outer border
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.4);
      doc.roundedRect(left, top, w, cardH, 2, 2);

      // Top accent strip
      doc.setFillColor(241, 245, 249);
      doc.rect(left + 0.3, top + 0.3, w - 0.6, 13, 'F');
      doc.setDrawColor(203, 213, 225);
      doc.line(left, top + 13.3, left + w, top + 13.3);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text('RENT RECEIPT', left + 5, top + 8.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(71, 85, 105);
      doc.text('(Under Section 10(13A) of Income Tax Act)', left + 39, top + 8.4);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(55, 48, 163);
      doc.text(`Receipt No: ${entry.receiptNo}`, left + w - 5, top + 6.5, { align: 'right' });
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(`Date: ${cleanPdfText(formatReadableDate(data.receiptDate))}`, left + w - 5, top + 11, {
        align: 'right',
      });

      // Body prose
      const bodyY = top + 22;
      const amountFormatted = `Rs. ${formatInr(entry.amount)}/-`;
      const amountWords = numberToIndianWords(entry.amount);
      const text = `Received with thanks from Mr./Ms. ${cleanPdfText(data.tenantName || '[Tenant Name]')} a sum of ${amountFormatted} (${amountWords}) towards House Rent for the period from ${entry.startStr} to ${entry.endStr} for the property situated at ${cleanPdfText(data.propertyAddress || '[Property Address]')}.`;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);
      const wrapped = doc.splitTextToSize(text, w - 10);
      doc.text(wrapped, left + 5, bodyY);

      const metaY = top + 49;
      doc.setFontSize(8.8);
      doc.setFont('helvetica', 'bold');
      doc.text(`Payment Mode:`, left + 5, metaY);
      doc.setFont('helvetica', 'normal');
      doc.text(cleanPdfText(data.paymentMode || 'Bank Transfer / UPI'), left + 31, metaY);

      doc.setFont('helvetica', 'bold');
      doc.text(`Amount:`, left + 5, metaY + 6.5);
      doc.setFont('helvetica', 'normal');
      doc.text(amountFormatted, left + 31, metaY + 6.5);

      doc.setFont('helvetica', 'bold');
      doc.text(`Landlord PAN:`, left + 5, metaY + 13);
      doc.setFont('helvetica', 'normal');
      doc.text(cleanPdfText(data.landlordPan ? data.landlordPan.toUpperCase() : 'Not Applicable / Provided'), left + 31, metaY + 13);

      doc.setFont('helvetica', 'bold');
      doc.text(`City / Place:`, left + 5, metaY + 19.5);
      doc.setFont('helvetica', 'normal');
      doc.text(cleanPdfText(data.receiptCity || '-'), left + 31, metaY + 19.5);

      // Revenue stamp box + signature on right
      const stampX = left + w - 68;
      const stampY = top + 51;
      doc.setDrawColor(148, 163, 184);
      doc.setLineDashPattern([1.2, 1.2], 0);
      doc.rect(stampX, stampY, 22, 22);
      doc.setLineDashPattern([], 0);
      doc.setFontSize(6.6);
      doc.setTextColor(100, 116, 139);
      doc.text('Affix Rs. 1', stampX + 11, stampY + 9.5, { align: 'center' });
      doc.text('Revenue Stamp', stampX + 11, stampY + 13, { align: 'center' });
      doc.text('(Cash > Rs. 5000)', stampX + 11, stampY + 16.5, { align: 'center' });

      const sigX = left + w - 40;
      doc.setDrawColor(148, 163, 184);
      doc.line(sigX, top + 68, left + w - 5, top + 68);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(15, 23, 42);
      doc.text(cleanPdfText(data.landlordName || 'Landlord Signature'), sigX + 17.5, top + 72.5, {
        align: 'center',
      });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.4);
      doc.setTextColor(100, 116, 139);
      doc.text('Signature of Landlord', sigX + 17.5, top + 76.5, { align: 'center' });

      // Dashed cut line between receipts
      if (slot < perPage - 1 && idx < periods.length - 1) {
        doc.setDrawColor(203, 213, 225);
        doc.setLineDashPattern([2, 2], 0);
        doc.line(left, top + cardH + gap / 2, left + w, top + cardH + gap / 2);
        doc.setLineDashPattern([], 0);
      }
    });

    doc.save(`hra-rent-receipt-${slugFileName(data.tenantName, 'tenant')}.pdf`);
    return;
  }

  // CASH MEMO / PAYMENT RECEIPT (INR)
  let y = 18;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.5);
  doc.rect(left, 14, w, 268);

  // Header Banner
  doc.setFillColor(248, 250, 252);
  doc.rect(left + 0.3, 14.3, w - 0.6, 30, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.line(left, 44.3, left + w, 44.3);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  doc.text(cleanPdfText(data.businessName || 'CASH MEMO'), left + 6, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  if (data.businessTagline) {
    doc.text(cleanPdfText(data.businessTagline), left + 6, y + 11.5);
  }
  const bizMeta = [data.businessAddress, data.businessPhone ? `Ph: ${data.businessPhone}` : '', data.businessGstin ? `GSTIN: ${data.businessGstin}` : '']
    .filter(Boolean)
    .join(' | ');
  const bizLines = doc.splitTextToSize(cleanPdfText(bizMeta), w - 60);
  doc.text(bizLines, left + 6, y + 16.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(55, 48, 163);
  doc.text('CASH MEMO', left + w - 6, y + 6, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text(`No: ${cleanPdfText(data.memoNumber || '-')}`, left + w - 6, y + 12, { align: 'right' });
  doc.text(`Date: ${cleanPdfText(formatReadableDate(data.memoDate))}`, left + w - 6, y + 17, {
    align: 'right',
  });

  // Customer info box
  y = 53;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('BILL TO', left + 6, y);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(cleanPdfText(data.customerName || 'Walk-in Customer'), left + 6, y + 5.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(71, 85, 105);
  const custMeta = [data.customerAddress, data.customerPhone ? `Phone: ${data.customerPhone}` : '']
    .filter(Boolean)
    .join(' | ');
  if (custMeta) doc.text(cleanPdfText(custMeta), left + 6, y + 10.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('PAYMENT MODE', left + w - 6, y, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(cleanPdfText(data.cashPaymentMode || 'Cash'), left + w - 6, y + 5.5, { align: 'right' });

  // Table header
  y = 74;
  const tblLeft = left + 6;
  const tblW = w - 12;
  const cols = [12, 88, 18, 25, 27]; // total 170mm
  doc.setFillColor(15, 23, 42);
  doc.rect(tblLeft, y, tblW, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  let cx = tblLeft;
  const hdrs = ['#', 'Description', 'Qty', 'Rate (Rs.)', 'Amount (Rs.)'];
  hdrs.forEach((h, i) => {
    const alignRight = i >= 2;
    doc.text(h, alignRight ? cx + cols[i] - 2 : cx + 2.5, y + 5.4, {
      align: alignRight ? 'right' : 'left',
    });
    cx += cols[i];
  });
  y += 8;

  let subtotal = 0;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  data.items.forEach((item, idx) => {
    const lineTotal = (Number(item.quantity) || 0) * (Number(item.rate) || 0);
    subtotal += lineTotal;
    const descLines = doc.splitTextToSize(cleanPdfText(item.description || 'Item'), cols[1] - 4);
    const rh = Math.max(8, descLines.length * 4.5 + 3.5);

    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(tblLeft, y, tblW, rh, 'F');
    }
    doc.setDrawColor(226, 232, 240);
    doc.line(tblLeft, y + rh, tblLeft + tblW, y + rh);

    doc.setTextColor(30, 41, 59);
    doc.text(String(idx + 1), tblLeft + 2.5, y + 5.2);
    doc.text(descLines, tblLeft + cols[0] + 2, y + 5.2);
    doc.text(String(item.quantity || 0), tblLeft + cols[0] + cols[1] + cols[2] - 2, y + 5.2, {
      align: 'right',
    });
    doc.text(formatInr(item.rate || 0), tblLeft + cols[0] + cols[1] + cols[2] + cols[3] - 2, y + 5.2, {
      align: 'right',
    });
    doc.text(formatInr(lineTotal), tblLeft + tblW - 2, y + 5.2, { align: 'right' });
    y += rh;
  });

  const taxAmt = subtotal * ((Number(data.taxPercent) || 0) / 100);
  const discAmt = Math.max(0, Number(data.discountAmount) || 0);
  const grandTotal = Math.max(0, subtotal + taxAmt - discAmt);

  y += 6;
  const sumX = tblLeft + 104;
  const sumValX = tblLeft + tblW - 2;
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Subtotal', sumX, y);
  doc.text(`Rs. ${formatInr(subtotal)}`, sumValX, y, { align: 'right' });
  y += 5.5;

  if (Number(data.taxPercent) > 0) {
    doc.text(`GST (${data.taxPercent}%)`, sumX, y);
    doc.text(`Rs. ${formatInr(taxAmt)}`, sumValX, y, { align: 'right' });
    y += 5.5;
  }
  if (discAmt > 0) {
    doc.text('Discount', sumX, y);
    doc.text(`- Rs. ${formatInr(discAmt)}`, sumValX, y, { align: 'right' });
    y += 5.5;
  }

  doc.setFillColor(238, 242, 255);
  doc.rect(sumX - 3, y - 3.5, tblW - 101, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(49, 46, 129);
  doc.text('Grand Total', sumX, y + 2.5);
  doc.text(`Rs. ${formatInr(grandTotal)}`, sumValX, y + 2.5, { align: 'right' });

  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.3);
  doc.setTextColor(71, 85, 105);
  doc.text('AMOUNT IN WORDS', tblLeft, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(15, 23, 42);
  doc.text(numberToIndianWords(grandTotal), tblLeft, y + 5, { maxWidth: tblW });

  // Footer terms & signature
  const footY = 248;
  doc.setDrawColor(203, 213, 225);
  doc.line(tblLeft, footY - 4, tblLeft + tblW, footY - 4);
  if (data.memoNotes.trim()) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text('Terms & Notes:', tblLeft, footY + 1);
    doc.setFont('helvetica', 'normal');
    const nLines = doc.splitTextToSize(cleanPdfText(data.memoNotes), 96);
    doc.text(nLines, tblLeft, footY + 6);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(15, 23, 42);
  doc.text(`For ${cleanPdfText(data.businessName || 'Authorized Signatory')}`, tblLeft + tblW, footY + 1, {
    align: 'right',
  });
  doc.setDrawColor(148, 163, 184);
  doc.line(tblLeft + tblW - 48, footY + 18, tblLeft + tblW, footY + 18);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text('Authorized Signatory', tblLeft + tblW - 24, footY + 23, { align: 'center' });

  doc.save(`cash-memo-${slugFileName(data.memoNumber, 'receipt')}.pdf`);
}

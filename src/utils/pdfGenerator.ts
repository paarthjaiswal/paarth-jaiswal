import type { PortfolioBundle } from '../types/portfolio';

function escapePdfText(input: string): string {
  return input
    .replace(/[^\x20-\x7E]/g, (ch) => {
      if (ch === '—' || ch === '–') return '-';
      if (ch === '·' || ch === '•') return '|';
      if (ch === '’' || ch === '‘') return "'";
      if (ch === '“' || ch === '”') return '"';
      return ' ';
    })
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function generateAndDownloadResumePdf(portfolio: PortfolioBundle): void {
  const { skills, projects, certifications } = portfolio;
  const profile = portfolio.profile ?? {
    name: 'Portfolio Resume',
    role: '',
    availabilityBanner: '',
    tagline: '',
    location: '',
    availability: '',
    email: '',
    githubHandle: '',
    githubUrl: '',
    linkedinHandle: '',
    linkedinUrl: '',
    defaultHeroPortraitUrl: '',
    heroCallouts: {},
    summaryHr: '',
    summaryTech: '',
    highlights: [],
  };

  const commands: string[] = [];
  let y = 758;
  const left = 46;

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    size: number,
    font: 'F1' | 'F2' = 'F1',
    gray = 0.08
  ) => {
    commands.push(
      `BT /${font} ${size} Tf ${gray.toFixed(2)} g 1 0 0 1 ${x} ${yPos} Tm (${escapePdfText(
        text
      )}) Tj ET`
    );
  };

  const drawRule = (yPos: number, gray = 0.78) => {
    commands.push(`${gray.toFixed(2)} G 0.6 w ${left} ${yPos} m 566 ${yPos} l S`);
  };

  const sectionHeader = (title: string) => {
    y -= 8;
    drawText(title.toUpperCase(), left, y, 9.5, 'F2', 0.12);
    y -= 4;
    drawRule(y, 0.82);
    y -= 13;
  };

  // Header
  drawText(profile.name || 'Portfolio Resume', left, y, 19, 'F2', 0.05);
  y -= 15;
  if (profile.role) {
    drawText(profile.role, left, y, 10.5, 'F2', 0.25);
    y -= 13;
  }
  const contactParts = [
    profile.email,
    profile.githubHandle ? `github.com/${profile.githubHandle}` : '',
    profile.linkedinHandle ? `linkedin.com/in/${profile.linkedinHandle}` : '',
  ].filter(Boolean);
  if (contactParts.length > 0) {
    drawText(contactParts.join('  |  '), left, y, 8.5, 'F1', 0.35);
    y -= 10;
  }
  drawRule(y, 0.2);
  y -= 14;

  // Summary
  if (profile.summaryHr) {
    sectionHeader('Engineering Profile');
    const summaryLines = wrapText(profile.summaryHr, 98);
    for (const line of summaryLines) {
      drawText(line, left, y, 8.8, 'F1', 0.15);
      y -= 11.5;
    }
  }

  // Skills
  sectionHeader('Technical Matrix');
  for (const cat of skills.categories) {
    const line = `${cat.title}: ${cat.skills.join(', ')}`;
    for (const wrapped of wrapText(line, 98)) {
      drawText(wrapped, left, y, 8.7, 'F1', 0.15);
      y -= 11.5;
    }
  }

  // Projects
  sectionHeader('Selected Engineering Systems');
  for (const proj of projects.items) {
    drawText(`${proj.title} — ${proj.subtitle} (${proj.timeframe})`, left, y, 9.3, 'F2', 0.08);
    y -= 11;
    const stackParts = [
      proj.stackTags.length > 0 ? `Stack: ${proj.stackTags.join(' · ')}` : '',
      proj.hrSummary.impactMetric
        ? `Impact: ${proj.hrSummary.impactMetric}`
        : '',
    ].filter(Boolean);
    if (stackParts.length > 0) {
      for (const wrapped of wrapText(stackParts.join('  |  '), 100)) {
        drawText(wrapped, left + 8, y, 8.2, 'F1', 0.3);
        y -= 10.5;
      }
    }
    const summaryText =
      proj.hrSummary.outcome ||
      proj.descriptionBlocks
        .map((b) => [b.text, b.bullets?.join('; ')].filter(Boolean).join(' '))
        .filter(Boolean)
        .join(' ');
    if (summaryText) {
      for (const wrapped of wrapText(summaryText, 96)) {
        drawText(wrapped, left + 8, y, 8.5, 'F1', 0.16);
        y -= 11;
      }
    }
    y -= 4;
  }

  // Credentials & Education
  sectionHeader('Credentials, Experience & Education');
  for (const cred of certifications.items) {
    const line = `${cred.title} — ${cred.issuer} (${cred.issueDate})`;
    for (const wrapped of wrapText(line, 98)) {
      drawText(wrapped, left, y, 8.6, 'F2', 0.12);
      y -= 11;
    }
  }

  const streamContent = commands.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${profile.name.replace(/\s+/g, '_')}_Resume.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

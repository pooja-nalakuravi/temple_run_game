import {
  EDUCATION_LIST,
  PORTFOLIO_PROFILE,
  PROJECTS_LIST,
  SKILLS_LIST,
} from '../data/portfolioData';

function escapePdfText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, '-');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function buildResumePdfBlob(): Blob {
  const commands: string[] = [];
  let y = 760;

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    size: number,
    font: 'F1' | 'F2' = 'F1',
    r = 0.12,
    g = 0.14,
    b = 0.12
  ) => {
    commands.push(
      `BT /${font} ${size} Tf ${r.toFixed(2)} ${g.toFixed(2)} ${b.toFixed(2)} rg ${x} ${yPos} Td (${escapePdfText(
        text
      )}) Tj ET`
    );
  };

  const drawRule = (yPos: number) => {
    commands.push(
      `0.72 0.52 0.14 RG 1 w 50 ${yPos} m 562 ${yPos} l S`
    );
  };

  const sectionHeader = (title: string) => {
    y -= 20;
    drawText(title.toUpperCase(), 50, y, 11, 'F2', 0.11, 0.24, 0.17);
    y -= 5;
    drawRule(y);
    y -= 14;
  };

  // Header
  drawText(PORTFOLIO_PROFILE.name.toUpperCase(), 50, y, 22, 'F2', 0.1, 0.22, 0.15);
  y -= 18;
  drawText(
    `${PORTFOLIO_PROFILE.role}  |  ${PORTFOLIO_PROFILE.education}  |  Goal: ${PORTFOLIO_PROFILE.careerGoal}`,
    50,
    y,
    10.5,
    'F2',
    0.58,
    0.42,
    0.1
  );
  y -= 15;
  drawText(
    `Email: ${PORTFOLIO_PROFILE.email}  |  LinkedIn: ${PORTFOLIO_PROFILE.linkedinUrl}`,
    50,
    y,
    9.5,
    'F1',
    0.28,
    0.28,
    0.26
  );

  // Summary
  sectionHeader('Profile Summary');
  for (const line of wrapText(PORTFOLIO_PROFILE.intro, 88)) {
    drawText(line, 50, y, 9.8, 'F1');
    y -= 13;
  }

  // Skills
  sectionHeader('Technical Skills');
  const skillNames = SKILLS_LIST.map((s) => s.name).join(', ');
  for (const line of wrapText(skillNames, 88)) {
    drawText(line, 50, y, 9.8, 'F1');
    y -= 13;
  }

  // Projects
  sectionHeader('Featured Projects');
  for (const project of PROJECTS_LIST) {
    for (const line of wrapText(project.title, 78)) {
      drawText(line, 50, y, 10.2, 'F2', 0.1, 0.16, 0.12);
      y -= 13;
    }
    drawText(`Technologies: ${project.technologies.join(', ')}`, 50, y, 9.2, 'F1', 0.45, 0.34, 0.12);
    y -= 13;
    for (const line of wrapText(project.description, 88)) {
      drawText(line, 50, y, 9.4, 'F1');
      y -= 12.5;
    }
    for (const line of wrapText(`Contribution: ${project.contribution}`, 88)) {
      drawText(line, 50, y, 9.4, 'F1');
      y -= 12.5;
    }
    y -= 8;
  }

  // Education
  sectionHeader('Education');
  for (const edu of EDUCATION_LIST) {
    drawText(`${edu.degree} - ${edu.year}  |  ${edu.title}`, 50, y, 10, 'F2', 0.1, 0.16, 0.12);
    y -= 13;
    for (const line of wrapText(edu.summary, 88)) {
      drawText(line, 50, y, 9.3, 'F1');
      y -= 12.5;
    }
    y -= 6;
  }

  // Footer line
  drawText(
    'Generated from Pooja Nalakuravi Interactive 3D Developer Portfolio',
    50,
    42,
    8.5,
    'F1',
    0.45,
    0.45,
    0.42
  );

  const streamContent = commands.join('\n');
  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /MediaBox [0 0 612 792] /Contents 6 0 R >>\nendobj',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj',
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj + '\n';
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    pdf += String(offset).padStart(10, '0') + ' 00000 n \n';
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export function downloadResumePdf(): void {
  const blob = buildResumePdfBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Pooja_Nalakuravi_Resume.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

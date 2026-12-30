import { jsPDF } from 'jspdf';
import { CalculationResult } from './dateMath';
import {
  formatCalendarDate,
  formatDayMonth,
  formatYMD,
  Language,
  translations,
} from './i18n';

function getModeLabel(result: CalculationResult, lang: Language): string {
  const t = translations[lang];
  if (result.mode === 'knownAge') return t.modeA;
  if (result.mode === 'marriageDate') return t.modeB;
  return t.modeC;
}

function getAccuracyLabel(result: CalculationResult, lang: Language): string {
  const t = translations[lang];
  if (result.accuracy === 'exact') return t.exactAccuracyLabel;
  if (result.accuracy === 'estimated-months') return t.estimatedMonthsLabel;
  return t.estimatedYearsLabel;
}

function getAccuracySub(result: CalculationResult, lang: Language): string {
  const t = translations[lang];
  if (result.accuracy === 'exact') return t.exactAccuracySub;
  if (result.accuracy === 'estimated-months') return t.estimatedMonthsSub;
  return t.estimatedYearsSub;
}

export function buildShareText(result: CalculationResult, lang: Language): string {
  const t = translations[lang];
  const showDays = result.marriageDate !== null;
  const hMarPrefix = result.husband.isMarriageAgeNegative ? '−' : '';
  const wMarPrefix = result.wife.isMarriageAgeNegative ? '−' : '';
  const olderText =
    result.olderSpouse === 'same'
      ? t.sameAge
      : `${result.olderSpouse === 'husband' ? t.husbandOlderBy : t.wifeOlderBy} ${formatYMD(
          result.ageDifference,
          lang,
          result.accuracy === 'exact'
        )}`;

  const lines: string[] = [
    `${t.appTitle} — ${t.appSubtitle}`,
    `${t.reportModeLabel}: ${getModeLabel(result, lang)}`,
    `${t.reportAccuracyLabel}: ${getAccuracyLabel(result, lang)}`,
    `${t.reportGeneratedOn}: ${formatCalendarDate(result.referenceDate, lang)}`,
    '',
    `${t.husbandUpper}`,
    `  ${t.ageAtMarriage}: ${hMarPrefix}${formatYMD(result.husband.marriageAge, lang, showDays)}`,
    `  ${t.currentRefAge}: ${formatYMD(result.husband.currentAge, lang, result.accuracy === 'exact')}`,
    result.husband.dob
      ? `  ${t.dateOfBirth}: ${formatCalendarDate(result.husband.dob, lang)}`
      : `  ${t.estimatedBirthYear}: ~${result.husband.estimatedBirthYear}`,
    '',
    `${t.wifeUpper}`,
    `  ${t.ageAtMarriage}: ${wMarPrefix}${formatYMD(result.wife.marriageAge, lang, showDays)}`,
    `  ${t.currentRefAge}: ${formatYMD(result.wife.currentAge, lang, result.accuracy === 'exact')}`,
    result.wife.dob
      ? `  ${t.dateOfBirth}: ${formatCalendarDate(result.wife.dob, lang)}`
      : `  ${t.estimatedBirthYear}: ~${result.wife.estimatedBirthYear}`,
    '',
    `${t.ageDifference}: ${olderText}`,
    `${t.yearsMarried}: ${formatYMD(result.yearsMarried, lang, showDays)}`,
  ];

  if (result.marriageDate) {
    lines.push(`${t.marriageDate}: ${formatCalendarDate(result.marriageDate, lang)}`);
  }
  if (result.anniversary) {
    lines.push(
      `${t.anniversaryDate}: ${formatDayMonth(result.anniversary.day, result.anniversary.month, lang)}`
    );
  }

  return lines.join('\n');
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Renders the Odia report on a crisp high-DPI canvas and embeds into A4 PDF
 * so Odia Unicode ligatures render identically to screen completely offline.
 */
function exportOdiaCanvasPDF(result: CalculationResult): void {
  const t = translations.or;
  const width = 1240; // ~150 DPI A4 width
  const height = 1754; // ~150 DPI A4 height
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const fontStack =
    '"Nirmala UI", "Noto Sans Oriya", "Kohinoor Oriya", "Kalinga", sans-serif';

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Header band
  ctx.fillStyle = '#1B2A4A';
  ctx.fillRect(0, 0, width, 210);

  ctx.fillStyle = '#F7CAD8';
  ctx.fillRect(0, 210, width, 10);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold 44px ${fontStack}`;
  ctx.fillText(t.reportTitle, 72, 100);

  ctx.fillStyle = '#FCE7EE';
  ctx.font = `26px ${fontStack}`;
  ctx.fillText(t.reportSubtitle, 72, 152);

  // Meta row
  let y = 278;
  ctx.fillStyle = '#51607A';
  ctx.font = `22px ${fontStack}`;
  ctx.fillText(`${t.reportModeLabel}: ${getModeLabel(result, 'or')}`, 72, y);
  ctx.fillText(
    `${t.reportGeneratedOn}: ${formatCalendarDate(result.referenceDate, 'or')}`,
    660,
    y
  );

  y += 42;
  ctx.fillStyle = result.accuracy === 'exact' ? '#1B2A4A' : '#9D2853';
  ctx.font = `bold 23px ${fontStack}`;
  ctx.fillText(`${t.reportAccuracyLabel}: ${getAccuracyLabel(result, 'or')}`, 72, y);

  y += 32;
  ctx.fillStyle = '#51607A';
  ctx.font = `20px ${fontStack}`;
  for (const l of wrapText(ctx, getAccuracySub(result, 'or'), width - 144)) {
    ctx.fillText(l, 72, y);
    y += 28;
  }

  // Two Spouse Cards
  y += 28;
  const cardW = 530;
  const cardH = 340;
  const showDays = result.marriageDate !== null;

  // Husband Card
  drawRoundedRect(ctx, 72, y, cardW, cardH, 20);
  ctx.fillStyle = '#F6F8FB';
  ctx.fill();
  ctx.strokeStyle = '#DCE2EE';
  ctx.lineWidth = 2;
  ctx.stroke();

  drawRoundedRect(ctx, 72, y, cardW, 74, 20);
  ctx.fillStyle = '#1B2A4A';
  ctx.fill();
  ctx.fillRect(72, y + 40, cardW, 34);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold 28px ${fontStack}`;
  ctx.fillText(t.husbandUpper, 102, y + 48);

  ctx.fillStyle = '#51607A';
  ctx.font = `22px ${fontStack}`;
  ctx.fillText(t.ageAtMarriage, 102, y + 126);

  ctx.fillStyle = result.husband.isMarriageAgeNegative ? '#B91C1C' : '#1B2A4A';
  ctx.font = `bold 38px ${fontStack}`;
  ctx.fillText(
    `${result.husband.isMarriageAgeNegative ? '−' : ''}${formatYMD(
      result.husband.marriageAge,
      'or',
      showDays
    )}`,
    102,
    y + 180
  );

  ctx.fillStyle = '#51607A';
  ctx.font = `20px ${fontStack}`;
  ctx.fillText(
    `${t.currentRefAge}: ${formatYMD(
      result.husband.currentAge,
      'or',
      result.accuracy === 'exact'
    )}`,
    102,
    y + 246
  );
  ctx.fillText(
    result.husband.dob
      ? `${t.dateOfBirth}: ${formatCalendarDate(result.husband.dob, 'or')}`
      : `${t.estimatedBirthYear}: ~${result.husband.estimatedBirthYear}`,
    102,
    y + 290
  );

  // Wife Card
  const wx = 72 + cardW + 36;
  drawRoundedRect(ctx, wx, y, cardW, cardH, 20);
  ctx.fillStyle = '#FDF4F7';
  ctx.fill();
  ctx.strokeStyle = '#F2AEC4';
  ctx.lineWidth = 2;
  ctx.stroke();

  drawRoundedRect(ctx, wx, y, cardW, 74, 20);
  ctx.fillStyle = '#FCE7EE';
  ctx.fill();
  ctx.fillRect(wx, y + 40, cardW, 34);

  ctx.fillStyle = '#9D2853';
  ctx.font = `bold 28px ${fontStack}`;
  ctx.fillText(t.wifeUpper, wx + 30, y + 48);

  ctx.fillStyle = '#6E4C5B';
  ctx.font = `22px ${fontStack}`;
  ctx.fillText(t.ageAtMarriage, wx + 30, y + 126);

  ctx.fillStyle = result.wife.isMarriageAgeNegative ? '#B91C1C' : '#9D2853';
  ctx.font = `bold 38px ${fontStack}`;
  ctx.fillText(
    `${result.wife.isMarriageAgeNegative ? '−' : ''}${formatYMD(
      result.wife.marriageAge,
      'or',
      showDays
    )}`,
    wx + 30,
    y + 180
  );

  ctx.fillStyle = '#6E4C5B';
  ctx.font = `20px ${fontStack}`;
  ctx.fillText(
    `${t.currentRefAge}: ${formatYMD(
      result.wife.currentAge,
      'or',
      result.accuracy === 'exact'
    )}`,
    wx + 30,
    y + 246
  );
  ctx.fillText(
    result.wife.dob
      ? `${t.dateOfBirth}: ${formatCalendarDate(result.wife.dob, 'or')}`
      : `${t.estimatedBirthYear}: ~${result.wife.estimatedBirthYear}`,
    wx + 30,
    y + 290
  );

  // Summary block
  y += cardH + 64;
  ctx.fillStyle = '#1B2A4A';
  ctx.font = `bold 30px ${fontStack}`;
  ctx.fillText(t.marriageSummary, 72, y);
  y += 22;

  ctx.strokeStyle = '#E5E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(72, y);
  ctx.lineTo(width - 72, y);
  ctx.stroke();

  const olderStr =
    result.olderSpouse === 'same'
      ? t.sameAge
      : `${result.olderSpouse === 'husband' ? t.husbandOlderBy : t.wifeOlderBy}: ${formatYMD(
          result.ageDifference,
          'or',
          result.accuracy === 'exact'
        )}`;

  const summaryRows: [string, string][] = [
    [t.ageDifference, olderStr],
    [t.yearsMarried, formatYMD(result.yearsMarried, 'or', showDays)],
  ];
  if (result.marriageDate) {
    summaryRows.push([t.marriageDate, formatCalendarDate(result.marriageDate, 'or')]);
  } else {
    summaryRows.push([t.estMarriageYear, `~${result.estimatedMarriageYear}`]);
  }
  if (result.anniversary) {
    const annText = formatDayMonth(result.anniversary.day, result.anniversary.month, 'or');
    summaryRows.push([t.anniversaryDate, annText]);
  }
  if (result.totalDaysMarried !== null) {
    summaryRows.push([t.totalDaysLabel, result.totalDaysMarried.toLocaleString('en-IN')]);
  }

  for (const [label, value] of summaryRows) {
    y += 58;
    ctx.fillStyle = '#51607A';
    ctx.font = `24px ${fontStack}`;
    ctx.fillText(label, 72, y);
    ctx.fillStyle = '#1B2A4A';
    ctx.font = `bold 24px ${fontStack}`;
    ctx.fillText(value, 460, y);

    ctx.strokeStyle = '#EEF1F7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(72, y + 20);
    ctx.lineTo(width - 72, y + 20);
    ctx.stroke();
  }

  // Issues / warnings
  const visibleIssues = result.issues.filter((i) => i.severity !== 'info');
  if (visibleIssues.length > 0) {
    y += 66;
    for (const issue of visibleIssues) {
      ctx.fillStyle = issue.severity === 'error' ? '#B91C1C' : '#92400E';
      ctx.font = `21px ${fontStack}`;
      for (const l of wrapText(ctx, t.issues[issue.code], width - 144)) {
        ctx.fillText(`• ${l}`, 72, y);
        y += 30;
      }
      y += 8;
    }
  }

  // Footer
  ctx.strokeStyle = '#E5E8F0';
  ctx.beginPath();
  ctx.moveTo(72, height - 110);
  ctx.lineTo(width - 72, height - 110);
  ctx.stroke();

  ctx.fillStyle = '#6E7B94';
  ctx.font = `20px ${fontStack}`;
  ctx.fillText(t.privacyNote, 72, height - 68);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const imgData = canvas.toDataURL('image/png');
  doc.addImage(imgData, 'PNG', 0, 0, 210, 297);
  doc.save(`marriage-age-report-${result.referenceDate.year}-${result.referenceDate.month}-${result.referenceDate.day}.pdf`);
}

export function exportCalculationPDF(result: CalculationResult, lang: Language): void {
  if (lang === 'or') {
    exportOdiaCanvasPDF(result);
    return;
  }

  const t = translations.en;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = 210;
  const margin = 16;
  const contentW = pageW - margin * 2;
  const showDays = result.marriageDate !== null;

  // Header band
  doc.setFillColor(27, 42, 74); // #1B2A4A
  doc.rect(0, 0, pageW, 38, 'F');
  doc.setFillColor(247, 202, 216); // #F7CAD8
  doc.rect(0, 38, pageW, 2.2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(t.reportTitle, margin, 18);

  doc.setTextColor(252, 231, 238);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(t.reportSubtitle, margin, 26);

  doc.setFontSize(9);
  doc.setTextColor(220, 228, 242);
  doc.text(`${t.reportGeneratedOn}: ${formatCalendarDate(result.referenceDate, 'en')}`, pageW - margin, 26, {
    align: 'right',
  });

  // Meta & Accuracy block
  let y = 50;
  doc.setTextColor(81, 96, 122);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`${t.reportModeLabel}: ${getModeLabel(result, 'en')}`, margin, y);

  y += 7;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(result.accuracy === 'exact' ? 27 : 157, result.accuracy === 'exact' ? 42 : 40, result.accuracy === 'exact' ? 74 : 83);
  doc.text(`${t.reportAccuracyLabel}: ${getAccuracyLabel(result, 'en')}`, margin, y);

  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(81, 96, 122);
  const accLines = doc.splitTextToSize(getAccuracySub(result, 'en'), contentW);
  doc.text(accLines, margin, y);
  y += accLines.length * 4.5 + 6;

  // Spouse Cards Side-by-Side
  const gap = 8;
  const cardW = (contentW - gap) / 2;
  const cardH = 54;

  // Husband card
  doc.setFillColor(246, 248, 251);
  doc.setDrawColor(220, 226, 238);
  doc.roundedRect(margin, y, cardW, cardH, 3, 3, 'FD');

  doc.setFillColor(27, 42, 74);
  doc.roundedRect(margin, y, cardW, 11, 3, 3, 'F');
  doc.rect(margin, y + 6, cardW, 5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(t.husbandUpper, margin + 6, y + 7.5);

  doc.setTextColor(81, 96, 122);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(t.ageAtMarriage, margin + 6, y + 19);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  if (result.husband.isMarriageAgeNegative) {
    doc.setTextColor(185, 28, 28);
  } else {
    doc.setTextColor(27, 42, 74);
  }
  doc.text(
    `${result.husband.isMarriageAgeNegative ? '-' : ''}${formatYMD(
      result.husband.marriageAge,
      'en',
      showDays
    )}`,
    margin + 6,
    y + 27.5
  );

  doc.setTextColor(81, 96, 122);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    `${t.currentRefAge}: ${formatYMD(
      result.husband.currentAge,
      'en',
      result.accuracy === 'exact'
    )}`,
    margin + 6,
    y + 39
  );
  doc.text(
    result.husband.dob
      ? `${t.dateOfBirth}: ${formatCalendarDate(result.husband.dob, 'en')}`
      : `${t.estimatedBirthYear}: ~${result.husband.estimatedBirthYear}`,
    margin + 6,
    y + 46
  );

  // Wife card
  const wx = margin + cardW + gap;
  doc.setFillColor(253, 244, 247);
  doc.setDrawColor(242, 174, 196);
  doc.roundedRect(wx, y, cardW, cardH, 3, 3, 'FD');

  doc.setFillColor(252, 231, 238);
  doc.roundedRect(wx, y, cardW, 11, 3, 3, 'F');
  doc.rect(wx, y + 6, cardW, 5, 'F');

  doc.setTextColor(157, 40, 83);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(t.wifeUpper, wx + 6, y + 7.5);

  doc.setTextColor(110, 76, 91);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(t.ageAtMarriage, wx + 6, y + 19);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  if (result.wife.isMarriageAgeNegative) {
    doc.setTextColor(185, 28, 28);
  } else {
    doc.setTextColor(157, 40, 83);
  }
  doc.text(
    `${result.wife.isMarriageAgeNegative ? '-' : ''}${formatYMD(
      result.wife.marriageAge,
      'en',
      showDays
    )}`,
    wx + 6,
    y + 27.5
  );

  doc.setTextColor(110, 76, 91);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    `${t.currentRefAge}: ${formatYMD(
      result.wife.currentAge,
      'en',
      result.accuracy === 'exact'
    )}`,
    wx + 6,
    y + 39
  );
  doc.text(
    result.wife.dob
      ? `${t.dateOfBirth}: ${formatCalendarDate(result.wife.dob, 'en')}`
      : `${t.estimatedBirthYear}: ~${result.wife.estimatedBirthYear}`,
    wx + 6,
    y + 46
  );

  // Summary Table
  y += cardH + 14;
  doc.setTextColor(27, 42, 74);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(t.marriageSummary, margin, y);

  y += 4;
  doc.setDrawColor(229, 232, 240);
  doc.line(margin, y, pageW - margin, y);

  const olderStr =
    result.olderSpouse === 'same'
      ? t.sameAge
      : `${result.olderSpouse === 'husband' ? t.husbandOlderBy : t.wifeOlderBy} ${formatYMD(
          result.ageDifference,
          'en',
          result.accuracy === 'exact'
        )}`;

  const rows: [string, string][] = [
    [t.ageDifference, olderStr],
    [t.yearsMarried, formatYMD(result.yearsMarried, 'en', showDays)],
  ];

  if (result.marriageDate) {
    rows.push([t.marriageDate, formatCalendarDate(result.marriageDate, 'en')]);
  } else {
    rows.push([t.estMarriageYear, `~${result.estimatedMarriageYear}`]);
  }

  if (result.anniversary) {
    const milestone = result.anniversary.milestoneKey
      ? ` — ${t.milestones[result.anniversary.milestoneKey]}`
      : '';
    rows.push([
      t.anniversaryDate,
      `${formatDayMonth(result.anniversary.day, result.anniversary.month, 'en')}${milestone}`,
    ]);
  }
  if (result.totalDaysMarried !== null) {
    rows.push([t.totalDaysLabel, `${result.totalDaysMarried.toLocaleString('en-US')} days`]);
  }
  rows.push([t.formulaUsed, result.formulaSummary]);

  for (const [label, value] of rows) {
    y += 10;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(81, 96, 122);
    doc.text(label, margin, y);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(27, 42, 74);
    const valLines = doc.splitTextToSize(value, contentW - 60);
    doc.text(valLines, margin + 58, y);

    y += Math.max(valLines.length * 4.5, 4);
    doc.setDrawColor(238, 241, 247);
    doc.line(margin, y, pageW - margin, y);
  }

  // Warnings / Notes
  const flaggedIssues = result.issues.filter((i) => i.severity !== 'info');
  if (flaggedIssues.length > 0) {
    y += 12;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(146, 64, 14);
    doc.text('Validation Notes & Warnings', margin, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    for (const issue of flaggedIssues) {
      doc.setTextColor(issue.severity === 'error' ? 185 : 146, issue.severity === 'error' ? 28 : 64, issue.severity === 'error' ? 28 : 14);
      const lines = doc.splitTextToSize(`• ${t.issues[issue.code]}`, contentW);
      doc.text(lines, margin, y);
      y += lines.length * 4.5 + 2;
    }
  }

  // Footer
  doc.setDrawColor(229, 232, 240);
  doc.line(margin, 275, pageW - margin, 275);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(110, 123, 148);
  doc.text(t.privacyNote, margin, 281);

  doc.save(
    `marriage-age-report-${result.referenceDate.year}-${String(result.referenceDate.month).padStart(
      2,
      '0'
    )}-${String(result.referenceDate.day).padStart(2, '0')}.pdf`
  );
}

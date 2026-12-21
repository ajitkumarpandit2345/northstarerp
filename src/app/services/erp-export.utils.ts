export type ExportFormat = 'excel' | 'pdf' | 'ppt' | 'word';

export interface ExportPayload {
  filenameBase: string;
  title: string;
  subtitle?: string;
  brandName?: string;
  reportingDate?: string;
  headers: string[];
  rows: string[][];
}

export function exportDataset(format: ExportFormat, payload: ExportPayload): void {
  const brand = payload.brandName || 'Northstar Pvt. Ltd.';
  const dateStr = payload.reportingDate || new Date().toLocaleDateString('en-IN');

  switch (format) {
    case 'excel':
      triggerDownload(`${payload.filenameBase}.xls`, buildExcelXml(payload, brand, dateStr), 'application/vnd.ms-excel;charset=utf-8;');
      break;
    case 'word':
      triggerDownload(`${payload.filenameBase}.doc`, buildWordHtml(payload, brand, dateStr), 'application/msword;charset=utf-8;');
      break;
    case 'pdf':
      triggerDownload(`${payload.filenameBase}.pdf`, buildPdfBytes(payload, brand, dateStr), 'application/pdf');
      break;
    case 'ppt':
      triggerDownload(`${payload.filenameBase}.pptx`, buildPptxBytes(payload, brand, dateStr), 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
      break;
  }
}

function triggerDownload(filename: string, content: string | Uint8Array, mimeType: string): void {
  const blobPart: BlobPart = content instanceof Uint8Array ? new Uint8Array(content) : content;
  const blob = new Blob([blobPart], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function escXml(val: string): string {
  return String(val ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function isNumericCell(val: string): boolean {
  return val !== '' && !Number.isNaN(Number(val)) && /^-?\d+(\.\d+)?$/.test(val.trim());
}

function buildExcelXml(p: ExportPayload, brand: string, dateStr: string): string {
  const colWidths = p.headers.map((h, idx) => {
    const maxLen = Math.max(h.length, ...p.rows.map(r => String(r[idx] ?? '').length));
    return `<Column ss:Width="${Math.min(220, Math.max(85, maxLen * 7.2))}"/>`;
  }).join('');

  const headerCells = p.headers
    .map(h => `<Cell ss:StyleID="hdr"><Data ss:Type="String">${escXml(h)}</Data></Cell>`)
    .join('');

  const dataRows = p.rows
    .map((row, rowIdx) => {
      const zebra = rowIdx % 2 === 1 ? 'Alt' : '';
      return `<Row ss:Height="20">${row
        .map(cell => {
          const isNum = isNumericCell(cell);
          const styleId = isNum ? `num${zebra}` : `cell${zebra}`;
          return `<Cell ss:StyleID="${styleId}"><Data ss:Type="${isNum ? 'Number' : 'String'}">${escXml(cell)}</Data></Cell>`;
        })
        .join('')}</Row>`;
    })
    .join('');

  const span = Math.max(0, p.headers.length - 1);
  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="banner"><Font ss:Bold="1" ss:Size="14" ss:Color="#FFFFFF"/><Interior ss:Color="#101B31" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>
  <Style ss:ID="meta"><Font ss:Size="9" ss:Color="#3979E8" ss:Bold="1"/><Interior ss:Color="#EDF3FF" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>
  <Style ss:ID="hdr"><Font ss:Bold="1" ss:Size="10" ss:Color="#FFFFFF"/><Interior ss:Color="#172640" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#3979E8"/></Borders></Style>
  <Style ss:ID="cell"><Font ss:Size="10" ss:Color="#18243A"/><Alignment ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E9EDF3"/></Borders></Style>
  <Style ss:ID="cellAlt"><Font ss:Size="10" ss:Color="#18243A"/><Interior ss:Color="#F6F8FB" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E9EDF3"/></Borders></Style>
  <Style ss:ID="num"><Font ss:Size="10" ss:Color="#18243A" ss:Bold="1"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E9EDF3"/></Borders></Style>
  <Style ss:ID="numAlt"><Font ss:Size="10" ss:Color="#18243A" ss:Bold="1"/><Interior ss:Color="#F6F8FB" ss:Pattern="Solid"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E9EDF3"/></Borders></Style>
  <Style ss:ID="foot"><Font ss:Size="8" ss:Color="#8290A4" ss:Italic="1"/></Style>
 </Styles>
 <Worksheet ss:Name="Northstar Export">
  <Table>
   ${colWidths}
   <Row ss:Height="28"><Cell ss:MergeAcross="${span}" ss:StyleID="banner"><Data ss:Type="String">${escXml(p.title)}</Data></Cell></Row>
   <Row ss:Height="20"><Cell ss:MergeAcross="${span}" ss:StyleID="meta"><Data ss:Type="String">${escXml(`${brand}  |  Reporting Date: ${dateStr}  |  Records: ${p.rows.length}`)}</Data></Cell></Row>
   <Row ss:Height="8"/>
   <Row ss:Height="22">${headerCells}</Row>
   ${dataRows}
   <Row ss:Height="10"/>
   <Row><Cell ss:MergeAcross="${span}" ss:StyleID="foot"><Data ss:Type="String">${escXml(`Generated by Northstar ERP · © ${new Date().getFullYear()} Sysodeama Inc`)}</Data></Cell></Row>
  </Table>
 </Worksheet>
</Workbook>`;
}

function buildWordHtml(p: ExportPayload, brand: string, dateStr: string): string {
  const ths = p.headers.map(h => `<th>${escXml(h)}</th>`).join('');
  const trs = p.rows
    .map(
      r =>
        `<tr>${r
          .map(c => `<td class="${isNumericCell(c) ? 'num' : ''}">${escXml(c)}</td>`)
          .join('')}</tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head><meta charset="utf-8"><title>${escXml(p.title)}</title>
<style>
  body { font-family: 'Segoe UI', Calibri, Arial, sans-serif; color: #18243a; margin: 28px; }
  .hero { background: #101b31; color: #ffffff; padding: 18px 22px; border-left: 6px solid #3979e8; margin-bottom: 16px; }
  .hero h1 { font-size: 17pt; margin: 0 0 4px; color: #ffffff; }
  .hero p { font-size: 9pt; color: #b7c7de; margin: 0; }
  .summary { background: #f6f8fb; border: 1px solid #e2e8f0; padding: 10px 14px; font-size: 9pt; color: #475569; margin-bottom: 16px; }
  table { width: 100%; border-collapse: collapse; font-size: 9pt; }
  th { background: #172640; color: #ffffff; text-align: left; padding: 8px 9px; border: 1px solid #172640; font-weight: 600; }
  td { padding: 7px 9px; border: 1px solid #e2e8f0; }
  td.num { text-align: right; font-weight: 600; }
  tr:nth-child(even) td { background: #f6f8fb; }
  footer { margin-top: 22px; padding-top: 10px; border-top: 1px solid #e2e8f0; font-size: 8.5pt; color: #64748b; }
</style></head>
<body>
  <div class="hero">
    <h1>${escXml(p.title)}</h1>
    <p>${escXml(brand)} · Reporting Date: ${escXml(dateStr)}</p>
  </div>
  <div class="summary">Total Records Exported: <strong>${p.rows.length}</strong>${p.subtitle ? ' · ' + escXml(p.subtitle) : ''}</div>
  <table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>
  <footer>Generated by Northstar ERP · © ${new Date().getFullYear()} Sysodeama Inc</footer>
</body></html>`;
}

function pdfEsc(text: string): string {
  return String(text ?? '')
    .replaceAll('₹', 'Rs.')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replaceAll('\\', '\\\\')
    .replaceAll('(', '\\(')
    .replaceAll(')', '\\)');
}

function buildPdfBytes(p: ExportPayload, brand: string, dateStr: string): Uint8Array {
  const rowsPerPage = 28;
  const pageCount = Math.max(1, Math.ceil(p.rows.length / rowsPerPage));
  const colCount = Math.max(1, p.headers.length);
  const tableWidth = 528;
  const colW = tableWidth / colCount;
  const maxChars = Math.max(8, Math.floor(colW / 4.8));

  const pageStreams: string[] = [];
  for (let pageIdx = 0; pageIdx < pageCount; pageIdx++) {
    const slice = p.rows.slice(pageIdx * rowsPerPage, (pageIdx + 1) * rowsPerPage);
    const cmds: string[] = [];

    // Navy Header Banner
    cmds.push('0.063 0.106 0.192 rg 42 710 528 52 re f');
    cmds.push('0.224 0.475 0.910 rg 42 707 528 3 re f');
    cmds.push('BT 1 1 1 rg /F2 14 Tf 56 741 Td');
    cmds.push(`(${pdfEsc(p.title)}) Tj`);
    cmds.push('0.72 0.78 0.87 rg /F1 8.5 Tf 0 -16 Td');
    cmds.push(`(${pdfEsc(`${brand}  |  Reporting Date: ${dateStr}  |  Page ${pageIdx + 1} of ${pageCount}`)}) Tj ET`);

    // Table Header Bar
    const hdrY = 672;
    cmds.push(`0.090 0.149 0.251 rg 42 ${hdrY} 528 20 re f`);
    for (let c = 0; c < colCount; c++) {
      const x = 48 + c * colW;
      cmds.push(`BT 1 1 1 rg /F2 7.5 Tf ${x.toFixed(1)} ${hdrY + 7} Td (${pdfEsc(p.headers[c].slice(0, maxChars))}) Tj ET`);
    }

    // Data Rows with Zebra Striping
    slice.forEach((row, rIdx) => {
      const y = hdrY - 19 * (rIdx + 1);
      if (rIdx % 2 === 1) {
        cmds.push(`0.965 0.973 0.984 rg 42 ${y} 528 19 re f`);
      }
      cmds.push(`0.914 0.929 0.953 RG 0.5 w 42 ${y} m 570 ${y} l S`);
      for (let c = 0; c < colCount; c++) {
        const x = 48 + c * colW;
        const val = String(row[c] ?? '').slice(0, maxChars);
        cmds.push(`BT 0.094 0.141 0.227 rg /F1 7.5 Tf ${x.toFixed(1)} ${y + 6} Td (${pdfEsc(val)}) Tj ET`);
      }
    });

    // Footer
    cmds.push('0.85 0.88 0.92 RG 0.5 w 42 46 m 570 46 l S');
    cmds.push(`BT 0.51 0.56 0.64 rg /F1 8 Tf 42 32 Td (${pdfEsc(`© ${new Date().getFullYear()} Sysodeama Inc - Northstar ERP`)}) Tj ET`);

    pageStreams.push(cmds.join('\n'));
  }

  // Build PDF Objects
  const objects: string[] = [];
  const pageObjIds: number[] = [];
  const fontRegularId = 3 + pageStreams.length * 2;
  const fontBoldId = fontRegularId + 1;

  for (let i = 0; i < pageStreams.length; i++) {
    const pageId = 3 + i * 2;
    const contentId = pageId + 1;
    pageObjIds.push(pageId);
    objects.push(
      `${pageId} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${contentId} 0 R /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> >> endobj`
    );
    objects.push(`${contentId} 0 obj << /Length ${pageStreams[i].length} >> stream\n${pageStreams[i]}\nendstream endobj`);
  }

  const allObjects = [
    `1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj`,
    `2 0 obj << /Type /Pages /Kids [${pageObjIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >> endobj`,
    ...objects,
    `${fontRegularId} 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj`,
    `${fontBoldId} 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj`
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of allObjects) {
    offsets.push(pdf.length);
    pdf += obj + '\n';
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${allObjects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${allObjects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new TextEncoder().encode(pdf);
}

function buildPptxBytes(p: ExportPayload, brand: string, dateStr: string): Uint8Array {
  const enc = new TextEncoder();
  const maxRows = p.rows.slice(0, 10);
  const tableRowsXml = [
    `<a:tr h="360000">${p.headers
      .map(
        h =>
          `<a:tc><a:txBody><a:bodyPr anchor="ctr"/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="1000" b="1"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:rPr><a:t>${escXml(h)}</a:t></a:r></a:p></a:txBody><a:tcPr><a:solidFill><a:srgbClr val="101B31"/></a:solidFill></a:tcPr></a:tc>`
      )
      .join('')}</a:tr>`,
    ...maxRows.map(
      (r, idx) =>
        `<a:tr h="320000">${r
          .map(
            c =>
              `<a:tc><a:txBody><a:bodyPr anchor="ctr"/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="950"><a:solidFill><a:srgbClr val="18243A"/></a:solidFill></a:rPr><a:t>${escXml(c)}</a:t></a:r></a:p></a:txBody><a:tcPr><a:solidFill><a:srgbClr val="${idx % 2 === 1 ? 'F6F8FB' : 'FFFFFF'}"/></a:solidFill></a:tcPr></a:tc>`
          )
          .join('')}</a:tr>`
    )
  ].join('');

  const colW = Math.floor(8240000 / Math.max(1, p.headers.length));
  const gridCols = p.headers.map(() => `<a:gridCol w="${colW}"/>`).join('');

  const files: Array<{ name: string; data: Uint8Array }> = [
    {
      name: '[Content_Types].xml',
      data: enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  <Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>
  <Override PartName="/ppt/slides/slide2.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>
</Types>`)
    },
    {
      name: '_rels/.rels',
      data: enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`)
    },
    {
      name: 'ppt/presentation.xml',
      data: enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldIdLst><p:sldId id="256" r:id="rId1"/><p:sldId id="257" r:id="rId2"/></p:sldIdLst>
  <p:sldSz cx="9144000" cy="6858000" type="screen4x3"/><p:notesSz cx="6858000" cy="9144000"/>
</p:presentation>`)
    },
    {
      name: 'ppt/_rels/presentation.xml.rels',
      data: enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide2.xml"/>
</Relationships>`)
    },
    {
      name: 'ppt/slides/slide1.xml',
      data: enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="101B31"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>
      <p:sp><p:nvSpPr><p:cNvPr id="4" name="Accent"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="650000" y="1950000"/><a:ext cx="1400000" cy="70000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="3979E8"/></a:solidFill></p:spPr>
      </p:sp>
      <p:sp><p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="650000" y="2150000"/><a:ext cx="7800000" cy="1200000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="3200" b="1"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:rPr><a:t>${escXml(p.title)}</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:sp><p:nvSpPr><p:cNvPr id="3" name="Sub"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="650000" y="3400000"/><a:ext cx="7800000" cy="900000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="1400"><a:solidFill><a:srgbClr val="9FB3CE"/></a:solidFill></a:rPr><a:t>${escXml(`${brand}  ·  Reporting Date: ${dateStr}  ·  © ${new Date().getFullYear()} Sysodeama Inc`)}</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`)
    },
    {
      name: 'ppt/slides/slide2.xml',
      data: enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree>
    <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>
    <p:sp><p:nvSpPr><p:cNvPr id="3" name="Header"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="450000" y="280000"/><a:ext cx="8240000" cy="450000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="1800" b="1"><a:solidFill><a:srgbClr val="101B31"/></a:solidFill></a:rPr><a:t>${escXml(p.title)}</a:t></a:r></a:p></p:txBody>
    </p:sp>
    <p:graphicFrame>
      <p:nvGraphicFramePr><p:cNvPr id="2" name="Table"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr>
      <p:xfrm><a:off x="450000" y="850000"/><a:ext cx="8240000" cy="5200000"/></p:xfrm>
      <a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table">
        <a:tbl><a:tblPr/><a:tblGrid>${gridCols}</a:tblGrid>${tableRowsXml}</a:tbl>
      </a:graphicData></a:graphic>
    </p:graphicFrame>
    <p:sp><p:nvSpPr><p:cNvPr id="4" name="Footer"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="450000" y="6300000"/><a:ext cx="8240000" cy="300000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="900"><a:solidFill><a:srgbClr val="8290A4"/></a:solidFill></a:rPr><a:t>${escXml(`Generated by Northstar ERP · © ${new Date().getFullYear()} Sysodeama Inc`)}</a:t></a:r></a:p></p:txBody>
    </p:sp>
  </p:spTree></p:cSld>
</p:sld>`)
    }
  ];

  return buildUncompressedZip(files);
}

function buildUncompressedZip(entries: Array<{ name: string; data: Uint8Array }>): Uint8Array {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = enc.encode(entry.name);
    const crc = crc32(entry.data);

    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(8, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, entry.data.length, true);
    lv.setUint32(22, entry.data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);

    parts.push(local, entry.data);

    const cd = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, entry.data.length, true);
    cv.setUint32(24, entry.data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    cd.set(nameBytes, 46);

    central.push(cd);
    offset += local.length + entry.data.length;
  }

  const cdSize = central.reduce((s, c) => s + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);

  const out = new Uint8Array(offset + cdSize + eocd.length);
  let pos = 0;
  for (const p of [...parts, ...central, eocd]) {
    out.set(p, pos);
    pos += p.length;
  }
  return out;
}

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c ^= bytes[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

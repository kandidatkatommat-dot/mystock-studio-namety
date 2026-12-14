// ===== PDF RENDER HELPERS =====

const PDF_RENDER = {
  drawHeader,
  drawFooter,
  rasterize,
  addImageSafe,
  // Konstanty (mm)
  A4_PORTRAIT:  { w: 210, h: 297 },
  A4_LANDSCAPE: { w: 297, h: 210 },
  MARGIN: { top: 18, right: 14, bottom: 18, left: 14 },
};

/**
 * Bezpečný wrapper kolem doc.addImage — ověří, že x/y/w/h jsou
 * konečná kladná čísla. Při invalid coords nevolá addImage a vrací false.
 * Volající může nakreslit fallback placeholder.
 */
function addImageSafe(doc, dataUrl, fmt, x, y, w, h) {
  if (!dataUrl || typeof dataUrl !== 'string') return false;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  if (!Number.isFinite(w) || !Number.isFinite(h)) return false;
  if (w <= 0 || h <= 0) return false;
  try {
    doc.addImage(dataUrl, fmt || 'PNG', x, y, w, h);
    return true;
  } catch (err) {
    console.warn('addImage failed:', err.message, { x, y, w, h });
    return false;
  }
}

/**
 * Vykreslí hlavičku: vlevo project name, vpravo název sekce.
 * Pozn.: na cover stránce se nevolá.
 */
function drawHeader(doc, projectName, sectionName) {
  const pageW = doc.internal.pageSize.getWidth();
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text(projectName || '(bez názvu)', PDF_RENDER.MARGIN.left, 10);
  doc.text(sectionName || '', pageW - PDF_RENDER.MARGIN.right, 10, { align: 'right' });
  // Vodorovná čára
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.2);
  doc.line(PDF_RENDER.MARGIN.left, 12, pageW - PDF_RENDER.MARGIN.right, 12);
  doc.setTextColor(0, 0, 0);
}

/**
 * Vykreslí patičku: vlevo dnešní datum, vpravo „Strana X / Y".
 */
function drawFooter(doc, dateStr, pageNum, totalPages) {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.2);
  doc.line(PDF_RENDER.MARGIN.left, pageH - 12, pageW - PDF_RENDER.MARGIN.right, pageH - 12);
  doc.text(dateStr, PDF_RENDER.MARGIN.left, pageH - 7);
  doc.text(`Strana ${pageNum} / ${totalPages}`, pageW - PDF_RENDER.MARGIN.right, pageH - 7, { align: 'right' });
  doc.setTextColor(0, 0, 0);
}

/**
 * Rasterizuje DOM element přes html2canvas. Vrací { dataUrl, w, h }
 * (rozměry v px na zdroji). Při chybě vrací null a loguje.
 */
async function rasterize(element, options = {}) {
  if (!element) return null;
  const scale = options.scale || 2;
  const bg = options.backgroundColor || '#FFFFFF';
  try {
    const canvas = await window.html2canvas(element, {
      scale,
      backgroundColor: bg,
      logging: false,
      useCORS: true,
    });
    if (!canvas || !canvas.width || !canvas.height) {
      console.warn('html2canvas vrátil prázdné canvas pro', element);
      return null;
    }
    return {
      dataUrl: canvas.toDataURL('image/png'),
      w: canvas.width,
      h: canvas.height,
    };
  } catch (err) {
    console.error('html2canvas failed:', err);
    return null;
  }
}

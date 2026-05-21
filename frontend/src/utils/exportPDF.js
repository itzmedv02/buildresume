import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { inlineAndFixColors } from "./color";

const MM_PER_INCH = 25.4;
const CSS_PX_PER_INCH = 96;

export const A4_SIZE_MM = {
  width: 210,
  height: 297,
};

export const A4_SIZE_PX = {
  width: Math.round((A4_SIZE_MM.width / MM_PER_INCH) * CSS_PX_PER_INCH),
  height: Math.round((A4_SIZE_MM.height / MM_PER_INCH) * CSS_PX_PER_INCH),
};

const EXPORT_SCALE = 3;
const WHITE_PIXEL_THRESHOLD = 248;
const PAGE_SPLIT_TOLERANCE_PX = 8;

const sanitizeFileName = (fileName = "resume") => {
  const safeName = fileName.replace(/[^a-z0-9-_]+/gi, "_").replace(/^_+|_+$/g, "");
  return `${safeName || "resume"}.pdf`;
};

const waitForFonts = async () => {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
};

const waitForImages = async (rootElement) => {
  const images = Array.from(rootElement.querySelectorAll("img"));

  await Promise.all(
    images.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();

      return new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = resolve;
      });
    })
  );
};

const forceExportLayout = (rootElement) => {
  const allElements = [rootElement, ...rootElement.querySelectorAll("*")];

  rootElement.classList.add("pdf-export-root");
  rootElement.style.position = "absolute";
  rootElement.style.left = "-10000px";
  rootElement.style.top = "0";
  rootElement.style.width = `${A4_SIZE_PX.width}px`;
  rootElement.style.minHeight = `${A4_SIZE_PX.height}px`;
  rootElement.style.maxWidth = "none";
  rootElement.style.margin = "0";
  rootElement.style.background = "#ffffff";
  rootElement.style.overflow = "visible";
  rootElement.style.boxSizing = "border-box";
  rootElement.style.zIndex = "-1";

  allElements.forEach((el) => {
    el.style.boxSizing = "border-box";

    if (el.classList?.contains("a4-wrapper")) {
      el.style.width = `${A4_SIZE_PX.width}px`;
      el.style.minHeight = `${A4_SIZE_PX.height}px`;
      el.style.maxWidth = "none";
      el.style.margin = "0";
      el.style.overflow = "visible";
      el.style.background = "#ffffff";
    }

    if (el.style.transform?.includes("scale(")) {
      el.style.transform = "none";
      el.style.transformOrigin = "top left";
    }
  });
};

import { replaceModernColorFunctions } from "./color";

const renderElementToCanvas = async (element) => {
  const clone = element.cloneNode(true);
  forceExportLayout(clone);
  document.body.appendChild(clone);

  try {
    await waitForFonts();
    await waitForImages(clone);
    inlineAndFixColors(clone);

    // FINAL CATCH-ALL: Replace any remaining oklab/oklch color functions in all style attributes and inline styles
    const allElements = [clone, ...clone.querySelectorAll("*")];
    allElements.forEach((el) => {
      // Replace in style attribute string (if present)
      if (el.hasAttribute && el.hasAttribute("style")) {
        const styleAttr = el.getAttribute("style");
        if (styleAttr && /oklab|oklch/i.test(styleAttr)) {
          el.setAttribute("style", replaceModernColorFunctions(styleAttr, "#000"));
        }
      }
      // Replace in each inline style property
      if (el.style) {
        for (let i = 0; i < el.style.length; i++) {
          const prop = el.style[i];
          const val = el.style.getPropertyValue(prop);
          if (val && /oklab|oklch/i.test(val)) {
            el.style.setProperty(prop, replaceModernColorFunctions(val, "#000"));
          }
        }
      }
    });

    const contentHeight = Math.ceil(
      Math.max(clone.scrollHeight, clone.offsetHeight, A4_SIZE_PX.height)
    );

    return await html2canvas(clone, {
      backgroundColor: "#ffffff",
      scale: EXPORT_SCALE,
      useCORS: true,
      allowTaint: false,
      logging: false,
      scrollX: 0,
      scrollY: 0,
      width: A4_SIZE_PX.width,
      height: contentHeight,
      windowWidth: A4_SIZE_PX.width,
      windowHeight: contentHeight,
      imageTimeout: 15000,
      removeContainer: true,
    });
  } finally {
    document.body.removeChild(clone);
  }
};

const findContentBottom = (canvas) => {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const { width, height } = canvas;
  const scanStep = Math.max(1, Math.floor(EXPORT_SCALE));

  for (let y = height - 1; y >= 0; y -= scanStep) {
    const row = context.getImageData(0, y, width, 1).data;

    for (let x = 0; x < row.length; x += 4 * scanStep) {
      const r = row[x];
      const g = row[x + 1];
      const b = row[x + 2];
      const a = row[x + 3];

      if (a > 0 && (r < WHITE_PIXEL_THRESHOLD || g < WHITE_PIXEL_THRESHOLD || b < WHITE_PIXEL_THRESHOLD)) {
        return Math.min(height, y + 24 * EXPORT_SCALE);
      }
    }
  }

  return Math.min(height, A4_SIZE_PX.height * EXPORT_SCALE);
};

const trimCanvasToUsefulHeight = (canvas) => {
  const pageHeightPx = Math.round(
    canvas.width * (A4_SIZE_MM.height / A4_SIZE_MM.width)
  );
  const contentBottom = findContentBottom(canvas);
  const usefulHeight = Math.max(pageHeightPx, contentBottom);
  const pageCount = Math.ceil((usefulHeight - PAGE_SPLIT_TOLERANCE_PX) / pageHeightPx);
  const finalHeight = Math.min(canvas.height, Math.max(pageHeightPx, pageCount * pageHeightPx));

  if (finalHeight >= canvas.height - PAGE_SPLIT_TOLERANCE_PX) {
    return canvas;
  }

  const trimmedCanvas = document.createElement("canvas");
  const trimmedContext = trimmedCanvas.getContext("2d");

  trimmedCanvas.width = canvas.width;
  trimmedCanvas.height = finalHeight;
  trimmedContext.fillStyle = "#ffffff";
  trimmedContext.fillRect(0, 0, trimmedCanvas.width, trimmedCanvas.height);
  trimmedContext.drawImage(
    canvas,
    0,
    0,
    canvas.width,
    finalHeight,
    0,
    0,
    canvas.width,
    finalHeight
  );

  return trimmedCanvas;
};

const addCanvasPagesToPdf = (pdf, canvas) => {
  const pageWidthPx = canvas.width;
  const pageHeightPx = Math.round(pageWidthPx * (A4_SIZE_MM.height / A4_SIZE_MM.width));
  const pageCanvas = document.createElement("canvas");
  const pageContext = pageCanvas.getContext("2d");

  pageCanvas.width = pageWidthPx;
  pageCanvas.height = pageHeightPx;

  let renderedHeight = 0;
  let pageIndex = 0;

  while (renderedHeight < canvas.height - PAGE_SPLIT_TOLERANCE_PX) {
    const sliceHeight = Math.min(pageHeightPx, canvas.height - renderedHeight);

    pageContext.clearRect(0, 0, pageCanvas.width, pageCanvas.height);
    pageContext.fillStyle = "#ffffff";
    pageContext.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
    pageContext.drawImage(
      canvas,
      0,
      renderedHeight,
      pageWidthPx,
      sliceHeight,
      0,
      0,
      pageWidthPx,
      sliceHeight
    );

    if (pageIndex > 0) {
      pdf.addPage();
    }

    const pageImage = pageCanvas.toDataURL("image/png");
    pdf.addImage(
      pageImage,
      "PNG",
      0,
      0,
      A4_SIZE_MM.width,
      A4_SIZE_MM.height,
      undefined,
      "FAST"
    );

    renderedHeight += sliceHeight;
    pageIndex += 1;
  }
};

export const exportPDF = async (element, { fileName = "resume" } = {}) => {
  if (!element) {
    throw new Error("Resume preview element was not found.");
  }

  await waitForFonts();
  await waitForImages(element);

  const canvas = trimCanvasToUsefulHeight(await renderElementToCanvas(element));
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
    hotfixes: ["px_scaling"],
  });

  addCanvasPagesToPdf(pdf, canvas);
  pdf.save(sanitizeFileName(fileName));
};

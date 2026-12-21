// Folder order also determines the recommended order of source reads and edits.
export const documentFolders = {
  "Create PDFs and capture HTML": {
    TransformsController_createPdf: [
      "Create a PDF from an image",
      "Use an owned imageId or replace it with a public url. For a URL, set remote to true on the quote. Omit format and quality from image transforms.",
      "image.to-pdf",
    ],
    PdfController_htmlToPdf: [
      "Print HTML to PDF",
      "Print the packing slip on A4. Use self-contained HTML and embedded assets. HTML and CSS share a 256 KiB UTF-8 limit. Scripts and external resource loading are blocked.",
      "pdf.html-to-pdf",
    ],
    PdfController_websiteToPdf: [
      "Print a website to PDF",
      "Print the public Imazeo homepage. Set printBackground to include background graphics or change cssMedia to screen for screen styles.",
      "pdf.website-to-pdf",
    ],
    WebConversionController_docxToPdf: [
      "Create a PDF from a DOCX page",
      "Select a Word document. Set page and rendering options in Params. The pdf form field controls the output layout.",
      "docx.to-pdf",
    ],
    WebConversionController_xlsxToPdf: [
      "Create a PDF from a worksheet",
      "Choose an XLSX file. Sheet numbers start at one. Use renderMode=print to select a print page. The pdf form field sets the output paper and margins.",
      "xlsx.to-pdf",
    ],
    WebConversionController_pptxToPdf: [
      "Create a PDF from a slide",
      "Select a PowerPoint file. Change page to the one-based slide number. Adjust PDF layout in the pdf form field.",
      "pptx.to-pdf",
    ],
    WebConversionController_htmlToImage: [
      "Render HTML to an image",
      "Render a self-contained packing slip directly to PNG. The response contains image bytes. Use the conversion jobs folder for public website screenshots.",
      "html.capture",
    ],
  },
  "PDF inspection and extraction": {
    PdfController_pdfInfo: [
      "Inspect a PDF",
      "Choose a PDF to read its page count and dimensions.",
      "pdf.info",
    ],
    PdfController_pdfRender: [
      "Render PDF pages",
      "Render page 1 as PNG. For more pages, enter a comma-separated list or disable pages and enable both range bounds. Quote one unit per rendered page, up to ten. One page returns image bytes. Multiple pages return base64 images in data.pages.",
      "pdf.render",
    ],
    PdfController_pdfText: [
      "Extract PDF text",
      "Save the response as UTF-8 text. Enable ranges to select pages. Use OCR first if the source is a scan without a text layer.",
      "pdf.text",
    ],
    PdfController_pdfImages: [
      "Extract embedded images",
      "Decode each data.images entry's png field separately. Multiple images can share a page number. Use Render PDF pages for an image of the entire page.",
      "pdf.images",
    ],
    PdfController_pdfThumbnails: [
      "Get page thumbnails",
      "Inspect data.thumbnails in source order before organizing pages. Decode each non-null value as PNG. A null value marks an unavailable thumbnail.",
    ],
  },
  "PDF page organization": {
    PdfController_pdfMerge: [
      "Merge PDFs",
      "Select PDFs in the order they should appear. Repeat the file field for each additional document, up to ten sources.",
      "pdf.merge",
    ],
    PdfController_pdfExtract: [
      "Extract PDF pages",
      "Save page 1 as a new PDF. To use a range, disable pages and enable both rangeStart and rangeEnd.",
      "pdf.extract",
    ],
    PdfController_pdfOrganize: [
      "Reorder and rotate PDF pages",
      "The layout 1:90 rotates the first page clockwise. Use 1:0,2/1:90 to keep the first page and append a rotated page from a second PDF. Repeat file in source order. Use up to ten sources and 100 output pages.",
      "pdf.organize",
    ],
    PdfController_pdfSplit: [
      "Split a PDF",
      "Split by page, or switch splitMode to ranges and enable ranges for selections such as 1-3,5. Each entry in data.parts contains start, end and a base64 pdf.",
      "pdf.split",
    ],
    PdfController_pdfCropSource: [
      "Preview a page for cropping",
      "Decode data.png and inspect the page before choosing cropBox. The page parameter starts at one.",
    ],
    PdfController_pdfCrop: [
      "Crop PDF pages",
      "The cropBox edges are left, top, right and bottom in thousandths of the displayed page. The example keeps the central 90% of the width and 80% of the height. Cropping changes visibility. Use redaction to remove sensitive content.",
      "pdf.crop",
    ],
    PdfController_pdfResize: [
      "Resize PDF pages",
      "Fit pages to A4. For a custom size, set pageSize to custom, enable widthMm and heightMm and leave orientation disabled.",
      "pdf.resize",
    ],
  },
  "PDF content and appearance": {
    PdfController_pdfMetadataSource: [
      "Read PDF metadata",
      "Inspect the original title, author, subject and keywords before editing.",
    ],
    PdfController_pdfMetadata: [
      "Edit PDF metadata",
      "Only the title is enabled. Enable other fields to update them. An enabled empty field clears its value.",
      "pdf.metadata",
    ],
    PdfController_pdfFormFieldsSource: [
      "Read PDF form fields",
      "Inspect data.fields for editable names and choices. Treat form values as private.",
    ],
    PdfController_pdfFormFields: [
      "Fill a PDF form",
      "Use the original PDF and replace the sample FirstName entry with an editable field returned by Read PDF form fields. The values field is a JSON array. Omit unchanged fields.",
      "pdf.form-fields",
    ],
    PdfController_pdfWatermark: [
      "Watermark a PDF",
      "Apply a text watermark. To use an image, change type to image, disable text and enable the separate image file field. Select a PNG, JPEG or WebP. Leave font, fontSize and color disabled for image watermarks.",
      "pdf.watermark",
    ],
    PdfController_pdfPageNumbers: [
      "Number PDF pages",
      "Choose a position, number format and starting number. Leave ranges disabled to number the whole document.",
      "pdf.page-numbers",
    ],
  },
  "PDF optimization and OCR": {
    PdfController_pdfCompress: [
      "Compress a PDF",
      "Choose lossless, balanced or strong compression and save the returned PDF.",
      "pdf.compress",
    ],
    PdfController_pdfOcr: [
      "Recognize text in a scanned PDF",
      "Choose eng for English, spa for Spanish or fra for French. Enable ranges to recognize text on selected pages. Save the searchable PDF.",
      "pdf.ocr",
    ],
    PdfController_pdfArchive: [
      "Convert a PDF to PDF/A",
      "Choose PDF/A part 1, 2 or 3. This example uses part 2.",
      "pdf.pdfa",
    ],
    PdfController_pdfFlatten: [
      "Flatten forms and annotations",
      "Choose forms, annotations or both. Review the output before distributing the flattened document.",
      "pdf.flatten",
    ],
    PdfController_pdfRepair: [
      "Repair a PDF",
      "Select a PDF to repair and save the returned document separately from the original.",
      "pdf.repair",
    ],
  },
  "PDF protection and redaction": {
    PdfController_pdfProtect: [
      "Protect a PDF",
      "Supply a new opening password in the private pdfPassword variable. Send the PDF and password as multipart fields.",
      "pdf.protect",
    ],
    PdfController_pdfUnlock: [
      "Unlock a PDF",
      "Supply the current password in pdfPassword. Restricted PDFs require the owner password. Save the unlocked output securely.",
      "pdf.unlock",
    ],
    PdfController_pdfRedactSource: [
      "Preview a page for redaction",
      "Decode data.png and locate the content to remove. Use the displayed page's top left as the origin.",
    ],
    PdfController_pdfRedact: [
      "Redact PDF regions",
      "The boxes array covers the top tenth of page one. Replace it with the regions measured from the preview, using edges from 0 to 1000. Send the original PDF. Inspect the output before sharing.",
      "pdf.redact",
    ],
  },
};

export const documentOperations = Object.assign(
  {},
  ...Object.values(documentFolders),
);

const packingSlip = {
  html: "<main><h1>Packing slip</h1><p>Order 8421</p><ul><li>2 linen notebooks</li><li>1 black pen</li></ul></main>",
  css: "main{font:16px sans-serif;color:#172334;padding:24px}h1{border-bottom:2px solid #172334;padding-bottom:12px}",
};

export const documentBodies = {
  TransformsController_createPdf: {
    imageId: "{{imageId}}",
    paperSize: "A4",
    orientation: "portrait",
    preview: false,
  },
  PdfController_htmlToPdf: {
    ...packingSlip,
    paperSize: "A4",
    printBackground: true,
    preview: false,
  },
  PdfController_websiteToPdf: {
    url: "https://imazeo.com/",
    device: "desktop",
    javascriptEnabled: false,
    paperSize: "A4",
    preview: false,
  },
  WebConversionController_htmlToImage: {
    ...packingSlip,
    format: "png",
    mode: "viewport",
    width: 800,
    height: 480,
    scale: 1,
  },
};

export const queryExamples = {
  PdfController_pdfRender: { pages: "1" },
  PdfController_pdfExtract: { pages: "1" },
  PdfController_pdfOrganize: { layout: "1:90" },
  PdfController_pdfWatermark: { type: "text" },
  PdfController_pdfSplit: { splitMode: "pages" },
  PdfController_pdfCrop: { cropBox: "50,100,950,900" },
  PdfController_pdfResize: { pageSize: "A4" },
  PdfController_pdfOcr: { language: "eng" },
  PdfController_pdfArchive: { part: "2" },
  PdfController_pdfCompress: { level: "balanced" },
  PdfController_pdfFlatten: { target: "both" },
  WebConversionController_docxToPdf: { page: "1" },
  WebConversionController_xlsxToPdf: { sheet: "1" },
  WebConversionController_pptxToPdf: { page: "1" },
};

export const formExamples = {
  title: "Quarterly report",
  author: "Editorial team",
  subject: "Quarterly operations review",
  keywords: "operations, review",
  text: "Reviewed",
  boxes: JSON.stringify([
    { page: 1, left: 0, top: 0, right: 1000, bottom: 100 },
  ]),
  values: JSON.stringify([{ name: "FirstName", value: "Alex" }]),
  pdf: JSON.stringify({
    paperSize: "A4",
    orientation: "portrait",
    marginTop: 12,
    preview: false,
  }),
};

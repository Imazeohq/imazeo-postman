export const operations = {
  ApiKeyContextController_context: [
    "Verify project API key",
    "Return the project and key IDs associated with your credential. This request uses no processing credits.",
  ],
  ProjectsController_create: [
    "Create a project",
    "Choose a name and a unique project slug.",
  ],
  ProjectsController_list: [
    "List projects",
    "List projects available to the signed-in customer.",
  ],
  ProjectsController_get: ["Get a project", "Get the selected project by ID."],
  ProjectsController_update: [
    "Update a project",
    "Change the project name. The API reference also documents project status updates.",
  ],
  ProjectsController_remove: [
    "Delete a project",
    "Delete the selected project. Confirm the project ID before sending.",
  ],
  ApiKeysController_create: [
    "Create a project API key",
    "Copy the returned secret into private storage when it is shown.",
  ],
  ApiKeysController_list: [
    "List project API keys",
    "List key records for the selected project.",
  ],
  ApiKeysController_revoke: [
    "Revoke a project API key",
    "Revoke the specified key. Requests using that key will lose access.",
  ],
  ImagesController_upload: [
    "Upload an original image",
    "Select one image in the multipart file field. Set X-Upload-Length to the source file size in bytes.",
  ],
  ImagesController_list: [
    "List original images",
    "List the project's original image records.",
  ],
  ImagesController_get: [
    "Get an original image",
    "Read metadata for an owned original image.",
  ],
  ImagesController_remove: [
    "Delete an original image",
    "Delete the selected original. Confirm the image ID before sending.",
  ],
  ImagesController_content: [
    "Download an original image",
    "Download the original image bytes using your project credential.",
  ],
  TransformsController_list: [
    "List image transformations",
    "List retained image transformations in the project.",
  ],
  TransformsController_create: [
    "Create a WebP transformation",
    "Use an owned original image ID. This request produces an ephemeral WebP. Quote image.transform for one unit before sending.",
  ],
  TransformsController_get: [
    "Get an image transformation",
    "Read metadata for the selected retained transformation.",
  ],
  TransformsController_remove: [
    "Delete an image transformation",
    "Delete the selected retained transformation. Confirm its ID before sending.",
  ],
  TransformsController_content: [
    "Download an image transformation",
    "Download retained image bytes. If you supply If-None-Match, an unchanged result can return HTTP 304 with an empty body.",
  ],
  ProcessingController_quote: [
    "Quote processing credits",
    "The request body quotes one static QR operation. For another job, choose its kind and unit count. Include remote: true for a remote-source image transformation. Review data.credits and data.expiresAt before processing.",
  ],
  ProcessingController_lookup: [
    "Find a processing operation by request key",
    "Use the operation kind and the original Idempotency-Key. The request body uses code.qr. Change kind when reconciling another operation.",
  ],
  ProcessingController_status: [
    "Get processing status",
    "Look up the operation ID returned in X-Operation-ID or found by request key.",
  ],
  ProcessingController_result: [
    "Retrieve a retained processing result",
    "Retrieve a private result while it is available. Consult processing status and the recovery guide before submitting another chargeable request.",
  ],
  ConversionsController_capabilities: [
    "Get conversion capabilities",
    "Check the available conversion engines and project access.",
  ],
  ConversionsController_lookup: [
    "Find a conversion by request key",
    "Use the idempotency key sent with the original conversion request.",
  ],
  ConversionsController_list: [
    "List conversion jobs",
    "List conversion jobs, optionally filtered by engine.",
  ],
  ConversionsController_create: [
    "Preview a DOCX page",
    "Choose a DOCX file and quote docx.render for one unit. After HTTP 202, use data.id to check job status.",
  ],
  ConversionsController_xlsx: [
    "Preview an XLSX sheet",
    "Choose an XLSX file and quote xlsx.render for one unit. Select a sheet using the query parameters.",
  ],
  ConversionsController_pptx: [
    "Preview a PPTX slide",
    "Choose a PPTX file and quote pptx.render for one unit. Select a slide with the page query parameter.",
  ],
  ConversionsController_website: [
    "Capture a public web page",
    "Quote website.capture for one unit. This request captures the Imazeo homepage using the default viewport settings.",
  ],
  ConversionsController_get: [
    "Get conversion status",
    "Check the conversion job by ID before downloading or saving its output.",
  ],
  ConversionsController_cancel: [
    "Cancel a conversion job",
    "Request cancellation of the selected conversion job.",
  ],
  ConversionsController_save: [
    "Save a completed conversion",
    "Save a completed conversion output to the project's private outputs.",
  ],
  ConversionsController_download: [
    "Download a completed conversion",
    "Download the completed conversion image while it is available.",
  ],
  DynamicCodesController_capabilities: [
    "Get dynamic QR capabilities",
    "Check the project's dynamic link and scan analytics entitlements.",
  ],
  DynamicCodesController_list: [
    "List dynamic links",
    "List project links with optional status and name filters.",
  ],
  DynamicCodesController_create: [
    "Create a dynamic link",
    "Create a link with a public destination. Encode the returned redirectUrl with the QR generation request when you need an image.",
  ],
  DynamicCodesController_detail: [
    "Get a dynamic link",
    "Read the current destination, status and revision for an owned link.",
  ],
  DynamicCodesController_edit: [
    "Update a dynamic link",
    "Set expectedRevision to the numeric revision returned by Get a dynamic link. Use a fresh idempotency key for a new edit.",
  ],
  DynamicCodesController_analytics: [
    "Get dynamic link analytics",
    "Read analytics for a link with scan tracking available and enabled.",
  ],
  DynamicCodesController_csv: [
    "Export dynamic link analytics as CSV",
    "Download the analytics export. Optional filters match the analytics request.",
  ],
  CodesController_qr: [
    "Generate an SVG QR code",
    "Encode the Imazeo homepage as an SVG. Quote code.qr for one unit, then save the response as an SVG file.",
  ],
  CodesController_barcode: [
    "Generate an SVG Code 128 barcode",
    "Encode IMAZEO as Code 128. Quote code.barcode for one unit.",
  ],
  PdfController_pdfInfo: [
    "Inspect a PDF",
    "Choose a PDF file. Quote pdf.info for one unit before retrieving document and page metadata.",
  ],
  PdfController_pdfRender: [
    "Render a PDF page",
    "This request renders page 1 as PNG. Quote pdf.render for the number of selected pages. One page returns image bytes. Multiple pages return JSON with base64-encoded images.",
  ],
  PdfController_pdfMerge: [
    "Merge PDFs",
    "Quote pdf.merge for one unit, then select the input PDFs using repeated file fields in merge order. The response is a PDF.",
  ],
  PdfController_pdfExtract: [
    "Extract PDF pages",
    "This request extracts page 1. Choose a PDF file and quote pdf.extract for one unit. The response is a new PDF.",
  ],
  ToolArtifactsController_save: [
    "Save a generated output",
    "Choose a supported generated file and supply its kind, display name and MIME type. Saving uses project storage and does not charge a generation credit.",
  ],
  ToolArtifactsController_list: [
    "List saved tool outputs",
    "List persisted tool outputs with optional filters.",
  ],
  ToolArtifactsController_get: [
    "Get saved output metadata",
    "Read the metadata for the selected saved artifact.",
  ],
  ToolArtifactsController_remove: [
    "Delete a saved output",
    "Delete the selected saved artifact. Confirm its ID before sending.",
  ],
  ToolArtifactsController_content: [
    "Download a saved output",
    "Download private bytes for the selected saved artifact.",
  ],
  OutputsController_list: [
    "Browse project outputs",
    "Browse project media across supported sources. Use the returned resource type and ID to select a download request.",
  ],
  OutputsController_summary: [
    "Summarize project outputs",
    "Read output totals for the project and selected scope.",
  ],
  UsageController_events: [
    "List project usage events",
    "Read paginated usage events in the selected project.",
  ],
  UsageController_activity: [
    "Get project usage activity",
    "Read recent daily activity for the selected project.",
  ],
};

export const requestBodies = {
  ProjectsController_create: {
    name: "{{projectName}}",
    slug: "{{projectSlug}}",
  },
  ProjectsController_update: { name: "{{projectName}}" },
  ApiKeysController_create: { name: "{{apiKeyName}}" },
  TransformsController_create: {
    imageId: "{{imageId}}",
    mode: "EPHEMERAL",
    transform: { width: 640, format: "webp" },
  },
  ProcessingController_quote: { kind: "code.qr", units: 1 },
  ProcessingController_lookup: { kind: "code.qr", key: "{{idempotencyKey}}" },
  ConversionsController_website: { url: "https://imazeo.com/" },
  DynamicCodesController_create: {
    name: "{{dynamicCodeName}}",
    destination: "{{destinationUrl}}",
  },
  DynamicCodesController_edit: {
    expectedRevision: "{{dynamicCodeRevision}}",
    destination: "{{destinationUrl}}",
  },
  CodesController_qr: {
    content: "https://imazeo.com/",
    format: "svg",
    size: 256,
    margin: 4,
  },
  CodesController_barcode: {
    type: "code128",
    content: "IMAZEO",
    format: "svg",
  },
};

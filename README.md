# Imazeo for Postman

[![Postman workspace](https://img.shields.io/badge/Postman-workspace-FF6C37?logo=postman&logoColor=white)](https://www.postman.com/imazeo/imazeo-api/overview)
[![Verify API collections](https://github.com/Imazeohq/imazeo-postman/actions/workflows/check.yml/badge.svg)](https://github.com/Imazeohq/imazeo-postman/actions/workflows/check.yml)
[![OpenAPI 3.0](https://img.shields.io/badge/OpenAPI-3.0-375c99)](openapi/imazeo-developer.json)

Follow the [Postman setup guide](https://imazeo.com/docs/sdks/#postman) to fork the collection in the [Imazeo workspace](https://www.postman.com/imazeo/imazeo-api/overview). You can also download a JSON file below and select **Import** in Postman. The files in this checkout work independently of the hosted workspace.

| Import | Start here to |
| --- | --- |
| [Quickstart](collections/imazeo-quickstart.postman_collection.json) | Verify a project key, review the price of a QR code and save the SVG. |
| [API Reference](collections/imazeo-api-reference.postman_collection.json) | Explore 86 requests across 18 folders, with per-request authentication, sample inputs and response tests. |
| [OpenAPI definition](openapi/imazeo-developer.json) | Inspect the 74 paths, request fields, security schemes and response schemas in an OpenAPI tool. |

## Generate your first QR code

1. Create a [project API key](https://app.imazeo.com/api-keys/). In **Imazeo Quickstart**, set `imazeoApiKey` privately. Use local values or a Postman Vault secret. Keep credentials out of shared values.
2. Send **Verify project API key**. The response test saves `data.projectId` as the collection's local `projectId`. Verification uses no processing credits.
3. Send **Quote processing credits**. Check `data.credits` and `data.expiresAt`. A valid quote saves `data.id` as `quoteId` and generates a new UUID v4 for `idempotencyKey`. A normal collection run stops after this step.
4. To spend the quoted credits, send **Generate an SVG QR code** individually before expiry. Save the SVG response to a file.

Check the **Test Results** tab after each step. If Postman uses a different value, check for an environment variable with the same name. If generation times out, keep the original key and quote ID before requesting another quote. See [recovery](#recover-an-interrupted-request).

## Use the API Reference

**Send requests individually.** This collection includes paid processing, project changes, key revocation and deletion. Inspect the project and target IDs first.

- **Project access** uses `X-API-Key`. Set `imazeoApiKey` in this collection and copy `data.projectId` from **Connection → Verify project API key** into `projectId`. The reference tests leave your variables unchanged.
- **Customer access** uses `customerAccessToken` as a bearer token in **Projects**, **Project API keys** and **Project usage**. These requests override the collection's API key. See [authentication](https://imazeo.com/docs/authentication/).
- **Quotes** start with `code.qr`. Change `kind` in **Quote processing credits** to match your request. Use one unit except for `pdf.render`, which uses the selected page count, up to ten. For public image URLs, add `"remote": true` to `image.transform` or `image.to-pdf` quotes.
- **Processing** uses the reviewed `quoteId` and a fresh UUID v4 `idempotencyKey`. These headers are required for conversion jobs. The reference also enables them for synchronous processing. Retain the key with the exact request.
- **Files** go in **Body → form-data**. Choose each file locally and let Postman set the multipart boundary. For original image uploads set `sourceFileBytes` to the file size in bytes. Disabled options are omitted until you enable them.

### Choose a workflow

| Goal | Folder | Quote kind |
| --- | --- | --- |
| Generate a static code | Static QR codes and barcodes | `code.qr`, `code.barcode` |
| Resize or convert an image | Image transformations | `image.transform` |
| Print an image, HTML or a website to PDF | Create PDFs and capture HTML | `image.to-pdf`, `pdf.html-to-pdf`, `pdf.website-to-pdf` |
| Print an Office page, worksheet or slide | Create PDFs and capture HTML | `docx.to-pdf`, `xlsx.to-pdf`, `pptx.to-pdf` |
| Render HTML directly to an image | Create PDFs and capture HTML | `html.capture` |
| Queue an Office preview or website screenshot | Conversion jobs and website screenshots | `docx.render`, `xlsx.render`, `pptx.render`, `website.capture` |
| Inspect, render or extract content | PDF inspection and extraction | `pdf.info`, `pdf.render`, `pdf.text`, `pdf.images` |
| Merge, select, reorder, split, crop or resize pages | PDF page organization | `pdf.merge`, `pdf.extract`, `pdf.organize`, `pdf.split`, `pdf.crop`, `pdf.resize` |
| Edit fields, metadata, watermarks or page numbers | PDF content and appearance | `pdf.form-fields`, `pdf.metadata`, `pdf.watermark`, `pdf.page-numbers` |
| Compress, flatten, repair, recognize text or archive | PDF optimization and OCR | `pdf.compress`, `pdf.flatten`, `pdf.repair`, `pdf.ocr`, `pdf.pdfa` |
| Protect, unlock or redact a document | PDF protection and redaction | `pdf.protect`, `pdf.unlock`, `pdf.redact` |

### Print a packing slip

In **Quote processing credits**, send the following body.

~~~json
{
  "kind": "pdf.html-to-pdf",
  "units": 1
}
~~~

Review the quote and set the two processing variables. Send **Print HTML to PDF** to download the sample packing slip. To request a preview instead, set `preview` to `true` before sending. Decode `data.pdf` and `data.firstPage` separately as PDF and PNG. For an image of the same HTML, use **Render HTML to an image** with a new `html.capture` quote. Keep HTML and CSS within 256 KiB combined and embed required assets.

### Edit and save a PDF

- Use **Read PDF form fields** or **Read PDF metadata** to inspect the source. These requests send the PDF to Imazeo without a processing quote. For edits, select the original PDF again. Only enable the fields you want to change. An empty enabled metadata field clears its value.
- For **Reorder and rotate PDF pages**, repeat `file` in source order. With two files, `1:0,2/1:90` keeps the first page of the first PDF and appends the first page of the second PDF rotated clockwise.
- Use **Preview a page for redaction** to measure rectangles in thousandths from the displayed top left. The sample covers the top tenth of page one. Cropping changes visibility. Use redaction for content removal and review the output before sharing it.
- **Split a PDF** returns base64 PDFs in `data.parts`. **Extract embedded images** returns base64 PNGs in `data.images`. Each image has a source page number. **Extract PDF text** returns UTF-8 text.
- **Save a generated output** takes one file, `artifactKind`, `artifactName` and `artifactContentType`. For the Quickstart SVG, use `qr` and `image/svg+xml`. Enable `password` for a protected PDF or encrypted generated PDF. Keep secrets out of `artifactRequestSnapshot`.

### Follow a conversion job

Check **Get conversion capabilities**. Submit the matching request with a quote and idempotency key. After HTTP 202, set `conversionId` to `data.id`. Use **Get conversion status** with a delay between requests. On `completed`, download or save the output. Stop on `failed` or `cancelled`. [Conversion guide](https://imazeo.com/docs/conversions/)

### Update a dynamic QR link

Set `dynamicCodeId` from the owned link and use **Get a dynamic link**. Copy `data.revision` into `dynamicCodeRevision` as an integer. Set `destinationUrl` and use a fresh idempotency key for each change. Encode the managed `data.redirectUrl` in a static QR code so the destination can change later. [Dynamic QR guide](https://imazeo.com/docs/dynamic-qr/)

## Recover an interrupted request

Keep the original payload and idempotency key. Copy the key into the API Reference collection if the request came from Quickstart.

- For synchronous work, use **Find a processing operation by request key** with the original kind and key, or set `operationId` from `X-Operation-ID`. Check `data.hasResult` and `data.resultExpiresAt` before retrieving a retained result. If the quote reported `replayEnabled: false`, check project usage before submitting again.
- For queued work, use **Find a conversion by request key**. A new key starts a separate request.
- For HTTP 429, respect `Retry-After` when present. Include the `X-Request-ID` when contacting support. Omit credentials, passwords and private files.

[Postman profile](https://www.postman.com/imazeohq) · [API reference](https://imazeo.com/docs/api-reference/) · [Errors](https://imazeo.com/docs/errors/) · [Support](https://imazeo.com/contact/) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md)

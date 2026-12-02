# Imazeo API collections

Use the Imazeo API to transform images, process PDFs, preview Office documents,
capture public web pages, and generate QR codes and barcodes. Requests run in an
Imazeo project and use its available tools, credits, and limits.

| Import                                                                           | Use it to                                                                                        |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [Imazeo Quickstart](collections/imazeo-quickstart.postman_collection.json)       | Verify a project key, review a credit quote, and generate an SVG QR code.                        |
| [Imazeo API Reference](collections/imazeo-api-reference.postman_collection.json) | Explore API operations grouped by workflow, including private outputs and dynamic QR analytics.  |
| [Imazeo developer OpenAPI](openapi/imazeo-developer.json)                        | Import the standalone OpenAPI 3.0 definition into API tools and directories that accept OpenAPI. |

## Run the Quickstart

1. Create an Imazeo project and issue a project API key. [Imazeo API keys](https://app.imazeo.com/api-keys/)
2. Import **Imazeo Quickstart** into Postman. Set `imazeoApiKey` in your local
   variables, or reference a Postman Local Vault secret. Keep credentials and
   project values local to your Postman instance.
3. Send **Verify project API key**. Set `projectId` to `data.projectId` from
   the response. The verification request uses no processing credits.
4. Send **Quote processing credits**. Review `data.credits` and `data.expiresAt`,
   set `quoteId` to `data.id`, and set `idempotencyKey` to a new UUIDv4.
5. Send **Generate an SVG QR code** before the quote expires. Generation uses
   project credits. Save the successful response as an SVG file.

Keep the original request and its idempotency key if the processing outcome is
uncertain. Review operation status before retrying. [Processing credits and recovery](https://imazeo.com/docs/limits/#quotes)

## Use the API Reference collection

- Send requests individually. Check the target ID before deleting a resource or revoking a key.
- Project-key requests send `X-API-Key`. Requests labeled **customer bearer access token** use the local `customerAccessToken` variable. [Authentication guide](https://imazeo.com/docs/authentication/)
- The Body tab shows required inputs for each workflow. Select local files for multipart requests, and let Postman set the multipart boundary. For an original image upload, `sourceFileBytes` is the file's byte size.
- For processing requests, use a quote for the matching operation. For image, PDF, or CSV downloads, save the response body in the returned format. When requesting support, include the `X-Request-Id` and keep credentials and source files private. [Errors and recovery](https://imazeo.com/docs/errors/)

## API directory details

| Field          | Value                                                                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| API name       | Imazeo API                                                                                                                                                         |
| Description    | Project-scoped REST API for image processing, PDF tools, Office previews, website screenshots, QR codes and barcodes, dynamic QR links, and private media outputs. |
| Website        | [Imazeo](https://imazeo.com/)                                                                                                                                      |
| API base URL   | `https://api.imazeo.com`                                                                                                                                           |
| Documentation  | [Imazeo API Reference](https://imazeo.com/docs/api-reference/)                                                                                                     |
| OpenAPI upload | [Standalone OpenAPI JSON](openapi/imazeo-developer.json)                                                                                                           |
| Authentication | Project API key in `X-API-Key` for supported project operations. Documented customer-only operations use bearer authentication.                                    |
| Support        | [Contact Imazeo](https://imazeo.com/contact/)                                                                                                                      |

For the Postman API Network, import the two collection files into the Imazeo
public workspace. For other directories, upload the standalone OpenAPI file.
If a directory requires a URL, use the raw file URL from the published repository.

## Maintain the collections

The standalone definition derives from Imazeo's published developer OpenAPI.
It uses public-facing descriptions and examples while retaining the documented
paths, request fields, response schemas, and authentication requirements.
Dynamic QR requests use one canonical `Idempotency-Key` header.
The collection generator uses Node.js 24 and runs without npm dependencies.
[Published OpenAPI source](https://imazeo.com/openapi/imazeo-developer.json)

When the public API reference changes, download its OpenAPI JSON and regenerate
the definition and both collections. Review the resulting operation and request
changes before publishing them.

```sh
node scripts/build-collections.mjs --from /path/to/imazeo-developer.json
node scripts/build-collections.mjs --check
```

Run the second command to verify the committed files locally. The check compares
the files with the generated output and verifies every mapped operation against
the bundled specification. It makes no API requests.

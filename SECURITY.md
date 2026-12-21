# Security

Report vulnerabilities through [GitHub private vulnerability reporting](https://github.com/Imazeohq/imazeo-postman/security/advisories/new). Include the request name, client version, observed status and a reproduction using synthetic inputs. Remove credentials, passwords, customer identifiers and private media.

## Using the collections

- Keep `imazeoApiKey`, `customerAccessToken` and `pdfPassword` private. Use a Postman Vault secret or a local value. Never publish a populated environment, console log or request history. Revoke an exposed project key in the [customer portal](https://app.imazeo.com/api-keys/).
- Review the destination and credential before sending a request. All requests target `https://api.imazeo.com` over HTTPS. File selection grants the request access to the chosen content. Inspect URLs, HTML, metadata, form values and snapshots before sending.
- Select requests individually. Processing can consume credits. Saving uses project storage. Changing a dynamic QR destination affects future scans. Confirm IDs before deleting records or revoking keys.
- Use private test files. Downloaded documents, QR analytics and saved response examples may contain personal data. Review exports for local paths and secrets before sharing them.
- Quickstart stores the project ID, quote ID and idempotency key as collection variables after successful checks. Clear these values before exporting a copy. The reference collection does not write variables.

[Authentication](https://imazeo.com/docs/authentication/) · [Postman variables](https://learning.postman.com/latest-v-12/docs/use/send-requests/variables/define-variables)

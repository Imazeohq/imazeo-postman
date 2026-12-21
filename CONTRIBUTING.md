# Maintaining the collections

The generator and tests use Node.js 24 and built-in modules. No npm packages, API keys, sibling repositories or network access are required for the standard checks.

~~~sh
node scripts/build-collections.mjs --check
node --test
~~~

The first command compares the bundled OpenAPI definition and both collections with the generator output. The tests check route coverage, authentication, duplicate headers, multipart fields, request examples and response scripts. They use simulated responses. The tests never send a processing request.

## Refresh the developer definition

Use a reviewed backend OpenAPI export. Keep the full source outside the repository. Set `CONTRACT_FILE` to its path for these shell commands.

~~~sh
node scripts/build-collections.mjs --from "$CONTRACT_FILE"
node scripts/build-collections.mjs --check --from "$CONTRACT_FILE"
node --test
~~~

1. Review controller behavior and the export together. `scripts/developer-spec.mjs` selects the project and key-context routes, checks the operation allowlist and retains the referenced schemas plus the Office PDF layout. Review any new security scheme, route or response before adding it.
2. Edit request names, guidance and JSON bodies in `scripts/operations.mjs`. PDF and HTML workflows, multipart values and query examples are in `scripts/documents.mjs`. Keep examples consistent with validation rules and supported quote kinds.
3. Keep collection scripts in `scripts/postman-scripts.mjs`. Test successful responses, errors and any variable writes. Keep credentials out of scripts and exported values.
4. After editing examples, run `node scripts/build-collections.mjs` without arguments to regenerate from the bundled definition. Compare the diff, including disabled fields, file counts and authentication. Update coverage counts and the README when the surface changes.

Import both collections into a private Postman workspace for interactive review. Verify the request and variable panels before using a test project. Keep uploads, paid processing, account changes and deletion out of automated verification. Review [security guidance](SECURITY.md) before sharing an export.

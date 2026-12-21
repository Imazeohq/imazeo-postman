import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { operations, requestBodies } from "./operations.mjs";
import { documentFolders, queryExamples, formExamples } from "./documents.mjs";
import { developerSpec } from "./developer-spec.mjs";
import { referenceTests, quickstartSteps } from "./postman-scripts.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const apiOrigin = "https://api.imazeo.com";
const docsOrigin = "https://imazeo.com";
const postmanGuide = `[Imazeo for Postman](${docsOrigin}/docs/sdks/#postman)`;
const schemaUrl =
  "https://schema.getpostman.com/json/collection/v2.1.0/collection.json";
const specPath = "openapi/imazeo-developer.json";
const methods = new Set(["get", "post", "patch", "delete"]);

const groups = {
  "api-keys": ["Project API keys", "authentication", "apiKeyId"],
  projects: ["Projects", "projects", "projectId"],
  images: ["Original images", "images", "imageId"],
  transforms: ["Image transformations", "transforms", "transformId"],
  processing: ["Credit quotes and operation recovery", "limits", "operationId"],
  conversions: [
    "Conversion jobs and website screenshots",
    "conversions",
    "conversionId",
  ],
  "dynamic-codes": [
    "Dynamic QR links and analytics",
    "dynamic-qr",
    "dynamicCodeId",
  ],
  codes: ["Static QR codes and barcodes", "codes"],
  pdf: ["PDF tools", "pdf"],
  "tool-artifacts": ["Saved tool outputs", "outputs", "artifactId"],
  outputs: ["Combined project outputs", "outputs"],
  usage: ["Project usage", "account"],
};

const variableDescriptions = {
  pdfPassword:
    "Private PDF password for protection, unlocking or artifact validation. Maximum 127 UTF-8 bytes. Use a local secret.",
  imazeoApiKey:
    "Your Imazeo project API key. Set a local value or reference a Postman Local Vault secret.",
  customerAccessToken:
    "A customer bearer access token for the documented customer-only requests. Keep this value local.",
  projectId:
    "The project ID returned by Verify project API key or List projects.",
  apiKeyId: "The ID of the existing project API key to revoke.",
  imageId: "The ID of an original image in the selected project.",
  transformId: "The ID of a retained image transformation.",
  operationId:
    "The processing operation ID from X-Operation-ID or the lookup response.",
  conversionId: "The conversion job ID returned when the job is accepted.",
  artifactId: "The saved artifact ID returned by the API.",
  dynamicCodeId: "The owned dynamic link ID.",
  dynamicCodeRevision:
    "The current integer revision returned by Get a dynamic link.",
  projectName: "The project name to create or update.",
  projectSlug: "The unique slug for the new project.",
  apiKeyName: "An identifying name for the new project key.",
  dynamicCodeName: "An identifying name for the dynamic link.",
  destinationUrl:
    "The full public HTTP or HTTPS destination URL for the dynamic link.",
  sourceFileBytes:
    "The byte size of the original image file, excluding the multipart envelope.",
  quoteId:
    "The unexpired data.id returned by Quote processing credits for the matching operation.",
  idempotencyKey:
    "A new UUIDv4 for each intended operation. Reuse it only with the identical request when recovering an uncertain result.",
  transformEtag: "An optional ETag from a prior image transformation download.",
  artifactKind: "The supported kind of saved tool output.",
  artifactName: "The display name for the saved output.",
  artifactContentType: "The MIME type of the output file selected for upload.",
  artifactRequestSnapshot:
    "Optional JSON describing the generation options. Keep credentials and storage details out of this value.",
};

const headerVariables = {
  "x-upload-length": "sourceFileBytes",
  "x-quote-id": "quoteId",
  "idempotency-key": "idempotencyKey",
  "if-none-match": "transformEtag",
};

const formVariables = {
  password: "pdfPassword",
  kind: "artifactKind",
  displayName: "artifactName",
  contentType: "artifactContentType",
  requestSnapshot: "artifactRequestSnapshot",
  sourceImageId: "imageId",
};

const token = (name) => `{{${name}}}`;
const jsonText = (value) => `${JSON.stringify(value, null, 2)}\n`;
const link = (label, slug) => `[${label}](${docsOrigin}/docs/${slug}/)`;
const keyAuth = {
  type: "apikey",
  apikey: [
    { key: "key", value: "X-API-Key", type: "string" },
    { key: "value", value: token("imazeoApiKey"), type: "string" },
    { key: "in", value: "header", type: "string" },
  ],
};
const tokenAuth = {
  type: "bearer",
  bearer: [
    { key: "token", value: token("customerAccessToken"), type: "string" },
  ],
};

function publicSpec(source) {
  const spec = developerSpec(source);
  assert.match(spec.openapi, /^3\.0\.\d+$/);
  assert.deepEqual(
    spec.servers?.map(({ url }) => url),
    [apiOrigin],
  );
  assert.equal(
    spec.components?.securitySchemes?.["api-key"]?.name,
    "X-API-Key",
  );
  assert.equal(spec.components?.securitySchemes?.customer?.scheme, "bearer");

  // Keep the reviewed contract and refine prose for standalone distribution.
  spec.info.description =
    "Project-scoped APIs for image processing, PDF processing and OCR, Office and HTML conversion, website capture, QR codes and barcodes, dynamic QR links, private outputs, and usage.";
  spec.info.contact = { name: "Imazeo", url: `${docsOrigin}/contact/` };
  spec.externalDocs = {
    description: "Imazeo API reference",
    url: `${docsOrigin}/docs/api-reference/`,
  };
  const schemas = spec.components.schemas;
  delete schemas.MessageDto?.properties?.message?.example;
  delete schemas.UsageActivityDayDto?.properties?.date?.example;
  schemas.QrGenerateDto.properties.content.example = `${docsOrigin}/`;
  schemas.BarcodeGenerateDto.properties.content.example = "IMAZEO";
  schemas.CreditQuoteDto.properties.replayEnabled.description =
    "Indicates whether the quoted operation supports idempotent result replay. Check operation status before retrying an uncertain request when replay is unavailable.";
  for (const shape of [
    schemas.TransformationResponseDto.properties.spec,
    schemas.TransformRequestDto.properties.transform,
    schemas.ImagePdfRequestDto.properties.transform,
  ]) {
    shape.properties.background.description =
      "Background color for contain padding, extend padding, and JPEG transparency flattening. The default is #ffffff.";
    shape.properties.position.description =
      "Resize focal position, primarily for cover crops. The default is center.";
  }
  const dynamicLinks = "/v1/projects/{projectId}/dynamic-codes";
  for (const operation of [
    spec.paths[dynamicLinks].post,
    spec.paths[`${dynamicLinks}/{id}`].patch,
  ]) {
    // HTTP header names are case-insensitive. Keep the canonical spelling.
    if (
      operation.parameters.some(
        ({ in: location, name }) =>
          location === "header" && name === "Idempotency-Key",
      )
    ) {
      operation.parameters = operation.parameters.filter(
        ({ in: location, name }) =>
          location !== "header" || name !== "idempotency-key",
      );
    }
  }
  return spec;
}

function parameterDescription(parameter) {
  return (
    [
      parameter.description,
      parameter.schema?.enum &&
        `Allowed values: ${parameter.schema.enum.join(", ")}.`,
    ]
      .filter(Boolean)
      .join(" ") || undefined
  );
}

function bodyFor(operation, spec) {
  if (!operation.requestBody) return undefined;
  const content = operation.requestBody.content;
  if (content["application/json"]) {
    const template = requestBodies[operation.operationId];
    assert.ok(template, `Missing JSON body for ${operation.operationId}`);
    const bodySchema = content["application/json"].schema;
    const target = bodySchema.$ref
      ? spec.components.schemas[bodySchema.$ref.split("/").at(-1)]
      : bodySchema;
    assert.ok(Object.keys(template).every((key) => key in target.properties));
    assert.ok((target.required ?? []).every((key) => key in template));
    const raw = JSON.stringify(template, null, 2).replace(
      '"{{dynamicCodeRevision}}"',
      "{{dynamicCodeRevision}}",
    );
    return { mode: "raw", raw, options: { raw: { language: "json" } } };
  }
  const form = content["multipart/form-data"]?.schema;
  assert.ok(form?.properties, `Unsupported body for ${operation.operationId}`);
  return {
    mode: "formdata",
    formdata: Object.entries(form.properties).flatMap(([key, field]) => {
      const required = (form.required ?? []).includes(key);
      if (
        [field, ...(field.oneOf ?? [])].some(
          (value) =>
            value.format === "binary" || value.items?.format === "binary",
        )
      ) {
        const file = {
          key,
          type: "file",
          src: null,
          disabled: !required,
          description: field.description ?? "Select a local source file.",
        };
        return operation.operationId === "PdfController_pdfMerge"
          ? [file, { ...file }]
          : [file];
      }
      const example = formExamples[key];
      assert.ok(
        formVariables[key] || example != null,
        "Unknown multipart field " + key,
      );
      return [
        {
          key,
          type: "text",
          value: example ?? token(formVariables[key]),
          disabled: !required && !["title", "text", "pdf"].includes(key),
          description: parameterDescription({
            schema: field,
            description: field.description,
          }),
        },
      ];
    }),
  };
}

function requestFor(spec, path, method, operation) {
  const [name, note, kind] = operations[operation.operationId];
  const [, topic, resourceId] = groups[operation.tags[0]];
  const authSchemes = operation.security.map((option) =>
    Object.keys(option).join("+"),
  );
  assert.ok(
    authSchemes.every((name) => ["api-key", "customer"].includes(name)),
  );
  const projectKey = authSchemes.includes("api-key");
  const pathSegments = path
    .slice(1)
    .split("/")
    .map((segment) => {
      if (segment === "{id}") {
        assert.ok(resourceId, `Resource ID missing for ${path}`);
        return token(resourceId);
      }
      return segment.replace(/^\{(\w+)\}$/, (_, name) => token(name));
    });
  const query = [];
  const header = [];
  const seenHeaders = new Set();
  for (const parameter of [
    ...(spec.paths[path].parameters ?? []),
    ...(operation.parameters ?? []),
  ]) {
    const { name, schema, required } = parameter;
    if (parameter.in === "query") {
      const example = queryExamples[operation.operationId]?.[name];
      query.push({
        key: name,
        value:
          example ??
          (name === "key" && required
            ? token("idempotencyKey")
            : String(
                schema?.default ?? schema?.example ?? schema?.enum?.[0] ?? "",
              )),
        disabled: !required && example === undefined,
        description: parameterDescription(parameter),
      });
    } else if (parameter.in === "header") {
      const normalized = name.toLowerCase();
      if (seenHeaders.has(normalized)) continue;
      seenHeaders.add(normalized);
      assert.ok(headerVariables[normalized], `Unknown header ${name}`);
      const canonicalName =
        normalized === "idempotency-key" ? "Idempotency-Key" : name;
      header.push({
        key: canonicalName,
        value: token(headerVariables[normalized]),
        disabled: normalized === "if-none-match",
        description: parameterDescription(parameter),
      });
    }
  }
  const body = bodyFor(operation, spec);
  if (body?.mode === "raw")
    header.push({ key: "Content-Type", value: "application/json" });
  const successful = Object.entries(operation.responses).filter(
    ([status]) => /^2\d\d$/.test(status) || status === "304",
  );
  const formats = [
    ...new Set(
      successful.flatMap(([, response]) => Object.keys(response.content ?? {})),
    ),
  ];
  const selectedFormat = [
    "CodesController_qr",
    "CodesController_barcode",
  ].includes(operation.operationId)
    ? "image/svg+xml"
    : null;
  header.push({
    key: "Accept",
    value: [
      ...new Set([
        ...(selectedFormat ? [selectedFormat] : formats),
        "application/json",
      ]),
    ].join(", "),
  });
  const active = query.filter(({ disabled }) => !disabled);
  const queryString = active
    .map(({ key, value }) => `${key}=${value}`)
    .join("&");
  const raw = `${apiOrigin}/${pathSegments.join("/")}${queryString ? `?${queryString}` : ""}`;
  const credential = projectKey
    ? "Authentication: project API key."
    : "Authentication: customer bearer access token.";
  const success = `Success: ${successful.map(([code]) => `HTTP ${code}`).join(" or ")}${formats.length ? ` (${formats.map((format) => `\`${format}\``).join(", ")})` : ""}.`;
  const request = {
    method: method.toUpperCase(),
    ...(!projectKey && { auth: tokenAuth }),
    header,
    url: {
      raw,
      protocol: "https",
      host: ["api", "imazeo", "com"],
      path: pathSegments,
      ...(query.length && { query }),
    },
    ...(body && { body }),
    description: [
      note,
      ...(kind ? ["Quote one unit of `" + kind + "` before processing."] : []),
      ...(formats.includes("application/pdf") &&
      formats.includes("application/json")
        ? [
            "Enable `preview` for JSON with a base64 PDF and a PNG preview when available. Leave it off to download PDF bytes.",
          ]
        : []),
      credential,
      success,
      link("Read the Imazeo guide", topic),
    ].join("\n\n"),
  };
  return { name, request, event: referenceTests(successful) };
}

function collection(name, description, item) {
  const keys = new Set(
    [
      ...JSON.stringify({ item, keyAuth }).matchAll(/\{\{([A-Za-z]\w*)\}\}/g),
    ].map((match) => match[1]),
  );
  return {
    info: { name, description, schema: schemaUrl },
    auth: keyAuth,
    protocolProfileBehavior: { followRedirects: false, disableCookies: true },
    variable: [...keys].map((key) => {
      assert.ok(
        variableDescriptions[key],
        `Missing variable description for ${key}`,
      );
      return {
        key,
        value: "",
        type: "string",
        description: variableDescriptions[key],
      };
    }),
    item,
  };
}

function build(spec) {
  const connection = "Connection";
  const folderOrder = [
    connection,
    groups.processing[0],
    groups.images[0],
    groups.transforms[0],
    ...Object.keys(documentFolders),
    groups.conversions[0],
    groups.codes[0],
    groups["dynamic-codes"][0],
    groups["tool-artifacts"][0],
    groups.outputs[0],
    groups.projects[0],
    groups["api-keys"][0],
    groups.usage[0],
  ];
  const folders = new Map(
    folderOrder.map((name) => [name, { name, item: [] }]),
  );
  const requests = new Map();
  for (const [path, methodsAtPath] of Object.entries(spec.paths)) {
    assert.match(path, /^\/v1\/(?:api-key\/context$|projects(?:\/|$))/);
    for (const [method, operation] of Object.entries(methodsAtPath)) {
      if (!methods.has(method)) continue;
      assert.ok(
        operations[operation.operationId] &&
          !requests.has(operation.operationId),
        `Review operation ${method} ${path}`,
      );
      const folder =
        operation.operationId === "ApiKeyContextController_context"
          ? connection
          : (Object.keys(documentFolders).find((name) =>
              Object.hasOwn(documentFolders[name], operation.operationId),
            ) ?? groups[operation.tags[0]][0]);
      const item = requestFor(spec, path, method, operation);
      requests.set(operation.operationId, item);
      assert.ok(
        folders.has(folder),
        "Missing folder for " + operation.operationId,
      );
      folders.get(folder).item.push(item);
    }
  }
  assert.equal(
    requests.size,
    Object.keys(operations).length,
    "Operation notes do not match the public contract",
  );

  for (const [folder, entries] of Object.entries(documentFolders)) {
    folders.get(folder).item = Object.keys(entries).map((id) =>
      requests.get(id),
    );
  }
  const quickstart = quickstartSteps(requests);
  return {
    "collections/imazeo-quickstart.postman_collection.json": collection(
      "Imazeo Quickstart",
      [
        "Verify an Imazeo project key, review a processing quote, and generate an SVG QR code for imazeo.com.",
        `1. Create a project and issue an API key in the [Imazeo workspace](https://app.imazeo.com/api-keys/). Set \`imazeoApiKey\` in your local Postman variables.`,
        "2. Send **Verify project API key**. Its test saves `projectId` locally on this collection. Remove shadowing environment variables.",
        "3. Send **Quote processing credits**. The test saves `quoteId` and a fresh `idempotencyKey`. Review `data.credits` and `data.expiresAt` before continuing. Collection runs stop here.",
        "4. Send **Generate an SVG QR code** individually before expiry. Generation uses credits. Save the response as SVG. Keep the request key for recovery.",
        postmanGuide,
        link("Imazeo API documentation", "getting-started"),
      ].join("\n\n"),
      quickstart,
    ),
    "collections/imazeo-api-reference.postman_collection.json": collection(
      "Imazeo API Reference",
      [
        "Explore image transforms, PDF creation, editing and OCR, Office and HTML conversion, QR codes, barcodes and private project outputs.",
        "Set `imazeoApiKey` and `projectId` as local variables. Each operation documents its credential. Customer-only operations use `customerAccessToken`. Use a credential authorized for the project.",
        "Send requests individually. Review credit quotes before processing, select your local file for multipart requests, and check the target ID before deleting or revoking a resource.",
        postmanGuide,
        link("Imazeo API reference and schemas", "api-reference"),
      ].join("\n\n"),
      [...folders.values()],
    ),
  };
}

const args = process.argv.slice(2);
const check = args[0] === "--check";
if (check) args.shift();
const source =
  args.length === 2 && args[0] === "--from" ? resolve(args[1]) : null;
assert.ok(
  !args.length || source,
  "Usage: node scripts/build-collections.mjs [--check] [--from <reviewed-openapi.json>]",
);
const spec = publicSpec(
  JSON.parse(
    (await readFile(source ?? resolve(root, specPath), "utf8")).replace(
      /^\uFEFF/,
      "",
    ),
  ),
);
const files = { [specPath]: spec, ...build(spec) };
for (const [name, value] of Object.entries(files)) {
  const path = resolve(root, name);
  const next = jsonText(value);
  if (check) {
    assert.ok(
      (await readFile(path, "utf8")) === next,
      `${name} differs from its generated version`,
    );
  } else {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, next);
  }
}
console.log(
  `${check ? "Verified" : "Generated"} ${Object.keys(spec.paths).length} public API paths, ${Object.keys(operations).length} reference requests, and 3 Quickstart requests.`,
);

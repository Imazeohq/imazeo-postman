import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { operations } from "../scripts/operations.mjs";
import { developerSpec } from "../scripts/developer-spec.mjs";

const read = async (name) =>
  JSON.parse(await readFile(new URL("../" + name, import.meta.url), "utf8"));
const spec = await read("openapi/imazeo-developer.json");
const reference = await read(
  "collections/imazeo-api-reference.postman_collection.json",
);
const quick = await read(
  "collections/imazeo-quickstart.postman_collection.json",
);
const items = reference.item.flatMap((folder) => folder.item);
const byId = (id) => items.find((item) => item.name === operations[id][0]);
const active = (fields = []) => fields.filter((field) => !field.disabled);
const forms = (id) => active(byId(id).request.body.formdata);
const fields = (id) =>
  Object.fromEntries(forms(id).map(({ key, value }) => [key, value]));
const key = "b1d1c334-439c-4fee-bbfa-985ffe3d2b28";
const uuid = "6fb49c31-9259-4c2e-9947-ddfe52021d07";

// Only the Postman interfaces used in the checked-in scripts are simulated.
function simulate(
  item,
  { code = 200, mime = "application/json", data = {}, success = true } = {},
) {
  const saved = {};
  let next;
  function expect(value) {
    const chain = {
      equal: (other) => assert.equal(value, other),
      include: (other) => assert.ok(value.includes(other)),
      match: (expression) => assert.match(value, expression),
      above: (other) => assert.ok(value > other),
      least: (other) => assert.ok(value >= other),
      property: (name) => assert.ok(Object.hasOwn(value, name)),
      a(type) {
        assert.equal(typeof value, type);
        return chain;
      },
      not: {
        equal: (other) => assert.notEqual(value, other),
        get empty() {
          assert.ok(value.length);
          return false;
        },
      },
    };
    chain.not.be = chain.not;
    chain.at = chain.and = chain.to = chain.have = chain.be = chain;
    return chain;
  }
  const pm = {
    test: (_label, callback) => callback(),
    expect,
    response: {
      code,
      to: { have: { status: (other) => assert.equal(code, other) } },
      headers: { get: (name) => (name === "Content-Type" ? mime : undefined) },
      json() {
        assert.match(mime, /^application\/json/);
        return { success, data };
      },
    },
    execution: {
      setNextRequest: (value) => {
        next = value;
      },
    },
    collectionVariables: {
      set: (name, value) => {
        saved[name] = value;
      },
    },
    variables: {
      replaceIn: (value) => {
        assert.equal(value, "{{$guid}}");
        return key;
      },
    },
  };
  for (const event of item.event) {
    assert.equal(event.listen, "test");
    runInNewContext(event.script.exec.join("\n"), { pm }, { timeout: 1000 });
  }
  return { saved, next };
}

test("the standalone definition only includes the developer surface and resolves every schema", () => {
  assert.equal(spec.servers[0].url, "https://api.imazeo.com");
  assert.deepEqual(Object.keys(spec.components.securitySchemes).sort(), [
    "api-key",
    "customer",
  ]);
  assert.equal(Object.keys(spec.paths).length, 74);
  const text = JSON.stringify(spec);
  assert.doesNotMatch(
    text,
    /localhost|127\.0\.0\.1|example\.com|\/admin\/|cutover/i,
  );
  for (const [, name] of text.matchAll(
    /"\$ref":"#\/components\/schemas\/([^"]+)"/g,
  )) {
    assert.ok(Object.hasOwn(spec.components.schemas, name), name);
  }
  const extra = structuredClone(spec);
  extra.paths["/admin/v1/private"] = { get: { security: [{ admin: [] }] } };
  extra.components.schemas.Unrelated = {};
  const projected = developerSpec(extra);
  assert.deepEqual(Object.keys(projected.paths), Object.keys(spec.paths));
  assert.ok(!projected.components.schemas.Unrelated);
  extra.paths["/v1/projects/{id}"].get.security = [{ admin: [] }];
  assert.throws(() => developerSpec(extra), /authentication/);
});

test("every method, path, credential, header and parameter matches its operation", () => {
  const seen = new Set();
  let keyRequests = 0;
  for (const [path, methods] of Object.entries(spec.paths)) {
    for (const [method, operation] of Object.entries(methods)) {
      const id = operation.operationId;
      const item = byId(id);
      assert.ok(item && !seen.has(item.name), id);
      seen.add(item.name);
      const { request } = item;
      assert.equal(request.method, method.toUpperCase(), id);
      const { url } = request;
      const route =
        "/" +
        url.path
          .join("/")
          .replaceAll("{{projectId}}", "{projectId}")
          .replace(/\{\{\w+Id\}\}/g, "{id}");
      assert.equal(
        route,
        path === "/v1/projects/{id}" ? "/v1/projects/{projectId}" : path,
        id,
      );
      const query = active(url.query)
        .map(({ key, value }) => key + "=" + value)
        .join("&");
      assert.equal(
        url.raw,
        "https://api.imazeo.com/" +
          url.path.join("/") +
          (query ? "?" + query : ""),
      );
      const project = operation.security.some((auth) => auth["api-key"]);
      assert.equal(
        (request.auth ?? reference.auth).type,
        project ? "apikey" : "bearer",
        id,
      );
      if (project) keyRequests++;
      else
        assert.equal(request.auth.bearer[0].value, "{{customerAccessToken}}");
      const headers = request.header.map((h) => h.key.toLowerCase());
      assert.equal(headers.length, new Set(headers).size, id);
      assert.ok(
        !headers.includes("authorization") && !headers.includes("x-api-key"),
      );
      const expectedQuery = operation.parameters
        .filter((p) => p.in === "query")
        .map((p) => p.name);
      assert.deepEqual(
        (url.query ?? []).map((p) => p.key),
        expectedQuery,
        id,
      );
      for (const parameter of operation.parameters) {
        if (parameter.in === "path") continue;
        const list = parameter.in === "query" ? url.query : request.header;
        const field = list.find((p) => p.key === parameter.name);
        assert.ok(field, id + " " + parameter.name);
        if (parameter.required) assert.ok(!field.disabled && field.value);
        if (!field.disabled && parameter.schema.enum) {
          assert.ok(
            parameter.schema.enum.map(String).includes(field.value),
            id,
          );
        }
      }
      const successful = Object.entries(operation.responses).filter(([code]) =>
        /^2\d\d$|^304$/.test(code),
      );
      for (const [status, response] of successful) {
        const types = Object.keys(response.content ?? {});
        for (const mime of types.length ? types : [""]) {
          const result = simulate(item, { code: Number(status), mime });
          assert.deepEqual(result.saved, {});
        }
      }
    }
  }
  assert.equal(keyRequests, 76);
  assert.equal(seen.size, 86);
  assert.equal(items.length, seen.size);
  assert.deepEqual(
    byId("DynamicCodesController_list").request.url.query.map((q) => q.key),
    ["page", "limit", "status", "search"],
  );
});

test("examples use declared body fields, usable defaults and exactly the intended files", () => {
  const quotes =
    spec.components.schemas.CreditQuoteInputDto.properties.kind.enum;
  assert.equal(quotes.length, 36);
  for (const operation of Object.values(spec.paths).flatMap(Object.values)) {
    const id = operation.operationId;
    const { body, header, description } = byId(id).request;
    const kind = operations[id][2];
    if (kind) assert.ok(quotes.includes(kind) && description.includes(kind));
    if (!operation.requestBody) {
      assert.equal(body, undefined, id);
      continue;
    }
    const content = operation.requestBody.content;
    const json = content["application/json"];
    let schema = (json ?? content["multipart/form-data"]).schema;
    if (schema.$ref)
      schema = spec.components.schemas[schema.$ref.split("/").at(-1)];
    let payload;
    if (json) {
      assert.equal(body.mode, "raw");
      payload = JSON.parse(body.raw.replaceAll("{{dynamicCodeRevision}}", "3"));
      if (id === "DynamicCodesController_edit")
        assert.equal(payload.expectedRevision, 3);
      for (const [name, value] of Object.entries(payload)) {
        const rule = schema.properties[name];
        assert.ok(rule, id + " " + name);
        if (rule.enum) assert.ok(rule.enum.includes(value), id + " " + name);
        if (rule.type === "integer") assert.ok(Number.isInteger(value));
        else if (rule.type) assert.equal(typeof value, rule.type);
      }
    } else {
      assert.equal(body.mode, "formdata");
      assert.ok(!header.some((h) => h.key.toLowerCase() === "content-type"));
      const files = forms(id).filter((field) => field.type === "file");
      assert.equal(files.length, id === "PdfController_pdfMerge" ? 2 : 1, id);
      for (const field of body.formdata) {
        assert.ok(Object.hasOwn(schema.properties, field.key));
        if (field.type === "file") assert.equal(field.src, null);
        else if (!field.disabled) assert.ok(field.value.length, id);
      }
      payload = fields(id);
    }
    for (const name of schema.required ?? [])
      assert.ok(Object.hasOwn(payload, name), id + " " + name);
    for (const name of Object.keys(payload))
      assert.ok(Object.hasOwn(schema.properties, name), id + " " + name);
  }
  assert.deepEqual(Object.keys(fields("PdfController_pdfWatermark")), [
    "file",
    "text",
  ]);
  assert.deepEqual(Object.keys(fields("PdfController_pdfMetadata")), [
    "file",
    "title",
  ]);
  assert.equal(
    JSON.parse(fields("PdfController_pdfFormFields").values)[0].name,
    "FirstName",
  );
  assert.equal(
    JSON.parse(fields("PdfController_pdfRedact").boxes)[0].bottom,
    100,
  );
  for (const engine of ["docx", "xlsx", "pptx"]) {
    const options = JSON.parse(
      fields("WebConversionController_" + engine + "ToPdf").pdf,
    );
    assert.equal(options.preview, false);
    for (const name of Object.keys(options))
      assert.ok(spec.components.schemas.OfficePdfLayoutDto.properties[name]);
  }
});

test("credentials and IDs start empty, file paths are absent and scripts are local", () => {
  for (const collection of [quick, reference]) {
    assert.equal(collection.protocolProfileBehavior.followRedirects, false);
    assert.equal(collection.protocolProfileBehavior.disableCookies, true);
    assert.deepEqual(
      collection.auth.apikey.map((part) => part.value),
      ["X-API-Key", "{{imazeoApiKey}}", "header"],
    );
    const variables = new Set(collection.variable.map((v) => v.key));
    for (const variable of collection.variable)
      assert.equal(variable.value, "");
    const text = JSON.stringify(collection);
    for (const [, name] of text.matchAll(/\{\{([A-Za-z]\w*)\}\}/g))
      assert.ok(variables.has(name), name);
    assert.doesNotMatch(
      text,
      /localhost|127\.0\.0\.1|pm\.sendRequest|console\.|pm\.globals|pm\.environment|imz_[\da-f-]{36}/,
    );
  }
});

test("Quickstart saves only validated IDs, stops at the quote and checks the SVG", () => {
  const [verify, quote, qr] = quick.item;
  assert.equal(quick.item.length, 3);
  assert.deepEqual(simulate(verify, { data: { projectId: uuid } }).saved, {
    projectId: uuid,
  });
  assert.deepEqual(JSON.parse(quote.request.body.raw), {
    kind: "code.qr",
    units: 1,
  });
  const data = {
    kind: "code.qr",
    units: 1,
    id: uuid,
    credits: 1,
    expiresAt: new Date(Date.now() + 120000).toISOString(),
  };
  assert.deepEqual(simulate(quote, { data }), {
    saved: { quoteId: uuid, idempotencyKey: key },
    next: null,
  });
  assert.throws(() =>
    simulate(quote, {
      data: { ...data, expiresAt: new Date(0).toISOString() },
    }),
  );
  assert.throws(() => simulate(quote, { data: { ...data, kind: "pdf.ocr" } }));
  assert.throws(() => simulate(verify, { code: 401 }));
  simulate(qr, { mime: "image/svg+xml; charset=utf-8" });
  assert.throws(() => simulate(qr, { mime: "application/json" }));
});

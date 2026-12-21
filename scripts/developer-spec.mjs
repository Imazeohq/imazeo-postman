import assert from "node:assert/strict";
import { operations } from "./operations.mjs";

// Project the reviewed backend export onto the public developer surface.
// Rebuild components from reachable references to exclude unrelated schemas.
export function developerSpec(source) {
  const paths = {};
  const components = { securitySchemes: {}, schemas: {} };
  const routes = Object.entries(source.paths).filter(([path]) =>
    /^\/v1\/(?:api-key\/context$|projects(?:\/|$))/.test(path),
  );
  for (const [path, verbs] of routes) {
    paths[path] = {};
    for (const [method, original] of Object.entries(verbs)) {
      assert.ok(
        ["get", "post", "patch", "delete"].includes(method),
        "Review method " + method,
      );
      assert.ok(
        Object.hasOwn(operations, original.operationId),
        "Review " + method + " " + path,
      );
      const operation = structuredClone(original);
      assert.ok(
        operation.security?.length,
        "Missing authentication for " + path,
      );
      for (const requirement of operation.security) {
        const name = Object.keys(requirement).join("+");
        assert.ok(
          ["api-key", "customer"].includes(name),
          "Unexpected authentication for " + path,
        );
        components.securitySchemes[name] =
          source.components.securitySchemes[name];
      }
      // The shared list DTO also has filters that the project service rejects.
      if (operation.operationId === "DynamicCodesController_list") {
        operation.parameters = operation.parameters.filter(
          (param) =>
            param.in !== "query" ||
            !["projectId", "userId"].includes(param.name),
        );
      }
      // PageQuery and the activity window use integer validators. Swagger
      // represents inferred properties with a generic Object reference.
      for (const param of operation.parameters ?? []) {
        if (
          param.in === "query" &&
          ["page", "limit", "days"].includes(param.name) &&
          param.schema?.allOf?.[0]?.$ref === "#/components/schemas/Object"
        ) {
          delete param.schema.allOf;
          param.schema.type = "integer";
          if (param.name === "page") param.schema.maximum = 100000;
        }
      }
      paths[path][method] = operation;
    }
  }
  function visit(value) {
    if (!value || typeof value !== "object") return;
    if (value.$ref) {
      const match = /^#\/components\/schemas\/([\w.-]+)$/.exec(value.$ref);
      assert.ok(match, "Unexpected reference " + value.$ref);
      const name = match[1];
      if (!Object.hasOwn(components.schemas, name)) {
        const schema = source.components.schemas[name];
        assert.ok(schema, "Missing schema " + name);
        components.schemas[name] = structuredClone(schema);
        visit(schema);
      }
    }
    for (const child of Object.values(value)) visit(child);
  }
  visit(paths);
  // Office layout is serialized as JSON in a multipart text field.
  const layout = source.components.schemas.OfficePdfLayoutDto;
  if (layout) {
    components.schemas.OfficePdfLayoutDto = structuredClone(layout);
    visit(layout);
  }
  Object.assign(components.schemas.DynamicEditDto.properties.expectedRevision, {
    type: "integer",
    minimum: 0,
  });
  const units = components.schemas.CreditQuoteInputDto.properties.units;
  units.type = "integer";
  units.maximum = 10;
  units.description =
    "One unit per operation. For pdf.render use the selected page count, up to ten.";
  components.schemas.CreditQuoteInputDto.properties.remote.description =
    "Set true for an image.transform or image.to-pdf request with a public source URL.";
  return {
    openapi: source.openapi,
    info: { title: "Imazeo developer API", version: source.info.version },
    servers: [{ url: "https://api.imazeo.com", description: "Imazeo API" }],
    paths,
    components,
  };
}

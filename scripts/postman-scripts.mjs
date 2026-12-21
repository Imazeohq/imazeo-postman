function event(lines, listen = "test") {
  return { listen, script: { type: "text/javascript", exec: lines } };
}

function test(label, lines) {
  return event([
    "pm.test(" + JSON.stringify(label) + ", function () {",
    ...lines.map((line) => "  " + line),
    "});",
  ]);
}

// Never copy private response data into examples, logs or shared variables.
export function referenceTests(successful) {
  const statuses = successful.map(([status]) => Number(status));
  const formats = [
    ...new Set(
      successful.flatMap(([, response]) => Object.keys(response.content ?? {})),
    ),
  ];
  const checks = [
    "pm.expect(" + JSON.stringify(statuses) + ").to.include(pm.response.code);",
  ];
  if (statuses.includes(304))
    checks.push("if (pm.response.code === 304) return;");
  checks.push(
    "const mime = (pm.response.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();",
  );
  if (formats.includes("application/octet-stream")) {
    // The API describes these as arbitrary binary downloads and serves the actual MIME.
    checks.push("pm.expect(mime).to.not.equal('');");
    if (!formats.includes("application/json"))
      checks.push("pm.expect(mime).to.not.equal('application/json');");
  } else {
    checks.push("pm.expect(" + JSON.stringify(formats) + ").to.include(mime);");
  }
  if (formats.includes("application/json")) {
    checks.push(
      "if (mime === 'application/json') {",
      "  const result = pm.response.json();",
      "  pm.expect(result.success).to.equal(true);",
      "  pm.expect(result).to.have.property('data');",
      "}",
    );
  }
  return [test("Response matches the operation", checks)];
}

export function quickstartSteps(requests) {
  const verify = requests.get("ApiKeyContextController_context");
  const quote = requests.get("ProcessingController_quote");
  const generate = requests.get("CodesController_qr");
  const success = [
    "pm.response.to.have.status(200);",
    "const result = pm.response.json();",
    "pm.expect(result.success).to.equal(true);",
  ];
  return [
    {
      ...verify,
      event: [
        test("The key identifies a project", [
          ...success,
          "pm.expect(result.data.projectId).to.be.a('string').and.not.be.empty;",
          "pm.collectionVariables.set('projectId', result.data.projectId);",
        ]),
      ],
    },
    {
      ...quote,
      event: [
        event([
          "pm.execution.setNextRequest(null);",
          ...test("The quote covers one QR code", [
            ...success,
            "pm.expect(result.data.kind).to.equal('code.qr');",
            "pm.expect(result.data.units).to.equal(1);",
            "pm.expect(result.data.id).to.be.a('string').and.not.be.empty;",
            "pm.expect(result.data.credits).to.be.a('number').and.be.at.least(0);",
            "pm.expect(Date.parse(result.data.expiresAt)).to.be.above(Date.now());",
            "const key = pm.variables.replaceIn('{{$guid}}');",
            "pm.expect(key).to.match(/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i);",
            "pm.collectionVariables.set('quoteId', result.data.id);",
            "pm.collectionVariables.set('idempotencyKey', key);",
          ]).script.exec,
        ]),
      ],
    },
    {
      ...generate,
      event: [
        test("Imazeo returned an SVG QR code", [
          "pm.response.to.have.status(200);",
          "pm.expect(pm.response.headers.get('Content-Type')).to.match(/^image\\/svg\\+xml(?:;|$)/i);",
        ]),
      ],
    },
  ];
}

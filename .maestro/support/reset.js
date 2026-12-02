// POST /reset on the hooks server. Optional env: SCENARIO (e.g. "disbursed-loan").
var body = {};
if (typeof SCENARIO !== "undefined" && SCENARIO) body.scenario = SCENARIO;
var res = http.post("http://localhost:3299/reset", {
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
if (!res.ok) throw new Error("hooks /reset failed (" + res.status + "): " + res.body + ". Is `npm run e2e:hooks` running?");
output.reset = json(res.body);

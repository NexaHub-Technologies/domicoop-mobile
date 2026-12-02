// Replaces EMAIL's reset code with 424242 (output.code).
var res = http.post("http://localhost:3299/plant-reset-code", {
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL }),
});
if (!res.ok) throw new Error("hooks /plant-reset-code failed (" + res.status + "): " + res.body);
output.code = json(res.body).code;

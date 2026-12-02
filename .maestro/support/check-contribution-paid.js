// Asserts /state has a new (non-seeded) ₦5,000 contribution marked success.
// Sets output.paid.id (shown as "Transaction ID" on the detail screen).
var state = json(http.get("http://localhost:3299/state?email=" + encodeURIComponent(EMAIL)).body);
var paid = state.contributions.filter(function (c) {
  return c.transaction_ref && c.transaction_ref.indexOf("E2E-SEED-") !== 0;
});
if (paid.length !== 1) throw new Error("expected 1 new contribution, found " + paid.length + ": " + JSON.stringify(paid));
if (paid[0].amount !== 5000) throw new Error("expected ₦5,000, got " + paid[0].amount);
if (paid[0].payment_status !== "success") throw new Error("expected success, got " + paid[0].payment_status);
output.paid = { id: paid[0].id, reference: paid[0].transaction_ref };

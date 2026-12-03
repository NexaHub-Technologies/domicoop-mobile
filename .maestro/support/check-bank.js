// Asserts the bank account the server has for EMAIL.
var state = json(http.get("http://localhost:3299/state?email=" + encodeURIComponent(EMAIL)).body);
if (state.profile.bank_account !== ACCOUNT) {
  throw new Error("expected bank account " + ACCOUNT + ", got " + state.profile.bank_account);
}

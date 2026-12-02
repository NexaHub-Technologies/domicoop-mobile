// Asserts /state has exactly one pending loan with three guarantors.
var state = json(http.get("http://localhost:3299/state?email=" + encodeURIComponent(EMAIL)).body);
if (state.loans.length !== 1) throw new Error("expected 1 loan, found " + state.loans.length);
var loan = state.loans[0];
if (loan.status !== "pending") throw new Error("expected pending, got " + loan.status);
if (loan.guarantor_count !== 3) throw new Error("expected 3 guarantors, got " + loan.guarantor_count);

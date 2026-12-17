// Asserts the seeded ₦10,000 loan now has ₦5,000 left and installment 1 paid.
var state = json(http.get("http://localhost:3299/state?email=" + encodeURIComponent(EMAIL)).body);
var loan = state.loans[0];
if (!loan) throw new Error("no loan in /state");
if (loan.balance !== 5000) throw new Error("expected balance 5000, got " + loan.balance);
var paid = loan.installments.filter(function (i) { return i.status === "paid"; });
if (paid.length !== 1 || paid[0].installment_no !== 1) {
  throw new Error("expected installment 1 paid, got " + JSON.stringify(loan.installments));
}

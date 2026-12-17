// Asserts /state has the profile values in env PHONE and ADDRESS.
var state = json(http.get("http://localhost:3299/state?email=" + encodeURIComponent(EMAIL)).body);
if (state.profile.phone !== PHONE) throw new Error("phone: expected " + PHONE + ", got " + state.profile.phone);
if (state.profile.address !== ADDRESS) throw new Error("address: expected " + ADDRESS + ", got " + state.profile.address);

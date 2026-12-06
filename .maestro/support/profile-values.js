// Fresh, unique phone and address for the profile-update flow.
var stamp = String(new Date().getTime());
output.profile = {
  phone: "080" + stamp.slice(-8),
  address: "E2E " + stamp.slice(-6) + " Rd",
};

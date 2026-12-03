import { Profile, UpdateProfileRequest } from "../types/sign-up";
import { authedRequest } from "../http";

/** `bank_usable_from`: set when the bank account changed and payouts must wait. */
type UpdatedProfile = Profile & { bank_usable_from: string | null };

export const members = {
  getProfile: async (): Promise<Profile> => {
    return await authedRequest<Profile>("/members/me", {
      method: "GET",
    });
  },

  /**
   * Changing the bank account needs `confirmToken`, from auth.confirmPassword.
   * Without it the server answers 403 with reason "confirm_password".
   */
  updateProfile: async (
    data: UpdateProfileRequest,
    confirmToken?: string,
  ): Promise<UpdatedProfile> => {
    return await authedRequest<UpdatedProfile>("/members/me", {
      method: "PATCH",
      body: data,
      ...(confirmToken && { headers: { "x-money-confirm": confirmToken } }),
    });
  },
};

export default members;

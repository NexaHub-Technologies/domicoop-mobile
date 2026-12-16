import { authedRequest } from "@/lib/http";
import {
  Contribution,
  GetContributionsParams,
  ContributionListResponse,
  VerifyContributionInput,
  VerifyContributionResponse,
  ApiContributionsResponse,
  ApiContribution,
  transformContributionsResponse,
  transformContribution,
} from "@/lib/types/contributions";

export const contributionsApi = {
  getMyContributions: async (
    params?: GetContributionsParams,
  ): Promise<ContributionListResponse> => {
    const q = new URLSearchParams();
    if (params?.year) q.set("year", String(params.year));
    if (params?.month) q.set("month", params.month);
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const qs = q.toString();
    return transformContributionsResponse(
      await authedRequest<ApiContributionsResponse>(`/contributions/me${qs ? `?${qs}` : ""}`),
    );
  },

  getContribution: async (id: string): Promise<Contribution> =>
    transformContribution(await authedRequest<ApiContribution>(`/contributions/${id}`)),

  verifyContribution: async (data: VerifyContributionInput) => {
    const res = await authedRequest<VerifyContributionResponse>("/contributions/verify", {
      method: "POST",
      body: data,
    });
    return {
      verified: res.verified,
      beingChecked: res.reason === "being_checked",
      chargeStatus: res.status,
      contribution: res.contribution ? transformContribution(res.contribution) : null,
    };
  },
};

import { authedRequest } from "../http";
import {
  transformDashboardSummary,
  ApiDashboardSummary,
  DashboardSummary,
} from "../types/dashboard";

export const dashboard = {
  getSummary: async (): Promise<DashboardSummary> =>
    transformDashboardSummary(await authedRequest<ApiDashboardSummary>("/dashboard/summary")),
};

export default dashboard;

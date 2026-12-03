import { queryOptions } from "@tanstack/react-query";
import { listPublicTransformations } from "./transformations.functions";

export const transformationsQueryOptions = queryOptions({
  queryKey: ["micropigmentation-transformations"],
  queryFn: () => listPublicTransformations(),
  staleTime: 5 * 60 * 1000,
});

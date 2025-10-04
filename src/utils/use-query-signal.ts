import type {
  DefaultError,
  QueryKey,
  UndefinedInitialDataOptions,
} from "@tanstack/solid-query";
import { useQuery } from "@tanstack/solid-query";

export function useQuerySignal<
  TQueryFnData = unknown,
  TError = DefaultError,
  TData = TQueryFnData,
  TQueryKey extends QueryKey = QueryKey,
>(
  options: UndefinedInitialDataOptions<TQueryFnData, TError, TData, TQueryKey>,
) {
  const query = useQuery(options);
  return {
    ...query,
    data: () => query.data,
    error: () => query.error,
    isLoading: () => query.isLoading,
    isFetching: () => query.isFetching,
    isPending: () => query.isPending,
    isError: () => query.isError,
  };
}

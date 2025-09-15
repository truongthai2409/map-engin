import HTTPClient from "@/lib/axios"
import { useQuery, UseQueryOptions } from "@tanstack/react-query"

export interface ApiQueryConfig {
    gcTime?: number; // renamed from cacheTime in v5
    staleTime?: number;
    refetchOnWindowFocus?: boolean;
    enabled?: boolean;
}

export const useApiQuery = <T>(
    key: (number | string)[],
    url: string,
    option?: Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'>,
    config?: ApiQueryConfig
) => {
    return useQuery({
        queryKey: key,
        queryFn: () => HTTPClient.get<T>(url).then(res => res.data),
        gcTime: config?.gcTime,
        staleTime: config?.staleTime,
        refetchOnWindowFocus: config?.refetchOnWindowFocus,
        enabled: config?.enabled,
        ...option,
    })
}
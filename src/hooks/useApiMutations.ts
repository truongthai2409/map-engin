import HTTPClient from "@/lib/axios";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";

export const useApiMutations = <T>(
    method: 'post' | 'put' | 'delete' | 'patch',
    url: string,
    options?: Omit<UseMutationOptions<T, Error, any>, "mutationFn">
) => {
    return useMutation({
        mutationFn: () => HTTPClient[method](url).then(res => res.data),
        ...options,
    })
}
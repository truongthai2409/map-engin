import { useApiMutations } from '@/hooks/useApiMutations';
import { useApiQuery, ApiQueryConfig } from "@/hooks/useApiQuery";
import { User } from "@/types";

export function useUsers(config?: ApiQueryConfig) {
  return useApiQuery<User[]>(["users"], "/users", undefined, config);
}

export function useUser(id: number, config?: ApiQueryConfig) {
  return useApiQuery<User>(["user", id], `/users/${id}`, undefined, config);
}

export function useCreateUser() {
  return useApiMutations<User>("post", "/users", {
    onSuccess: () => {
      // invalidate hoặc refetch khi cần
    },
  });
}

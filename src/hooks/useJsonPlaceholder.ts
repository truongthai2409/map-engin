import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { jsonPlaceholderService } from '@/services/jsonplaceholder/jsonplaceholder.service';
import {
  Post,
  Comment,
  Album,
  Photo,
  Todo,
  JsonPlaceholderUser,
} from '@/types/jsonplaceholder';

export interface JsonPlaceholderQueryConfig {
  gcTime?: number;
  staleTime?: number;
  refetchOnWindowFocus?: boolean;
  enabled?: boolean;
}

// Posts hooks
export const usePosts = (config?: JsonPlaceholderQueryConfig) => {
  return useQuery({
    queryKey: ['jsonplaceholder', 'posts'],
    queryFn: () => jsonPlaceholderService.getPosts().then(res => res.data as Post[]),
    gcTime: config?.gcTime,
    staleTime: config?.staleTime,
    refetchOnWindowFocus: config?.refetchOnWindowFocus,
    enabled: config?.enabled,
  });
};

export const usePost = (id: number, config?: JsonPlaceholderQueryConfig) => {
  return useQuery({
    queryKey: ['jsonplaceholder', 'post', id],
    queryFn: () => jsonPlaceholderService.getPost(id).then(res => res.data as Post),
    gcTime: config?.gcTime,
    staleTime: config?.staleTime,
    refetchOnWindowFocus: config?.refetchOnWindowFocus,
    enabled: config?.enabled && !!id,
  });
};

export const usePostComments = (postId: number, config?: JsonPlaceholderQueryConfig) => {
  return useQuery({
    queryKey: ['jsonplaceholder', 'post', postId, 'comments'],
    queryFn: () => jsonPlaceholderService.getPostComments(postId).then(res => res.data as Comment[]),
    gcTime: config?.gcTime,
    staleTime: config?.staleTime,
    refetchOnWindowFocus: config?.refetchOnWindowFocus,
    enabled: config?.enabled && !!postId,
  });
};

// Comments hooks
export const useComments = (config?: JsonPlaceholderQueryConfig) => {
  return useQuery({
    queryKey: ['jsonplaceholder', 'comments'],
    queryFn: () => jsonPlaceholderService.getComments().then(res => res.data as Comment[]),
    gcTime: config?.gcTime,
    staleTime: config?.staleTime,
    refetchOnWindowFocus: config?.refetchOnWindowFocus,
    enabled: config?.enabled,
  });
};

// Albums hooks
export const useAlbums = (config?: JsonPlaceholderQueryConfig) => {
  return useQuery({
    queryKey: ['jsonplaceholder', 'albums'],
    queryFn: () => jsonPlaceholderService.getAlbums().then(res => res.data as Album[]),
    gcTime: config?.gcTime,
    staleTime: config?.staleTime,
    refetchOnWindowFocus: config?.refetchOnWindowFocus,
    enabled: config?.enabled,
  });
};

export const useAlbum = (id: number, config?: JsonPlaceholderQueryConfig) => {
  return useQuery({
    queryKey: ['jsonplaceholder', 'album', id],
    queryFn: () => jsonPlaceholderService.getAlbum(id).then(res => res.data as Album),
    gcTime: config?.gcTime,
    staleTime: config?.staleTime,
    refetchOnWindowFocus: config?.refetchOnWindowFocus,
    enabled: config?.enabled && !!id,
  });
};

export const useAlbumPhotos = (albumId: number, config?: JsonPlaceholderQueryConfig) => {
  return useQuery({
    queryKey: ['jsonplaceholder', 'album', albumId, 'photos'],
    queryFn: () => jsonPlaceholderService.getAlbumPhotos(albumId).then(res => res.data as Photo[]),
    gcTime: config?.gcTime,
    staleTime: config?.staleTime,
    refetchOnWindowFocus: config?.refetchOnWindowFocus,
    enabled: config?.enabled && !!albumId,
  });
};

// Photos hooks
export const usePhotos = (config?: JsonPlaceholderQueryConfig) => {
  return useQuery({
    queryKey: ['jsonplaceholder', 'photos'],
    queryFn: () => jsonPlaceholderService.getPhotos().then(res => res.data as Photo[]),
    gcTime: config?.gcTime,
    staleTime: config?.staleTime,
    refetchOnWindowFocus: config?.refetchOnWindowFocus,
    enabled: config?.enabled,
  });
};

// Todos hooks
export const useTodos = (config?: JsonPlaceholderQueryConfig) => {
  return useQuery({
    queryKey: ['jsonplaceholder', 'todos'],
    queryFn: () => jsonPlaceholderService.getTodos().then(res => res.data as Todo[]),
    gcTime: config?.gcTime,
    staleTime: config?.staleTime,
    refetchOnWindowFocus: config?.refetchOnWindowFocus,
    enabled: config?.enabled,
  });
};

export const useTodo = (id: number, config?: JsonPlaceholderQueryConfig) => {
  return useQuery({
    queryKey: ['jsonplaceholder', 'todo', id],
    queryFn: () => jsonPlaceholderService.getTodo(id).then(res => res.data as Todo),
    gcTime: config?.gcTime,
    staleTime: config?.staleTime,
    refetchOnWindowFocus: config?.refetchOnWindowFocus,
    enabled: config?.enabled && !!id,
  });
};

export const useUserTodos = (userId: number, config?: JsonPlaceholderQueryConfig) => {
  return useQuery({
    queryKey: ['jsonplaceholder', 'user', userId, 'todos'],
    queryFn: () => jsonPlaceholderService.getUserTodos(userId).then(res => res.data as Todo[]),
    gcTime: config?.gcTime,
    staleTime: config?.staleTime,
    refetchOnWindowFocus: config?.refetchOnWindowFocus,
    enabled: config?.enabled && !!userId,
  });
};

// Users hooks
export const useJsonPlaceholderUsers = (config?: JsonPlaceholderQueryConfig) => {
  return useQuery({
    queryKey: ['jsonplaceholder', 'users'],
    queryFn: () => jsonPlaceholderService.getUsers().then(res => res.data as JsonPlaceholderUser[]),
    gcTime: config?.gcTime,
    staleTime: config?.staleTime,
    refetchOnWindowFocus: config?.refetchOnWindowFocus,
    enabled: config?.enabled,
  });
};

export const useJsonPlaceholderUser = (id: number, config?: JsonPlaceholderQueryConfig) => {
  return useQuery({
    queryKey: ['jsonplaceholder', 'user', id],
    queryFn: () => jsonPlaceholderService.getUser(id).then(res => res.data as JsonPlaceholderUser),
    gcTime: config?.gcTime,
    staleTime: config?.staleTime,
    refetchOnWindowFocus: config?.refetchOnWindowFocus,
    enabled: config?.enabled && !!id,
  });
};

export const useUserPosts = (userId: number, config?: JsonPlaceholderQueryConfig) => {
  return useQuery({
    queryKey: ['jsonplaceholder', 'user', userId, 'posts'],
    queryFn: () => jsonPlaceholderService.getUserPosts(userId).then(res => res.data as Post[]),
    gcTime: config?.gcTime,
    staleTime: config?.staleTime,
    refetchOnWindowFocus: config?.refetchOnWindowFocus,
    enabled: config?.enabled && !!userId,
  });
};

export const useUserAlbums = (userId: number, config?: JsonPlaceholderQueryConfig) => {
  return useQuery({
    queryKey: ['jsonplaceholder', 'user', userId, 'albums'],
    queryFn: () => jsonPlaceholderService.getUserAlbums(userId).then(res => res.data as Album[]),
    gcTime: config?.gcTime,
    staleTime: config?.staleTime,
    refetchOnWindowFocus: config?.refetchOnWindowFocus,
    enabled: config?.enabled && !!userId,
  });
};

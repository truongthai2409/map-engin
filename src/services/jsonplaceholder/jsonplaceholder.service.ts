import { createAxiosInstance } from '@/lib/axios';

const NEXT_JSONPLACEHOLDER_BASE_URL = 'https://jsonplaceholder.typicode.com';

// Tạo axios instance riêng cho JSONPlaceholder
const jsonPlaceholderClient = createAxiosInstance(NEXT_JSONPLACEHOLDER_BASE_URL);

export const jsonPlaceholderService = {
  // Posts
  getPosts: () => jsonPlaceholderClient.get('/posts'),
  getPost: (id: number) => jsonPlaceholderClient.get(`/posts/${id}`),
  getPostComments: (postId: number) => jsonPlaceholderClient.get(`/posts/${postId}/comments`),
  
  // Comments
  getComments: () => jsonPlaceholderClient.get('/comments'),
  getComment: (id: number) => jsonPlaceholderClient.get(`/comments/${id}`),
  
  // Albums
  getAlbums: () => jsonPlaceholderClient.get('/albums'),
  getAlbum: (id: number) => jsonPlaceholderClient.get(`/albums/${id}`),
  getAlbumPhotos: (albumId: number) => jsonPlaceholderClient.get(`/albums/${albumId}/photos`),
  
  // Photos
  getPhotos: () => jsonPlaceholderClient.get('/photos'),
  getPhoto: (id: number) => jsonPlaceholderClient.get(`/photos/${id}`),
  
  // Todos
  getTodos: () => jsonPlaceholderClient.get('/todos'),
  getTodo: (id: number) => jsonPlaceholderClient.get(`/todos/${id}`),
  getUserTodos: (userId: number) => jsonPlaceholderClient.get(`/users/${userId}/todos`),
  
  // Users
  getUsers: () => jsonPlaceholderClient.get('/users'),
  getUser: (id: number) => jsonPlaceholderClient.get(`/users/${id}`),
  getUserPosts: (userId: number) => jsonPlaceholderClient.get(`/users/${userId}/posts`),
  getUserAlbums: (userId: number) => jsonPlaceholderClient.get(`/users/${userId}/albums`),
};

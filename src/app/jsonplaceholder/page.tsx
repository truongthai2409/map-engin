'use client';

import { useState } from 'react';
import {
  usePosts,
  useJsonPlaceholderUsers,
  useTodos,
  useAlbums,
  usePost,
  useUserPosts,
} from '@/hooks/useJsonPlaceholder';

export default function JsonPlaceholderPage() {
  const [selectedUserId, setSelectedUserId] = useState<number>(1);
  const [selectedPostId, setSelectedPostId] = useState<number>(1);

  // Ví dụ 1: Posts với cache 5 phút
  const {
    data: posts,
    isLoading: postsLoading,
    error: postsError,
  } = usePosts({
    gcTime: 1000 * 60 * 5, // 5 minutes cache
    staleTime: 1000 * 60 * 2, // 2 minutes stale time
  });

  // Ví dụ 2: Users với cache 10 phút
  const {
    data: users,
    isLoading: usersLoading,
    error: usersError,
  } = useJsonPlaceholderUsers({
    gcTime: 1000 * 60 * 10, // 10 minutes cache
    staleTime: 1000 * 60 * 5, // 5 minutes stale time
  });

  // Ví dụ 3: Todos không cache (real-time)
  const {
    data: todos,
    isLoading: todosLoading,
    error: todosError,
  } = useTodos({
    gcTime: 0, // No cache
    staleTime: 0, // Always stale
    refetchOnWindowFocus: true,
  });

  // Ví dụ 4: Albums với cache ngắn (30 giây)
  const {
    data: albums,
    isLoading: albumsLoading,
    error: albumsError,
  } = useAlbums({
    gcTime: 1000 * 30, 
    staleTime: 1000 * 10,
  });

  // Ví dụ 5: Single Post với cache 2 phút
  const {
    data: singlePost,
    isLoading: singlePostLoading,
  } = usePost(selectedPostId, {
    gcTime: 1000 * 60 * 2, // 2 minutes cache
    staleTime: 1000 * 30, // 30 seconds stale time
  });

  // Ví dụ 6: User Posts với conditional query
  const {
    data: userPosts,
    isLoading: userPostsLoading,
  } = useUserPosts(selectedUserId, {
    gcTime: 1000 * 60 * 3, // 3 minutes cache
    staleTime: 1000 * 60, // 1 minute stale time
    enabled: !!selectedUserId,
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">
        JSONPlaceholder Demo - Custom Cache Configuration
      </h1>
      
      <div className="mb-8 p-4 bg-blue-50 rounded-lg">
        <h2 className="text-lg font-semibold mb-2">Cache Configuration Examples:</h2>
        <ul className="text-sm text-gray-700 space-y-1">
          <li>📝 <strong>Posts:</strong> gcTime 5 phút, Stale 2 phút</li>
          <li>👥 <strong>Users:</strong> gcTime 10 phút, Stale 5 phút</li>
          <li>✅ <strong>Todos:</strong> Không cache, Real-time</li>
          <li>📚 <strong>Albums:</strong> gcTime 30 giây, Stale 10 giây</li>
          <li>📄 <strong>Single Post:</strong> gcTime 2 phút, Stale 30 giây</li>
          <li>📝 <strong>User Posts:</strong> gcTime 3 phút, Stale 1 phút, Conditional</li>
        </ul>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Posts Section */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">
            Posts (gcTime: 5min, Stale: 2min)
          </h2>
          {postsLoading && <p className="text-blue-600">Loading posts...</p>}
          {postsError && <p className="text-red-600">Error loading posts</p>}
          {posts && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {posts.slice(0, 5).map((post) => (
                <div key={post.id} className="p-3 bg-gray-50 rounded">
                  <h3 className="font-medium text-sm">{post.title}</h3>
                  <p className="text-xs text-gray-600 mt-1">User ID: {post.userId}</p>
                </div>
              ))}
              <p className="text-xs text-gray-500">Showing 5 of {posts.length} posts</p>
            </div>
          )}
        </div>

        {/* Users Section */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">
            Users (gcTime: 10min, Stale: 5min)
          </h2>
          {usersLoading && <p className="text-blue-600">Loading users...</p>}
          {usersError && <p className="text-red-600">Error loading users</p>}
          {users && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {users.map((user) => (
                <div
                  key={user.id}
                  className={`p-3 rounded cursor-pointer transition-colors ${
                    selectedUserId === user.id
                      ? 'bg-blue-100 border border-blue-300'
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                  onClick={() => setSelectedUserId(user.id)}
                >
                  <h3 className="font-medium text-sm">{user.name}</h3>
                  <p className="text-xs text-gray-600">{user.email}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Todos Section */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">
            Todos (No Cache - Real-time)
          </h2>
          {todosLoading && <p className="text-blue-600">Loading todos...</p>}
          {todosError && <p className="text-red-600">Error loading todos</p>}
          {todos && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {todos.slice(0, 10).map((todo) => (
                <div key={todo.id} className="flex items-center p-2 bg-gray-50 rounded">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    readOnly
                    className="mr-2"
                  />
                  <span className={`text-sm ${todo.completed ? 'line-through text-gray-500' : ''}`}>
                    {todo.title}
                  </span>
                </div>
              ))}
              <p className="text-xs text-gray-500">Showing 10 of {todos.length} todos</p>
            </div>
          )}
        </div>

        {/* Albums Section */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">
            Albums (gcTime: 30s, Stale: 10s)
          </h2>
          {albumsLoading && <p className="text-blue-600">Loading albums...</p>}
          {albumsError && <p className="text-red-600">Error loading albums</p>}
          {albums && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {albums.slice(0, 8).map((album) => (
                <div key={album.id} className="p-3 bg-gray-50 rounded">
                  <h3 className="font-medium text-sm">{album.title}</h3>
                  <p className="text-xs text-gray-600">User ID: {album.userId}</p>
                </div>
              ))}
              <p className="text-xs text-gray-500">Showing 8 of {albums.length} albums</p>
            </div>
          )}
        </div>
      </div>

      {/* Single Post & User Posts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">
            Single Post (gcTime: 2min, Stale: 30s)
          </h2>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Post ID:
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={selectedPostId}
              onChange={(e) => setSelectedPostId(Number(e.target.value))}
              className="border border-gray-300 rounded px-3 py-2 w-24"
            />
          </div>
          {singlePostLoading && <p className="text-blue-600">Loading post...</p>}
          {singlePost && (
            <div className="p-4 bg-gray-50 rounded">
              <h3 className="font-medium mb-2">{singlePost.title}</h3>
              <p className="text-sm text-gray-700 mb-2">{singlePost.body}</p>
              <p className="text-xs text-gray-500">User ID: {singlePost.userId}</p>
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">
            User Posts (gcTime: 3min, Stale: 1min)
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Selected User ID: {selectedUserId}
          </p>
          {userPostsLoading && <p className="text-blue-600">Loading user posts...</p>}
          {userPosts && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {userPosts.map((post) => (
                <div key={post.id} className="p-3 bg-gray-50 rounded">
                  <h3 className="font-medium text-sm">{post.title}</h3>
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">{post.body}</p>
                </div>
              ))}
              <p className="text-xs text-gray-500">
                {userPosts.length} posts by this user
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Cache Information */}
      <div className="mt-8 p-4 bg-yellow-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">🔧 Cache Configuration Info:</h3>
        <div className="text-sm text-gray-700 space-y-1">
          <p><strong>gcTime:</strong> Thời gian data được giữ trong cache sau khi component unmount (đổi tên từ cacheTime trong v5)</p>
          <p><strong>staleTime:</strong> Thời gian data được coi là "fresh" trước khi cần refetch</p>
          <p><strong>refetchOnWindowFocus:</strong> Có refetch khi window được focus lại không</p>
          <p><strong>enabled:</strong> Có thực hiện query hay không (conditional query)</p>
        </div>
      </div>
    </div>
  );
}

"use client"

import { useSession, signOut } from "next-auth/react"
import Link from "next/link"

export default function AuthStatus() {
  const { data: session, status } = useSession()

  if (status === "loading") {
    return <div className="p-4">Đang tải...</div>
  }

  if (session) {
    return (
      <div className="bg-white shadow-md rounded-lg p-6 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Chào mừng, {session.user?.name || session.user?.email}!
            </h2>
            <p className="text-gray-600">Bạn đã đăng nhập thành công.</p>
          </div>
          <div className="flex items-center space-x-3">
            <Link
              href="/maps"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline flex items-center space-x-2"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 13l-6-3m6 3V4" />
              </svg>
              <span>Maps</span>
            </Link>
            <Link
              href="/dashboard"
              className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            >
              Dashboard
            </Link>
            <button
              onClick={() => signOut()}
              className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white shadow-md rounded-lg p-6 mb-4">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Bạn chưa đăng nhập
        </h2>
        <div className="space-x-4">
          <Link
            href="/auth/signin"
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Đăng nhập
          </Link>
          <Link
            href="/auth/signup"
            className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Đăng ký
          </Link>
        </div>
      </div>
    </div>
  )
}

'use client'

import LoginForm from '@/components/auth/LoginForm'
import RegisterForm from '@/components/auth/RegisterForm'
import { useState } from 'react'

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-4 py-12">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-72 h-72 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-pink-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Content */}
      <div className="relative w-full max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Left side - Branding */}
          <div className="text-center lg:text-left">
            <div className="mb-8">
              <h1 className="text-2xl lg:text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
                E-Learning
              </h1>
              <p className="text-xl text-gray-600">
                Nền tảng học tập trực tuyến hiện đại cho mọi người
              </p>
            </div>

            <div className="space-y-6 hidden lg:block">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10.5 1.5H5.75A2.25 2.25 0 003.5 3.75v12.5A2.25 2.25 0 005.75 18.5h8.5a2.25 2.25 0 002.25-2.25V6.5m-12-5v3.5m9-3.5v3.5" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Khóa học chất lượng cao</h3>
                  <p className="text-gray-600 text-sm">Được dạy bởi các chuyên gia hàng đầu</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Học theo tốc độ của bạn</h3>
                  <p className="text-gray-600 text-sm">Hoàn thành bài học bất kỳ lúc nào</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-pink-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v4h8v-4zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Cộng đồng học tập</h3>
                  <p className="text-gray-600 text-sm">Kết nối với những học viên khác</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right side - Auth Forms */}
          <div>
            <div className="bg-white rounded-2xl shadow-2xl p-8 lg:p-10">
              {/* Tab Navigation */}
              <div className="flex gap-4 mb-8 border-b border-gray-200">
                <button
                  onClick={() => setIsLogin(true)}
                  className={`pb-3 px-2 font-semibold text-sm transition ${
                    isLogin
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Đăng nhập
                </button>
                <button
                  onClick={() => setIsLogin(false)}
                  className={`pb-3 px-2 font-semibold text-sm transition ${
                    !isLogin
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Đăng ký
                </button>
              </div>

              {/* Forms Container */}
              <div className="relative overflow-hidden">
                {isLogin ? (
                  <div className="transition-opacity duration-300">
                    <LoginForm />
                  </div>
                ) : (
                  <div className="transition-opacity duration-300">
                    <RegisterForm />
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="text-center mt-6 text-sm text-gray-600">
              <p>
                Bằng cách tiếp tục, bạn đồng ý với{' '}
                <a href="#" className="text-blue-600 hover:underline">
                  Điều khoản dịch vụ
                </a>
                {' '}và{' '}
                <a href="#" className="text-blue-600 hover:underline">
                  Chính sách bảo mật
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

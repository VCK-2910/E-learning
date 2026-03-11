'use client'

import { FormEvent, useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function RegisterForm() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [accountType, setAccountType] = useState<'STUDENT' | 'INSTRUCTOR'>('STUDENT')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const safeFullName = fullName.trim()
    const safeEmail = email.trim().toLowerCase()

    if (!safeFullName || !safeEmail || !password || !confirmPassword) {
      setError('Vui long nhap day du thong tin')
      return
    }

    if (password !== confirmPassword) {
      setError('Mật khẩu không khớp')
      return
    }

    if (password.length < 8) {
      setError('Mật khẩu phải ít nhất 8 ký tự')
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: safeFullName,
          email: safeEmail,
          password,
          role: accountType,
        }),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        setError(data?.message || 'Đăng ký thất bại')
        // Giữ lại họ tên/vai trò, reset phần nhạy cảm để nhập lại nhanh.
        setPassword('')
        setConfirmPassword('')
        return
      }

      // Auto-login after successful registration
      const loginResult = await signIn('credentials', {
        email: safeEmail,
        password,
        redirect: false,
      })

      if (loginResult?.error) {
        setError('Đăng ký thành công! Vui lòng đăng nhập')
        router.push('/auth/login')
      } else if (loginResult?.ok) {
        // Wait for session to be established, then get role from session
        await new Promise(resolve => setTimeout(resolve, 500))
          window.location.href = '/'
        
      } else {
        setError('Dang ky thanh cong, vui long dang nhap lai')
      }
    } catch (err) {
      setError('Có lỗi xảy ra, vui lòng thử lại')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">Đăng ký</h2>
        <p className="mt-1 text-sm text-gray-500">Tạo tài khoản mới trên nền tảng E-learning</p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="register-fullname">
            Họ và tên
          </label>
          <input
            id="register-fullname"
            type="text"
            value={fullName}
            onChange={(event) => {
              setFullName(event.target.value)
              if (error) setError('')
            }}
            placeholder="Nguyễn Văn A"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            required
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="register-role">
            Vai trò
          </label>
          <select
            id="register-role"
            value={accountType}
            onChange={(event) => {
              setAccountType(event.target.value as 'STUDENT' | 'INSTRUCTOR')
              if (error) setError('')
            }}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            disabled={isLoading}
          >
            <option value="STUDENT">Student</option>
            <option value="INSTRUCTOR">Instructor</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="register-email">
            Email
          </label>
          <input
            id="register-email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              if (error) setError('')
            }}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            required
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="register-password">
            Mật khẩu
          </label>
          <input
            id="register-password"
            type="password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              if (error) setError('')
            }}
            placeholder="Tối thiểu 8 ký tự"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            minLength={8}
            required
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="register-confirm">
            Xác nhận mật khẩu
          </label>
          <input
            id="register-confirm"
            type="password"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value)
              if (error) setError('')
            }}
            placeholder="Nhập lại mật khẩu"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            minLength={8}
            required
            disabled={isLoading}
          />
        </div>

        <div className="grid gap-3">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:opacity-50"
          >
            {isLoading ? 'Đang xử lý...' : 'Đăng ký'}
          </button>
        </div>
      </form>
    </section>
  )
}

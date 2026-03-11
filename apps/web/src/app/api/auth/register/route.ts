import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3001/api/v1'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const fullName = (body.fullName || body.full_name || '').trim()
    const email = (body.email || '').trim().toLowerCase()
    const password = body.password || ''
    const role = body.role || 'LEARNER'

    console.log('📝 Registration request:', { fullName, email, role, passwordLength: password?.length })
    console.log('🔗 API_BASE_URL:', API_BASE_URL)

    if (!fullName || !email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: 'Missing required fields',
          data: null,
          errors: [{ field: 'full_name|email|password', code: 'REQUIRED' }],
        },
        { status: 400 },
      )
    }

    // Call backend API to register
    console.log('🚀 Calling backend:', `${API_BASE_URL}/auth/register`)
    const response = await axios.post(`${API_BASE_URL}/auth/register`, {
      fullName,
      email,
      password,
      role,
    })
    console.log('✅ Backend response:', response.status, response.data)

    return NextResponse.json(response.data)
  } catch (error) {
    console.error('Registration error:', error)
    if (axios.isAxiosError(error)) {
      console.error('Axios error response:', error.response?.data)
      console.error('Axios error status:', error.response?.status)
      console.error('Axios error message:', error.message)
      return NextResponse.json(
        {
          success: false,
          message: error.response?.data?.message || 'Registration failed',
          data: null,
          errors: error.response?.data?.errors || null,
        },
        { status: error.response?.status || 400 },
      )
    }

    return NextResponse.json(
      {
        success: false,
        message: 'An error occurred during registration',
        data: null,
        errors: null,
      },
      { status: 500 },
    )
  }
}

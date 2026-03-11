import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3001/api/v1'

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')

    if (!authHeader) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized', data: null, errors: null },
        { status: 401 }
      )
    }

    const response = await axios.get(`${API_BASE_URL}/users/profile`, {
      headers: {
        Authorization: authHeader,
      },
    })

    return NextResponse.json(response.data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(
        {
          success: false,
          message: error.response?.data?.message || 'Failed to get profile',
          data: null,
          errors: error.response?.data?.errors || null,
        },
        { status: error.response?.status || 500 }
      )
    }

    return NextResponse.json(
      { success: false, message: 'An error occurred', data: null, errors: null },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')

    if (!authHeader) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized', data: null, errors: null },
        { status: 401 }
      )
    }

    const body = await request.json()

    const response = await axios.put(`${API_BASE_URL}/users/profile`, body, {
      headers: {
        Authorization: authHeader,
      },
    })

    return NextResponse.json(response.data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(
        {
          success: false,
          message: error.response?.data?.message || 'Failed to update profile',
          data: null,
          errors: error.response?.data?.errors || null,
        },
        { status: error.response?.status || 500 }
      )
    }

    return NextResponse.json(
      { success: false, message: 'An error occurred', data: null, errors: null },
      { status: 500 }
    )
  }
}

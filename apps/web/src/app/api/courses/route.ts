import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3001/api/v1'

export async function GET(request: NextRequest) {
  try {
    const queryString = request.nextUrl.searchParams.toString()
    const url = queryString ? `${API_BASE_URL}/courses/public?${queryString}` : `${API_BASE_URL}/courses/public`

    const response = await axios.get(url)
    return NextResponse.json(response.data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(
        {
          success: false,
          message: error.response?.data?.message || 'Failed to fetch courses',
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

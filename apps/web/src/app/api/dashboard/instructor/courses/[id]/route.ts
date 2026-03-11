import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3001/api/v1'

type RouteContext = {
  params: {
    id: string
  }
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized', data: null, errors: null },
        { status: 401 }
      )
    }

    const response = await axios.get(`${API_BASE_URL}/instructor/courses/${context.params.id}`, {
      headers: { Authorization: authHeader },
    })

    return NextResponse.json(response.data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(
        {
          success: false,
          message: error.response?.data?.message || 'Failed to fetch course detail',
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

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized', data: null, errors: null },
        { status: 401 }
      )
    }

    const body = await request.json()

    const response = await axios.put(
      `${API_BASE_URL}/instructor/courses/${context.params.id}`,
      {
        title: body?.title,
        description: body?.description,
        price: body?.price !== undefined ? Number(body.price) : undefined,
        thumbnail_url: body?.thumbnail_url,
      },
      {
        headers: { Authorization: authHeader },
      }
    )

    return NextResponse.json(response.data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(
        {
          success: false,
          message: error.response?.data?.message || 'Failed to update course',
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

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized', data: null, errors: null },
        { status: 401 }
      )
    }

    const response = await axios.delete(`${API_BASE_URL}/instructor/courses/${context.params.id}`, {
      headers: { Authorization: authHeader },
    })

    return NextResponse.json(response.data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(
        {
          success: false,
          message: error.response?.data?.message || 'Failed to delete course',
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

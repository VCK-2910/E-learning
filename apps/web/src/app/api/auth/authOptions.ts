import { type NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3001/api/v1'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Email',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'you@example.com' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required')
        }

        try {
          const response = await axios.post(`${API_BASE_URL}/auth/login`, {
            email: credentials.email,
            password: credentials.password,
          })

          const { data } = response

          if (data?.success && data?.data?.token) {
            return {
              id: data.data.user_info.id,
              email: data.data.user_info.email || credentials.email,
              name: data.data.user_info.full_name || credentials.email,
              role: data.data.user_info.role || 'LEARNER',
              token: data.data.token,
            }
          }

          throw new Error(data?.message || 'Invalid credentials')
        } catch (error) {
          if (axios.isAxiosError(error)) {
            throw new Error(error.response?.data?.message || 'Authentication failed')
          }
          throw new Error('Authentication failed')
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.email = user.email
        token.role = (user as any).role || 'LEARNER'
        token.accessToken = (user as any).token
      }
      return token
    },

    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id as string
        (session.user as any).role = token.role as string
        ;(session.user as any).accessToken = token.accessToken
      }
      return session
    },
  },

  pages: {
    signIn: '/auth/login',
    error: '/auth/error',
  },

  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },

  jwt: {
    secret: process.env.NEXTAUTH_SECRET || 'your-secret-key-change-in-production',
  },

  secret: process.env.NEXTAUTH_SECRET || 'your-secret-key-change-in-production',
}

import { NextAuthOptions } from 'next-auth'
import { MongoDBAdapter } from '@auth/mongodb-adapter'
import type { Adapter } from 'next-auth/adapters'
import GoogleProvider from 'next-auth/providers/google'
import GitHubProvider from 'next-auth/providers/github'
import CredentialsProvider from 'next-auth/providers/credentials'
import { MongoClient } from 'mongodb'
import bcrypt from 'bcryptjs'
import connectDB from './db'
import User from '@/models/User'

const client = new MongoClient(process.env.MONGODB_URI!)
const clientPromise = Promise.resolve(client)

export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise) as Adapter,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        try {
          await connectDB()

          const user = await User.findOne({
            email: credentials.email.toLowerCase()
          }).select('+password')

          if (!user) {
            return null
          }

          // For OAuth users, password might not exist
          if (!user.password) {
            return null
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          )

          if (!isPasswordValid) {
            return null
          }

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.displayName,
            image: user.avatar,
            role: user.role
          }
        } catch (error) {
          console.error('Auth error:', error)
          return null
        }
      }
    })
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.role = user.role
        token.id = user.id
      }

      // Handle OAuth sign-in
      if (account && user) {
        try {
          await connectDB()

          const existingUser = await User.findOne({ email: user.email })

          if (!existingUser) {
            // Create new user for OAuth
            const newUser = new User({
              email: user.email,
              username: user.email?.split('@')[0] || 'user',
              displayName: user.name || user.email?.split('@')[0] || 'User',
              avatar: user.image,
              role: 'user'
            })

            await newUser.save()
            token.role = 'user'
            token.id = newUser._id.toString()
          } else {
            token.role = existingUser.role
            token.id = existingUser._id.toString()
          }
        } catch (error) {
          console.error('JWT callback error:', error)
        }
      }

      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.role = token.role as string
      }
      return session
    },
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google' || account?.provider === 'github') {
        try {
          await connectDB()

          const existingUser = await User.findOne({ email: user.email })

          if (!existingUser) {
            // Create username from email or profile
            let username = user.email?.split('@')[0] || 'user'

            // Ensure username is unique
            const existingUsername = await User.findOne({ username })
            if (existingUsername) {
              username = `${username}_${Date.now()}`
            }

            const newUser = new User({
              email: user.email,
              username,
              displayName: user.name || username,
              avatar: user.image,
              role: 'user'
            })

            await newUser.save()
          }

          return true
        } catch (error) {
          console.error('Sign in error:', error)
          return false
        }
      }

      return true
    }
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error'
  },
  secret: process.env.NEXTAUTH_SECRET,
}

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      image?: string
      role: string
    }
  }

  interface User {
    role: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: string
    id: string
  }
}
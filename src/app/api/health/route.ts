import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/db'

export async function GET() {
  try {
    await connectDB()
    
    return NextResponse.json({
      success: true,
      data: {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        database: 'connected'
      }
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: {
        code: 'DATABASE_ERROR',
        message: 'Database connection failed'
      }
    }, { status: 500 })
  }
}
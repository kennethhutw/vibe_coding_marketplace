import { NextRequest } from 'next/server'
import connectDB from '@/lib/db'
import { App } from '@/models'
import { withErrorHandler, withAuth, createSuccessResponse } from '@/lib/api-handler'
import { validateSchema, AppUpdateSchema } from '@/lib/validations'
import { NotFoundError } from '@/lib/errors'

// GET /api/apps/[id] - Get single app
export const GET = withErrorHandler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  await connectDB()

  const app = await App.findById((await params).id)
    .populate('creator', 'username displayName avatar stats.rating')
    .lean();


  if (!app) {
    throw new NotFoundError('App not found')
  }

  return createSuccessResponse({ app })
})

// PUT /api/apps/[id] - Update app (requires authentication and ownership)
export const PUT = withAuth(async (req: NextRequest, { params }: { params: { id: string } }) => {
  await connectDB()

  const body = await req.json()
  const user = (req as any).user

  // Find the app and check ownership
  const app = await App.findById((await params).id)

  console.log("app ================", app);

  if (!app) {
    throw new NotFoundError('App not found')
  }

  // Check if user owns the app or is admin
  if (app.creator.toString() !== user.id && user.role !== 'admin') {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  // Validate update data (partial validation for drafts)
  const validatedData = validateSchema(AppUpdateSchema, body)

  // Update the app
  Object.assign(app, validatedData)
  app.updatedAt = new Date()

  await app.save()

  // Populate creator info for response
  await app.populate('creator', 'username displayName avatar')

  return createSuccessResponse({ app })
})

// DELETE /api/apps/[id] - Delete app (requires authentication and ownership)
export const DELETE = withAuth(async (req: NextRequest, { params }: { params: { id: string } }) => {
  await connectDB()

  const user = (req as any).user

  // Find the app and check ownership
  const app = await App.findById(params.id)

  if (!app) {
    throw new NotFoundError('App not found')
  }

  // Check if user owns the app or is admin
  if (app.creator.toString() !== user.id && user.role !== 'admin') {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  await App.findByIdAndDelete(params.id)

  return createSuccessResponse({ message: 'App deleted successfully' })
})
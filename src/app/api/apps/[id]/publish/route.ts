import { NextRequest } from 'next/server'
import connectDB from '@/lib/db'
import { App } from '@/models'
import { withErrorHandler, withAuth, createSuccessResponse } from '@/lib/api-handler'
import { validateSchema, AppCreateSchema } from '@/lib/validations'
import { NotFoundError, ValidationError } from '@/lib/errors'

// POST /api/apps/[id]/publish - Publish app (requires authentication and ownership)
export const POST = withAuth(async (req: NextRequest, { params }: { params: { id: string } }) => {
  await connectDB()

  const user = (req as any).user

  // Find the app and check ownership
  const app = await App.findById((await params).id)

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
  console.log("Validating =================")
  console.log("app =================", app)
  console.log("app.toObject( =================", app.toObject())
  // Validate app data against full schema before publishing
  try {
    validateSchema(AppCreateSchema, app.toObject())
  } catch (error) {
    throw new ValidationError(`Cannot publish app: ${error instanceof Error ? error.message : 'Validation failed'}`)
  }

  console.log("publishing =================")

  // Update app status to published
  app.status = 'published'
  app.publishedAt = new Date()
  app.updatedAt = new Date()

  await app.save()

  // Populate creator info for response
  await app.populate('creator', 'username displayName avatar')

  return createSuccessResponse({
    app,
    message: 'App published successfully'
  })
})
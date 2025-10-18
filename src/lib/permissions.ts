import { getServerSession } from 'next-auth'
import { authOptions } from './auth'
import { NextRequest } from 'next/server'

export type UserRole = 'user' | 'creator' | 'admin'

export interface Permission {
  resource: string
  action: string
}

// Define permissions for each role
export const rolePermissions: Record<UserRole, Permission[]> = {
  user: [
    { resource: 'app', action: 'view' },
    { resource: 'app', action: 'review' },
    { resource: 'auction', action: 'view' },
    { resource: 'auction', action: 'bid' },
    { resource: 'profile', action: 'view' },
    { resource: 'profile', action: 'edit_own' },
    { resource: 'investment', action: 'create' },
    { resource: 'wishlist', action: 'create' },
    { resource: 'wishlist', action: 'vote' }
  ],
  creator: [
    // Inherit all user permissions
    ...rolePermissions?.user || [],
    { resource: 'app', action: 'create' },
    { resource: 'app', action: 'edit_own' },
    { resource: 'app', action: 'delete_own' },
    { resource: 'auction', action: 'create' },
    { resource: 'auction', action: 'edit_own' },
    { resource: 'auction', action: 'cancel_own' },
    { resource: 'portfolio', action: 'manage' },
    { resource: 'wishlist', action: 'propose' }
  ],
  admin: [
    // Inherit all creator permissions
    ...rolePermissions?.creator || [],
    { resource: 'app', action: 'edit_any' },
    { resource: 'app', action: 'delete_any' },
    { resource: 'app', action: 'moderate' },
    { resource: 'auction', action: 'moderate' },
    { resource: 'user', action: 'manage' },
    { resource: 'user', action: 'ban' },
    { resource: 'analytics', action: 'view' },
    { resource: 'system', action: 'configure' }
  ]
}

// Initialize user permissions after roles are defined
if (!rolePermissions.user) {
  rolePermissions.user = [
    { resource: 'app', action: 'view' },
    { resource: 'app', action: 'review' },
    { resource: 'auction', action: 'view' },
    { resource: 'auction', action: 'bid' },
    { resource: 'profile', action: 'view' },
    { resource: 'profile', action: 'edit_own' },
    { resource: 'investment', action: 'create' },
    { resource: 'wishlist', action: 'create' },
    { resource: 'wishlist', action: 'vote' }
  ]
}

if (!rolePermissions.creator) {
  rolePermissions.creator = [
    ...rolePermissions.user,
    { resource: 'app', action: 'create' },
    { resource: 'app', action: 'edit_own' },
    { resource: 'app', action: 'delete_own' },
    { resource: 'auction', action: 'create' },
    { resource: 'auction', action: 'edit_own' },
    { resource: 'auction', action: 'cancel_own' },
    { resource: 'portfolio', action: 'manage' },
    { resource: 'wishlist', action: 'propose' }
  ]
}

if (!rolePermissions.admin) {
  rolePermissions.admin = [
    ...rolePermissions.creator,
    { resource: 'app', action: 'edit_any' },
    { resource: 'app', action: 'delete_any' },
    { resource: 'app', action: 'moderate' },
    { resource: 'auction', action: 'moderate' },
    { resource: 'user', action: 'manage' },
    { resource: 'user', action: 'ban' },
    { resource: 'analytics', action: 'view' },
    { resource: 'system', action: 'configure' }
  ]
}

export function hasPermission(
  userRole: UserRole,
  resource: string,
  action: string
): boolean {
  const permissions = rolePermissions[userRole] || []
  return permissions.some(
    permission => permission.resource === resource && permission.action === action
  )
}

export function requireRole(allowedRoles: UserRole[]) {
  return async (request: NextRequest) => {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return { error: 'Authentication required', status: 401 }
    }

    const userRole = session.user.role as UserRole
    
    if (!allowedRoles.includes(userRole)) {
      return { error: 'Insufficient permissions', status: 403 }
    }

    return { user: session.user, role: userRole }
  }
}

export function requirePermission(resource: string, action: string) {
  return async (request: NextRequest) => {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return { error: 'Authentication required', status: 401 }
    }

    const userRole = session.user.role as UserRole
    
    if (!hasPermission(userRole, resource, action)) {
      return { error: 'Insufficient permissions', status: 403 }
    }

    return { user: session.user, role: userRole }
  }
}

// Helper function to check if user can perform action on their own resource
export function canEditOwn(
  userRole: UserRole,
  resource: string,
  ownerId: string,
  currentUserId: string
): boolean {
  // Admin can edit anything
  if (hasPermission(userRole, resource, 'edit_any')) {
    return true
  }

  // User can edit their own resources if they have edit_own permission
  if (ownerId === currentUserId && hasPermission(userRole, resource, 'edit_own')) {
    return true
  }

  return false
}

// Middleware wrapper for API routes
export function withAuth(handler: Function, options?: {
  roles?: UserRole[]
  permission?: { resource: string; action: string }
}) {
  return async (request: NextRequest, context?: any) => {
    try {
      const session = await getServerSession(authOptions)
      
      if (!session?.user) {
        return Response.json(
          { error: 'Authentication required' },
          { status: 401 }
        )
      }

      const userRole = session.user.role as UserRole

      // Check role requirements
      if (options?.roles && !options.roles.includes(userRole)) {
        return Response.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        )
      }

      // Check permission requirements
      if (options?.permission) {
        const { resource, action } = options.permission
        if (!hasPermission(userRole, resource, action)) {
          return Response.json(
            { error: 'Insufficient permissions' },
            { status: 403 }
          )
        }
      }

      // Add user info to request context
      const requestWithUser = Object.assign(request, {
        user: session.user,
        userRole
      })

      return handler(requestWithUser, context)
    } catch (error) {
      console.error('Auth middleware error:', error)
      return Response.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  }
}
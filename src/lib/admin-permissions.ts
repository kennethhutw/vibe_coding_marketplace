import { User } from '@/types'

export interface AdminPermission {
  action: string
  resource: string
  conditions?: Record<string, any>
}

export const ADMIN_PERMISSIONS = {
  // Content moderation
  MODERATE_CONTENT: 'moderate:content',
  APPROVE_APP: 'approve:app',
  REJECT_APP: 'reject:app',
  APPROVE_AUCTION: 'approve:auction',
  REJECT_AUCTION: 'reject:auction',
  
  // User management
  MANAGE_USERS: 'manage:users',
  SUSPEND_USER: 'suspend:user',
  BAN_USER: 'ban:user',
  PROMOTE_USER: 'promote:user',
  DEMOTE_USER: 'demote:user',
  
  // System settings
  MANAGE_SETTINGS: 'manage:settings',
  VIEW_SETTINGS: 'view:settings',
  UPDATE_SETTINGS: 'update:settings',
  DELETE_SETTINGS: 'delete:settings',
  
  // Analytics and reporting
  VIEW_ANALYTICS: 'view:analytics',
  EXPORT_DATA: 'export:data',
  
  // Dispute resolution
  RESOLVE_DISPUTES: 'resolve:disputes',
  MANAGE_TRANSACTIONS: 'manage:transactions',
  PROCESS_REFUNDS: 'process:refunds',
  
  // System administration
  VIEW_LOGS: 'view:logs',
  MANAGE_SYSTEM: 'manage:system'
} as const

export type AdminPermissionType = typeof ADMIN_PERMISSIONS[keyof typeof ADMIN_PERMISSIONS]

// Role-based permissions
export const ROLE_PERMISSIONS: Record<string, AdminPermissionType[]> = {
  admin: [
    ADMIN_PERMISSIONS.MODERATE_CONTENT,
    ADMIN_PERMISSIONS.APPROVE_APP,
    ADMIN_PERMISSIONS.REJECT_APP,
    ADMIN_PERMISSIONS.APPROVE_AUCTION,
    ADMIN_PERMISSIONS.REJECT_AUCTION,
    ADMIN_PERMISSIONS.MANAGE_USERS,
    ADMIN_PERMISSIONS.SUSPEND_USER,
    ADMIN_PERMISSIONS.BAN_USER,
    ADMIN_PERMISSIONS.PROMOTE_USER,
    ADMIN_PERMISSIONS.DEMOTE_USER,
    ADMIN_PERMISSIONS.MANAGE_SETTINGS,
    ADMIN_PERMISSIONS.VIEW_SETTINGS,
    ADMIN_PERMISSIONS.UPDATE_SETTINGS,
    ADMIN_PERMISSIONS.DELETE_SETTINGS,
    ADMIN_PERMISSIONS.VIEW_ANALYTICS,
    ADMIN_PERMISSIONS.EXPORT_DATA,
    ADMIN_PERMISSIONS.RESOLVE_DISPUTES,
    ADMIN_PERMISSIONS.MANAGE_TRANSACTIONS,
    ADMIN_PERMISSIONS.PROCESS_REFUNDS,
    ADMIN_PERMISSIONS.VIEW_LOGS,
    ADMIN_PERMISSIONS.MANAGE_SYSTEM
  ],
  moderator: [
    ADMIN_PERMISSIONS.MODERATE_CONTENT,
    ADMIN_PERMISSIONS.APPROVE_APP,
    ADMIN_PERMISSIONS.REJECT_APP,
    ADMIN_PERMISSIONS.APPROVE_AUCTION,
    ADMIN_PERMISSIONS.REJECT_AUCTION,
    ADMIN_PERMISSIONS.VIEW_ANALYTICS,
    ADMIN_PERMISSIONS.RESOLVE_DISPUTES
  ],
  creator: [],
  user: []
}

export function hasPermission(user: User, permission: AdminPermissionType): boolean {
  const userPermissions = ROLE_PERMISSIONS[user.role] || []
  return userPermissions.includes(permission)
}

export function hasAnyPermission(user: User, permissions: AdminPermissionType[]): boolean {
  return permissions.some(permission => hasPermission(user, permission))
}

export function hasAllPermissions(user: User, permissions: AdminPermissionType[]): boolean {
  return permissions.every(permission => hasPermission(user, permission))
}

export function checkPermission(user: User, permission: AdminPermissionType): void {
  if (!hasPermission(user, permission)) {
    throw new Error(`Insufficient permissions: ${permission}`)
  }
}

export function getPermissionsForRole(role: string): AdminPermissionType[] {
  return ROLE_PERMISSIONS[role] || []
}

// Permission middleware for API routes
export function requirePermission(permission: AdminPermissionType) {
  return (user: User) => {
    checkPermission(user, permission)
  }
}

// Batch permission checks
export function requireAnyPermission(permissions: AdminPermissionType[]) {
  return (user: User) => {
    if (!hasAnyPermission(user, permissions)) {
      throw new Error(`Insufficient permissions: requires one of ${permissions.join(', ')}`)
    }
  }
}

export function requireAllPermissions(permissions: AdminPermissionType[]) {
  return (user: User) => {
    if (!hasAllPermissions(user, permissions)) {
      throw new Error(`Insufficient permissions: requires all of ${permissions.join(', ')}`)
    }
  }
}
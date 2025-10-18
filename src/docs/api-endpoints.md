# API Endpoints Documentation

This document describes all the CRUD API endpoints implemented for the Vibe Coding Platform.

## Apps API

### GET /api/apps
Get all published apps with filtering and pagination.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (max: 50, default: 10)
- `category` (string): Filter by category
- `tags` (string): Comma-separated tags to filter by
- `minPrice` (number): Minimum price filter
- `maxPrice` (number): Maximum price filter
- `rating` (number): Minimum rating filter
- `sortBy` (enum): Sort order - `newest`, `popular`, `rating`, `price`
- `search` (string): Text search query

**Response:**
```json
{
  "success": true,
  "data": {
    "apps": [...],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalCount": 50,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

### POST /api/apps
Create a new app (requires authentication).

**Request Body:**
```json
{
  "title": "My App",
  "description": "Short description",
  "longDescription": "Detailed description...",
  "category": "Web Development",
  "tags": ["react", "javascript"],
  "techStack": {
    "frontend": ["React", "TypeScript"],
    "backend": ["Node.js"]
  },
  "pricing": {
    "type": "free",
    "currency": "USD"
  },
  "features": ["Feature 1", "Feature 2"],
  "isAuctionable": false
}
```

### GET /api/apps/[id]
Get a single app by ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "title": "My App",
    "creator": {
      "username": "creator123",
      "displayName": "Creator Name"
    },
    ...
  }
}
```

### PUT /api/apps/[id]
Update an app (requires authentication and ownership).

### DELETE /api/apps/[id]
Delete an app (requires authentication and ownership). Performs soft delete by setting status to 'suspended'.

## App Reviews API

### GET /api/apps/[id]/reviews
Get reviews for a specific app.

**Query Parameters:**
- `page` (number): Page number
- `limit` (number): Items per page

### POST /api/apps/[id]/reviews
Create a review for an app (requires authentication).

**Request Body:**
```json
{
  "rating": 5,
  "title": "Great app!",
  "content": "Detailed review content...",
  "pros": ["Easy to use", "Good performance"],
  "cons": ["Could use more features"]
}
```

## Reviews API

### GET /api/reviews
Get reviews with optional user filter.

**Query Parameters:**
- `userId` (string): Filter reviews by user ID
- `page` (number): Page number
- `limit` (number): Items per page

### GET /api/reviews/[id]
Get a single review by ID.

### PUT /api/reviews/[id]
Update a review (requires authentication and ownership).

### DELETE /api/reviews/[id]
Delete a review (requires authentication and ownership).

## Search API

### GET /api/apps/search
Advanced search functionality.

**Query Parameters:**
- `q` (string): Search query (required)
- `category` (string): Filter by category
- `tags` (string): Comma-separated tags
- `minRating` (number): Minimum rating
- `sortBy` (enum): Sort order - `relevance`, `popular`, `rating`, `newest`
- `page` (number): Page number
- `limit` (number): Items per page

## Categories API

### GET /api/apps/categories
Get all available categories and popular tags with counts.

**Response:**
```json
{
  "success": true,
  "data": {
    "categories": [
      { "category": "Web Development", "count": 25 },
      { "category": "Mobile Apps", "count": 15 }
    ],
    "tags": [
      { "tag": "react", "count": 20 },
      { "tag": "javascript", "count": 18 }
    ]
  }
}
```

## Featured Apps API

### GET /api/apps/featured
Get featured apps for homepage.

**Query Parameters:**
- `type` (enum): Type of featured apps - `popular`, `newest`, `top-rated`, `trending`, `all`
- `limit` (number): Number of apps to return (default: 5)

## Users API

### GET /api/users/[id]
Get user profile (public information only).

### GET /api/users/[id]/apps
Get apps created by a user.

**Query Parameters:**
- `status` (string): Filter by app status (default: 'published')
- `page` (number): Page number
- `limit` (number): Items per page

## App Statistics API

### GET /api/apps/[id]/stats
Get detailed app statistics (requires authentication and ownership for detailed stats).

### POST /api/apps/[id]/stats
Update app statistics (requires authentication and ownership).

**Request Body:**
```json
{
  "downloads": 1000,
  "views": 5000,
  "favorites": 50
}
```

## Test API (Development Only)

### GET /api/test/crud
Run CRUD operation tests (disabled in production).

## Authentication

Most endpoints that modify data require authentication. Include the session token in your requests.

**Protected Endpoints:**
- POST /api/apps
- PUT /api/apps/[id]
- DELETE /api/apps/[id]
- POST /api/apps/[id]/reviews
- PUT /api/reviews/[id]
- DELETE /api/reviews/[id]
- GET /api/apps/[id]/stats (detailed stats)
- POST /api/apps/[id]/stats

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message"
  }
}
```

**Common Error Codes:**
- `VALIDATION_ERROR`: Invalid input data
- `AUTHENTICATION_ERROR`: Authentication required
- `AUTHORIZATION_ERROR`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `CONFLICT`: Resource already exists
- `RATE_LIMIT`: Too many requests
- `INTERNAL_SERVER_ERROR`: Unexpected server error

## Rate Limiting

API endpoints are rate limited to prevent abuse. Limits vary by endpoint type:
- Read operations: 100 requests per minute
- Write operations: 20 requests per minute
- Search operations: 50 requests per minute

## Data Validation

All input data is validated using Zod schemas. Validation errors return detailed information about which fields failed validation and why.

## Pagination

List endpoints support pagination with consistent parameters:
- `page`: Page number (starts at 1)
- `limit`: Items per page (maximum 50)

Pagination responses include:
- `currentPage`: Current page number
- `totalPages`: Total number of pages
- `totalCount`: Total number of items
- `hasNext`: Whether there are more pages
- `hasPrev`: Whether there are previous pages
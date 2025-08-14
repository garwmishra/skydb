import { type NextRequest, NextResponse } from "next/server"
import { skydb } from "@/lib/skydb"

export interface ApiContext {
  user: any
  apiKey?: any
  database?: string
  permissions: string[]
}

export async function authenticateRequest(request: NextRequest) {
  try {
    const apiKeyHeader =
      request.headers.get("x-api-key") || request.headers.get("authorization")?.replace("Bearer ", "")
    const sessionToken = request.cookies.get("auth-token")?.value

    if (apiKeyHeader) {
      // Validate API key
      const users = await skydb.getAllUsers()
      let keyOwner = null
      let validKey = null

      for (const user of users) {
        const key = user.apiKeys?.find((k) => k.key === apiKeyHeader && k.isActive)
        if (key) {
          keyOwner = user
          validKey = key
          break
        }
      }

      if (!keyOwner || !validKey) {
        return { success: false, error: "Invalid API key" }
      }

      return {
        success: true,
        user: keyOwner,
        apiKey: validKey,
        permissions: validKey.permissions,
      }
    } else if (sessionToken) {
      // Validate session token
      const decoded = await skydb.verifyToken(sessionToken)
      if (!decoded) {
        return { success: false, error: "Invalid session token" }
      }

      const user = await skydb.getUserById(decoded.userId)
      if (!user || !user.isActive) {
        return { success: false, error: "User not found or inactive" }
      }

      return {
        success: true,
        user,
        permissions: ["read", "write", "delete"],
      }
    }

    return { success: false, error: "Authentication required" }
  } catch (error) {
    return { success: false, error: "Authentication failed" }
  }
}

export function withAuth(handler: (request: NextRequest, context: ApiContext) => Promise<NextResponse>) {
  return async (request: NextRequest) => {
    try {
      // Check for API key in headers
      const apiKeyHeader =
        request.headers.get("x-api-key") || request.headers.get("authorization")?.replace("Bearer ", "")

      // Check for session token in cookies
      const sessionToken = request.cookies.get("auth-token")?.value

      const context: ApiContext = {
        user: null,
        permissions: [],
      }

      if (apiKeyHeader) {
        // Validate API key
        const users = await skydb.getAllUsers()
        let keyOwner = null
        let validKey = null

        for (const user of users) {
          const key = user.apiKeys?.find((k) => k.key === apiKeyHeader && k.isActive)
          if (key) {
            keyOwner = user
            validKey = key
            break
          }
        }

        if (!keyOwner || !validKey) {
          return NextResponse.json({ error: "Invalid API key" }, { status: 401 })
        }

        context.user = keyOwner
        context.apiKey = validKey
        context.permissions = validKey.permissions

        // Update last used timestamp
        await skydb.updateUser(keyOwner.id, {
          apiKeys: keyOwner.apiKeys.map((k) =>
            k.id === validKey.id ? { ...k, lastUsed: new Date().toISOString() } : k,
          ),
        })
      } else if (sessionToken) {
        // Validate session token
        const decoded = await skydb.verifyToken(sessionToken)
        if (!decoded) {
          return NextResponse.json({ error: "Invalid session token" }, { status: 401 })
        }

        const user = await skydb.getUserById(decoded.userId)
        if (!user || !user.isActive) {
          return NextResponse.json({ error: "User not found or inactive" }, { status: 401 })
        }

        context.user = user
        context.permissions = ["read", "write", "delete"] // Full permissions for authenticated users
      } else {
        return NextResponse.json({ error: "Authentication required" }, { status: 401 })
      }

      return await handler(request, context)
    } catch (error) {
      console.error("Auth middleware error:", error)
      return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
  }
}

export async function verifyAdminAuth(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get("auth-token")?.value

    if (!sessionToken) {
      return { success: false, error: "Authentication required" }
    }

    const decoded = await skydb.verifyToken(sessionToken)
    if (!decoded) {
      return { success: false, error: "Invalid session token" }
    }

    const user = await skydb.getUserById(decoded.userId)
    if (!user || !user.isActive) {
      return { success: false, error: "User not found or inactive" }
    }

    // Check if user is admin
    if (user.email !== "garwmishra@gmail.com" && user.role !== "admin") {
      return { success: false, error: "Admin access required" }
    }

    return { success: true, user }
  } catch (error) {
    return { success: false, error: "Authentication failed" }
  }
}

export async function verifyAuth(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get("auth-token")?.value

    if (!sessionToken) {
      return { success: false, error: "Authentication required" }
    }

    const decoded = await skydb.verifyToken(sessionToken)
    if (!decoded) {
      return { success: false, error: "Invalid session token" }
    }

    const user = await skydb.getUserById(decoded.userId)
    if (!user || !user.isActive) {
      return { success: false, error: "User not found or inactive" }
    }

    return { success: true, user }
  } catch (error) {
    return { success: false, error: "Authentication failed" }
  }
}

export function requirePermission(permission: string) {
  return (handler: (request: NextRequest, context: ApiContext) => Promise<NextResponse>) => {
    return withAuth(async (request: NextRequest, context: ApiContext) => {
      if (!context.permissions.includes(permission) && !context.permissions.includes("admin")) {
        return NextResponse.json({ error: `Permission '${permission}' required` }, { status: 403 })
      }
      return await handler(request, context)
    })
  }
}

export function validateDatabase(handler: (request: NextRequest, context: ApiContext) => Promise<NextResponse>) {
  return async (request: NextRequest, context: ApiContext) => {
    const url = new URL(request.url)
    const database = url.pathname.split("/")[3] // /api/db/{database}

    if (!database) {
      return NextResponse.json({ error: "Database name required" }, { status: 400 })
    }

    // Validate database name format
    if (!/^[a-zA-Z0-9_-]+$/.test(database)) {
      return NextResponse.json({ error: "Invalid database name format" }, { status: 400 })
    }

    context.database = database
    return await handler(request, context)
  }
}

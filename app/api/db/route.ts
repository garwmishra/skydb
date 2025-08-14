import { type NextRequest, NextResponse } from "next/server"
import { requirePermission } from "@/lib/api-middleware"
import { skydbOps } from "@/lib/skydb-operations"

// GET /api/db - List all databases
export const GET = requirePermission("read")(async (request: NextRequest, context) => {
  try {
    const databases = await skydbOps.listDatabases()

    return NextResponse.json({
      success: true,
      databases,
      count: databases.length,
    })
  } catch (error) {
    console.error("List databases error:", error)
    return NextResponse.json({ error: "Failed to list databases" }, { status: 500 })
  }
})

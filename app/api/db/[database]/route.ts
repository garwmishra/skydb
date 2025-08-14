import { type NextRequest, NextResponse } from "next/server"
import { requirePermission, validateDatabase } from "@/lib/api-middleware"
import { skydbOps } from "@/lib/skydb-operations"

// GET /api/db/{database} - List collections in database
export const GET = requirePermission("read")(
  validateDatabase(async (request: NextRequest, context) => {
    try {
      const collections = await skydbOps.listCollections(context.database!)

      return NextResponse.json({
        success: true,
        database: context.database,
        collections,
        count: collections.length,
      })
    } catch (error) {
      console.error("List collections error:", error)
      return NextResponse.json({ error: "Failed to list collections" }, { status: 500 })
    }
  }),
)

// DELETE /api/db/{database} - Drop database
export const DELETE = requirePermission("delete")(
  validateDatabase(async (request: NextRequest, context) => {
    try {
      const success = await skydbOps.dropDatabase(context.database!)

      if (success) {
        return NextResponse.json({
          success: true,
          message: `Database '${context.database}' dropped successfully`,
        })
      } else {
        return NextResponse.json({ error: "Failed to drop database" }, { status: 500 })
      }
    } catch (error) {
      console.error("Drop database error:", error)
      return NextResponse.json({ error: "Failed to drop database" }, { status: 500 })
    }
  }),
)

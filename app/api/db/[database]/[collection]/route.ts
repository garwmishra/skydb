import { type NextRequest, NextResponse } from "next/server"
import { requirePermission, validateDatabase } from "@/lib/api-middleware"
import { skydbOps } from "@/lib/skydb-operations"

// GET /api/db/{database}/{collection} - Find documents
export const GET = requirePermission("read")(
  validateDatabase(async (request: NextRequest, context) => {
    try {
      const { searchParams } = new URL(request.url)
      const collection = request.url.split("/").pop()!

      // Parse query parameters
      const filter = searchParams.get("filter") ? JSON.parse(searchParams.get("filter")!) : {}
      const sort = searchParams.get("sort") ? JSON.parse(searchParams.get("sort")!) : undefined
      const limit = searchParams.get("limit") ? Number.parseInt(searchParams.get("limit")!) : undefined
      const skip = searchParams.get("skip") ? Number.parseInt(searchParams.get("skip")!) : undefined
      const select = searchParams.get("select") ? searchParams.get("select")!.split(",") : undefined

      const documents = await skydbOps.find(context.database!, collection, {
        filter,
        sort,
        limit,
        skip,
        select,
      })

      return NextResponse.json({
        success: true,
        data: documents,
        count: documents.length,
      })
    } catch (error) {
      console.error("Find documents error:", error)
      return NextResponse.json({ error: "Failed to find documents" }, { status: 500 })
    }
  }),
)

// POST /api/db/{database}/{collection} - Insert documents
export const POST = requirePermission("write")(
  validateDatabase(async (request: NextRequest, context) => {
    try {
      const collection = request.url.split("/").pop()!
      const body = await request.json()

      let result
      if (Array.isArray(body)) {
        // Insert many
        result = await skydbOps.insertMany(context.database!, collection, body)
      } else {
        // Insert one
        result = await skydbOps.insertOne(context.database!, collection, body)
      }

      return NextResponse.json({
        success: true,
        ...result,
      })
    } catch (error) {
      console.error("Insert documents error:", error)
      return NextResponse.json({ error: "Failed to insert documents" }, { status: 500 })
    }
  }),
)

// PUT /api/db/{database}/{collection} - Update documents
export const PUT = requirePermission("write")(
  validateDatabase(async (request: NextRequest, context) => {
    try {
      const collection = request.url.split("/").pop()!
      const { filter, update, multi = false } = await request.json()

      if (!filter || !update) {
        return NextResponse.json({ error: "Filter and update are required" }, { status: 400 })
      }

      let result
      if (multi) {
        result = await skydbOps.updateMany(context.database!, collection, filter, update)
      } else {
        result = await skydbOps.updateOne(context.database!, collection, filter, update)
      }

      return NextResponse.json({
        success: true,
        ...result,
      })
    } catch (error) {
      console.error("Update documents error:", error)
      return NextResponse.json({ error: "Failed to update documents" }, { status: 500 })
    }
  }),
)

// DELETE /api/db/{database}/{collection} - Delete documents
export const DELETE = requirePermission("delete")(
  validateDatabase(async (request: NextRequest, context) => {
    try {
      const collection = request.url.split("/").pop()!
      const { searchParams } = new URL(request.url)
      const filter = searchParams.get("filter") ? JSON.parse(searchParams.get("filter")!) : {}
      const multi = searchParams.get("multi") === "true"

      let result
      if (multi) {
        result = await skydbOps.deleteMany(context.database!, collection, filter)
      } else {
        result = await skydbOps.deleteOne(context.database!, collection, filter)
      }

      return NextResponse.json({
        success: true,
        ...result,
      })
    } catch (error) {
      console.error("Delete documents error:", error)
      return NextResponse.json({ error: "Failed to delete documents" }, { status: 500 })
    }
  }),
)

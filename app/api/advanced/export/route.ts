import { type NextRequest, NextResponse } from "next/server"
import { dataManager } from "@/lib/skydb-advanced"
import { authenticateRequest } from "@/lib/api-middleware"

export async function POST(request: NextRequest) {
  try {
    const authResult = await authenticateRequest(request)
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 401 })
    }

    const { database, collection, format = "json" } = await request.json()

    if (!database || !collection) {
      return NextResponse.json({ error: "Database and collection are required" }, { status: 400 })
    }

    const exportedData = await dataManager.exportData(database, collection, format)

    const headers = new Headers()
    headers.set("Content-Type", format === "json" ? "application/json" : "text/csv")
    headers.set("Content-Disposition", `attachment; filename="${collection}.${format}"`)

    return new NextResponse(exportedData, { headers })
  } catch (error) {
    return NextResponse.json({ error: "Export failed" }, { status: 500 })
  }
}

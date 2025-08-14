import { type NextRequest, NextResponse } from "next/server"
import { triggerManager } from "@/lib/skydb-advanced"
import { authenticateRequest } from "@/lib/api-middleware"

export async function GET(request: NextRequest) {
  try {
    const authResult = await authenticateRequest(request)
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const database = searchParams.get("database")
    const collection = searchParams.get("collection")

    const triggers = await triggerManager.skydb.find("system", "triggers", {
      ...(database && { database }),
      ...(collection && { collection }),
    })

    return NextResponse.json({ success: true, triggers })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch triggers" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await authenticateRequest(request)
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 401 })
    }

    const triggerData = await request.json()
    const trigger = await triggerManager.createTrigger(triggerData)

    return NextResponse.json({ success: true, trigger })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create trigger" }, { status: 500 })
  }
}

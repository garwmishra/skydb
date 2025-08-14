import { type NextRequest, NextResponse } from "next/server"
import { SkyDB } from "@/lib/skydb"
import { authenticateRequest } from "@/lib/api-middleware"

export async function GET(request: NextRequest) {
  try {
    const skydb = new SkyDB()
    const plans = await skydb.find("system", "plans", {}, { sort: { price: 1 } })

    return NextResponse.json({ success: true, plans })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch plans" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await authenticateRequest(request)
    if (!authResult.success || authResult.user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const planData = await request.json()

    const skydb = new SkyDB()
    const plan = {
      id: `plan_${Date.now()}`,
      name: planData.name,
      description: planData.description,
      price: planData.price,
      currency: planData.currency || "USD",
      interval: planData.interval || "monthly",
      features: planData.features || [],
      limits: {
        apiCalls: planData.limits?.apiCalls || 1000,
        storage: planData.limits?.storage || 1024, // MB
        databases: planData.limits?.databases || 5,
        collections: planData.limits?.collections || 50,
      },
      active: planData.active !== false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    await skydb.insertOne("system", "plans", plan)

    return NextResponse.json({ success: true, plan })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create plan" }, { status: 500 })
  }
}

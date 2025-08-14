import { type NextRequest, NextResponse } from "next/server"
import { SkyDB } from "@/lib/skydb-advanced"
import { verifyAdminAuth } from "@/lib/api-middleware"

export async function GET(request: NextRequest) {
  try {
    const authResult = await verifyAdminAuth(request)
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 401 })
    }

    const skydb = new SkyDB()
    const plans = await skydb.find("system", "plans", {})
    return NextResponse.json({ plans })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch plans" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await verifyAdminAuth(request)
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 401 })
    }

    const planData = await request.json()
    const skydb = new SkyDB()

    const newPlan = {
      ...planData,
      _id: `plan_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const result = await skydb.insertOne("system", "plans", newPlan)
    return NextResponse.json({ success: true, plan: result })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create plan" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authResult = await verifyAdminAuth(request)
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 401 })
    }

    const { planId, updates } = await request.json()
    const skydb = new SkyDB()

    const result = await skydb.updateOne(
      "system",
      "plans",
      { _id: planId },
      { $set: { ...updates, updatedAt: new Date().toISOString() } },
    )

    return NextResponse.json({ success: true, result })
  } catch (error) {
    return NextResponse.json({ error: "Failed to update plan" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authResult = await verifyAdminAuth(request)
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 401 })
    }

    const { planId } = await request.json()
    const skydb = new SkyDB()

    const result = await skydb.deleteOne("system", "plans", { _id: planId })
    return NextResponse.json({ success: true, result })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete plan" }, { status: 500 })
  }
}

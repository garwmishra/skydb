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
    const users = await skydb.find(
      "system",
      "users",
      {},
      {
        projection: { password: 0 }, // Don't return passwords
      },
    )

    return NextResponse.json({ users })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authResult = await verifyAdminAuth(request)
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 401 })
    }

    const { userId, updates } = await request.json()
    const skydb = new SkyDB()

    // Don't allow password updates through this endpoint
    delete updates.password

    const result = await skydb.updateOne(
      "system",
      "users",
      { _id: userId },
      { $set: { ...updates, updatedAt: new Date().toISOString() } },
    )

    return NextResponse.json({ success: true, result })
  } catch (error) {
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authResult = await verifyAdminAuth(request)
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 401 })
    }

    const { userId } = await request.json()
    const skydb = new SkyDB()

    const result = await skydb.deleteOne("system", "users", { _id: userId })
    return NextResponse.json({ success: true, result })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 })
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { skydb } from "@/lib/skydb"

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json()

    if (!email || !password || !name) {
      return NextResponse.json({ error: "Email, password, and name are required" }, { status: 400 })
    }

    // Check if user already exists
    const existingUser = await skydb.getUserByEmail(email)
    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 409 })
    }

    // Create new user
    const user = await skydb.createUser({
      email,
      password,
      name,
      role: "user",
      plan: "free",
      isActive: true,
    })

    // Generate auth token
    const result = await skydb.authenticateUser(email, password)

    if (!result) {
      return NextResponse.json({ error: "Failed to authenticate new user" }, { status: 500 })
    }

    const response = NextResponse.json({
      success: true,
      user: result.user,
      token: result.token,
    })

    // Set HTTP-only cookie for token
    response.cookies.set("auth-token", result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    })

    return response
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

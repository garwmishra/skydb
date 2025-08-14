import { type NextRequest, NextResponse } from "next/server"
import { skydb } from "@/lib/skydb"

export async function POST(request: NextRequest) {
  try {
    console.log("Starting login process...")

    await skydb.initializeDefaultAdmin()

    const { email, password } = await request.json()

    if (!email || !password) {
      console.log("Missing email or password")
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    console.log("Attempting login for:", email)

    const result = await skydb.authenticateUser(email, password)

    if (!result) {
      console.log("Authentication failed for:", email)
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    console.log("Authentication successful for:", email, "Role:", result.user.role)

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
    console.error("Login API error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

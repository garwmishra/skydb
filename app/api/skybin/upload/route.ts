import { type NextRequest, NextResponse } from "next/server"
import { skyBin } from "@/lib/skydb-advanced"
import { authenticateRequest } from "@/lib/api-middleware"

export async function POST(request: NextRequest) {
  try {
    const authResult = await authenticateRequest(request)
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File
    const metadata = formData.get("metadata") ? JSON.parse(formData.get("metadata") as string) : {}

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const fileId = await skyBin.uploadFile(authResult.user.id, buffer, file.name, {
      ...metadata,
      contentType: file.type,
      size: file.size,
    })

    return NextResponse.json({ success: true, fileId })
  } catch (error) {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}

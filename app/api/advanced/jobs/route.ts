import { type NextRequest, NextResponse } from "next/server"
import { jobScheduler } from "@/lib/skydb-advanced"
import { authenticateRequest } from "@/lib/api-middleware"

export async function GET(request: NextRequest) {
  try {
    const authResult = await authenticateRequest(request)
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 401 })
    }

    const jobs = await jobScheduler.skydb.find("system", "scheduled_jobs", {})

    return NextResponse.json({ success: true, jobs })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch jobs" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await authenticateRequest(request)
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 401 })
    }

    const jobData = await request.json()
    const job = await jobScheduler.createJob(jobData)

    return NextResponse.json({ success: true, job })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create job" }, { status: 500 })
  }
}

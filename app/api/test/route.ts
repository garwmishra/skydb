import { type NextRequest, NextResponse } from "next/server"
import { skydbOps } from "@/lib/skydb-operations"

// GET /api/test - Test SkyDB operations
export async function GET(request: NextRequest) {
  try {
    const testDatabase = "test-db"
    const testCollection = "users"

    // Test insert
    const insertResult = await skydbOps.insertOne(testDatabase, testCollection, {
      name: "John Doe",
      email: "john@example.com",
      age: 30,
      tags: ["developer", "javascript"],
    })

    // Test find
    const findResult = await skydbOps.find(testDatabase, testCollection, {
      filter: { name: "John Doe" },
    })

    // Test update
    const updateResult = await skydbOps.updateOne(
      testDatabase,
      testCollection,
      { name: "John Doe" },
      { $set: { age: 31 }, $push: { tags: "react" } },
    )

    // Test find with complex query
    const complexQuery = await skydbOps.find(testDatabase, testCollection, {
      filter: {
        $and: [{ age: { $gte: 25 } }, { tags: { $in: ["developer"] } }],
      },
      sort: { age: -1 },
      limit: 10,
    })

    return NextResponse.json({
      success: true,
      tests: {
        insert: insertResult,
        find: findResult,
        update: updateResult,
        complexQuery,
      },
    })
  } catch (error) {
    console.error("Test error:", error)
    return NextResponse.json({ error: "Test failed" }, { status: 500 })
  }
}

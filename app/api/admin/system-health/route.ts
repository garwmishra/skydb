import { NextResponse } from "next/server"
import { SkyDB } from "@/lib/skydb-advanced"
import fs from "fs/promises"

export async function GET() {
  try {
    const skydb = new SkyDB()

    // System metrics
    const memoryUsage = process.memoryUsage()
    const uptime = process.uptime()

    // Database health checks
    const databases = await skydb.find("system", "databases", {})
    let totalCollections = 0
    let totalDocuments = 0
    let totalSize = 0

    for (const db of databases) {
      try {
        const collections = await skydb.find(db.name, "_collections", {})
        totalCollections += collections.length

        for (const collection of collections) {
          totalDocuments += collection.documentCount || 0
          totalSize += collection.size || 0
        }
      } catch (error) {
        console.error(`Error checking database ${db.name}:`, error)
      }
    }

    // API health check
    const apiHealth = {
      status: "healthy",
      responseTime: Date.now(),
    }

    // Storage health check
    const dataDir = process.env.SKYDB_DATA_DIR || "./data"
    let storageHealth = "healthy"
    try {
      await fs.access(dataDir)
      const stats = await fs.stat(dataDir)
      if (!stats.isDirectory()) {
        storageHealth = "error"
      }
    } catch (error) {
      storageHealth = "error"
    }

    const health = {
      status: "healthy",
      timestamp: new Date().toISOString(),
      system: {
        uptime: Math.floor(uptime),
        memory: {
          used: Math.round(memoryUsage.heapUsed / 1024 / 1024),
          total: Math.round(memoryUsage.heapTotal / 1024 / 1024),
          external: Math.round(memoryUsage.external / 1024 / 1024),
        },
        nodeVersion: process.version,
        platform: process.platform,
      },
      database: {
        totalDatabases: databases.length,
        totalCollections,
        totalDocuments,
        totalSize: Math.round(totalSize / 1024 / 1024), // MB
      },
      api: apiHealth,
      storage: {
        status: storageHealth,
        dataDirectory: dataDir,
      },
    }

    return NextResponse.json({ health })
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        error: "Health check failed",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}

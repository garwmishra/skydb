import { SkyDB as BaseSkyDB } from "./skydb"
import fs from "fs/promises"
import path from "path"
import { getWebSocketServer } from "./websocket-server"

// Trigger System
export interface Trigger {
  id: string
  name: string
  database: string
  collection: string
  operation: "insert" | "update" | "delete" | "all"
  condition?: any
  action: {
    type: "webhook" | "function" | "email"
    config: any
  }
  enabled: boolean
  createdAt: string
}

export class TriggerManager {
  private skydb: BaseSkyDB

  constructor() {
    this.skydb = new BaseSkyDB()
  }

  async createTrigger(trigger: Omit<Trigger, "id" | "createdAt">): Promise<Trigger> {
    const newTrigger: Trigger = {
      ...trigger,
      id: `trigger_${Date.now()}`,
      createdAt: new Date().toISOString(),
    }

    await this.skydb.insertOne("system", "triggers", newTrigger)
    return newTrigger
  }

  async executeTriggers(database: string, collection: string, operation: string, document: any, oldDocument?: any) {
    try {
      const triggers = await this.skydb.find("system", "triggers", {
        database,
        collection,
        $or: [{ operation }, { operation: "all" }],
        enabled: true,
      })

      for (const trigger of triggers) {
        // Check condition if specified
        if (trigger.condition && !this.evaluateCondition(trigger.condition, document, oldDocument)) {
          continue
        }

        await this.executeTrigger(trigger, document, oldDocument, operation)
      }
    } catch (error) {
      console.error("Trigger execution error:", error)
    }
  }

  private evaluateCondition(condition: any, document: any, oldDocument?: any): boolean {
    // Simple condition evaluation - can be extended
    if (condition.field && condition.operator && condition.value) {
      const fieldValue = document[condition.field]
      switch (condition.operator) {
        case "eq":
          return fieldValue === condition.value
        case "ne":
          return fieldValue !== condition.value
        case "gt":
          return fieldValue > condition.value
        case "gte":
          return fieldValue >= condition.value
        case "lt":
          return fieldValue < condition.value
        case "lte":
          return fieldValue <= condition.value
        default:
          return true
      }
    }
    return true
  }

  private async executeTrigger(trigger: Trigger, document: any, oldDocument: any, operation: string) {
    switch (trigger.action.type) {
      case "webhook":
        await this.executeWebhook(trigger.action.config, { document, oldDocument, operation })
        break
      case "function":
        await this.executeFunction(trigger.action.config, { document, oldDocument, operation })
        break
      case "email":
        await this.sendEmail(trigger.action.config, { document, oldDocument, operation })
        break
    }
  }

  private async executeWebhook(config: any, data: any) {
    try {
      await fetch(config.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(config.headers || {}),
        },
        body: JSON.stringify(data),
      })
    } catch (error) {
      console.error("Webhook execution failed:", error)
    }
  }

  private async executeFunction(config: any, data: any) {
    // Execute custom function - placeholder for now
    console.log("Executing function:", config.name, data)
  }

  private async sendEmail(config: any, data: any) {
    // Send email notification - placeholder for now
    console.log("Sending email:", config.to, data)
  }
}

// Scheduled Jobs System
export interface ScheduledJob {
  id: string
  name: string
  database: string
  collection: string
  operation: "find" | "aggregate" | "update" | "delete"
  query: any
  schedule: string // cron expression
  enabled: boolean
  lastRun?: string
  nextRun?: string
  createdAt: string
}

export class JobScheduler {
  private skydb: BaseSkyDB
  private jobs: Map<string, NodeJS.Timeout> = new Map()

  constructor() {
    this.skydb = new BaseSkyDB()
    this.loadJobs()
  }

  async createJob(job: Omit<ScheduledJob, "id" | "createdAt">): Promise<ScheduledJob> {
    const newJob: ScheduledJob = {
      ...job,
      id: `job_${Date.now()}`,
      createdAt: new Date().toISOString(),
      nextRun: this.calculateNextRun(job.schedule),
    }

    await this.skydb.insertOne("system", "scheduled_jobs", newJob)
    this.scheduleJob(newJob)
    return newJob
  }

  private async loadJobs() {
    try {
      const jobs = await this.skydb.find("system", "scheduled_jobs", { enabled: true })
      for (const job of jobs) {
        this.scheduleJob(job)
      }
    } catch (error) {
      console.error("Failed to load scheduled jobs:", error)
    }
  }

  private scheduleJob(job: ScheduledJob) {
    if (this.jobs.has(job.id)) {
      clearTimeout(this.jobs.get(job.id)!)
    }

    const nextRun = new Date(job.nextRun || this.calculateNextRun(job.schedule))
    const delay = nextRun.getTime() - Date.now()

    if (delay > 0) {
      const timeout = setTimeout(() => {
        this.executeJob(job)
      }, delay)

      this.jobs.set(job.id, timeout)
    }
  }

  private calculateNextRun(schedule: string): string {
    // Simple cron parser - in production, use a proper cron library
    const now = new Date()
    const parts = schedule.split(" ")

    if (parts.length === 5) {
      // Basic implementation for common patterns
      if (schedule === "0 0 * * *") {
        // Daily at midnight
        const tomorrow = new Date(now)
        tomorrow.setDate(tomorrow.getDate() + 1)
        tomorrow.setHours(0, 0, 0, 0)
        return tomorrow.toISOString()
      } else if (schedule === "0 * * * *") {
        // Every hour
        const nextHour = new Date(now)
        nextHour.setHours(nextHour.getHours() + 1, 0, 0, 0)
        return nextHour.toISOString()
      }
    }

    // Default: run in 1 hour
    const nextRun = new Date(now.getTime() + 60 * 60 * 1000)
    return nextRun.toISOString()
  }

  private async executeJob(job: ScheduledJob) {
    try {
      console.log(`Executing scheduled job: ${job.name}`)

      switch (job.operation) {
        case "find":
          await this.skydb.find(job.database, job.collection, job.query)
          break
        case "aggregate":
          await this.skydb.aggregate(job.database, job.collection, job.query.pipeline || [])
          break
        case "update":
          await this.skydb.updateMany(job.database, job.collection, job.query.filter, job.query.update)
          break
        case "delete":
          await this.skydb.deleteMany(job.database, job.collection, job.query)
          break
      }

      // Update job status
      const nextRun = this.calculateNextRun(job.schedule)
      await this.skydb.updateOne(
        "system",
        "scheduled_jobs",
        { id: job.id },
        {
          $set: {
            lastRun: new Date().toISOString(),
            nextRun,
          },
        },
      )

      // Schedule next run
      this.scheduleJob({ ...job, nextRun })
    } catch (error) {
      console.error(`Job execution failed: ${job.name}`, error)
    }
  }
}

// Data Export/Import System
export class DataManager {
  private skydb: BaseSkyDB

  constructor() {
    this.skydb = new BaseSkyDB()
  }

  async exportData(database: string, collection: string, format: "json" | "csv" | "parquet" = "json") {
    const data = await this.skydb.find(database, collection, {})

    switch (format) {
      case "json":
        return JSON.stringify(data, null, 2)
      case "csv":
        return this.convertToCSV(data)
      case "parquet":
        // In production, use a proper Parquet library
        return JSON.stringify(data) // Placeholder
      default:
        throw new Error(`Unsupported format: ${format}`)
    }
  }

  async importData(database: string, collection: string, data: string, format: "json" | "csv" = "json") {
    let documents: any[]

    switch (format) {
      case "json":
        documents = JSON.parse(data)
        break
      case "csv":
        documents = this.parseCSV(data)
        break
      default:
        throw new Error(`Unsupported format: ${format}`)
    }

    if (!Array.isArray(documents)) {
      documents = [documents]
    }

    return await this.skydb.insertMany(database, collection, documents)
  }

  private convertToCSV(data: any[]): string {
    if (data.length === 0) return ""

    const headers = Object.keys(data[0])
    const csvRows = [headers.join(",")]

    for (const row of data) {
      const values = headers.map((header) => {
        const value = row[header]
        return typeof value === "string" ? `"${value.replace(/"/g, '""')}"` : value
      })
      csvRows.push(values.join(","))
    }

    return csvRows.join("\n")
  }

  private parseCSV(csv: string): any[] {
    const lines = csv.split("\n")
    const headers = lines[0].split(",")
    const data = []

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",")
      const obj: any = {}

      for (let j = 0; j < headers.length; j++) {
        obj[headers[j]] = values[j]
      }

      data.push(obj)
    }

    return data
  }
}

// Schema Validation System
export interface SchemaRule {
  field: string
  type: "string" | "number" | "boolean" | "array" | "object" | "date"
  required?: boolean
  minLength?: number
  maxLength?: number
  min?: number
  max?: number
  pattern?: string
  enum?: any[]
}

export class SchemaValidator {
  static validateDocument(document: any, rules: SchemaRule[]): { valid: boolean; errors: string[] } {
    const errors: string[] = []

    for (const rule of rules) {
      const value = document[rule.field]

      // Check required fields
      if (rule.required && (value === undefined || value === null)) {
        errors.push(`Field '${rule.field}' is required`)
        continue
      }

      if (value === undefined || value === null) continue

      // Type validation
      if (!this.validateType(value, rule.type)) {
        errors.push(`Field '${rule.field}' must be of type ${rule.type}`)
        continue
      }

      // String validations
      if (rule.type === "string" && typeof value === "string") {
        if (rule.minLength && value.length < rule.minLength) {
          errors.push(`Field '${rule.field}' must be at least ${rule.minLength} characters`)
        }
        if (rule.maxLength && value.length > rule.maxLength) {
          errors.push(`Field '${rule.field}' must be at most ${rule.maxLength} characters`)
        }
        if (rule.pattern && !new RegExp(rule.pattern).test(value)) {
          errors.push(`Field '${rule.field}' does not match required pattern`)
        }
      }

      // Number validations
      if (rule.type === "number" && typeof value === "number") {
        if (rule.min !== undefined && value < rule.min) {
          errors.push(`Field '${rule.field}' must be at least ${rule.min}`)
        }
        if (rule.max !== undefined && value > rule.max) {
          errors.push(`Field '${rule.field}' must be at most ${rule.max}`)
        }
      }

      // Enum validation
      if (rule.enum && !rule.enum.includes(value)) {
        errors.push(`Field '${rule.field}' must be one of: ${rule.enum.join(", ")}`)
      }
    }

    return { valid: errors.length === 0, errors }
  }

  private static validateType(value: any, type: string): boolean {
    switch (type) {
      case "string":
        return typeof value === "string"
      case "number":
        return typeof value === "number"
      case "boolean":
        return typeof value === "boolean"
      case "array":
        return Array.isArray(value)
      case "object":
        return typeof value === "object" && !Array.isArray(value)
      case "date":
        return value instanceof Date || !isNaN(Date.parse(value))
      default:
        return true
    }
  }
}

// SkyBin File Storage Integration
export class SkyBin {
  private basePath: string

  constructor() {
    this.basePath = process.env.SKYBIN_STORAGE_PATH || "./skybin_storage"
  }

  async uploadFile(userId: string, file: Buffer, filename: string, metadata?: any): Promise<string> {
    const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const userDir = path.join(this.basePath, userId)
    const filePath = path.join(userDir, fileId)

    // Ensure user directory exists
    await fs.mkdir(userDir, { recursive: true })

    // Save file
    await fs.writeFile(filePath, file)

    // Save metadata
    const metadataPath = path.join(userDir, `${fileId}.meta`)
    await fs.writeFile(
      metadataPath,
      JSON.stringify({
        id: fileId,
        filename,
        size: file.length,
        uploadedAt: new Date().toISOString(),
        ...metadata,
      }),
    )

    return fileId
  }

  async downloadFile(userId: string, fileId: string): Promise<{ file: Buffer; metadata: any } | null> {
    try {
      const userDir = path.join(this.basePath, userId)
      const filePath = path.join(userDir, fileId)
      const metadataPath = path.join(userDir, `${fileId}.meta`)

      const file = await fs.readFile(filePath)
      const metadataStr = await fs.readFile(metadataPath, "utf-8")
      const metadata = JSON.parse(metadataStr)

      return { file, metadata }
    } catch (error) {
      return null
    }
  }

  async deleteFile(userId: string, fileId: string): Promise<boolean> {
    try {
      const userDir = path.join(this.basePath, userId)
      const filePath = path.join(userDir, fileId)
      const metadataPath = path.join(userDir, `${fileId}.meta`)

      await fs.unlink(filePath)
      await fs.unlink(metadataPath)

      return true
    } catch (error) {
      return false
    }
  }

  async listFiles(userId: string): Promise<any[]> {
    try {
      const userDir = path.join(this.basePath, userId)
      const files = await fs.readdir(userDir)
      const metadataFiles = files.filter((f) => f.endsWith(".meta"))

      const fileList = []
      for (const metaFile of metadataFiles) {
        const metadataPath = path.join(userDir, metaFile)
        const metadataStr = await fs.readFile(metadataPath, "utf-8")
        const metadata = JSON.parse(metadataStr)
        fileList.push(metadata)
      }

      return fileList
    } catch (error) {
      return []
    }
  }
}

// Enhanced SkyDB class with all advanced features
export class SkyDB extends BaseSkyDB {
  constructor() {
    super()
  }

  // Enhanced methods with advanced features
  async insertOne(database: string, collection: string, document: any) {
    const result = await super.insertOne(database, collection, document)

    // Trigger execution for insert operations
    await triggerManager.executeTriggers(database, collection, "insert", document)

    // Notify WebSocket subscribers
    const wsServer = getWebSocketServer()
    await wsServer.notifyDataChange(database, collection, "insert", document)

    return result
  }

  async updateOne(database: string, collection: string, filter: any, update: any, options?: any) {
    // Get old document for trigger comparison
    const oldDocument = await super.findOne(database, collection, filter)

    const result = await super.updateOne(database, collection, filter, update, options)

    if (result.modifiedCount > 0) {
      const newDocument = await super.findOne(database, collection, filter)

      // Trigger execution for update operations
      await triggerManager.executeTriggers(database, collection, "update", newDocument, oldDocument)

      // Notify WebSocket subscribers
      const wsServer = getWebSocketServer()
      await wsServer.notifyDataChange(database, collection, "update", newDocument)
    }

    return result
  }

  async deleteOne(database: string, collection: string, filter: any) {
    // Get document before deletion for trigger
    const oldDocument = await super.findOne(database, collection, filter)

    const result = await super.deleteOne(database, collection, filter)

    if (result.deletedCount > 0 && oldDocument) {
      // Trigger execution for delete operations
      await triggerManager.executeTriggers(database, collection, "delete", oldDocument)

      // Notify WebSocket subscribers
      const wsServer = getWebSocketServer()
      await wsServer.notifyDataChange(database, collection, "delete", oldDocument)
    }

    return result
  }
}

// Initialize global instances
export const triggerManager = new TriggerManager()
export const jobScheduler = new JobScheduler()
export const dataManager = new DataManager()
export const skyBin = new SkyBin()

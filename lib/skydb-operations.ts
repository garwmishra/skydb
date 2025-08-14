import { promises as fs } from "fs"
import path from "path"

export interface QueryOptions {
  filter?: Record<string, any>
  sort?: Record<string, 1 | -1>
  limit?: number
  skip?: number
  select?: string[]
}

export interface InsertResult {
  insertedId: string
  insertedCount: number
}

export interface UpdateResult {
  matchedCount: number
  modifiedCount: number
}

export interface DeleteResult {
  deletedCount: number
}

export class SkyDBOperations {
  private dataDir: string

  constructor(dataDir: string = process.env.SKYDB_DATA_DIR || "./data") {
    this.dataDir = dataDir
  }

  private async ensureDatabaseDir(database: string) {
    const dbPath = path.join(this.dataDir, "databases", database)
    await fs.mkdir(dbPath, { recursive: true })
    return dbPath
  }

  private async getCollectionPath(database: string, collection: string) {
    const dbPath = await this.ensureDatabaseDir(database)
    return path.join(dbPath, `${collection}.json`)
  }

  private async readCollection(database: string, collection: string): Promise<any[]> {
    try {
      const filePath = await this.getCollectionPath(database, collection)
      const data = await fs.readFile(filePath, "utf-8")
      return JSON.parse(data)
    } catch (error) {
      // Collection doesn't exist, return empty array
      return []
    }
  }

  private async writeCollection(database: string, collection: string, data: any[]): Promise<void> {
    const filePath = await this.getCollectionPath(database, collection)
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8")
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  private matchesFilter(document: any, filter: Record<string, any>): boolean {
    for (const [key, value] of Object.entries(filter)) {
      if (key.startsWith("$")) {
        // Handle operators
        switch (key) {
          case "$and":
            return value.every((f: any) => this.matchesFilter(document, f))
          case "$or":
            return value.some((f: any) => this.matchesFilter(document, f))
          case "$not":
            return !this.matchesFilter(document, value)
        }
      } else if (typeof value === "object" && value !== null) {
        // Handle field operators
        const docValue = this.getNestedValue(document, key)
        for (const [op, opValue] of Object.entries(value)) {
          switch (op) {
            case "$eq":
              if (docValue !== opValue) return false
              break
            case "$ne":
              if (docValue === opValue) return false
              break
            case "$gt":
              if (docValue <= opValue) return false
              break
            case "$gte":
              if (docValue < opValue) return false
              break
            case "$lt":
              if (docValue >= opValue) return false
              break
            case "$lte":
              if (docValue > opValue) return false
              break
            case "$in":
              if (!Array.isArray(opValue) || !opValue.includes(docValue)) return false
              break
            case "$nin":
              if (Array.isArray(opValue) && opValue.includes(docValue)) return false
              break
            case "$regex":
              const regex = new RegExp(opValue, value.$options || "")
              if (!regex.test(String(docValue))) return false
              break
            case "$exists":
              const exists = docValue !== undefined
              if (exists !== opValue) return false
              break
          }
        }
      } else {
        // Simple equality check
        if (this.getNestedValue(document, key) !== value) return false
      }
    }
    return true
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split(".").reduce((current, key) => current?.[key], obj)
  }

  private setNestedValue(obj: any, path: string, value: any): void {
    const keys = path.split(".")
    const lastKey = keys.pop()!
    const target = keys.reduce((current, key) => {
      if (!(key in current)) current[key] = {}
      return current[key]
    }, obj)
    target[lastKey] = value
  }

  private sortDocuments(documents: any[], sort: Record<string, 1 | -1>): any[] {
    return documents.sort((a, b) => {
      for (const [field, direction] of Object.entries(sort)) {
        const aVal = this.getNestedValue(a, field)
        const bVal = this.getNestedValue(b, field)

        let comparison = 0
        if (aVal < bVal) comparison = -1
        else if (aVal > bVal) comparison = 1

        if (comparison !== 0) {
          return direction === 1 ? comparison : -comparison
        }
      }
      return 0
    })
  }

  private selectFields(document: any, select: string[]): any {
    if (!select || select.length === 0) return document

    const result: any = {}
    for (const field of select) {
      if (field === "_id" || this.getNestedValue(document, field) !== undefined) {
        this.setNestedValue(result, field, this.getNestedValue(document, field))
      }
    }
    return result
  }

  // CRUD Operations
  async find(database: string, collection: string, options: QueryOptions = {}): Promise<any[]> {
    let documents = await this.readCollection(database, collection)

    // Apply filter
    if (options.filter) {
      documents = documents.filter((doc) => this.matchesFilter(doc, options.filter!))
    }

    // Apply sort
    if (options.sort) {
      documents = this.sortDocuments(documents, options.sort)
    }

    // Apply skip
    if (options.skip) {
      documents = documents.slice(options.skip)
    }

    // Apply limit
    if (options.limit) {
      documents = documents.slice(0, options.limit)
    }

    // Apply field selection
    if (options.select) {
      documents = documents.map((doc) => this.selectFields(doc, options.select!))
    }

    return documents
  }

  async findOne(database: string, collection: string, filter: Record<string, any> = {}): Promise<any | null> {
    const results = await this.find(database, collection, { filter, limit: 1 })
    return results.length > 0 ? results[0] : null
  }

  async insertOne(database: string, collection: string, document: any): Promise<InsertResult> {
    const documents = await this.readCollection(database, collection)
    const newDocument = {
      _id: this.generateId(),
      ...document,
      _createdAt: new Date().toISOString(),
      _updatedAt: new Date().toISOString(),
    }

    documents.push(newDocument)
    await this.writeCollection(database, collection, documents)

    return {
      insertedId: newDocument._id,
      insertedCount: 1,
    }
  }

  async insertMany(database: string, collection: string, documents: any[]): Promise<InsertResult> {
    const existingDocuments = await this.readCollection(database, collection)
    const newDocuments = documents.map((doc) => ({
      _id: this.generateId(),
      ...doc,
      _createdAt: new Date().toISOString(),
      _updatedAt: new Date().toISOString(),
    }))

    existingDocuments.push(...newDocuments)
    await this.writeCollection(database, collection, existingDocuments)

    return {
      insertedId: newDocuments[0]?._id || "",
      insertedCount: newDocuments.length,
    }
  }

  async updateOne(
    database: string,
    collection: string,
    filter: Record<string, any>,
    update: Record<string, any>,
  ): Promise<UpdateResult> {
    const documents = await this.readCollection(database, collection)
    let matchedCount = 0
    let modifiedCount = 0

    for (let i = 0; i < documents.length; i++) {
      if (this.matchesFilter(documents[i], filter)) {
        matchedCount++
        const originalDoc = JSON.stringify(documents[i])

        // Apply update operations
        this.applyUpdate(documents[i], update)
        documents[i]._updatedAt = new Date().toISOString()

        if (JSON.stringify(documents[i]) !== originalDoc) {
          modifiedCount++
        }
        break // Only update first match
      }
    }

    if (modifiedCount > 0) {
      await this.writeCollection(database, collection, documents)
    }

    return { matchedCount, modifiedCount }
  }

  async updateMany(
    database: string,
    collection: string,
    filter: Record<string, any>,
    update: Record<string, any>,
  ): Promise<UpdateResult> {
    const documents = await this.readCollection(database, collection)
    let matchedCount = 0
    let modifiedCount = 0

    for (let i = 0; i < documents.length; i++) {
      if (this.matchesFilter(documents[i], filter)) {
        matchedCount++
        const originalDoc = JSON.stringify(documents[i])

        // Apply update operations
        this.applyUpdate(documents[i], update)
        documents[i]._updatedAt = new Date().toISOString()

        if (JSON.stringify(documents[i]) !== originalDoc) {
          modifiedCount++
        }
      }
    }

    if (modifiedCount > 0) {
      await this.writeCollection(database, collection, documents)
    }

    return { matchedCount, modifiedCount }
  }

  private applyUpdate(document: any, update: Record<string, any>): void {
    for (const [operator, operations] of Object.entries(update)) {
      switch (operator) {
        case "$set":
          for (const [field, value] of Object.entries(operations)) {
            this.setNestedValue(document, field, value)
          }
          break
        case "$unset":
          for (const field of Object.keys(operations)) {
            this.unsetNestedValue(document, field)
          }
          break
        case "$inc":
          for (const [field, value] of Object.entries(operations)) {
            const currentValue = this.getNestedValue(document, field) || 0
            this.setNestedValue(document, field, currentValue + (value as number))
          }
          break
        case "$push":
          for (const [field, value] of Object.entries(operations)) {
            const currentArray = this.getNestedValue(document, field) || []
            if (Array.isArray(currentArray)) {
              currentArray.push(value)
              this.setNestedValue(document, field, currentArray)
            }
          }
          break
        case "$pull":
          for (const [field, value] of Object.entries(operations)) {
            const currentArray = this.getNestedValue(document, field)
            if (Array.isArray(currentArray)) {
              const filtered = currentArray.filter((item) => !this.matchesFilter({ item }, { item: value }))
              this.setNestedValue(document, field, filtered)
            }
          }
          break
      }
    }
  }

  private unsetNestedValue(obj: any, path: string): void {
    const keys = path.split(".")
    const lastKey = keys.pop()!
    const target = keys.reduce((current, key) => current?.[key], obj)
    if (target && lastKey in target) {
      delete target[lastKey]
    }
  }

  async deleteOne(database: string, collection: string, filter: Record<string, any>): Promise<DeleteResult> {
    const documents = await this.readCollection(database, collection)
    const initialLength = documents.length

    for (let i = 0; i < documents.length; i++) {
      if (this.matchesFilter(documents[i], filter)) {
        documents.splice(i, 1)
        break
      }
    }

    const deletedCount = initialLength - documents.length
    if (deletedCount > 0) {
      await this.writeCollection(database, collection, documents)
    }

    return { deletedCount }
  }

  async deleteMany(database: string, collection: string, filter: Record<string, any>): Promise<DeleteResult> {
    const documents = await this.readCollection(database, collection)
    const initialLength = documents.length

    const filteredDocuments = documents.filter((doc) => !this.matchesFilter(doc, filter))
    const deletedCount = initialLength - filteredDocuments.length

    if (deletedCount > 0) {
      await this.writeCollection(database, collection, filteredDocuments)
    }

    return { deletedCount }
  }

  // Database Management
  async listDatabases(): Promise<string[]> {
    try {
      const dbDir = path.join(this.dataDir, "databases")
      const databases = await fs.readdir(dbDir)
      return databases.filter((name) => {
        // Only return directories
        return fs
          .stat(path.join(dbDir, name))
          .then((stat) => stat.isDirectory())
          .catch(() => false)
      })
    } catch {
      return []
    }
  }

  async listCollections(database: string): Promise<string[]> {
    try {
      const dbPath = path.join(this.dataDir, "databases", database)
      const files = await fs.readdir(dbPath)
      return files.filter((file) => file.endsWith(".json")).map((file) => file.replace(".json", ""))
    } catch {
      return []
    }
  }

  async dropDatabase(database: string): Promise<boolean> {
    try {
      const dbPath = path.join(this.dataDir, "databases", database)
      await fs.rm(dbPath, { recursive: true, force: true })
      return true
    } catch {
      return false
    }
  }

  async dropCollection(database: string, collection: string): Promise<boolean> {
    try {
      const filePath = await this.getCollectionPath(database, collection)
      await fs.unlink(filePath)
      return true
    } catch {
      return false
    }
  }
}

export const skydbOps = new SkyDBOperations()

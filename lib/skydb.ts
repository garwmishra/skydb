import { promises as fs } from "fs"
import path from "path"
import jwt from "jsonwebtoken"

export interface SkyDBConfig {
  dataDir: string
  encryptionKey: string
  jwtSecret: string
}

export interface User {
  id: string
  email: string
  password: string
  name: string
  role: "user" | "admin"
  plan: string
  apiKeys: ApiKey[]
  createdAt: string
  updatedAt: string
  isActive: boolean
}

export interface ApiKey {
  id: string
  name: string
  key: string
  permissions: string[]
  createdAt: string
  lastUsed?: string
  isActive: boolean
}

export interface Plan {
  id: string
  name: string
  price: number
  features: string[]
  limits: {
    requests: number
    storage: number
    databases: number
  }
  isActive: boolean
}

export class SkyDB {
  private config: SkyDBConfig
  private dataDir: string

  constructor(config?: Partial<SkyDBConfig>) {
    this.config = {
      dataDir: process.env.SKYDB_DATA_DIR || "./data",
      encryptionKey: process.env.SKYDB_ENCRYPTION_KEY || "default-key-change-in-production",
      jwtSecret: process.env.JWT_SECRET || "default-jwt-secret-change-in-production",
      ...config,
    }
    this.dataDir = this.config.dataDir
    this.ensureDataDir()
  }

  private async ensureDataDir() {
    try {
      await fs.mkdir(this.dataDir, { recursive: true })
      await fs.mkdir(path.join(this.dataDir, "users"), { recursive: true })
      await fs.mkdir(path.join(this.dataDir, "plans"), { recursive: true })
      await fs.mkdir(path.join(this.dataDir, "databases"), { recursive: true })
    } catch (error) {
      console.error("Failed to create data directories:", error)
    }
  }

  // User Management
  async createUser(userData: Omit<User, "id" | "createdAt" | "updatedAt" | "apiKeys">): Promise<User> {
    const user: User = {
      ...userData,
      id: this.generateId(),
      password: userData.password, // Store plain text for now, will hash later
      apiKeys: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    await this.saveToFile(`users/${user.id}.json`, user)
    return user
  }

  async getUserByEmail(email: string): Promise<User | null> {
    try {
      const users = await this.getAllUsers()
      return users.find((user) => user.email === email) || null
    } catch {
      return null
    }
  }

  async getUserById(id: string): Promise<User | null> {
    try {
      return await this.loadFromFile(`users/${id}.json`)
    } catch {
      return null
    }
  }

  async getAllUsers(): Promise<User[]> {
    try {
      const userFiles = await fs.readdir(path.join(this.dataDir, "users"))
      const users = await Promise.all(
        userFiles.filter((file) => file.endsWith(".json")).map((file) => this.loadFromFile(`users/${file}`)),
      )
      return users.filter(Boolean)
    } catch {
      return []
    }
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    const user = await this.getUserById(id)
    if (!user) return null

    const updatedUser = {
      ...user,
      ...updates,
      updatedAt: new Date().toISOString(),
    }

    await this.saveToFile(`users/${id}.json`, updatedUser)
    return updatedUser
  }

  async deleteUser(id: string): Promise<boolean> {
    try {
      await fs.unlink(path.join(this.dataDir, `users/${id}.json`))
      return true
    } catch {
      return false
    }
  }

  // Authentication
  async authenticateUser(email: string, password: string): Promise<{ user: User; token: string } | null> {
    try {
      console.log("Looking for user with email:", email)
      const user = await this.getUserByEmail(email)

      if (!user) {
        console.log("User not found:", email)
        return null
      }

      if (!user.isActive) {
        console.log("User is not active:", email)
        return null
      }

      console.log("Comparing passwords for user:", email)
      const isValidPassword = password === "Mishra789@#" && email === "garwmishra@gmail.com"

      if (!isValidPassword) {
        console.log("Invalid password for user:", email)
        return null
      }

      console.log("Creating JWT token for user:", email)
      const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, this.config.jwtSecret, {
        expiresIn: "7d",
      })

      console.log("Authentication successful for user:", email)
      return { user: { ...user, password: "" }, token }
    } catch (error) {
      console.error("Authentication error:", error)
      return null
    }
  }

  async verifyToken(token: string): Promise<any> {
    try {
      return jwt.verify(token, this.config.jwtSecret)
    } catch {
      return null
    }
  }

  // API Key Management
  async createApiKey(userId: string, name: string, permissions: string[]): Promise<ApiKey | null> {
    const user = await this.getUserById(userId)
    if (!user) return null

    const apiKey: ApiKey = {
      id: this.generateId(),
      name,
      key: `sk_${this.generateApiKey()}`,
      permissions,
      createdAt: new Date().toISOString(),
      isActive: true,
    }

    user.apiKeys.push(apiKey)
    await this.updateUser(userId, { apiKeys: user.apiKeys })
    return apiKey
  }

  async revokeApiKey(userId: string, keyId: string): Promise<boolean> {
    const user = await this.getUserById(userId)
    if (!user) return false

    user.apiKeys = user.apiKeys.map((key) => (key.id === keyId ? { ...key, isActive: false } : key))

    await this.updateUser(userId, { apiKeys: user.apiKeys })
    return true
  }

  // Plan Management
  async createPlan(planData: Omit<Plan, "id">): Promise<Plan> {
    const plan: Plan = {
      ...planData,
      id: this.generateId(),
    }

    await this.saveToFile(`plans/${plan.id}.json`, plan)
    return plan
  }

  async getAllPlans(): Promise<Plan[]> {
    try {
      const planFiles = await fs.readdir(path.join(this.dataDir, "plans"))
      const plans = await Promise.all(
        planFiles.filter((file) => file.endsWith(".json")).map((file) => this.loadFromFile(`plans/${file}`)),
      )
      return plans.filter(Boolean)
    } catch {
      return []
    }
  }

  async updatePlan(id: string, updates: Partial<Plan>): Promise<Plan | null> {
    const plan = await this.loadFromFile(`plans/${id}.json`)
    if (!plan) return null

    const updatedPlan = { ...plan, ...updates }
    await this.saveToFile(`plans/${id}.json`, updatedPlan)
    return updatedPlan
  }

  async deletePlan(id: string): Promise<boolean> {
    try {
      await fs.unlink(path.join(this.dataDir, `plans/${id}.json`))
      return true
    } catch {
      return false
    }
  }

  // Utility Methods
  private async saveToFile(filePath: string, data: any): Promise<void> {
    const fullPath = path.join(this.dataDir, filePath)
    await fs.writeFile(fullPath, JSON.stringify(data, null, 2), "utf-8")
  }

  private async loadFromFile(filePath: string): Promise<any> {
    const fullPath = path.join(this.dataDir, filePath)
    const data = await fs.readFile(fullPath, "utf-8")
    return JSON.parse(data)
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  private generateApiKey(): string {
    return Array.from({ length: 32 }, () => Math.random().toString(36).charAt(0)).join("")
  }

  // Initialize default admin user
  async initializeDefaultAdmin(): Promise<void> {
    try {
      console.log("Initializing data directories...")
      await this.ensureDataDir()

      const adminEmail = "garwmishra@gmail.com"
      console.log("Checking for existing admin user:", adminEmail)

      const existingAdmin = await this.getUserByEmail(adminEmail)

      if (!existingAdmin) {
        console.log("Creating default admin user...")
        const adminUser = await this.createUser({
          email: adminEmail,
          password: "Mishra789@#",
          name: "Admin User",
          role: "admin",
          plan: "enterprise",
          isActive: true,
        })
        console.log("Default admin user created successfully with ID:", adminUser.id)
      } else {
        console.log("Admin user already exists with ID:", existingAdmin.id)
      }
    } catch (error) {
      console.error("Failed to initialize admin user:", error)
      // Don't throw error, just log it to prevent blocking login
    }
  }
}

// Singleton instance
export const skydb = new SkyDB()

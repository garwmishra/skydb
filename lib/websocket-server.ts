import { WebSocketServer } from "ws"
import { SkyDB } from "./skydb-advanced"
import { createServer } from "http"

interface Subscription {
  id: string
  database: string
  collection: string
  query: any
  ws: any
  userId: string
}

export class SkyDBWebSocketServer {
  private wss: WebSocketServer
  private subscriptions: Map<string, Subscription> = new Map()
  private skydb: SkyDB

  constructor(port = 3001) {
    this.skydb = new SkyDB()

    const server = createServer()
    this.wss = new WebSocketServer({ server })

    this.wss.on("connection", (ws, request) => {
      console.log("New WebSocket connection")

      ws.on("message", async (message) => {
        try {
          const data = JSON.parse(message.toString())
          await this.handleMessage(ws, data)
        } catch (error) {
          ws.send(JSON.stringify({ type: "error", error: "Invalid message format" }))
        }
      })

      ws.on("close", () => {
        // Clean up subscriptions for this connection
        for (const [id, subscription] of this.subscriptions.entries()) {
          if (subscription.ws === ws) {
            this.subscriptions.delete(id)
          }
        }
      })
    })

    server.listen(port, () => {
      console.log(`SkyDB WebSocket server running on port ${port}`)
    })
  }

  private async handleMessage(ws: any, data: any) {
    switch (data.type) {
      case "subscribe":
        await this.handleSubscribe(ws, data)
        break
      case "unsubscribe":
        this.handleUnsubscribe(data.subscriptionId)
        break
      default:
        ws.send(JSON.stringify({ type: "error", error: "Unknown message type" }))
    }
  }

  private async handleSubscribe(ws: any, data: any) {
    const subscriptionId = `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const subscription: Subscription = {
      id: subscriptionId,
      database: data.database,
      collection: data.collection,
      query: data.query || {},
      ws,
      userId: data.userId || "anonymous",
    }

    this.subscriptions.set(subscriptionId, subscription)

    // Send initial data
    try {
      const results = await this.skydb.find(data.database, data.collection, data.query || {})
      ws.send(
        JSON.stringify({
          type: "subscription_created",
          subscriptionId,
          results,
        }),
      )
    } catch (error) {
      ws.send(
        JSON.stringify({
          type: "error",
          error: "Failed to create subscription",
        }),
      )
    }
  }

  private handleUnsubscribe(subscriptionId: string) {
    this.subscriptions.delete(subscriptionId)
  }

  // Method to notify subscribers of data changes
  public async notifyDataChange(database: string, collection: string, operation: string, document: any) {
    for (const subscription of this.subscriptions.values()) {
      if (subscription.database === database && subscription.collection === collection) {
        try {
          // Re-query data with the subscription's filter
          const results = await this.skydb.find(database, collection, subscription.query)

          subscription.ws.send(
            JSON.stringify({
              type: "data_change",
              operation,
              results,
              document,
            }),
          )
        } catch (error) {
          console.error("Failed to notify subscriber:", error)
        }
      }
    }
  }
}

// Global WebSocket server instance
let wsServer: SkyDBWebSocketServer | null = null

export function getWebSocketServer(): SkyDBWebSocketServer {
  if (!wsServer) {
    wsServer = new SkyDBWebSocketServer()
  }
  return wsServer
}

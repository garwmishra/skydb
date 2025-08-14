"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "react-hot-toast"

interface RealTimeQueryProps {
  database: string
  collection: string
}

export function RealTimeQuery({ database, collection }: RealTimeQueryProps) {
  const [ws, setWs] = useState<WebSocket | null>(null)
  const [connected, setConnected] = useState(false)
  const [query, setQuery] = useState("{}")
  const [results, setResults] = useState<any[]>([])
  const [subscriptionId, setSubscriptionId] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (ws) {
        ws.close()
      }
    }
  }, [ws])

  const connect = () => {
    const websocket = new WebSocket(`ws://localhost:3001/ws`)

    websocket.onopen = () => {
      setConnected(true)
      setWs(websocket)
      toast.success("Connected to real-time updates")
    }

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data)

      if (data.type === "subscription_created") {
        setSubscriptionId(data.subscriptionId)
      } else if (data.type === "data_change") {
        setResults(data.results)
      }
    }

    websocket.onclose = () => {
      setConnected(false)
      setWs(null)
      setSubscriptionId(null)
      toast.error("Disconnected from real-time updates")
    }

    websocket.onerror = () => {
      toast.error("WebSocket connection error")
    }
  }

  const subscribe = () => {
    if (!ws || !connected) {
      toast.error("Not connected to WebSocket")
      return
    }

    try {
      const parsedQuery = JSON.parse(query)
      ws.send(
        JSON.stringify({
          type: "subscribe",
          database,
          collection,
          query: parsedQuery,
        }),
      )
    } catch (error) {
      toast.error("Invalid JSON query")
    }
  }

  const unsubscribe = () => {
    if (ws && subscriptionId) {
      ws.send(
        JSON.stringify({
          type: "unsubscribe",
          subscriptionId,
        }),
      )
      setSubscriptionId(null)
      setResults([])
    }
  }

  const disconnect = () => {
    if (ws) {
      ws.close()
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Real-Time Query
          <div className="flex items-center gap-2">
            <Badge variant={connected ? "default" : "secondary"}>{connected ? "Connected" : "Disconnected"}</Badge>
            {subscriptionId && <Badge variant="outline">Subscribed</Badge>}
          </div>
        </CardTitle>
        <CardDescription>
          Subscribe to real-time updates for {database}.{collection}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          {!connected ? (
            <Button onClick={connect}>Connect</Button>
          ) : (
            <>
              <Button onClick={disconnect} variant="outline">
                Disconnect
              </Button>
              {!subscriptionId ? (
                <Button onClick={subscribe}>Subscribe</Button>
              ) : (
                <Button onClick={unsubscribe} variant="destructive">
                  Unsubscribe
                </Button>
              )}
            </>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="query">Query (JSON)</Label>
          <Textarea
            id="query"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='{"status": "active"}'
            className="font-mono"
          />
        </div>

        {results.length > 0 && (
          <div className="space-y-2">
            <Label>Live Results ({results.length})</Label>
            <div className="max-h-64 overflow-y-auto border rounded-md p-3">
              <pre className="text-sm">{JSON.stringify(results, null, 2)}</pre>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

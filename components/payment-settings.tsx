"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CreditCard, Settings, Key, CheckCircle, AlertCircle } from "lucide-react"

interface PaymentGateway {
  id: string
  name: string
  isEnabled: boolean
  isConfigured: boolean
  config: {
    [key: string]: string
  }
}

export function PaymentSettings() {
  const [gateways, setGateways] = useState<PaymentGateway[]>([
    {
      id: "cashfree",
      name: "Cashfree",
      isEnabled: true,
      isConfigured: true,
      config: {
        appId: "CF_APP_ID_****",
        secretKey: "CF_SECRET_****",
        environment: "sandbox",
      },
    },
    {
      id: "razorpay",
      name: "Razorpay",
      isEnabled: true,
      isConfigured: true,
      config: {
        keyId: "rzp_test_****",
        keySecret: "rzp_secret_****",
        webhookSecret: "webhook_****",
      },
    },
    {
      id: "paypal",
      name: "PayPal",
      isEnabled: false,
      isConfigured: false,
      config: {
        clientId: "",
        clientSecret: "",
        environment: "sandbox",
      },
    },
  ])

  const [selectedGateway, setSelectedGateway] = useState<PaymentGateway | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const handleToggleGateway = async (gatewayId: string) => {
    setGateways(
      gateways.map((gateway) => (gateway.id === gatewayId ? { ...gateway, isEnabled: !gateway.isEnabled } : gateway)),
    )
    setMessage("Payment gateway status updated!")
    setTimeout(() => setMessage(""), 3000)
  }

  const handleUpdateConfig = async (gatewayId: string, config: { [key: string]: string }) => {
    setLoading(true)
    try {
      setGateways(
        gateways.map((gateway) =>
          gateway.id === gatewayId
            ? { ...gateway, config, isConfigured: Object.values(config).every((v) => v.trim() !== "") }
            : gateway,
        ),
      )
      setMessage("Configuration updated successfully!")
    } catch (error) {
      console.error("Failed to update config:", error)
    } finally {
      setLoading(false)
      setTimeout(() => setMessage(""), 3000)
    }
  }

  const testConnection = async (gatewayId: string) => {
    setLoading(true)
    try {
      // Mock API test
      await new Promise((resolve) => setTimeout(resolve, 2000))
      setMessage(`${gateways.find((g) => g.id === gatewayId)?.name} connection test successful!`)
    } catch (error) {
      setMessage("Connection test failed!")
    } finally {
      setLoading(false)
      setTimeout(() => setMessage(""), 3000)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Payment Gateway Settings</h2>
        <p className="text-gray-600">Configure payment gateways for subscription billing</p>
      </div>

      {message && (
        <Alert>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      {/* Gateway Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {gateways.map((gateway) => (
          <Card key={gateway.id} className={gateway.isEnabled ? "border-green-200" : "border-gray-200"}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  {gateway.name}
                </CardTitle>
                <Switch
                  checked={gateway.isEnabled}
                  onCheckedChange={() => handleToggleGateway(gateway.id)}
                  disabled={!gateway.isConfigured}
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {gateway.isConfigured ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-orange-600" />
                  )}
                  <span className="text-sm">{gateway.isConfigured ? "Configured" : "Not Configured"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={gateway.isEnabled ? "default" : "secondary"}>
                    {gateway.isEnabled ? "Enabled" : "Disabled"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Configuration Tabs */}
      <Tabs defaultValue="cashfree" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="cashfree">Cashfree</TabsTrigger>
          <TabsTrigger value="razorpay">Razorpay</TabsTrigger>
          <TabsTrigger value="paypal">PayPal</TabsTrigger>
        </TabsList>

        {/* Cashfree Configuration */}
        <TabsContent value="cashfree">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Cashfree Configuration
              </CardTitle>
              <CardDescription>Configure your Cashfree payment gateway settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cf-app-id">App ID</Label>
                  <Input
                    id="cf-app-id"
                    placeholder="CF_APP_ID"
                    value={gateways.find((g) => g.id === "cashfree")?.config.appId || ""}
                    onChange={(e) => {
                      const gateway = gateways.find((g) => g.id === "cashfree")!
                      handleUpdateConfig("cashfree", { ...gateway.config, appId: e.target.value })
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cf-secret">Secret Key</Label>
                  <Input
                    id="cf-secret"
                    type="password"
                    placeholder="CF_SECRET_KEY"
                    value={gateways.find((g) => g.id === "cashfree")?.config.secretKey || ""}
                    onChange={(e) => {
                      const gateway = gateways.find((g) => g.id === "cashfree")!
                      handleUpdateConfig("cashfree", { ...gateway.config, secretKey: e.target.value })
                    }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="cf-env">Environment</Label>
                <select
                  id="cf-env"
                  className="w-full p-2 border rounded-md"
                  value={gateways.find((g) => g.id === "cashfree")?.config.environment || "sandbox"}
                  onChange={(e) => {
                    const gateway = gateways.find((g) => g.id === "cashfree")!
                    handleUpdateConfig("cashfree", { ...gateway.config, environment: e.target.value })
                  }}
                >
                  <option value="sandbox">Sandbox</option>
                  <option value="production">Production</option>
                </select>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => testConnection("cashfree")} disabled={loading}>
                  {loading ? "Testing..." : "Test Connection"}
                </Button>
                <Button variant="outline">View Documentation</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Razorpay Configuration */}
        <TabsContent value="razorpay">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Razorpay Configuration
              </CardTitle>
              <CardDescription>Configure your Razorpay payment gateway settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="rzp-key-id">Key ID</Label>
                  <Input
                    id="rzp-key-id"
                    placeholder="rzp_test_xxxxxxxxxx"
                    value={gateways.find((g) => g.id === "razorpay")?.config.keyId || ""}
                    onChange={(e) => {
                      const gateway = gateways.find((g) => g.id === "razorpay")!
                      handleUpdateConfig("razorpay", { ...gateway.config, keyId: e.target.value })
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rzp-key-secret">Key Secret</Label>
                  <Input
                    id="rzp-key-secret"
                    type="password"
                    placeholder="Key Secret"
                    value={gateways.find((g) => g.id === "razorpay")?.config.keySecret || ""}
                    onChange={(e) => {
                      const gateway = gateways.find((g) => g.id === "razorpay")!
                      handleUpdateConfig("razorpay", { ...gateway.config, keySecret: e.target.value })
                    }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="rzp-webhook">Webhook Secret</Label>
                <Input
                  id="rzp-webhook"
                  type="password"
                  placeholder="Webhook Secret"
                  value={gateways.find((g) => g.id === "razorpay")?.config.webhookSecret || ""}
                  onChange={(e) => {
                    const gateway = gateways.find((g) => g.id === "razorpay")!
                    handleUpdateConfig("razorpay", { ...gateway.config, webhookSecret: e.target.value })
                  }}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={() => testConnection("razorpay")} disabled={loading}>
                  {loading ? "Testing..." : "Test Connection"}
                </Button>
                <Button variant="outline">View Documentation</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PayPal Configuration */}
        <TabsContent value="paypal">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                PayPal Configuration
              </CardTitle>
              <CardDescription>Configure your PayPal payment gateway settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pp-client-id">Client ID</Label>
                  <Input
                    id="pp-client-id"
                    placeholder="PayPal Client ID"
                    value={gateways.find((g) => g.id === "paypal")?.config.clientId || ""}
                    onChange={(e) => {
                      const gateway = gateways.find((g) => g.id === "paypal")!
                      handleUpdateConfig("paypal", { ...gateway.config, clientId: e.target.value })
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pp-client-secret">Client Secret</Label>
                  <Input
                    id="pp-client-secret"
                    type="password"
                    placeholder="PayPal Client Secret"
                    value={gateways.find((g) => g.id === "paypal")?.config.clientSecret || ""}
                    onChange={(e) => {
                      const gateway = gateways.find((g) => g.id === "paypal")!
                      handleUpdateConfig("paypal", { ...gateway.config, clientSecret: e.target.value })
                    }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="pp-env">Environment</Label>
                <select
                  id="pp-env"
                  className="w-full p-2 border rounded-md"
                  value={gateways.find((g) => g.id === "paypal")?.config.environment || "sandbox"}
                  onChange={(e) => {
                    const gateway = gateways.find((g) => g.id === "paypal")!
                    handleUpdateConfig("paypal", { ...gateway.config, environment: e.target.value })
                  }}
                >
                  <option value="sandbox">Sandbox</option>
                  <option value="production">Production</option>
                </select>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => testConnection("paypal")} disabled={loading}>
                  {loading ? "Testing..." : "Test Connection"}
                </Button>
                <Button variant="outline">View Documentation</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Webhook Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Webhook Configuration
          </CardTitle>
          <CardDescription>Configure webhooks for payment notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Webhook URL</Label>
            <Input value="https://your-domain.com/api/webhooks/payments" readOnly />
            <p className="text-xs text-gray-500">Use this URL in your payment gateway webhook settings</p>
          </div>
          <div className="space-y-2">
            <Label>Webhook Secret</Label>
            <div className="flex gap-2">
              <Input value="whsec_xxxxxxxxxxxxxxxxxx" readOnly />
              <Button variant="outline">Regenerate</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "react-hot-toast"

export function PaymentGatewaySetup() {
  const [loading, setLoading] = useState(false)
  const [config, setConfig] = useState({
    cashfree: {
      appId: "",
      secretKey: "",
      environment: "sandbox" as "sandbox" | "production",
    },
    razorpay: {
      keyId: "",
      keySecret: "",
      environment: "sandbox" as "sandbox" | "production",
    },
    paypal: {
      clientId: "",
      clientSecret: "",
      environment: "sandbox" as "sandbox" | "production",
    },
  })

  const handleSave = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/admin/payment-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      })

      if (response.ok) {
        toast.success("Payment gateway configuration saved successfully")
      } else {
        toast.error("Failed to save configuration")
      }
    } catch (error) {
      toast.error("An error occurred while saving")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Gateway Configuration</CardTitle>
        <CardDescription>Configure your payment gateways to accept payments from users</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="cashfree" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="cashfree">Cashfree</TabsTrigger>
            <TabsTrigger value="razorpay">Razorpay</TabsTrigger>
            <TabsTrigger value="paypal">PayPal</TabsTrigger>
          </TabsList>

          <TabsContent value="cashfree" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cashfree-app-id">App ID</Label>
                <Input
                  id="cashfree-app-id"
                  value={config.cashfree.appId}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      cashfree: { ...prev.cashfree, appId: e.target.value },
                    }))
                  }
                  placeholder="Enter Cashfree App ID"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cashfree-secret">Secret Key</Label>
                <Input
                  id="cashfree-secret"
                  type="password"
                  value={config.cashfree.secretKey}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      cashfree: { ...prev.cashfree, secretKey: e.target.value },
                    }))
                  }
                  placeholder="Enter Cashfree Secret Key"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cashfree-env">Environment</Label>
              <Select
                value={config.cashfree.environment}
                onValueChange={(value: "sandbox" | "production") =>
                  setConfig((prev) => ({
                    ...prev,
                    cashfree: { ...prev.cashfree, environment: value },
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sandbox">Sandbox</SelectItem>
                  <SelectItem value="production">Production</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          <TabsContent value="razorpay" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="razorpay-key-id">Key ID</Label>
                <Input
                  id="razorpay-key-id"
                  value={config.razorpay.keyId}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      razorpay: { ...prev.razorpay, keyId: e.target.value },
                    }))
                  }
                  placeholder="Enter Razorpay Key ID"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="razorpay-secret">Key Secret</Label>
                <Input
                  id="razorpay-secret"
                  type="password"
                  value={config.razorpay.keySecret}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      razorpay: { ...prev.razorpay, keySecret: e.target.value },
                    }))
                  }
                  placeholder="Enter Razorpay Key Secret"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="razorpay-env">Environment</Label>
              <Select
                value={config.razorpay.environment}
                onValueChange={(value: "sandbox" | "production") =>
                  setConfig((prev) => ({
                    ...prev,
                    razorpay: { ...prev.razorpay, environment: value },
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sandbox">Sandbox</SelectItem>
                  <SelectItem value="production">Production</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          <TabsContent value="paypal" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="paypal-client-id">Client ID</Label>
                <Input
                  id="paypal-client-id"
                  value={config.paypal.clientId}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      paypal: { ...prev.paypal, clientId: e.target.value },
                    }))
                  }
                  placeholder="Enter PayPal Client ID"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="paypal-secret">Client Secret</Label>
                <Input
                  id="paypal-secret"
                  type="password"
                  value={config.paypal.clientSecret}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      paypal: { ...prev.paypal, clientSecret: e.target.value },
                    }))
                  }
                  placeholder="Enter PayPal Client Secret"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="paypal-env">Environment</Label>
              <Select
                value={config.paypal.environment}
                onValueChange={(value: "sandbox" | "production") =>
                  setConfig((prev) => ({
                    ...prev,
                    paypal: { ...prev.paypal, environment: value },
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sandbox">Sandbox</SelectItem>
                  <SelectItem value="production">Production</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end mt-6">
          <Button onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : "Save Configuration"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

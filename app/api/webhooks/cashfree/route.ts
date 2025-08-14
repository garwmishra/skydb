import { type NextRequest, NextResponse } from "next/server"
import { paymentManager } from "@/lib/payment-gateways"
import { SkyDB } from "@/lib/skydb"

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json()
    const signature = request.headers.get("x-webhook-signature") || ""

    // Get Cashfree gateway configuration
    const skydb = new SkyDB()
    const gatewayConfig = await skydb.findOne("system", "payment_gateways", { name: "cashfree" })

    if (!gatewayConfig) {
      return NextResponse.json({ error: "Gateway not configured" }, { status: 400 })
    }

    // Initialize and verify webhook
    const gateway = paymentManager.getGateway("cashfree")
    if (!gateway) {
      return NextResponse.json({ error: "Gateway not found" }, { status: 400 })
    }

    gateway.initialize(gatewayConfig.config)

    if (!gateway.verifyWebhook(payload, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    // Process webhook based on event type
    switch (payload.type) {
      case "SUBSCRIPTION_ACTIVATED":
        await skydb.updateOne(
          "system",
          "subscriptions",
          { gatewaySubscriptionId: payload.data.subscriptionId },
          {
            $set: {
              status: "active",
              activatedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          },
        )
        break

      case "SUBSCRIPTION_CANCELLED":
        await skydb.updateOne(
          "system",
          "subscriptions",
          { gatewaySubscriptionId: payload.data.subscriptionId },
          {
            $set: {
              status: "cancelled",
              cancelledAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          },
        )
        break

      case "PAYMENT_SUCCESS":
        // Record payment
        await skydb.insertOne("system", "payments", {
          id: `pay_${Date.now()}`,
          subscriptionId: payload.data.subscriptionId,
          amount: payload.data.amount,
          currency: payload.data.currency,
          status: "completed",
          gatewayPaymentId: payload.data.paymentId,
          createdAt: new Date().toISOString(),
        })
        break
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Cashfree webhook error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { paymentManager } from "@/lib/payment-gateways"
import { SkyDB } from "@/lib/skydb"

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json()
    const signature = request.headers.get("paypal-transmission-sig") || ""

    // Get PayPal gateway configuration
    const skydb = new SkyDB()
    const gatewayConfig = await skydb.findOne("system", "payment_gateways", { name: "paypal" })

    if (!gatewayConfig) {
      return NextResponse.json({ error: "Gateway not configured" }, { status: 400 })
    }

    // Initialize and verify webhook
    const gateway = paymentManager.getGateway("paypal")
    if (!gateway) {
      return NextResponse.json({ error: "Gateway not found" }, { status: 400 })
    }

    gateway.initialize(gatewayConfig.config)

    if (!gateway.verifyWebhook(payload, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    // Process webhook based on event type
    switch (payload.event_type) {
      case "BILLING.SUBSCRIPTION.ACTIVATED":
        await skydb.updateOne(
          "system",
          "subscriptions",
          { gatewaySubscriptionId: payload.resource.id },
          {
            $set: {
              status: "active",
              activatedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          },
        )
        break

      case "BILLING.SUBSCRIPTION.CANCELLED":
        await skydb.updateOne(
          "system",
          "subscriptions",
          { gatewaySubscriptionId: payload.resource.id },
          {
            $set: {
              status: "cancelled",
              cancelledAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          },
        )
        break

      case "PAYMENT.CAPTURE.COMPLETED":
        // Record payment
        await skydb.insertOne("system", "payments", {
          id: `pay_${Date.now()}`,
          subscriptionId: payload.resource.supplementary_data?.related_ids?.order_id,
          amount: Number.parseFloat(payload.resource.amount.value),
          currency: payload.resource.amount.currency_code,
          status: "completed",
          gatewayPaymentId: payload.resource.id,
          createdAt: new Date().toISOString(),
        })
        break
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("PayPal webhook error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { paymentManager } from "@/lib/payment-gateways"
import { SkyDB } from "@/lib/skydb"

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json()
    const signature = request.headers.get("x-razorpay-signature") || ""

    // Get Razorpay gateway configuration
    const skydb = new SkyDB()
    const gatewayConfig = await skydb.findOne("system", "payment_gateways", { name: "razorpay" })

    if (!gatewayConfig) {
      return NextResponse.json({ error: "Gateway not configured" }, { status: 400 })
    }

    // Initialize and verify webhook
    const gateway = paymentManager.getGateway("razorpay")
    if (!gateway) {
      return NextResponse.json({ error: "Gateway not found" }, { status: 400 })
    }

    gateway.initialize(gatewayConfig.config)

    if (!gateway.verifyWebhook(payload, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    // Process webhook based on event type
    switch (payload.event) {
      case "subscription.activated":
        await skydb.updateOne(
          "system",
          "subscriptions",
          { gatewaySubscriptionId: payload.payload.subscription.entity.id },
          {
            $set: {
              status: "active",
              activatedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          },
        )
        break

      case "subscription.cancelled":
        await skydb.updateOne(
          "system",
          "subscriptions",
          { gatewaySubscriptionId: payload.payload.subscription.entity.id },
          {
            $set: {
              status: "cancelled",
              cancelledAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          },
        )
        break

      case "payment.captured":
        // Record payment
        await skydb.insertOne("system", "payments", {
          id: `pay_${Date.now()}`,
          subscriptionId: payload.payload.payment.entity.notes?.subscription_id,
          amount: payload.payload.payment.entity.amount / 100, // Convert from paise
          currency: payload.payload.payment.entity.currency,
          status: "completed",
          gatewayPaymentId: payload.payload.payment.entity.id,
          createdAt: new Date().toISOString(),
        })
        break
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Razorpay webhook error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}

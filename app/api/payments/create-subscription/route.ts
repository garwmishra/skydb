import { type NextRequest, NextResponse } from "next/server"
import { paymentManager } from "@/lib/payment-gateways"
import { SkyDB } from "@/lib/skydb"
import { authenticateRequest } from "@/lib/api-middleware"

export async function POST(request: NextRequest) {
  try {
    const authResult = await authenticateRequest(request)
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 401 })
    }

    const { planId, gatewayName } = await request.json()

    if (!planId || !gatewayName) {
      return NextResponse.json({ error: "Plan ID and gateway name are required" }, { status: 400 })
    }

    const skydb = new SkyDB()

    // Get plan details
    const plan = await skydb.findOne("system", "plans", { id: planId })
    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 })
    }

    // Get gateway configuration
    const gatewayConfig = await skydb.findOne("system", "payment_gateways", { name: gatewayName })
    if (!gatewayConfig || !gatewayConfig.enabled) {
      return NextResponse.json({ error: "Payment gateway not configured" }, { status: 400 })
    }

    // Initialize gateway
    const gateway = paymentManager.getGateway(gatewayName)
    if (!gateway) {
      return NextResponse.json({ error: "Invalid payment gateway" }, { status: 400 })
    }

    gateway.initialize(gatewayConfig.config)

    // Create subscription
    const subscription = await gateway.createSubscription(planId, authResult.user.id, plan.price)

    // Save subscription to database
    await skydb.insertOne("system", "subscriptions", {
      id: `sub_${Date.now()}_${authResult.user.id}`,
      userId: authResult.user.id,
      planId,
      gatewayName,
      gatewaySubscriptionId: subscription.id || subscription.subscriptionId,
      status: "pending",
      amount: plan.price,
      currency: plan.currency || "USD",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    return NextResponse.json({
      success: true,
      subscription,
      redirectUrl: subscription.links?.find((link: any) => link.rel === "approve")?.href || subscription.short_url,
    })
  } catch (error) {
    console.error("Subscription creation error:", error)
    return NextResponse.json({ error: "Failed to create subscription" }, { status: 500 })
  }
}

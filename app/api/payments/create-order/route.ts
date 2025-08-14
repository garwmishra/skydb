import { type NextRequest, NextResponse } from "next/server"
import { PaymentGateway } from "@/lib/payment-gateways"
import { SkyDB } from "@/lib/skydb-advanced"
import { verifyAuth } from "@/lib/api-middleware"

export async function POST(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request)
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 401 })
    }

    const { planId, gateway } = await request.json()
    const skydb = new SkyDB()

    // Get plan details
    const plan = await skydb.findOne("system", "plans", { _id: planId })
    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 })
    }

    // Get user details
    const user = await skydb.findOne("system", "users", { _id: authResult.user.id })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Get payment gateway config
    const paymentConfig = await skydb.findOne("system", "settings", { key: "payment_gateways" })
    if (!paymentConfig) {
      return NextResponse.json({ error: "Payment gateways not configured" }, { status: 500 })
    }

    const paymentGateway = new PaymentGateway(paymentConfig.value)
    const orderId = `order_${Date.now()}_${user._id}`

    let orderResult
    switch (gateway) {
      case "cashfree":
        orderResult = await paymentGateway.createCashfreeOrder({
          orderId,
          amount: plan.price,
          currency: plan.currency || "INR",
          customerDetails: {
            customerId: user._id,
            customerName: user.name,
            customerEmail: user.email,
            customerPhone: user.phone || "9999999999",
          },
        })
        break

      case "razorpay":
        orderResult = await paymentGateway.createRazorpayOrder({
          amount: plan.price,
          currency: plan.currency || "INR",
          receipt: orderId,
          notes: {
            planId: plan._id,
            userId: user._id,
          },
        })
        break

      case "paypal":
        orderResult = await paymentGateway.createPayPalOrder({
          amount: plan.price,
          currency: plan.currency || "USD",
          description: `SkyDB ${plan.name} Plan`,
          customId: orderId,
        })
        break

      default:
        return NextResponse.json({ error: "Invalid payment gateway" }, { status: 400 })
    }

    // Store order in database
    await skydb.insertOne("system", "orders", {
      _id: orderId,
      userId: user._id,
      planId: plan._id,
      gateway,
      amount: plan.price,
      currency: plan.currency || "INR",
      status: "pending",
      gatewayOrderId: orderResult.id || orderResult.order_id,
      createdAt: new Date().toISOString(),
    })

    return NextResponse.json({ success: true, order: orderResult, orderId })
  } catch (error) {
    console.error("Payment order creation error:", error)
    return NextResponse.json({ error: "Failed to create payment order" }, { status: 500 })
  }
}

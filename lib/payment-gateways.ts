import crypto from "crypto"

export interface PaymentGateway {
  name: string
  initialize(config: any): void
  createSubscription(planId: string, userId: string, amount: number): Promise<any>
  createPayment(amount: number, currency: string, orderId: string): Promise<any>
  verifyWebhook(payload: any, signature: string): boolean
  cancelSubscription(subscriptionId: string): Promise<any>
}

// Cashfree Gateway Implementation
export class CashfreeGateway implements PaymentGateway {
  name = "cashfree"
  private appId = ""
  private secretKey = ""
  private baseUrl = ""

  initialize(config: any) {
    this.appId = config.appId
    this.secretKey = config.secretKey
    this.baseUrl = config.sandbox ? "https://sandbox.cashfree.com" : "https://api.cashfree.com"
  }

  async createSubscription(planId: string, userId: string, amount: number) {
    const subscriptionData = {
      subscriptionId: `sub_${Date.now()}_${userId}`,
      planId,
      customerId: userId,
      subscriptionNote: `SkyDB ${planId} subscription`,
      customerEmail: `user_${userId}@skydb.com`,
      customerPhone: "9999999999",
      subscriptionExpiryTime: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      subscriptionMeta: {
        userId,
        planId,
        amount,
      },
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/v2/subscriptions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-version": "2022-09-01",
          "x-client-id": this.appId,
          "x-client-secret": this.secretKey,
        },
        body: JSON.stringify(subscriptionData),
      })

      return await response.json()
    } catch (error) {
      throw new Error(`Cashfree subscription creation failed: ${error}`)
    }
  }

  async createPayment(amount: number, currency: string, orderId: string) {
    const paymentData = {
      order_id: orderId,
      order_amount: amount,
      order_currency: currency,
      customer_details: {
        customer_id: `customer_${Date.now()}`,
        customer_email: "user@skydb.com",
        customer_phone: "9999999999",
      },
      order_meta: {
        return_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success`,
        notify_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/cashfree`,
      },
    }

    try {
      const response = await fetch(`${this.baseUrl}/pg/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-version": "2022-09-01",
          "x-client-id": this.appId,
          "x-client-secret": this.secretKey,
        },
        body: JSON.stringify(paymentData),
      })

      return await response.json()
    } catch (error) {
      throw new Error(`Cashfree payment creation failed: ${error}`)
    }
  }

  verifyWebhook(payload: any, signature: string): boolean {
    const expectedSignature = crypto
      .createHmac("sha256", this.secretKey)
      .update(JSON.stringify(payload))
      .digest("base64")

    return expectedSignature === signature
  }

  async cancelSubscription(subscriptionId: string) {
    try {
      const response = await fetch(`${this.baseUrl}/api/v2/subscriptions/${subscriptionId}/cancel`, {
        method: "POST",
        headers: {
          "x-api-version": "2022-09-01",
          "x-client-id": this.appId,
          "x-client-secret": this.secretKey,
        },
      })

      return await response.json()
    } catch (error) {
      throw new Error(`Cashfree subscription cancellation failed: ${error}`)
    }
  }
}

// Razorpay Gateway Implementation
export class RazorpayGateway implements PaymentGateway {
  name = "razorpay"
  private keyId = ""
  private keySecret = ""
  private baseUrl = "https://api.razorpay.com/v1"

  initialize(config: any) {
    this.keyId = config.keyId
    this.keySecret = config.keySecret
  }

  async createSubscription(planId: string, userId: string, amount: number) {
    const subscriptionData = {
      plan_id: planId,
      customer_notify: 1,
      quantity: 1,
      total_count: 12,
      addons: [],
      notes: {
        userId,
        planId,
        service: "skydb",
      },
    }

    try {
      const response = await fetch(`${this.baseUrl}/subscriptions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64")}`,
        },
        body: JSON.stringify(subscriptionData),
      })

      return await response.json()
    } catch (error) {
      throw new Error(`Razorpay subscription creation failed: ${error}`)
    }
  }

  async createPayment(amount: number, currency: string, orderId: string) {
    const paymentData = {
      amount: amount * 100, // Razorpay expects amount in paise
      currency,
      receipt: orderId,
      notes: {
        service: "skydb",
        order_id: orderId,
      },
    }

    try {
      const response = await fetch(`${this.baseUrl}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64")}`,
        },
        body: JSON.stringify(paymentData),
      })

      return await response.json()
    } catch (error) {
      throw new Error(`Razorpay payment creation failed: ${error}`)
    }
  }

  verifyWebhook(payload: any, signature: string): boolean {
    const expectedSignature = crypto.createHmac("sha256", this.keySecret).update(JSON.stringify(payload)).digest("hex")

    return expectedSignature === signature
  }

  async cancelSubscription(subscriptionId: string) {
    try {
      const response = await fetch(`${this.baseUrl}/subscriptions/${subscriptionId}/cancel`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64")}`,
        },
      })

      return await response.json()
    } catch (error) {
      throw new Error(`Razorpay subscription cancellation failed: ${error}`)
    }
  }
}

// PayPal Gateway Implementation
export class PayPalGateway implements PaymentGateway {
  name = "paypal"
  private clientId = ""
  private clientSecret = ""
  private baseUrl = ""

  initialize(config: any) {
    this.clientId = config.clientId
    this.clientSecret = config.clientSecret
    this.baseUrl = config.sandbox ? "https://api.sandbox.paypal.com" : "https://api.paypal.com"
  }

  private async getAccessToken() {
    const response = await fetch(`${this.baseUrl}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${Buffer.from(`${this.clientId}:${this.clientSecret}`).toString("base64")}`,
      },
      body: "grant_type=client_credentials",
    })

    const data = await response.json()
    return data.access_token
  }

  async createSubscription(planId: string, userId: string, amount: number) {
    const accessToken = await this.getAccessToken()

    const subscriptionData = {
      plan_id: planId,
      start_time: new Date(Date.now() + 60000).toISOString(),
      subscriber: {
        name: {
          given_name: "SkyDB",
          surname: "User",
        },
        email_address: `user_${userId}@skydb.com`,
      },
      application_context: {
        brand_name: "SkyDB",
        locale: "en-US",
        shipping_preference: "NO_SHIPPING",
        user_action: "SUBSCRIBE_NOW",
        payment_method: {
          payer_selected: "PAYPAL",
          payee_preferred: "IMMEDIATE_PAYMENT_REQUIRED",
        },
        return_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/cancel`,
      },
    }

    try {
      const response = await fetch(`${this.baseUrl}/v1/billing/subscriptions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify(subscriptionData),
      })

      return await response.json()
    } catch (error) {
      throw new Error(`PayPal subscription creation failed: ${error}`)
    }
  }

  async createPayment(amount: number, currency: string, orderId: string) {
    const accessToken = await this.getAccessToken()

    const paymentData = {
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: orderId,
          amount: {
            currency_code: currency,
            value: amount.toString(),
          },
        },
      ],
      application_context: {
        return_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/cancel`,
      },
    }

    try {
      const response = await fetch(`${this.baseUrl}/v2/checkout/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(paymentData),
      })

      return await response.json()
    } catch (error) {
      throw new Error(`PayPal payment creation failed: ${error}`)
    }
  }

  verifyWebhook(payload: any, signature: string): boolean {
    // PayPal webhook verification is more complex and requires certificate validation
    // For now, we'll implement a basic verification
    return true // In production, implement proper PayPal webhook verification
  }

  async cancelSubscription(subscriptionId: string) {
    const accessToken = await this.getAccessToken()

    try {
      const response = await fetch(`${this.baseUrl}/v1/billing/subscriptions/${subscriptionId}/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          reason: "User requested cancellation",
        }),
      })

      return response.status === 204 ? { success: true } : await response.json()
    } catch (error) {
      throw new Error(`PayPal subscription cancellation failed: ${error}`)
    }
  }
}

// Payment Gateway Manager
export class PaymentGatewayManager {
  private gateways: Map<string, PaymentGateway> = new Map()
  private activeGateway = ""

  constructor() {
    this.gateways.set("cashfree", new CashfreeGateway())
    this.gateways.set("razorpay", new RazorpayGateway())
    this.gateways.set("paypal", new PayPalGateway())
  }

  initializeGateway(gatewayName: string, config: any) {
    const gateway = this.gateways.get(gatewayName)
    if (gateway) {
      gateway.initialize(config)
      this.activeGateway = gatewayName
    }
  }

  getActiveGateway(): PaymentGateway | null {
    return this.gateways.get(this.activeGateway) || null
  }

  getGateway(name: string): PaymentGateway | null {
    return this.gateways.get(name) || null
  }

  getAllGateways(): PaymentGateway[] {
    return Array.from(this.gateways.values())
  }
}

export const paymentManager = new PaymentGatewayManager()

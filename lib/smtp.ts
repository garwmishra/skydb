interface EmailConfig {
  host: string
  port: number
  secure: boolean
  auth: {
    user: string
    pass: string
  }
}

interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

export class SMTPService {
  private config: EmailConfig

  constructor() {
    this.config = {
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number.parseInt(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER || "",
        pass: process.env.SMTP_PASS || "",
      },
    }
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      // For now, just log the email (in production, use nodemailer)
      console.log("Sending email:", {
        to: options.to,
        subject: options.subject,
        html: options.html,
      })

      // Simulate email sending
      return true
    } catch (error) {
      console.error("Failed to send email:", error)
      return false
    }
  }

  async sendVerificationEmail(email: string, verificationCode: string): Promise<boolean> {
    const verificationUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/verify?code=${verificationCode}&email=${email}`

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Welcome to SkyDB!</h2>
        <p>Thank you for signing up. Please verify your email address by clicking the button below:</p>
        <a href="${verificationUrl}" style="display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0;">
          Verify Email Address
        </a>
        <p>Or copy and paste this link in your browser:</p>
        <p style="word-break: break-all; color: #6b7280;">${verificationUrl}</p>
        <p>This verification link will expire in 24 hours.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
        <p style="color: #6b7280; font-size: 14px;">
          If you didn't create an account with SkyDB, you can safely ignore this email.
        </p>
      </div>
    `

    return this.sendEmail({
      to: email,
      subject: "Verify your SkyDB account",
      html,
      text: `Welcome to SkyDB! Please verify your email by visiting: ${verificationUrl}`,
    })
  }
}

export const smtpService = new SMTPService()

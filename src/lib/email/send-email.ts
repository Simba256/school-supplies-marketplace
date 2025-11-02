import { resend, FROM_EMAIL, REPLY_TO_EMAIL } from './resend'
import type { ReactElement } from 'react'

interface SendEmailOptions {
  to: string | string[]
  subject: string
  react: ReactElement
}

export async function sendEmail({ to, subject, react }: SendEmailOptions) {
  try {
    // Check if we should skip emails in development
    if (process.env.SKIP_EMAILS === 'true') {
      console.log('📧 Email skipped (SKIP_EMAILS=true):', { to, subject })
      return { success: true, skipped: true }
    }

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      react,
      reply_to: REPLY_TO_EMAIL,
    })

    if (error) {
      console.error('❌ Failed to send email:', error)
      return { success: false, error }
    }

    console.log('✅ Email sent successfully:', { to, subject, id: data?.id })
    return { success: true, data }
  } catch (error) {
    console.error('❌ Unexpected error sending email:', error)
    return { success: false, error }
  }
}

// Helper functions for specific email types
export async function sendOrderConfirmationEmail(params: {
  to: string
  orderId: string
  orderNumber: string
  customerName: string
  orderDate: string
  items: Array<{
    name: string
    quantity: number
    price: number
  }>
  subtotal: number
  tax: number
  shipping: number
  total: number
  shippingAddress: {
    full_name: string
    address_line1: string
    address_line2?: string
    city: string
    state: string
    postal_code: string
  }
  guestToken?: string | null
}) {
  const { OrderConfirmationEmail } = await import('./templates/order-confirmation')

  return sendEmail({
    to: params.to,
    subject: `Order Confirmation - ${params.orderNumber}`,
    react: OrderConfirmationEmail({
      orderId: params.orderId,
      orderNumber: params.orderNumber,
      customerName: params.customerName,
      orderDate: params.orderDate,
      items: params.items,
      subtotal: params.subtotal,
      tax: params.tax,
      shipping: params.shipping,
      total: params.total,
      shippingAddress: params.shippingAddress,
      guestToken: params.guestToken,
    }),
  })
}

export async function sendWelcomeEmail(params: {
  to: string
  name: string
}) {
  const { WelcomeEmail } = await import('./templates/welcome-email')

  return sendEmail({
    to: params.to,
    subject: 'Welcome to School Supplies Marketplace! 🎒',
    react: WelcomeEmail({
      name: params.name,
      email: params.to,
    }),
  })
}

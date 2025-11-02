import React from 'react'

interface OrderConfirmationEmailProps {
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
}

export const OrderConfirmationEmail = ({
  orderId,
  orderNumber,
  customerName,
  orderDate,
  items,
  subtotal,
  tax,
  shipping,
  total,
  shippingAddress,
  guestToken,
}: OrderConfirmationEmailProps) => {
  // Build order URL - use guest token if available, otherwise use regular order ID
  const orderUrl = guestToken
    ? `${process.env.NEXT_PUBLIC_APP_URL}/guest-order?token=${guestToken}`
    : `${process.env.NEXT_PUBLIC_APP_URL}/orders/${orderId}`
  return (
    <html>
      <head>
        <style>{`
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            text-align: center;
            padding: 20px 0;
            border-bottom: 2px solid #2563eb;
            margin-bottom: 30px;
          }
          .header h1 {
            color: #2563eb;
            margin: 0;
            font-size: 28px;
          }
          .order-info {
            background-color: #f8fafc;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
          }
          .order-info h2 {
            margin-top: 0;
            color: #1e293b;
          }
          .order-number {
            font-size: 18px;
            font-weight: bold;
            color: #2563eb;
          }
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          .items-table th {
            background-color: #f1f5f9;
            padding: 12px;
            text-align: left;
            font-weight: 600;
            border-bottom: 2px solid #e2e8f0;
          }
          .items-table td {
            padding: 12px;
            border-bottom: 1px solid #e2e8f0;
          }
          .totals {
            margin-left: auto;
            width: 300px;
            margin-bottom: 30px;
          }
          .totals-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
          }
          .totals-row.total {
            font-size: 18px;
            font-weight: bold;
            border-top: 2px solid #e2e8f0;
            padding-top: 12px;
            margin-top: 8px;
          }
          .address-box {
            background-color: #f8fafc;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
          }
          .address-box h3 {
            margin-top: 0;
            color: #1e293b;
          }
          .footer {
            text-align: center;
            padding-top: 30px;
            border-top: 1px solid #e2e8f0;
            color: #64748b;
            font-size: 14px;
          }
          .button {
            display: inline-block;
            background-color: #2563eb;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 6px;
            margin: 20px 0;
            font-weight: 600;
          }
        `}</style>
      </head>
      <body>
        <div className="header">
          <h1>School Supplies Marketplace</h1>
        </div>

        <div className="order-info">
          <h2>Order Confirmed! 🎉</h2>
          <p>Hi {customerName},</p>
          <p>
            Thank you for your order! We've received your order and it's being processed.
          </p>
          <p>
            <strong>Order Number:</strong>{' '}
            <span className="order-number">{orderNumber}</span>
          </p>
          <p>
            <strong>Order Date:</strong> {orderDate}
          </p>
        </div>

        <h3>Order Details</h3>
        <table className="items-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={index}>
                <td>{item.name}</td>
                <td>{item.quantity}</td>
                <td>${(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="totals">
          <div className="totals-row">
            <span>Subtotal:</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="totals-row">
            <span>Tax:</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          <div className="totals-row">
            <span>Shipping:</span>
            <span>${shipping.toFixed(2)}</span>
          </div>
          <div className="totals-row total">
            <span>Total:</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>

        <div className="address-box">
          <h3>Shipping Address</h3>
          <p>
            {shippingAddress.full_name}<br />
            {shippingAddress.address_line1}<br />
            {shippingAddress.address_line2 && (
              <>
                {shippingAddress.address_line2}<br />
              </>
            )}
            {shippingAddress.city}, {shippingAddress.state} {shippingAddress.postal_code}
          </p>
        </div>

        <div style={{ textAlign: 'center' }}>
          <a
            href={orderUrl}
            className="button"
            style={{
              display: 'inline-block',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              padding: '12px 30px',
              textDecoration: 'none',
              borderRadius: '6px',
              margin: '20px 0',
              fontWeight: '600'
            }}
          >
            View Order Details
          </a>
        </div>

        <div className="footer">
          <p>
            If you have any questions, please contact us at{' '}
            <a href="mailto:support@schoolsupplies.com">support@schoolsupplies.com</a>
          </p>
          <p>Thank you for shopping with School Supplies Marketplace!</p>
        </div>
      </body>
    </html>
  )
}

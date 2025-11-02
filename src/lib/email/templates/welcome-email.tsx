import React from 'react'

interface WelcomeEmailProps {
  name: string
  email: string
}

export const WelcomeEmail = ({ name, email }: WelcomeEmailProps) => {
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
          .content {
            padding: 20px 0;
          }
          .content h2 {
            color: #1e293b;
          }
          .features {
            background-color: #f8fafc;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .feature {
            margin: 15px 0;
            padding-left: 25px;
            position: relative;
          }
          .feature:before {
            content: "✓";
            position: absolute;
            left: 0;
            color: #2563eb;
            font-weight: bold;
            font-size: 18px;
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
          .footer {
            text-align: center;
            padding-top: 30px;
            border-top: 1px solid #e2e8f0;
            color: #64748b;
            font-size: 14px;
            margin-top: 30px;
          }
        `}</style>
      </head>
      <body>
        <div className="header">
          <h1>School Supplies Marketplace</h1>
        </div>

        <div className="content">
          <h2>Welcome to School Supplies Marketplace! 🎒</h2>

          <p>Hi {name},</p>

          <p>
            Thank you for creating an account with us! We're excited to help you find
            all the school supplies you need, whether you're a parent shopping for your
            children or an educator preparing for the school year.
          </p>

          <div className="features">
            <h3>What you can do with your account:</h3>
            <div className="feature">
              Browse thousands of quality school supplies
            </div>
            <div className="feature">
              Save your favorite items for later
            </div>
            <div className="feature">
              Track your orders in real-time
            </div>
            <div className="feature">
              Save multiple shipping addresses
            </div>
            <div className="feature">
              Access exclusive deals and promotions
            </div>
          </div>

          <p>
            Ready to get started? Browse our catalog and add your favorite items to your cart!
          </p>

          <div style={{ textAlign: 'center' }}>
            <a href={`${process.env.NEXT_PUBLIC_APP_URL}/products`} className="button">
              Start Shopping
            </a>
          </div>

          <p>
            <strong>Need help?</strong><br />
            Our support team is here to assist you. Feel free to reach out anytime
            at <a href="mailto:support@schoolsupplies.com">support@schoolsupplies.com</a>
          </p>
        </div>

        <div className="footer">
          <p>
            You received this email because you created an account at School Supplies Marketplace.
          </p>
          <p>
            <strong>Account Email:</strong> {email}
          </p>
          <p>Happy shopping! 📚✏️</p>
        </div>
      </body>
    </html>
  )
}

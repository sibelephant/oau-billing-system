// Payment processing logic for Nigerian payment gateways
import { sql } from "./database"
import type { Payment, Bill } from "./database"

export interface PaymentRequest {
  billId: number
  userId: number
  amount: number
  paymentMethod: "bank_transfer" | "card" | "ussd" | "mobile_money" | "pos"
  customerEmail?: string
  customerPhone?: string
}

export interface PaymentResponse {
  success: boolean
  transactionReference: string
  paymentUrl?: string
  ussdCode?: string
  error?: string
}

export interface PaymentVerification {
  success: boolean
  status: "pending" | "completed" | "failed" | "refunded"
  amount: number
  transactionReference: string
  paidAt?: Date
}

// Nigerian payment gateway integration (Paystack/Flutterwave simulation)
export class PaymentService {
  private apiKey: string
  private baseUrl: string

  constructor() {
    this.apiKey = process.env.PAYSTACK_SECRET_KEY || "sk_test_mock_key"
    this.baseUrl = "https://api.paystack.co"
  }

  async initializePayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      // Validate bill exists and belongs to user
      const bills = await sql`
        SELECT * FROM bills 
        WHERE id = ${request.billId} 
        AND user_id = ${request.userId}
        AND status IN ('pending', 'overdue')
      `

      if (bills.length === 0) {
        return { success: false, transactionReference: "", error: "Bill not found or already paid" }
      }

      const bill = bills[0] as Bill

      // Generate transaction reference
      const transactionReference = `OAU_${Date.now()}_${request.billId}`

      // Create payment record
      await sql`
        INSERT INTO payments (
          bill_id, user_id, amount, payment_method, 
          transaction_reference, payment_status
        ) VALUES (
          ${request.billId}, ${request.userId}, ${request.amount},
          ${request.paymentMethod}, ${transactionReference}, 'pending'
        )
      `

      // Simulate different payment methods
      switch (request.paymentMethod) {
        case "card":
          return this.initializeCardPayment(request, transactionReference)
        case "bank_transfer":
          return this.initializeBankTransfer(request, transactionReference)
        case "ussd":
          return this.initializeUSSDPayment(request, transactionReference)
        case "mobile_money":
          return this.initializeMobileMoneyPayment(request, transactionReference)
        case "pos":
          return this.initializePOSPayment(request, transactionReference)
        default:
          return { success: false, transactionReference: "", error: "Unsupported payment method" }
      }
    } catch (error) {
      console.error("Payment initialization error:", error)
      return { success: false, transactionReference: "", error: "Payment initialization failed" }
    }
  }

  private async initializeCardPayment(request: PaymentRequest, reference: string): Promise<PaymentResponse> {
    // Simulate Paystack card payment initialization
    const paymentData = {
      email: request.customerEmail,
      amount: request.amount * 100, // Convert to kobo
      reference,
      callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/callback`,
      metadata: {
        bill_id: request.billId,
        user_id: request.userId,
      },
    }

    // In production, make actual API call to Paystack
    // const response = await fetch(`${this.baseUrl}/transaction/initialize`, {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${this.apiKey}`,
    //     'Content-Type': 'application/json'
    //   },
    //   body: JSON.stringify(paymentData)
    // })

    // Mock response for demo
    return {
      success: true,
      transactionReference: reference,
      paymentUrl: `https://checkout.paystack.com/${reference}`,
    }
  }

  private async initializeBankTransfer(request: PaymentRequest, reference: string): Promise<PaymentResponse> {
    // Generate virtual account details for bank transfer
    return {
      success: true,
      transactionReference: reference,
      // In production, this would be actual bank details
      paymentUrl: `/payment/bank-transfer/${reference}`,
    }
  }

  private async initializeUSSDPayment(request: PaymentRequest, reference: string): Promise<PaymentResponse> {
    // Generate USSD code for payment
    const ussdCode = `*737*000*${request.amount}*${reference.slice(-6)}#`

    return {
      success: true,
      transactionReference: reference,
      ussdCode,
    }
  }

  private async initializeMobileMoneyPayment(request: PaymentRequest, reference: string): Promise<PaymentResponse> {
    return {
      success: true,
      transactionReference: reference,
      paymentUrl: `/payment/mobile-money/${reference}`,
    }
  }

  private async initializePOSPayment(request: PaymentRequest, reference: string): Promise<PaymentResponse> {
    return {
      success: true,
      transactionReference: reference,
      paymentUrl: `/payment/pos/${reference}`,
    }
  }

  async verifyPayment(transactionReference: string): Promise<PaymentVerification> {
    try {
      // In production, verify with actual payment gateway
      // const response = await fetch(`${this.baseUrl}/transaction/verify/${transactionReference}`, {
      //   headers: {
      //     'Authorization': `Bearer ${this.apiKey}`
      //   }
      // })

      // Mock verification for demo
      const isSuccessful = Math.random() > 0.1 // 90% success rate for demo

      if (isSuccessful) {
        // Update payment status
        await sql`
          UPDATE payments 
          SET payment_status = 'completed', payment_date = CURRENT_TIMESTAMP
          WHERE transaction_reference = ${transactionReference}
        `

        // Update bill status
        const payments = await sql`
          SELECT bill_id FROM payments 
          WHERE transaction_reference = ${transactionReference}
        `

        if (payments.length > 0) {
          await sql`
            UPDATE bills 
            SET status = 'paid', updated_at = CURRENT_TIMESTAMP
            WHERE id = ${payments[0].bill_id}
          `
        }

        return {
          success: true,
          status: "completed",
          amount: 0, // Would be from API response
          transactionReference,
          paidAt: new Date(),
        }
      } else {
        await sql`
          UPDATE payments 
          SET payment_status = 'failed'
          WHERE transaction_reference = ${transactionReference}
        `

        return {
          success: false,
          status: "failed",
          amount: 0,
          transactionReference,
        }
      }
    } catch (error) {
      console.error("Payment verification error:", error)
      return {
        success: false,
        status: "failed",
        amount: 0,
        transactionReference,
      }
    }
  }

  async getPaymentHistory(userId: number, limit = 20): Promise<Payment[]> {
    try {
      const payments = await sql`
        SELECT p.*, b.bill_period_start, b.bill_period_end, m.meter_number
        FROM payments p
        JOIN bills b ON p.bill_id = b.id
        JOIN meters m ON b.meter_id = m.id
        WHERE p.user_id = ${userId}
        ORDER BY p.created_at DESC
        LIMIT ${limit}
      `
      return payments as Payment[]
    } catch (error) {
      console.error("Error getting payment history:", error)
      return []
    }
  }

  async processRefund(paymentId: number, reason: string): Promise<boolean> {
    try {
      // In production, process refund with payment gateway
      await sql`
        UPDATE payments 
        SET payment_status = 'refunded'
        WHERE id = ${paymentId}
      `

      // Update bill status back to pending
      const payments = await sql`
        SELECT bill_id FROM payments WHERE id = ${paymentId}
      `

      if (payments.length > 0) {
        await sql`
          UPDATE bills 
          SET status = 'pending', updated_at = CURRENT_TIMESTAMP
          WHERE id = ${payments[0].bill_id}
        `
      }

      return true
    } catch (error) {
      console.error("Refund processing error:", error)
      return false
    }
  }
}

// Singleton instance
export const paymentService = new PaymentService()

// Utility functions
export function formatNairaAmount(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(amount)
}

export function getPaymentMethodName(method: string): string {
  const methods: Record<string, string> = {
    bank_transfer: "Bank Transfer",
    card: "Debit/Credit Card",
    ussd: "USSD Code",
    mobile_money: "Mobile Money",
    pos: "POS Terminal",
  }
  return methods[method] || method
}

export function getPaymentStatusColor(status: string): string {
  switch (status) {
    case "completed":
      return "bg-green-500/20 text-green-400 border-green-500/30"
    case "pending":
      return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
    case "failed":
      return "bg-red-500/20 text-red-400 border-red-500/30"
    case "refunded":
      return "bg-blue-500/20 text-blue-400 border-blue-500/30"
    default:
      return "bg-gray-500/20 text-gray-400 border-gray-500/30"
  }
}

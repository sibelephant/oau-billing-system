import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { paymentService } from "@/lib/payments"

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const user = verifyToken(token)
    if (!user) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const body = await request.json()
    const { transactionReference } = body

    if (!transactionReference) {
      return NextResponse.json({ error: "Transaction reference required" }, { status: 400 })
    }

    const verification = await paymentService.verifyPayment(transactionReference)

    return NextResponse.json({
      success: verification.success,
      status: verification.status,
      message: verification.success ? "Payment verified successfully" : "Payment verification failed",
    })
  } catch (error) {
    console.error("Payment verification API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

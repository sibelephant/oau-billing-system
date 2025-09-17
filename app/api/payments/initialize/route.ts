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
    const { billId, amount, paymentMethod, customerEmail, customerPhone } = body

    if (!billId || !amount || !paymentMethod) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const paymentResponse = await paymentService.initializePayment({
      billId,
      userId: user.id,
      amount,
      paymentMethod,
      customerEmail: customerEmail || user.email,
      customerPhone,
    })

    if (!paymentResponse.success) {
      return NextResponse.json({ error: paymentResponse.error }, { status: 400 })
    }

    return NextResponse.json({
      message: "Payment initialized successfully",
      transactionReference: paymentResponse.transactionReference,
      paymentUrl: paymentResponse.paymentUrl,
      ussdCode: paymentResponse.ussdCode,
    })
  } catch (error) {
    console.error("Payment initialization API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

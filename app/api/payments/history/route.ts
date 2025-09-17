import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { paymentService } from "@/lib/payments"

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const user = verifyToken(token)
    if (!user) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "20")

    const payments = await paymentService.getPaymentHistory(user.id, limit)

    return NextResponse.json({ payments })
  } catch (error) {
    console.error("Payment history API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

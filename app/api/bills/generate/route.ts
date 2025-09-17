import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { generateBill } from "@/lib/billing"

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const user = verifyToken(token)
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const body = await request.json()
    const { userId, meterId, periodStart, periodEnd } = body

    if (!userId || !meterId || !periodStart || !periodEnd) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const result = await generateBill(userId, meterId, new Date(periodStart), new Date(periodEnd))

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    return NextResponse.json({ message: "Bill generated successfully", bill: result.bill })
  } catch (error) {
    console.error("Generate bill API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

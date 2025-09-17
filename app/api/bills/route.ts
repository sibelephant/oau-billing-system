import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { getUserBills, getAllBills } from "@/lib/billing"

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
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")

    if (user.role === "admin") {
      // Admin can see all bills
      const { bills, total } = await getAllBills(page, limit)
      return NextResponse.json({ bills, total, page, limit })
    } else {
      // Regular users see only their bills
      const bills = await getUserBills(user.id, limit)
      return NextResponse.json({ bills })
    }
  } catch (error) {
    console.error("Bills API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

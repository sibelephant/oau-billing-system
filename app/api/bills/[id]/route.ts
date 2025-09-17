import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { sql } from "@/lib/database"
import { updateBillStatus } from "@/lib/billing"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const user = verifyToken(token)
    if (!user) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const billId = Number.parseInt(params.id)

    let bills
    if (user.role === "admin") {
      bills = await sql`
        SELECT b.*, u.first_name, u.last_name, u.email, m.meter_number, m.location
        FROM bills b
        JOIN users u ON b.user_id = u.id
        JOIN meters m ON b.meter_id = m.id
        WHERE b.id = ${billId}
      `
    } else {
      bills = await sql`
        SELECT b.*, m.meter_number, m.location
        FROM bills b
        JOIN meters m ON b.meter_id = m.id
        WHERE b.id = ${billId} AND b.user_id = ${user.id}
      `
    }

    if (bills.length === 0) {
      return NextResponse.json({ error: "Bill not found" }, { status: 404 })
    }

    return NextResponse.json({ bill: bills[0] })
  } catch (error) {
    console.error("Get bill API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const user = verifyToken(token)
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const billId = Number.parseInt(params.id)
    const body = await request.json()
    const { status } = body

    if (!status || !["pending", "paid", "overdue", "cancelled"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 })
    }

    const success = await updateBillStatus(billId, status)

    if (!success) {
      return NextResponse.json({ error: "Failed to update bill" }, { status: 400 })
    }

    return NextResponse.json({ message: "Bill updated successfully" })
  } catch (error) {
    console.error("Update bill API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { aiModelService } from "@/lib/ai-models"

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
    const { meterId, predictionDate, features } = body

    if (!meterId || !predictionDate) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Check if user owns the meter (unless admin)
    if (user.role !== "admin") {
      const { sql } = await import("@/lib/database")
      const meters = await sql`
        SELECT id FROM meters WHERE id = ${meterId} AND user_id = ${user.id}
      `
      if (meters.length === 0) {
        return NextResponse.json({ error: "Meter not found or access denied" }, { status: 403 })
      }
    }

    const prediction = await aiModelService.predictConsumption({
      meterId,
      predictionDate: new Date(predictionDate),
      features,
    })

    return NextResponse.json({ prediction })
  } catch (error) {
    console.error("Prediction API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

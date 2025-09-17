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
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const body = await request.json()
    const { meterId, readingValue } = body

    if (!meterId || readingValue === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const anomaly = await aiModelService.detectAnomalies(meterId, readingValue)

    return NextResponse.json({ anomaly })
  } catch (error) {
    console.error("Anomaly detection API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

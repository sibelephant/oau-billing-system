import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { getModelPerformanceMetrics, aiModelService } from "@/lib/ai-models"

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const user = verifyToken(token)
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const modelVersion = searchParams.get("version")

    const metrics = await getModelPerformanceMetrics(modelVersion || undefined)
    const accuracy = await aiModelService.getModelAccuracy(modelVersion || undefined)

    return NextResponse.json({
      metrics,
      accuracy,
      modelVersion: modelVersion || "v2.1.0",
    })
  } catch (error) {
    console.error("Model performance API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { sql } from "@/lib/database"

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
    const meterId = searchParams.get("meterId")
    const limit = Number.parseInt(searchParams.get("limit") || "50")

    let readings
    if (user.role === "admin") {
      // Admin can see all readings
      if (meterId) {
        readings = await sql`
          SELECT r.*, m.meter_number, m.location
          FROM readings r
          JOIN meters m ON r.meter_id = m.id
          WHERE r.meter_id = ${Number.parseInt(meterId)}
          ORDER BY r.reading_date DESC
          LIMIT ${limit}
        `
      } else {
        readings = await sql`
          SELECT r.*, m.meter_number, m.location
          FROM readings r
          JOIN meters m ON r.meter_id = m.id
          ORDER BY r.reading_date DESC
          LIMIT ${limit}
        `
      }
    } else {
      // Regular users see only their meter readings
      if (meterId) {
        readings = await sql`
          SELECT r.*, m.meter_number, m.location
          FROM readings r
          JOIN meters m ON r.meter_id = m.id
          WHERE r.meter_id = ${Number.parseInt(meterId)} AND m.user_id = ${user.id}
          ORDER BY r.reading_date DESC
          LIMIT ${limit}
        `
      } else {
        readings = await sql`
          SELECT r.*, m.meter_number, m.location
          FROM readings r
          JOIN meters m ON r.meter_id = m.id
          WHERE m.user_id = ${user.id}
          ORDER BY r.reading_date DESC
          LIMIT ${limit}
        `
      }
    }

    return NextResponse.json({ readings })
  } catch (error) {
    console.error("Readings API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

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
    const { meterId, readingValue, readingType = "manual" } = body

    if (!meterId || readingValue === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const newReadings = await sql`
      INSERT INTO readings (meter_id, reading_value, reading_type)
      VALUES (${meterId}, ${readingValue}, ${readingType})
      RETURNING *
    `

    return NextResponse.json({ message: "Reading added successfully", reading: newReadings[0] })
  } catch (error) {
    console.error("Add reading API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

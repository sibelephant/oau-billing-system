// Billing logic and calculations
import { sql } from "./database"
import type { Bill, Reading } from "./database"

export interface BillCalculation {
  previousReading: number
  currentReading: number
  unitsConsumed: number
  ratePerUnit: number
  amount: number
  period: {
    start: Date
    end: Date
  }
}

export interface BillGenerationResult {
  success: boolean
  bill?: Bill
  error?: string
}

// OAU Electricity Tariff Structure (Nigerian Naira per kWh)
export const TARIFF_RATES = {
  residential: {
    tier1: { min: 0, max: 50, rate: 45.0 }, // First 50 kWh
    tier2: { min: 51, max: 100, rate: 55.0 }, // Next 50 kWh
    tier3: { min: 101, max: 200, rate: 65.0 }, // Next 100 kWh
    tier4: { min: 201, max: Number.POSITIVE_INFINITY, rate: 75.0 }, // Above 200 kWh
  },
  commercial: {
    tier1: { min: 0, max: 100, rate: 60.0 },
    tier2: { min: 101, max: 300, rate: 70.0 },
    tier3: { min: 301, max: Number.POSITIVE_INFINITY, rate: 80.0 },
  },
}

// Calculate tiered billing amount
export function calculateTieredAmount(unitsConsumed: number, meterType = "residential"): number {
  const rates = TARIFF_RATES[meterType as keyof typeof TARIFF_RATES] || TARIFF_RATES.residential
  let totalAmount = 0
  let remainingUnits = unitsConsumed

  for (const tier of Object.values(rates)) {
    if (remainingUnits <= 0) break

    const tierUnits = Math.min(remainingUnits, tier.max - tier.min + 1)
    totalAmount += tierUnits * tier.rate
    remainingUnits -= tierUnits
  }

  return Math.round(totalAmount * 100) / 100 // Round to 2 decimal places
}

// Get latest reading for a meter
export async function getLatestReading(meterId: number): Promise<Reading | null> {
  try {
    const readings = await sql`
      SELECT * FROM readings 
      WHERE meter_id = ${meterId} 
      ORDER BY reading_date DESC 
      LIMIT 1
    `
    return readings.length > 0 ? (readings[0] as Reading) : null
  } catch (error) {
    console.error("Error getting latest reading:", error)
    return null
  }
}

// Get previous reading for billing period
export async function getPreviousReading(meterId: number, beforeDate: Date): Promise<Reading | null> {
  try {
    const readings = await sql`
      SELECT * FROM readings 
      WHERE meter_id = ${meterId} 
      AND reading_date < ${beforeDate.toISOString()}
      ORDER BY reading_date DESC 
      LIMIT 1
    `
    return readings.length > 0 ? (readings[0] as Reading) : null
  } catch (error) {
    console.error("Error getting previous reading:", error)
    return null
  }
}

// Calculate bill for a meter
export async function calculateBill(
  meterId: number,
  periodStart: Date,
  periodEnd: Date,
): Promise<BillCalculation | null> {
  try {
    // Get current reading (at period end)
    const currentReadingData = await sql`
      SELECT * FROM readings 
      WHERE meter_id = ${meterId} 
      AND reading_date <= ${periodEnd.toISOString()}
      ORDER BY reading_date DESC 
      LIMIT 1
    `

    // Get previous reading (at period start)
    const previousReadingData = await sql`
      SELECT * FROM readings 
      WHERE meter_id = ${meterId} 
      AND reading_date <= ${periodStart.toISOString()}
      ORDER BY reading_date DESC 
      LIMIT 1
    `

    if (currentReadingData.length === 0) {
      throw new Error("No current reading found")
    }

    const currentReading = currentReadingData[0] as Reading
    const previousReading = previousReadingData.length > 0 ? (previousReadingData[0] as Reading) : null

    const currentValue = currentReading.reading_value
    const previousValue = previousReading?.reading_value || 0
    const unitsConsumed = Math.max(0, currentValue - previousValue)

    // Calculate amount using tiered pricing
    const amount = calculateTieredAmount(unitsConsumed)

    return {
      previousReading: previousValue,
      currentReading: currentValue,
      unitsConsumed,
      ratePerUnit: amount / unitsConsumed || 0,
      amount,
      period: {
        start: periodStart,
        end: periodEnd,
      },
    }
  } catch (error) {
    console.error("Error calculating bill:", error)
    return null
  }
}

// Generate bill for a user
export async function generateBill(
  userId: number,
  meterId: number,
  periodStart: Date,
  periodEnd: Date,
): Promise<BillGenerationResult> {
  try {
    // Check if bill already exists for this period
    const existingBills = await sql`
      SELECT id FROM bills 
      WHERE user_id = ${userId} 
      AND meter_id = ${meterId}
      AND bill_period_start = ${periodStart.toISOString().split("T")[0]}
      AND bill_period_end = ${periodEnd.toISOString().split("T")[0]}
    `

    if (existingBills.length > 0) {
      return { success: false, error: "Bill already exists for this period" }
    }

    // Calculate bill
    const calculation = await calculateBill(meterId, periodStart, periodEnd)
    if (!calculation) {
      return { success: false, error: "Failed to calculate bill" }
    }

    // Set due date (30 days from period end)
    const dueDate = new Date(periodEnd)
    dueDate.setDate(dueDate.getDate() + 30)

    // Insert bill into database
    const newBills = await sql`
      INSERT INTO bills (
        user_id, meter_id, bill_period_start, bill_period_end,
        previous_reading, current_reading, units_consumed, 
        rate_per_unit, amount, status, due_date
      ) VALUES (
        ${userId}, ${meterId}, ${periodStart.toISOString().split("T")[0]}, ${periodEnd.toISOString().split("T")[0]},
        ${calculation.previousReading}, ${calculation.currentReading}, ${calculation.unitsConsumed},
        ${calculation.ratePerUnit}, ${calculation.amount}, 'pending', ${dueDate.toISOString().split("T")[0]}
      )
      RETURNING *
    `

    const bill = newBills[0] as Bill
    return { success: true, bill }
  } catch (error) {
    console.error("Error generating bill:", error)
    return { success: false, error: "Failed to generate bill" }
  }
}

// Get bills for a user
export async function getUserBills(userId: number, limit = 10): Promise<Bill[]> {
  try {
    const bills = await sql`
      SELECT b.*, m.meter_number, m.location 
      FROM bills b
      JOIN meters m ON b.meter_id = m.id
      WHERE b.user_id = ${userId}
      ORDER BY b.created_at DESC
      LIMIT ${limit}
    `
    return bills as Bill[]
  } catch (error) {
    console.error("Error getting user bills:", error)
    return []
  }
}

// Get all bills (admin)
export async function getAllBills(page = 1, limit = 50): Promise<{ bills: Bill[]; total: number }> {
  try {
    const offset = (page - 1) * limit

    const bills = await sql`
      SELECT b.*, u.first_name, u.last_name, u.email, m.meter_number, m.location
      FROM bills b
      JOIN users u ON b.user_id = u.id
      JOIN meters m ON b.meter_id = m.id
      ORDER BY b.created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `

    const totalResult = await sql`SELECT COUNT(*) as count FROM bills`
    const total = totalResult[0].count as number

    return { bills: bills as Bill[], total }
  } catch (error) {
    console.error("Error getting all bills:", error)
    return { bills: [], total: 0 }
  }
}

// Update bill status
export async function updateBillStatus(
  billId: number,
  status: "pending" | "paid" | "overdue" | "cancelled",
): Promise<boolean> {
  try {
    await sql`
      UPDATE bills 
      SET status = ${status}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ${billId}
    `
    return true
  } catch (error) {
    console.error("Error updating bill status:", error)
    return false
  }
}

// Mark overdue bills
export async function markOverdueBills(): Promise<number> {
  try {
    const result = await sql`
      UPDATE bills 
      SET status = 'overdue', updated_at = CURRENT_TIMESTAMP
      WHERE status = 'pending' 
      AND due_date < CURRENT_DATE
      RETURNING id
    `
    return result.length
  } catch (error) {
    console.error("Error marking overdue bills:", error)
    return 0
  }
}

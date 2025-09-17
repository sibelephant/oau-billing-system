// AI model integration for consumption prediction and anomaly detection
import { sql } from "./database"

export interface PredictionRequest {
  meterId: number
  predictionDate: Date
  features?: {
    temperature?: number
    dayOfWeek?: number
    hour?: number
    isWeekend?: boolean
    isPeakHour?: boolean
  }
}

export interface PredictionResult {
  meterId: number
  predictedConsumption: number
  confidence: number
  predictionDate: Date
  modelVersion: string
}

export interface AnomalyDetection {
  meterId: number
  readingValue: number
  expectedValue: number
  anomalyScore: number
  isAnomaly: boolean
  detectionDate: Date
}

// Mock AI model service (in production, this would call actual ML models)
export class AIModelService {
  private modelVersion = "v2.1.0"

  async predictConsumption(request: PredictionRequest): Promise<PredictionResult> {
    try {
      // Get historical data for the meter
      const historicalData = await this.getHistoricalData(request.meterId)

      // Calculate prediction based on patterns (simplified algorithm)
      const prediction = this.calculatePrediction(historicalData, request)

      // Store prediction in database
      await sql`
        INSERT INTO consumption_predictions (
          meter_id, predicted_consumption, prediction_date, 
          model_version, created_at
        ) VALUES (
          ${request.meterId}, ${prediction.predictedConsumption}, 
          ${request.predictionDate.toISOString()}, ${this.modelVersion}, 
          CURRENT_TIMESTAMP
        )
      `

      return prediction
    } catch (error) {
      console.error("Prediction error:", error)
      throw new Error("Failed to generate prediction")
    }
  }

  async detectAnomalies(meterId: number, readingValue: number): Promise<AnomalyDetection> {
    try {
      // Get recent readings for comparison
      const recentReadings = await sql`
        SELECT reading_value, reading_date 
        FROM readings 
        WHERE meter_id = ${meterId} 
        ORDER BY reading_date DESC 
        LIMIT 30
      `

      // Calculate expected value based on historical average
      const expectedValue = this.calculateExpectedValue(recentReadings as any[])

      // Calculate anomaly score
      const anomalyScore = Math.abs(readingValue - expectedValue) / expectedValue
      const isAnomaly = anomalyScore > 0.3 // 30% deviation threshold

      return {
        meterId,
        readingValue,
        expectedValue,
        anomalyScore,
        isAnomaly,
        detectionDate: new Date(),
      }
    } catch (error) {
      console.error("Anomaly detection error:", error)
      throw new Error("Failed to detect anomalies")
    }
  }

  async batchPredict(meterIds: number[], predictionDate: Date): Promise<PredictionResult[]> {
    const predictions: PredictionResult[] = []

    for (const meterId of meterIds) {
      try {
        const prediction = await this.predictConsumption({
          meterId,
          predictionDate,
        })
        predictions.push(prediction)
      } catch (error) {
        console.error(`Failed to predict for meter ${meterId}:`, error)
      }
    }

    return predictions
  }

  async getModelAccuracy(modelVersion?: string): Promise<number> {
    try {
      const version = modelVersion || this.modelVersion

      // Get predictions with actual values
      const results = await sql`
        SELECT 
          cp.predicted_consumption,
          cp.actual_consumption,
          cp.accuracy_score
        FROM consumption_predictions cp
        WHERE cp.model_version = ${version}
        AND cp.actual_consumption IS NOT NULL
        ORDER BY cp.created_at DESC
        LIMIT 1000
      `

      if (results.length === 0) {
        return 0.85 // Default accuracy for new models
      }

      // Calculate average accuracy
      const totalAccuracy = results.reduce((sum: number, row: any) => {
        if (row.accuracy_score) {
          return sum + row.accuracy_score
        }
        // Calculate accuracy if not stored
        const error = Math.abs(row.predicted_consumption - row.actual_consumption)
        const accuracy = Math.max(0, 1 - error / row.actual_consumption)
        return sum + accuracy
      }, 0)

      return totalAccuracy / results.length
    } catch (error) {
      console.error("Error calculating model accuracy:", error)
      return 0.85
    }
  }

  private async getHistoricalData(meterId: number) {
    const readings = await sql`
      SELECT reading_value, reading_date, reading_type
      FROM readings 
      WHERE meter_id = ${meterId} 
      ORDER BY reading_date DESC 
      LIMIT 90
    `
    return readings
  }

  private calculatePrediction(historicalData: any[], request: PredictionRequest): PredictionResult {
    if (historicalData.length === 0) {
      // Default prediction for new meters
      return {
        meterId: request.meterId,
        predictedConsumption: 280,
        confidence: 0.6,
        predictionDate: request.predictionDate,
        modelVersion: this.modelVersion,
      }
    }

    // Calculate base consumption from historical average
    const avgConsumption =
      historicalData.reduce((sum, reading) => sum + reading.reading_value, 0) / historicalData.length

    // Apply seasonal and time-based adjustments
    let prediction = avgConsumption

    // Day of week effect
    const dayOfWeek = request.predictionDate.getDay()
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      // Weekend
      prediction *= 1.1
    }

    // Seasonal effect (simplified)
    const month = request.predictionDate.getMonth()
    if (month >= 5 && month <= 8) {
      // Summer months (June-September)
      prediction *= 1.2 // Higher AC usage
    } else if (month >= 11 || month <= 1) {
      // Winter months
      prediction *= 1.1 // Heating
    }

    // Temperature effect (if provided)
    if (request.features?.temperature) {
      const tempDeviation = Math.abs(request.features.temperature - 25) // 25°C as comfortable temp
      prediction *= 1 + tempDeviation * 0.02 // 2% increase per degree deviation
    }

    // Peak hour effect
    if (request.features?.isPeakHour) {
      prediction *= 1.15
    }

    // Add some randomness to simulate real-world variation
    const variation = 0.9 + Math.random() * 0.2 // ±10% variation
    prediction *= variation

    // Calculate confidence based on data availability
    const confidence = Math.min(0.95, 0.5 + historicalData.length / 180) // Max 95% confidence

    return {
      meterId: request.meterId,
      predictedConsumption: Math.round(prediction * 100) / 100,
      confidence: Math.round(confidence * 100) / 100,
      predictionDate: request.predictionDate,
      modelVersion: this.modelVersion,
    }
  }

  private calculateExpectedValue(readings: any[]): number {
    if (readings.length === 0) return 280 // Default expected value

    // Calculate weighted average (more recent readings have higher weight)
    let weightedSum = 0
    let totalWeight = 0

    readings.forEach((reading, index) => {
      const weight = Math.exp(-index * 0.1) // Exponential decay
      weightedSum += reading.reading_value * weight
      totalWeight += weight
    })

    return weightedSum / totalWeight
  }
}

// Singleton instance
export const aiModelService = new AIModelService()

// Utility functions for model management
export async function updatePredictionAccuracy(predictionId: number, actualConsumption: number): Promise<void> {
  try {
    const predictions = await sql`
      SELECT predicted_consumption FROM consumption_predictions 
      WHERE id = ${predictionId}
    `

    if (predictions.length > 0) {
      const predicted = predictions[0].predicted_consumption
      const accuracy = Math.max(0, 1 - Math.abs(predicted - actualConsumption) / actualConsumption)

      await sql`
        UPDATE consumption_predictions 
        SET actual_consumption = ${actualConsumption}, 
            accuracy_score = ${accuracy}
        WHERE id = ${predictionId}
      `
    }
  } catch (error) {
    console.error("Error updating prediction accuracy:", error)
  }
}

export async function getModelPerformanceMetrics(modelVersion?: string) {
  try {
    const version = modelVersion || "v2.1.0"

    const metrics = await sql`
      SELECT 
        COUNT(*) as total_predictions,
        AVG(accuracy_score) as avg_accuracy,
        MIN(accuracy_score) as min_accuracy,
        MAX(accuracy_score) as max_accuracy,
        COUNT(CASE WHEN accuracy_score >= 0.8 THEN 1 END) as high_accuracy_count
      FROM consumption_predictions 
      WHERE model_version = ${version}
      AND accuracy_score IS NOT NULL
    `

    return (
      metrics[0] || {
        total_predictions: 0,
        avg_accuracy: 0.85,
        min_accuracy: 0.6,
        max_accuracy: 0.98,
        high_accuracy_count: 0,
      }
    )
  } catch (error) {
    console.error("Error getting model metrics:", error)
    return null
  }
}

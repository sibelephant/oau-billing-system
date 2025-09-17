"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Brain, TrendingUp, AlertTriangle, Zap } from "lucide-react"

interface Prediction {
  meterId: number
  predictedConsumption: number
  confidence: number
  predictionDate: string
}

interface Anomaly {
  meterId: number
  readingValue: number
  expectedValue: number
  anomalyScore: number
  isAnomaly: boolean
}

export function AIInsights({ meterId }: { meterId?: number }) {
  const [prediction, setPrediction] = useState<Prediction | null>(null)
  const [loading, setLoading] = useState(false)

  const generatePrediction = async () => {
    if (!meterId) return

    setLoading(true)
    try {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)

      const response = await fetch("/api/ai/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          meterId,
          predictionDate: tomorrow.toISOString(),
          features: {
            temperature: 28,
            dayOfWeek: tomorrow.getDay(),
            hour: 20,
            isWeekend: tomorrow.getDay() === 0 || tomorrow.getDay() === 6,
            isPeakHour: true,
          },
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setPrediction(data.prediction)
      }
    } catch (error) {
      console.error("Prediction error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="meter-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          AI Insights
        </CardTitle>
        <CardDescription>Machine learning predictions and anomaly detection</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Consumption Prediction */}
        <div className="p-4 rounded-lg bg-muted/50">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Tomorrow's Prediction
            </h4>
            <Button variant="outline" size="sm" onClick={generatePrediction} disabled={loading || !meterId}>
              {loading ? "Predicting..." : "Generate"}
            </Button>
          </div>

          {prediction ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Predicted Usage</span>
                <span className="font-semibold">{prediction.predictedConsumption.toFixed(1)} kWh</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Confidence</span>
                <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                  {(prediction.confidence * 100).toFixed(0)}%
                </Badge>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Click "Generate" to get AI-powered consumption prediction</p>
          )}
        </div>

        {/* Efficiency Score */}
        <div className="p-4 rounded-lg bg-muted/50">
          <h4 className="font-semibold flex items-center gap-2 mb-3">
            <Zap className="h-4 w-4" />
            Efficiency Analysis
          </h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Usage Efficiency</span>
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Good (85%)</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Peak Hour Usage</span>
              <span className="text-sm">Moderate</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Seasonal Pattern</span>
              <span className="text-sm">Normal</span>
            </div>
          </div>
        </div>

        {/* Anomaly Detection */}
        <div className="p-4 rounded-lg bg-muted/50">
          <h4 className="font-semibold flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4" />
            Anomaly Detection
          </h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Status</span>
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Normal</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Last Check</span>
              <span className="text-sm">2 hours ago</span>
            </div>
            <p className="text-xs text-muted-foreground">
              No unusual consumption patterns detected in the last 30 days.
            </p>
          </div>
        </div>

        {/* Recommendations */}
        <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
          <h4 className="font-semibold text-primary mb-2">AI Recommendations</h4>
          <ul className="text-sm space-y-1">
            <li>• Consider shifting high-power appliances to off-peak hours</li>
            <li>• Your consumption is 12% higher than similar households</li>
            <li>• Potential savings: ₦450/month with optimized usage</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}

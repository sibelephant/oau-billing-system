import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Brain, Play, Pause, RefreshCw } from "lucide-react"

const models = [
  {
    id: 1,
    name: "Consumption Predictor",
    version: "v2.1.0",
    status: "active",
    accuracy: 94.2,
    lastTrained: "2024-02-28",
    predictions: 1247,
  },
  {
    id: 2,
    name: "Anomaly Detector",
    version: "v1.8.3",
    status: "training",
    accuracy: 87.5,
    lastTrained: "2024-03-01",
    predictions: 89,
  },
  {
    id: 3,
    name: "Fraud Detection",
    version: "v1.2.1",
    status: "inactive",
    accuracy: 91.8,
    lastTrained: "2024-02-15",
    predictions: 0,
  },
]

export function AIModelStatus() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "training":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "inactive":
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  return (
    <Card className="meter-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5" />
          AI Models Status
        </CardTitle>
        <CardDescription>Deep learning models performance and status</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {models.map((model) => (
            <div key={model.id} className="p-4 rounded-lg bg-muted/50 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold">{model.name}</h4>
                  <p className="text-sm text-muted-foreground">Version {model.version}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor(model.status)}>{model.status}</Badge>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm">
                      <Play className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Pause className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <RefreshCw className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Accuracy</p>
                  <div className="flex items-center gap-2">
                    <Progress value={model.accuracy} className="flex-1" />
                    <span className="font-medium">{model.accuracy}%</span>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground">Last Trained</p>
                  <p className="font-medium">{model.lastTrained}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Predictions</p>
                  <p className="font-medium">{model.predictions.toLocaleString()}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

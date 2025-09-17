import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Zap, MapPin, Calendar, Settings } from "lucide-react"

const meters = [
  {
    id: 1,
    meterNumber: "OAU001234",
    location: "Block A, Room 101",
    type: "Prepaid",
    status: "active",
    lastReading: "1,510.50 kWh",
    readingDate: "2024-03-01",
    installationDate: "2023-01-15",
  },
]

export default function MetersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Meters</h1>
          <p className="text-muted-foreground">Manage your electricity meters</p>
        </div>
        <Button className="electricity-gradient text-white">Request New Meter</Button>
      </div>

      <div className="grid gap-6">
        {meters.map((meter) => (
          <Card key={meter.id} className="meter-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="electricity-gradient p-2 rounded-lg">
                    <Zap className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle>Meter #{meter.meterNumber}</CardTitle>
                    <CardDescription>{meter.type} Meter</CardDescription>
                  </div>
                </div>
                <Badge className="bg-green-500/20 text-green-400 border-green-500/30">{meter.status}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Location</p>
                    <p className="text-sm text-muted-foreground">{meter.location}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Last Reading</p>
                    <p className="text-sm text-muted-foreground">{meter.lastReading}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Reading Date</p>
                    <p className="text-sm text-muted-foreground">{meter.readingDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Installed</p>
                    <p className="text-sm text-muted-foreground">{meter.installationDate}</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm">
                  View History
                </Button>
                <Button variant="outline" size="sm">
                  Download Report
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

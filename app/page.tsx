import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Zap, Shield, BarChart3, Smartphone } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex items-center justify-center mb-6">
            <div className="electricity-gradient p-4 rounded-full">
              <Zap className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance">
            OAU Electricity
            <span className="block electricity-gradient bg-clip-text text-transparent">Billing System</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
            Fast & easy electricity payments on the go. Automated billing system for Obafemi Awolowo University with
            AI-powered consumption predictions.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="electricity-gradient text-white font-semibold">
              <Link href="/login">Get Started</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/register">Create Account</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose Our System?</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="meter-card">
              <CardHeader>
                <Zap className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Automated Billing</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Automatic meter readings and bill generation with real-time consumption tracking.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="meter-card">
              <CardHeader>
                <BarChart3 className="h-8 w-8 text-primary mb-2" />
                <CardTitle>AI Predictions</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Deep learning models predict consumption patterns and detect anomalies.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="meter-card">
              <CardHeader>
                <Shield className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Secure Payments</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>Safe and secure payment processing with multiple payment options.</CardDescription>
              </CardContent>
            </Card>

            <Card className="meter-card">
              <CardHeader>
                <Smartphone className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Mobile Friendly</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>Responsive design optimized for mobile devices and tablets.</CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="electricity-gradient p-2 rounded-full">
              <Zap className="h-6 w-6 text-white" />
            </div>
          </div>
          <p className="text-muted-foreground">© 2024 OAU Electricity Billing System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

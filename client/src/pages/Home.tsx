import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { MessageSquare, Users, CheckCircle2, Zap, Shield, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  if (isAuthenticated) {
    return <DashboardHome />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Navigation */}
      <nav className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-600" />
            <span className="text-xl font-bold">ReadyCheck AI</span>
          </div>
          <Button onClick={() => window.location.href = getLoginUrl()}>
            Sign In
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container py-20 md:py-32">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-balance">
            Ensure Every Volunteer Understands Their Role
          </h1>
          <p className="text-xl text-muted-foreground text-balance">
            ReadyCheck AI transforms deployment coordination through AI-powered verification, ensuring teams are truly ready before execution begins.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button 
              size="lg" 
              onClick={() => window.location.href = getLoginUrl()}
              className="px-8"
            >
              Get Started
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="px-8"
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container py-20">
        <div className="grid md:grid-cols-3 gap-8">
          <FeatureCard
            icon={<MessageSquare className="w-8 h-8" />}
            title="AI-Powered Planning"
            description="Conversational AI guides coordinators through deployment planning, generating structured plans with roles and risks."
          />
          <FeatureCard
            icon={<Users className="w-8 h-8" />}
            title="Role-Based Instructions"
            description="Each volunteer receives only the instructions relevant to their role, keeping things simple and focused."
          />
          <FeatureCard
            icon={<CheckCircle2 className="w-8 h-8" />}
            title="Understanding Verification"
            description="Action-based questions verify that volunteers truly understand their responsibilities before deployment."
          />
          <FeatureCard
            icon={<Zap className="w-8 h-8" />}
            title="Deployment Gate"
            description="Execution is blocked until all critical roles are verified, preventing costly mistakes."
          />
          <FeatureCard
            icon={<TrendingUp className="w-8 h-8" />}
            title="Live Readiness Dashboard"
            description="Real-time color-coded status updates keep coordinators informed every step of the way."
          />
          <FeatureCard
            icon={<Shield className="w-8 h-8" />}
            title="Secure & Reliable"
            description="Enterprise-grade security with persistent storage and real-time notifications for critical events."
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-20">
        <div className="card-elevated p-12 text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to Transform Your Deployments?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join organizations that are ensuring volunteer readiness and reducing deployment failures with ReadyCheck AI.
          </p>
          <Button 
            size="lg"
            onClick={() => window.location.href = getLoginUrl()}
            className="px-8"
          >
            Start Free Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background/50">
        <div className="container py-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2026 ReadyCheck AI. Ensuring readiness before execution.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card className="card-elevated">
      <CardHeader>
        <div className="text-blue-600 mb-2">{icon}</div>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-base">{description}</CardDescription>
      </CardContent>
    </Card>
  );
}

function DashboardHome() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-600" />
            <span className="text-xl font-bold">ReadyCheck AI</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate("/deployments")}>
              Deployments
            </Button>
            <Button variant="ghost" onClick={() => navigate("/profile")}>
              Profile
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Welcome to ReadyCheck AI</h1>
            <p className="text-lg text-muted-foreground">
              Start a new deployment or manage your existing operations.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card 
              className="card-elevated cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => navigate("/chat")}
            >
              <CardHeader>
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-6 h-6 text-blue-600" />
                  <CardTitle>Create New Deployment</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Start a conversation with our AI to plan your next deployment. We'll help you organize teams, identify roles, and prepare for success.
                </CardDescription>
              </CardContent>
            </Card>

            <Card 
              className="card-elevated cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => navigate("/deployments")}
            >
              <CardHeader>
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                  <CardTitle>View Deployments</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Monitor your active deployments, track volunteer readiness, and manage verification status in real-time.
                </CardDescription>
              </CardContent>
            </Card>
          </div>

          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Test All Features</CardTitle>
              <CardDescription>Quick links to test each part of the platform</CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-3 mb-6">
              <Button variant="outline" onClick={() => navigate("/chat")} className="justify-start">
                Chat Interface
              </Button>
              <Button variant="outline" onClick={() => navigate("/plan-editor")} className="justify-start">
                Plan Editor
              </Button>
              <Button variant="outline" onClick={() => navigate("/role/1")} className="justify-start">
                Role Card
              </Button>
              <Button variant="outline" onClick={() => navigate("/verify")} className="justify-start">
                Verification
              </Button>
              <Button variant="outline" onClick={() => navigate("/deployments/1")} className="justify-start">
                Dashboard
              </Button>
              <Button variant="outline" onClick={() => navigate("/deployments")} className="justify-start">
                Deployments List
              </Button>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Quick Start Guide</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center font-bold text-sm text-blue-600 dark:text-blue-300">
                    1
                  </div>
                  <div>
                    <h3 className="font-semibold">Create a Deployment</h3>
                    <p className="text-sm text-muted-foreground">Chat with our AI to describe your deployment needs and objectives.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center font-bold text-sm text-blue-600 dark:text-blue-300">
                    2
                  </div>
                  <div>
                    <h3 className="font-semibold">Assign Volunteers to Roles</h3>
                    <p className="text-sm text-muted-foreground">Distribute role-specific instructions to your team members.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center font-bold text-sm text-blue-600 dark:text-blue-300">
                    3
                  </div>
                  <div>
                    <h3 className="font-semibold">Verify Understanding</h3>
                    <p className="text-sm text-muted-foreground">Volunteers answer verification questions to confirm their readiness.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center font-bold text-sm text-blue-600 dark:text-blue-300">
                    4
                  </div>
                  <div>
                    <h3 className="font-semibold">Deploy with Confidence</h3>
                    <p className="text-sm text-muted-foreground">Once all critical roles are verified, execute your deployment.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

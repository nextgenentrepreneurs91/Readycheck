import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, AlertCircle, CheckCircle2, Clock, Play, Lock } from "lucide-react";
import { useLocation } from "wouter";

interface VolunteerStatus {
  id: number;
  name: string;
  role: string;
  status: "not_verified" | "needs_attention" | "verified";
  score: number;
  attempts: number;
}

interface DeploymentData {
  id: number;
  title: string;
  location: string;
  objective: string;
  teamSize: number;
  status: "planning" | "ready" | "in_progress" | "completed";
  volunteers: VolunteerStatus[];
  criticalRolesVerified: number;
  criticalRolesTotal: number;
}

export default function DeploymentDashboard() {
  const [, navigate] = useLocation();
  const [deployment] = useState<DeploymentData>({
    id: 1,
    title: "Community Relief Initiative",
    location: "Downtown District",
    objective: "Provide emergency supplies and support to affected communities",
    teamSize: 12,
    status: "planning",
    volunteers: [
      {
        id: 1,
        name: "Sarah Johnson",
        role: "Field Coordinator",
        status: "verified",
        score: 95,
        attempts: 1,
      },
      {
        id: 2,
        name: "Michael Chen",
        role: "Supply Manager",
        status: "verified",
        score: 88,
        attempts: 1,
      },
      {
        id: 3,
        name: "Emma Williams",
        role: "Medical Support",
        status: "needs_attention",
        score: 65,
        attempts: 1,
      },
      {
        id: 4,
        name: "James Rodriguez",
        role: "Communication Officer",
        status: "not_verified",
        score: 0,
        attempts: 0,
      },
      {
        id: 5,
        name: "Lisa Anderson",
        role: "Safety Officer",
        status: "verified",
        score: 92,
        attempts: 1,
      },
      {
        id: 6,
        name: "David Park",
        role: "Field Volunteer",
        status: "verified",
        score: 85,
        attempts: 1,
      },
    ],
    criticalRolesVerified: 4,
    criticalRolesTotal: 5,
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "verified":
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case "needs_attention":
        return <AlertCircle className="w-5 h-5 text-amber-600" />;
      default:
        return <Clock className="w-5 h-5 text-red-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return <Badge className="badge-verified">🟢 Verified</Badge>;
      case "needs_attention":
        return <Badge className="badge-needs-attention">🟡 Needs Attention</Badge>;
      default:
        return <Badge className="badge-not-verified">🔴 Not Verified</Badge>;
    }
  };

  const canDeploy = deployment.criticalRolesVerified === deployment.criticalRolesTotal;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/")}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                Edit
              </Button>
              <Button
                disabled={!canDeploy}
                size="sm"
                className="gap-2"
              >
                {canDeploy ? (
                  <>
                    <Play className="w-4 h-4" />
                    Deploy
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Deployment Blocked
                  </>
                )}
              </Button>
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold">{deployment.title}</h1>
            <p className="text-muted-foreground mt-1">{deployment.location}</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-8 space-y-8">
        {/* Deployment Gate Alert */}
        {!canDeploy && (
          <Card className="card-elevated border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950">
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <CardTitle className="text-red-900 dark:text-red-100">
                  Deployment Blocked
                </CardTitle>
              </div>
              <CardDescription className="text-red-800 dark:text-red-200">
                {deployment.criticalRolesTotal - deployment.criticalRolesVerified} critical role(s) still need verification before deployment can proceed.
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {/* Overview Cards */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card className="card-elevated">
            <CardHeader className="pb-2">
              <CardDescription>Total Volunteers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{deployment.teamSize}</div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="pb-2">
              <CardDescription>Verified</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {deployment.volunteers.filter((v) => v.status === "verified").length}
              </div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="pb-2">
              <CardDescription>Needs Attention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-amber-600">
                {deployment.volunteers.filter((v) => v.status === "needs_attention").length}
              </div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="pb-2">
              <CardDescription>Not Verified</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600">
                {deployment.volunteers.filter((v) => v.status === "not_verified").length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Critical Roles Progress */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle>Critical Roles Verification</CardTitle>
            <CardDescription>
              {deployment.criticalRolesVerified} of {deployment.criticalRolesTotal} critical roles verified
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                <div
                  className="bg-blue-600 h-full transition-all duration-300"
                  style={{
                    width: `${(deployment.criticalRolesVerified / deployment.criticalRolesTotal) * 100}%`,
                  }}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                {canDeploy
                  ? "✓ All critical roles verified. Ready to deploy!"
                  : `${deployment.criticalRolesTotal - deployment.criticalRolesVerified} role(s) pending verification`}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Volunteer Status Table */}
        <Card className="card-elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Volunteer Status</CardTitle>
                <CardDescription>Real-time verification status for all team members</CardDescription>
              </div>
              <Button size="sm" variant="outline" className="gap-2">
                <Plus className="w-4 h-4" />
                Add Volunteer
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {deployment.volunteers.map((volunteer) => (
                <div
                  key={volunteer.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1">
                    {getStatusIcon(volunteer.status)}
                    <div className="flex-1">
                      <p className="font-medium">{volunteer.name}</p>
                      <p className="text-sm text-muted-foreground">{volunteer.role}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-medium">{volunteer.score}%</p>
                      <p className="text-xs text-muted-foreground">
                        Attempt {volunteer.attempts}
                      </p>
                    </div>
                    {getStatusBadge(volunteer.status)}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        // Open volunteer details modal
                      }}
                    >
                      Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Deployment Details */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Deployment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Objective</p>
                <p className="font-medium">{deployment.objective}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Location</p>
                <p className="font-medium">{deployment.location}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Team Size</p>
                <p className="font-medium">{deployment.teamSize} volunteers</p>
              </div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                📧 Send Verification Reminders
              </Button>
              <Button variant="outline" className="w-full justify-start">
                🔄 Re-run Verification
              </Button>
              <Button variant="outline" className="w-full justify-start">
                📊 View Analytics
              </Button>
              <Button variant="outline" className="w-full justify-start">
                📝 Edit Instructions
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

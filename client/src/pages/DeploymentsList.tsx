import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, ArrowRight, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";

interface DeploymentItem {
  id: number;
  title: string;
  location: string;
  status: "planning" | "ready" | "in_progress" | "completed";
  teamSize: number;
  verifiedCount: number;
  criticalRolesVerified: number;
  criticalRolesTotal: number;
  createdAt: Date;
}

export default function DeploymentsList() {
  const [, navigate] = useLocation();
  const [deployments] = useState<DeploymentItem[]>([
    {
      id: 1,
      title: "Community Relief Initiative",
      location: "Downtown District",
      status: "planning",
      teamSize: 12,
      verifiedCount: 8,
      criticalRolesVerified: 4,
      criticalRolesTotal: 5,
      createdAt: new Date(),
    },
    {
      id: 2,
      title: "Emergency Response Team",
      location: "North Sector",
      status: "ready",
      teamSize: 8,
      verifiedCount: 8,
      criticalRolesVerified: 5,
      criticalRolesTotal: 5,
      createdAt: new Date(Date.now() - 86400000),
    },
    {
      id: 3,
      title: "Supply Distribution",
      location: "Central Hub",
      status: "in_progress",
      teamSize: 15,
      verifiedCount: 15,
      criticalRolesVerified: 6,
      criticalRolesTotal: 6,
      createdAt: new Date(Date.now() - 172800000),
    },
  ]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ready":
      case "completed":
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case "in_progress":
        return <Clock className="w-5 h-5 text-blue-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-amber-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ready":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">Ready</Badge>;
      case "in_progress":
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">In Progress</Badge>;
      case "completed":
        return <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100">Completed</Badge>;
      default:
        return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100">Planning</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Deployments</h1>
              <p className="text-muted-foreground mt-1">
                Manage and monitor all your volunteer deployments
              </p>
            </div>
            <Button onClick={() => navigate("/chat")} className="gap-2">
              <Plus className="w-4 h-4" />
              New Deployment
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container py-8">
        {deployments.length === 0 ? (
          <Card className="card-elevated">
            <CardContent className="pt-12 pb-12 text-center">
              <p className="text-muted-foreground mb-4">No deployments yet</p>
              <Button onClick={() => navigate("/chat")}>Create Your First Deployment</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {deployments.map((deployment) => (
              <Card
                key={deployment.id}
                className="card-elevated cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => navigate(`/deployments/${deployment.id}`)}
              >
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {getStatusIcon(deployment.status)}
                        <h3 className="text-lg font-semibold">{deployment.title}</h3>
                        {getStatusBadge(deployment.status)}
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        {deployment.location}
                      </p>

                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Team Size</p>
                          <p className="text-lg font-semibold">{deployment.teamSize}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Verified</p>
                          <p className="text-lg font-semibold">
                            {deployment.verifiedCount}/{deployment.teamSize}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Critical Roles</p>
                          <p className="text-lg font-semibold">
                            {deployment.criticalRolesVerified}/{deployment.criticalRolesTotal}
                          </p>
                        </div>
                      </div>

                      {deployment.status === "planning" && (
                        <div className="mt-4">
                          <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-blue-600 h-full transition-all duration-300"
                              style={{
                                width: `${(deployment.criticalRolesVerified / deployment.criticalRolesTotal) * 100}%`,
                              }}
                            />
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {deployment.criticalRolesTotal - deployment.criticalRolesVerified} role(s) pending verification
                          </p>
                        </div>
                      )}
                    </div>

                    <Button
                      variant="ghost"
                      size="lg"
                      className="self-center"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/deployments/${deployment.id}`);
                      }}
                    >
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

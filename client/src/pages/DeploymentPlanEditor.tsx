import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, AlertTriangle, CheckCircle2, Trash2, Plus } from "lucide-react";
import { useLocation } from "wouter";

interface Risk {
  id: string;
  risk: string;
  severity: "high" | "medium" | "low";
  mitigation: string;
}

interface SuggestedRole {
  id: string;
  name: string;
  description: string;
  isCritical: boolean;
}

export default function DeploymentPlanEditor() {
  const [, navigate] = useLocation();
  const [title, setTitle] = useState("Community Relief Initiative");
  const [objective, setObjective] = useState(
    "Provide emergency supplies and support to affected communities"
  );
  const [location, setLocation] = useState("Downtown District");
  const [teamSize, setTeamSize] = useState("12");
  const [resources, setResources] = useState("Vehicles, supplies, communication equipment");

  const [risks] = useState<Risk[]>([
    {
      id: "r1",
      risk: "Weather delays",
      severity: "medium",
      mitigation: "Have backup indoor location",
    },
    {
      id: "r2",
      risk: "Team coordination issues",
      severity: "high",
      mitigation: "Clear communication protocols and regular check-ins",
    },
  ]);

  const [suggestedRoles] = useState<SuggestedRole[]>([
    {
      id: "role1",
      name: "Field Coordinator",
      description: "On-ground coordination and team management",
      isCritical: true,
    },
    {
      id: "role2",
      name: "Supply Manager",
      description: "Resource distribution and inventory management",
      isCritical: true,
    },
    {
      id: "role3",
      name: "Medical Support",
      description: "Emergency medical assistance",
      isCritical: true,
    },
    {
      id: "role4",
      name: "Field Volunteer",
      description: "General support and assistance",
      isCritical: false,
    },
  ]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100";
      case "medium":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100";
      default:
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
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
              <Button variant="outline">Save Draft</Button>
              <Button className="gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Finalize Plan
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container max-w-4xl py-8">
        <div className="space-y-8">
          {/* Basic Information */}
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Deployment Information</CardTitle>
              <CardDescription>Edit the core deployment details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Deployment Title</label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Community Relief Initiative"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Objective</label>
                <Textarea
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="Describe the main goal of this deployment"
                  rows={3}
                  className="mt-1 resize-none"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Location</label>
                  <Input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Downtown District"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Team Size</label>
                  <Input
                    type="number"
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    placeholder="Number of volunteers"
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Available Resources</label>
                <Textarea
                  value={resources}
                  onChange={(e) => setResources(e.target.value)}
                  placeholder="List available resources, equipment, and supplies"
                  rows={3}
                  className="mt-1 resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Risk Assessment */}
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                Risk Assessment
              </CardTitle>
              <CardDescription>Identified risks and mitigation strategies</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {risks.map((risk) => (
                <div
                  key={risk.id}
                  className="border border-border rounded-lg p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium">{risk.risk}</p>
                        <Badge className={getSeverityColor(risk.severity)}>
                          {risk.severity.charAt(0).toUpperCase() + risk.severity.slice(1)}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        <strong>Mitigation:</strong> {risk.mitigation}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}

              <Button variant="outline" className="w-full gap-2 mt-4">
                <Plus className="w-4 h-4" />
                Add Risk
              </Button>
            </CardContent>
          </Card>

          {/* Suggested Roles */}
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Suggested Roles</CardTitle>
              <CardDescription>
                AI-generated roles for this deployment. Mark as critical if verification is required.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {suggestedRoles.map((role) => (
                <div
                  key={role.id}
                  className="border border-border rounded-lg p-4 flex items-start justify-between gap-3"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium">{role.name}</p>
                      {role.isCritical && (
                        <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100">
                          🔴 Critical
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{role.description}</p>
                  </div>
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                </div>
              ))}

              <Button variant="outline" className="w-full gap-2 mt-4">
                <Plus className="w-4 h-4" />
                Add Role
              </Button>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={() => navigate("/")}
            >
              Cancel
            </Button>
            <Button
              onClick={() => navigate("/deployments/1")}
              className="gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Finalize & Continue
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

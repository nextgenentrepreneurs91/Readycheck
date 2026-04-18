import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, CheckCircle2, AlertCircle, XCircle, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { Streamdown } from "streamdown";

interface Question {
  id: string;
  question: string;
  expectedKeywords?: string[];
}

interface RoleCardData {
  id: number;
  name: string;
  description: string;
  instructions: string;
  isCritical: boolean;
  verificationQuestions: Question[];
}

export default function RoleCard() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState<"instructions" | "verification">("instructions");
  const [verificationAnswers, setVerificationAnswers] = useState<Record<string, string>>({});
  const [verificationStatus, setVerificationStatus] = useState<Record<string, "pending" | "correct" | "incorrect">>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mock data - in real app, this would come from props or URL params
  const roleData: RoleCardData = {
    id: 1,
    name: "Field Coordinator",
    description: "Responsible for on-ground coordination and team management",
    instructions: `## Your Role: Field Coordinator

As a Field Coordinator, you are responsible for:

### Primary Responsibilities
- **Team Management**: Supervise all field volunteers and ensure they follow the deployment plan
- **Communication**: Maintain constant communication with the central coordinator
- **Safety**: Monitor team safety and report any incidents immediately
- **Resource Distribution**: Ensure volunteers have necessary equipment and supplies
- **Progress Tracking**: Document progress and provide regular updates

### Key Tasks
1. Arrive 30 minutes before deployment start time
2. Conduct a team briefing with all assigned volunteers
3. Distribute role cards and verify understanding
4. Establish communication channels (radio/phone)
5. Monitor team activities and report status every 30 minutes
6. Handle emergencies according to the emergency protocol
7. Collect feedback from volunteers at the end of deployment

### Important Guidelines
- Never leave your post without informing the central coordinator
- Escalate any issues immediately
- Maintain professional communication at all times
- Keep detailed notes of all activities

### Emergency Contacts
- Central Coordinator: +1-555-0100
- Emergency Services: 911
- Backup Coordinator: +1-555-0101`,
    isCritical: true,
    verificationQuestions: [
      {
        id: "q1",
        question: "Where will you be positioned during the deployment, and what's your first action when you arrive?",
        expectedKeywords: ["30 minutes", "early", "briefing", "team"],
      },
      {
        id: "q2",
        question: "What will you do if a volunteer reports an injury or safety concern?",
        expectedKeywords: ["report", "coordinator", "immediately", "emergency"],
      },
      {
        id: "q3",
        question: "How will you maintain communication with the central coordinator, and how often?",
        expectedKeywords: ["radio", "phone", "30 minutes", "status", "updates"],
      },
    ],
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setVerificationAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const evaluateAnswer = (questionId: string, answer: string, expectedKeywords?: string[]) => {
    if (!answer.trim()) {
      setVerificationStatus((prev) => ({
        ...prev,
        [questionId]: "incorrect",
      }));
      return;
    }

    const lowerAnswer = answer.toLowerCase();
    const hasKeywords = expectedKeywords?.some((keyword) =>
      lowerAnswer.includes(keyword.toLowerCase())
    );

    setVerificationStatus((prev) => ({
      ...prev,
      [questionId]: hasKeywords ? "correct" : "incorrect",
    }));
  };

  const handleSubmitVerification = async () => {
    setIsSubmitting(true);

    // Evaluate all answers
    roleData.verificationQuestions.forEach((q) => {
      evaluateAnswer(q.id, verificationAnswers[q.id] || "", q.expectedKeywords);
    });

    // Simulate submission
    setTimeout(() => {
      setIsSubmitting(false);
      // Show success message or navigate
    }, 1500);
  };

  const allAnswered = roleData.verificationQuestions.every(
    (q) => verificationAnswers[q.id]?.trim()
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "correct":
        return (
          <div className="badge-verified">
            <CheckCircle2 className="w-4 h-4" />
            Correct
          </div>
        );
      case "incorrect":
        return (
          <div className="badge-not-verified">
            <XCircle className="w-4 h-4" />
            Needs Attention
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card sticky top-0 z-10">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/")}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <div>
              <h1 className="font-semibold">{roleData.name}</h1>
              <p className="text-xs text-muted-foreground">
                {roleData.isCritical && "🔴 Critical Role"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border bg-background/50 sticky top-16 z-10">
        <div className="container flex gap-4">
          <button
            onClick={() => setCurrentStep("instructions")}
            className={`px-4 py-3 border-b-2 font-medium transition-colors ${
              currentStep === "instructions"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Instructions
          </button>
          <button
            onClick={() => setCurrentStep("verification")}
            className={`px-4 py-3 border-b-2 font-medium transition-colors ${
              currentStep === "verification"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Verification
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="container max-w-3xl py-8">
        {currentStep === "instructions" ? (
          <div className="space-y-6">
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle>{roleData.name}</CardTitle>
                <CardDescription>{roleData.description}</CardDescription>
              </CardHeader>
            </Card>

            <Card className="card-elevated">
              <CardContent className="pt-6">
                <Streamdown>{roleData.instructions}</Streamdown>
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <Button
                onClick={() => setCurrentStep("verification")}
                className="flex-1"
              >
                I Understand - Start Verification
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <Card className="card-elevated border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                  <CardTitle className="text-amber-900 dark:text-amber-100">
                    Verification Questions
                  </CardTitle>
                </div>
                <CardDescription className="text-amber-800 dark:text-amber-200">
                  Answer the following questions to confirm your understanding of this role.
                </CardDescription>
              </CardHeader>
            </Card>

            <div className="space-y-6">
              {roleData.verificationQuestions.map((question, index) => (
                <Card key={question.id} className="card-elevated">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <CardTitle className="text-lg">
                          Question {index + 1}
                        </CardTitle>
                        <CardDescription className="text-base mt-2">
                          {question.question}
                        </CardDescription>
                      </div>
                      {verificationStatus[question.id] && (
                        getStatusBadge(verificationStatus[question.id])
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Textarea
                      placeholder="Type your answer here..."
                      value={verificationAnswers[question.id] || ""}
                      onChange={(e) =>
                        handleAnswerChange(question.id, e.target.value)
                      }
                      rows={4}
                      className="resize-none"
                    />
                    {verificationStatus[question.id] === "incorrect" && (
                      <div className="p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-md">
                        <p className="text-sm text-red-700 dark:text-red-300">
                          Your answer needs more detail. Consider mentioning:{" "}
                          {question.expectedKeywords?.join(", ")}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setCurrentStep("instructions")}
                className="flex-1"
              >
                Back to Instructions
              </Button>
              <Button
                onClick={handleSubmitVerification}
                disabled={!allAnswered || isSubmitting}
                className="flex-1"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Verification"
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

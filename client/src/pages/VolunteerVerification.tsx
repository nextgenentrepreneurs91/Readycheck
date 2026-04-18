import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";

interface VerificationQuestion {
  id: string;
  question: string;
}

interface VolunteerData {
  id: number;
  name: string;
  role: string;
  deploymentTitle: string;
}

export default function VolunteerVerification() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState<"intro" | "questions" | "submitted">("intro");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mock data - in real app, this would come from props or URL params
  const volunteer: VolunteerData = {
    id: 1,
    name: "Emma Williams",
    role: "Medical Support",
    deploymentTitle: "Community Relief Initiative",
  };

  const questions: VerificationQuestion[] = [
    {
      id: "q1",
      question: "What will be your primary location and responsibilities during the deployment?",
    },
    {
      id: "q2",
      question: "Describe the emergency protocols you'll follow if you encounter a medical emergency.",
    },
    {
      id: "q3",
      question: "What communication methods will you use to report status and any issues?",
    },
  ];

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const allAnswered = questions.every((q) => answers[q.id]?.trim());

  const handleSubmit = async () => {
    setIsSubmitting(true);
    // Simulate submission
    setTimeout(() => {
      setIsSubmitting(false);
      setCurrentStep("submitted");
    }, 2000);
  };

  if (currentStep === "intro") {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="border-b border-border bg-card">
          <div className="container py-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/")}
              className="gap-2 mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <h1 className="text-3xl font-bold">Verification Required</h1>
            <p className="text-muted-foreground mt-1">
              Complete your understanding verification to be ready for deployment
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="container max-w-2xl py-12">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="text-2xl">Welcome, {volunteer.name}</CardTitle>
              <CardDescription className="text-base">
                Deployment: {volunteer.deploymentTitle}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <p className="text-sm text-blue-900 dark:text-blue-100">
                  <strong>Your Role:</strong> {volunteer.role}
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">What Happens Next</h3>
                <ol className="space-y-2">
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-sm font-semibold text-blue-600 dark:text-blue-300">
                      1
                    </span>
                    <span className="text-sm">
                      You'll answer 3 questions about your role and responsibilities
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-sm font-semibold text-blue-600 dark:text-blue-300">
                      2
                    </span>
                    <span className="text-sm">
                      Our AI system will evaluate your understanding
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-sm font-semibold text-blue-600 dark:text-blue-300">
                      3
                    </span>
                    <span className="text-sm">
                      You'll receive immediate feedback and your verification status
                    </span>
                  </li>
                </ol>
              </div>

              <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                <p className="text-sm text-amber-900 dark:text-amber-100">
                  <strong>Important:</strong> Answer thoughtfully and thoroughly. Your responses help ensure you're fully prepared for your role.
                </p>
              </div>

              <Button
                onClick={() => setCurrentStep("questions")}
                className="w-full"
                size="lg"
              >
                Start Verification
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (currentStep === "submitted") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="container max-w-2xl">
          <Card className="card-elevated text-center">
            <CardContent className="pt-12 pb-12">
              <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Verification Submitted</h2>
              <p className="text-muted-foreground mb-6">
                Your responses have been submitted for evaluation. The coordinator will review your answers and provide feedback shortly.
              </p>
              <Button onClick={() => navigate("/")} className="gap-2">
                Return to Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-semibold">{volunteer.role} - Verification</h1>
              <p className="text-xs text-muted-foreground">
                Question {Object.keys(answers).filter((k) => answers[k]).length + 1} of {questions.length}
              </p>
            </div>
            <div className="w-32 bg-muted rounded-full h-2 overflow-hidden">
              <div
                className="bg-blue-600 h-full transition-all duration-300"
                style={{
                  width: `${(Object.keys(answers).filter((k) => answers[k]).length / questions.length) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container max-w-2xl py-8">
        <div className="space-y-6">
          {questions.map((question, index) => (
            <Card key={question.id} className="card-elevated">
              <CardHeader>
                <CardTitle className="text-lg">
                  Question {index + 1}
                </CardTitle>
                <CardDescription className="text-base">
                  {question.question}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Type your answer here. Be specific and thorough..."
                  value={answers[question.id] || ""}
                  onChange={(e) =>
                    handleAnswerChange(question.id, e.target.value)
                  }
                  rows={5}
                  className="resize-none"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {answers[question.id]?.length || 0} characters
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Info Box */}
        <Card className="card-elevated border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950 mt-6">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-blue-900 dark:text-blue-100 text-sm">
                  Tips for Better Answers
                </p>
                <ul className="text-sm text-blue-800 dark:text-blue-200 mt-2 space-y-1">
                  <li>• Be specific about locations, procedures, and resources</li>
                  <li>• Reference your role instructions when applicable</li>
                  <li>• Include communication methods and escalation procedures</li>
                  <li>• Mention safety protocols and emergency procedures</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex gap-3 mt-8">
          <Button
            variant="outline"
            onClick={() => setCurrentStep("intro")}
            className="flex-1"
          >
            Back
          </Button>
          <Button
            onClick={handleSubmit}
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
    </div>
  );
}

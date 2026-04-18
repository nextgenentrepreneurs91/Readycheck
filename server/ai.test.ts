import { describe, it, expect, vi, beforeEach } from "vitest";
import * as aiService from "./ai";

// Mock the invokeLLM function
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(),
}));

import { invokeLLM } from "./_core/llm";

describe("AI Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("generateChatResponse", () => {
    it("should generate a chat response from conversation history", async () => {
      const mockResponse = "Thank you for that information. Let me ask a follow-up question...";

      (invokeLLM as any).mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: mockResponse,
            },
          },
        ],
      });

      const history = [
        { role: "user", content: "I need to plan a disaster relief deployment" },
      ];

      const response = await aiService.generateChatResponse(
        history,
        "We have 20 volunteers"
      );

      expect(response).toBe(mockResponse);
      expect(invokeLLM).toHaveBeenCalled();
    });

    it("should handle empty conversation history", async () => {
      const mockResponse = "Hi! I'm ReadyCheck AI. How can I help you today?";

      (invokeLLM as any).mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: mockResponse,
            },
          },
        ],
      });

      const response = await aiService.generateChatResponse([], "Hello");

      expect(response).toBe(mockResponse);
    });

    it("should return error message if LLM fails", async () => {
      (invokeLLM as any).mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: null,
            },
          },
        ],
      });

      const response = await aiService.generateChatResponse([], "Hello");

      expect(response).toBe("I encountered an error processing your request.");
    });
  });

  describe("generateDeploymentPlan", () => {
    it("should generate a structured deployment plan", async () => {
      const mockPlan = {
        title: "Community Relief Initiative",
        objective: "Provide emergency supplies",
        location: "Downtown District",
        teamSize: 20,
        resources: ["vehicles", "supplies"],
        risks: [
          {
            risk: "Weather delays",
            mitigation: "Have backup indoor location",
          },
        ],
        suggestedRoles: [
          {
            name: "Field Coordinator",
            description: "On-ground coordination",
            isCritical: true,
            responsibilities: ["Manage team", "Report status"],
            verificationQuestions: [
              {
                question: "Where will you be positioned?",
                expectedKeywords: ["field", "location"],
              },
            ],
          },
        ],
      };

      (invokeLLM as any).mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: JSON.stringify(mockPlan),
            },
          },
        ],
      });

      const history = [
        { role: "user", content: "Plan a relief deployment" },
        { role: "assistant", content: "I can help with that" },
      ];

      const plan = await aiService.generateDeploymentPlan(history);

      expect(plan).toEqual(mockPlan);
      expect(plan.title).toBe("Community Relief Initiative");
      expect(plan.suggestedRoles).toHaveLength(1);
      expect(plan.suggestedRoles[0].isCritical).toBe(true);
    });

    it("should throw error if parsing fails", async () => {
      (invokeLLM as any).mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: "invalid json",
            },
          },
        ],
      });

      const history = [{ role: "user", content: "Plan a deployment" }];

      await expect(aiService.generateDeploymentPlan(history)).rejects.toThrow(
        "Failed to generate deployment plan"
      );
    });
  });

  describe("evaluateVerificationResponses", () => {
    it("should evaluate volunteer responses and return status", async () => {
      const mockEvaluation = {
        evaluations: [
          {
            question: "Where will you be positioned?",
            answer: "I'll be at the field location",
            isCorrect: true,
            feedback: "Good understanding of position",
          },
        ],
        overallStatus: "verified",
        score: 90,
        summary: "Volunteer demonstrates good understanding",
      };

      (invokeLLM as any).mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: JSON.stringify(mockEvaluation),
            },
          },
        ],
      });

      const questions = [
        {
          question: "Where will you be positioned?",
          expectedKeywords: ["field", "location"],
        },
      ];

      const responses = [
        {
          question: "Where will you be positioned?",
          answer: "I'll be at the field location",
        },
      ];

      const evaluation = await aiService.evaluateVerificationResponses(
        "Field Coordinator role",
        questions,
        responses
      );

      expect(evaluation.overallStatus).toBe("verified");
      expect(evaluation.score).toBe(90);
      expect(evaluation.evaluations).toHaveLength(1);
      expect(evaluation.evaluations[0].isCorrect).toBe(true);
    });

    it("should identify needs_attention status", async () => {
      const mockEvaluation = {
        evaluations: [
          {
            question: "What will you do in an emergency?",
            answer: "I'll handle it",
            isCorrect: false,
            feedback: "Please provide more specific emergency procedures",
          },
        ],
        overallStatus: "needs_attention",
        score: 65,
        summary: "Volunteer needs more clarity on emergency procedures",
      };

      (invokeLLM as any).mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: JSON.stringify(mockEvaluation),
            },
          },
        ],
      });

      const evaluation = await aiService.evaluateVerificationResponses(
        "Safety Officer role",
        [{ question: "What will you do in an emergency?" }],
        [{ question: "What will you do in an emergency?", answer: "I'll handle it" }]
      );

      expect(evaluation.overallStatus).toBe("needs_attention");
      expect(evaluation.score).toBeLessThan(75);
    });

    it("should identify not_verified status", async () => {
      const mockEvaluation = {
        evaluations: [
          {
            question: "Describe your role",
            answer: "I don't know",
            isCorrect: false,
            feedback: "Please review the role instructions",
          },
        ],
        overallStatus: "not_verified",
        score: 20,
        summary: "Volunteer does not demonstrate understanding",
      };

      (invokeLLM as any).mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: JSON.stringify(mockEvaluation),
            },
          },
        ],
      });

      const evaluation = await aiService.evaluateVerificationResponses(
        "Medical Support role",
        [{ question: "Describe your role" }],
        [{ question: "Describe your role", answer: "I don't know" }]
      );

      expect(evaluation.overallStatus).toBe("not_verified");
      expect(evaluation.score).toBeLessThan(50);
    });
  });

  describe("generateRiskAssessment", () => {
    it("should generate risk assessment for deployment", async () => {
      const mockAssessment = {
        risks: [
          {
            risk: "Weather delays",
            severity: "medium",
            mitigation: "Have backup indoor location",
            preventiveMeasures: ["Monitor weather", "Have contingency plan"],
          },
        ],
        overallRiskLevel: "medium",
        recommendations: ["Ensure adequate training", "Have emergency contacts"],
      };

      (invokeLLM as any).mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: JSON.stringify(mockAssessment),
            },
          },
        ],
      });

      const assessment = await aiService.generateRiskAssessment(
        "Disaster relief",
        "Downtown District",
        20
      );

      expect(assessment.overallRiskLevel).toBe("medium");
      expect(assessment.risks).toHaveLength(1);
      expect(assessment.recommendations).toHaveLength(2);
    });

    it("should identify high-risk scenarios", async () => {
      const mockAssessment = {
        risks: [
          {
            risk: "Large team in unfamiliar area",
            severity: "high",
            mitigation: "Extensive pre-deployment training",
            preventiveMeasures: ["Site visits", "Detailed briefings"],
          },
        ],
        overallRiskLevel: "high",
        recommendations: ["Mandatory training", "Emergency protocols"],
      };

      (invokeLLM as any).mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: JSON.stringify(mockAssessment),
            },
          },
        ],
      });

      const assessment = await aiService.generateRiskAssessment(
        "High-risk operation",
        "Remote area",
        50
      );

      expect(assessment.overallRiskLevel).toBe("high");
      expect(assessment.risks[0].severity).toBe("high");
    });
  });
});

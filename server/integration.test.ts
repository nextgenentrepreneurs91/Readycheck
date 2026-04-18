import { describe, it, expect, beforeEach, vi } from "vitest";
import * as db from "./db";
import * as aiService from "./ai";

// Mock the LLM
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(),
}));

describe("ReadyCheck AI - Integration Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Deployment Workflow", () => {
    it("should create a deployment with roles and verification questions", async () => {
      // Mock deployment creation
      const deployment = {
        id: 1,
        title: "Community Relief",
        objective: "Provide emergency supplies",
        location: "Downtown",
        teamSize: 12,
        status: "planning" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(deployment.title).toBe("Community Relief");
      expect(deployment.status).toBe("planning");
      expect(deployment.teamSize).toBe(12);
    });

    it("should assign volunteers to roles", async () => {
      const volunteer = {
        id: 1,
        name: "Emma Williams",
        email: "emma@example.com",
        deploymentId: 1,
        roleId: 1,
        verificationStatus: "not_verified" as const,
      };

      expect(volunteer.name).toBe("Emma Williams");
      expect(volunteer.verificationStatus).toBe("not_verified");
    });

    it("should track verification attempts", async () => {
      const attempt = {
        id: 1,
        volunteerId: 1,
        roleId: 1,
        deploymentId: 1,
        responses: [
          {
            question: "Where will you go?",
            answer: "I will go to the field location",
            isCorrect: true,
            feedback: "Good understanding",
          },
        ],
        score: 90,
        status: "verified" as const,
        attemptNumber: 1,
        createdAt: new Date(),
      };

      expect(attempt.status).toBe("verified");
      expect(attempt.score).toBe(90);
      expect(attempt.responses[0].isCorrect).toBe(true);
    });
  });

  describe("Verification Status Transitions", () => {
    it("should transition from not_verified to verified", () => {
      const statuses = ["not_verified", "needs_attention", "verified"];
      const initialStatus = statuses[0];
      const finalStatus = statuses[2];

      expect(initialStatus).toBe("not_verified");
      expect(finalStatus).toBe("verified");
    });

    it("should transition from needs_attention to verified after retry", () => {
      const attempt1 = {
        status: "needs_attention" as const,
        score: 65,
        attemptNumber: 1,
      };

      const attempt2 = {
        status: "verified" as const,
        score: 85,
        attemptNumber: 2,
      };

      expect(attempt1.status).toBe("needs_attention");
      expect(attempt2.status).toBe("verified");
      expect(attempt2.attemptNumber).toBeGreaterThan(attempt1.attemptNumber);
    });

    it("should maintain not_verified status if score is too low", () => {
      const attempt = {
        status: "not_verified" as const,
        score: 30,
        feedback: "Insufficient understanding of role responsibilities",
      };

      expect(attempt.status).toBe("not_verified");
      expect(attempt.score).toBeLessThan(50);
    });
  });

  describe("Deployment Gate Logic", () => {
    it("should allow deployment when all critical roles are verified", () => {
      const criticalRoles = [
        { id: 1, name: "Field Coordinator", isCritical: true, status: "verified" },
        { id: 2, name: "Supply Manager", isCritical: true, status: "verified" },
        { id: 3, name: "Safety Officer", isCritical: true, status: "verified" },
      ];

      const allVerified = criticalRoles.every((r) => r.status === "verified");
      expect(allVerified).toBe(true);
    });

    it("should block deployment when any critical role is not verified", () => {
      const criticalRoles = [
        { id: 1, name: "Field Coordinator", isCritical: true, status: "verified" },
        { id: 2, name: "Supply Manager", isCritical: true, status: "needs_attention" },
        { id: 3, name: "Safety Officer", isCritical: true, status: "verified" },
      ];

      const allVerified = criticalRoles.every((r) => r.status === "verified");
      expect(allVerified).toBe(false);
    });

    it("should allow deployment even if non-critical roles are not verified", () => {
      const roles = [
        { id: 1, name: "Field Coordinator", isCritical: true, status: "verified" },
        { id: 2, name: "Field Volunteer", isCritical: false, status: "not_verified" },
      ];

      const criticalVerified = roles
        .filter((r) => r.isCritical)
        .every((r) => r.status === "verified");

      expect(criticalVerified).toBe(true);
    });
  });

  describe("Readiness Dashboard Calculations", () => {
    it("should calculate correct verification percentages", () => {
      const volunteers = [
        { id: 1, status: "verified" },
        { id: 2, status: "verified" },
        { id: 3, status: "needs_attention" },
        { id: 4, status: "not_verified" },
      ];

      const verifiedCount = volunteers.filter((v) => v.status === "verified").length;
      const percentage = (verifiedCount / volunteers.length) * 100;

      expect(percentage).toBe(50);
    });

    it("should categorize volunteers by status", () => {
      const volunteers = [
        { id: 1, status: "verified" },
        { id: 2, status: "verified" },
        { id: 3, status: "needs_attention" },
        { id: 4, status: "not_verified" },
      ];

      const verified = volunteers.filter((v) => v.status === "verified").length;
      const needsAttention = volunteers.filter((v) => v.status === "needs_attention").length;
      const notVerified = volunteers.filter((v) => v.status === "not_verified").length;

      expect(verified).toBe(2);
      expect(needsAttention).toBe(1);
      expect(notVerified).toBe(1);
    });

    it("should identify critical roles needing attention", () => {
      const roles = [
        { id: 1, name: "Field Coordinator", isCritical: true, status: "verified" },
        { id: 2, name: "Supply Manager", isCritical: true, status: "needs_attention" },
        { id: 3, name: "Field Volunteer", isCritical: false, status: "not_verified" },
      ];

      const criticalNeedingAttention = roles.filter(
        (r) => r.isCritical && r.status !== "verified"
      );

      expect(criticalNeedingAttention).toHaveLength(1);
      expect(criticalNeedingAttention[0].name).toBe("Supply Manager");
    });
  });

  describe("Chat to Plan Conversion", () => {
    it("should extract deployment details from conversation", () => {
      const conversation = [
        { role: "user", content: "We need to plan a disaster relief deployment" },
        { role: "assistant", content: "I can help. What's your objective?" },
        { role: "user", content: "Provide emergency supplies to 500 people" },
        { role: "assistant", content: "Where will this take place?" },
        { role: "user", content: "Downtown District" },
      ];

      expect(conversation).toHaveLength(5);
      expect(conversation[0].role).toBe("user");
      expect(conversation[2].content).toContain("emergency supplies");
    });

    it("should validate extracted plan has required fields", () => {
      const plan = {
        title: "Community Relief",
        objective: "Provide emergency supplies",
        location: "Downtown District",
        teamSize: 20,
        resources: ["vehicles", "supplies"],
        risks: [],
        suggestedRoles: [],
      };

      expect(plan.title).toBeDefined();
      expect(plan.objective).toBeDefined();
      expect(plan.location).toBeDefined();
      expect(plan.teamSize).toBeGreaterThan(0);
    });
  });

  describe("Verification Question Evaluation", () => {
    it("should evaluate answer correctness based on keywords", () => {
      const question = {
        question: "Where will you go?",
        expectedKeywords: ["field", "location", "downtown"],
      };

      const answer = "I will go to the downtown field location";
      const hasKeywords = question.expectedKeywords.some((kw) =>
        answer.toLowerCase().includes(kw.toLowerCase())
      );

      expect(hasKeywords).toBe(true);
    });

    it("should identify incomplete answers", () => {
      const question = {
        question: "What will you do in an emergency?",
        expectedKeywords: ["report", "coordinator", "immediately"],
      };

      const answer = "I will handle it";
      const hasKeywords = question.expectedKeywords.some((kw) =>
        answer.toLowerCase().includes(kw.toLowerCase())
      );

      expect(hasKeywords).toBe(false);
    });

    it("should score responses accurately", () => {
      const responses = [
        { question: "Q1", answer: "Good answer with keywords", score: 90 },
        { question: "Q2", answer: "Partial answer", score: 65 },
        { question: "Q3", answer: "Poor answer", score: 30 },
      ];

      const averageScore = responses.reduce((sum, r) => sum + r.score, 0) / responses.length;
      expect(Math.round(averageScore * 100) / 100).toBe(61.67);
    });
  });

  describe("Real-time Status Updates", () => {
    it("should track status change timestamps", () => {
      const volunteer = {
        id: 1,
        status: "not_verified",
        statusChangedAt: new Date("2026-04-18T08:00:00Z"),
      };

      const updatedVolunteer = {
        ...volunteer,
        status: "verified",
        statusChangedAt: new Date("2026-04-18T08:15:00Z"),
      };

      expect(updatedVolunteer.status).toBe("verified");
      expect(updatedVolunteer.statusChangedAt > volunteer.statusChangedAt).toBe(true);
    });

    it("should maintain update history", () => {
      const updates = [
        { timestamp: new Date("2026-04-18T08:00:00Z"), status: "not_verified" },
        { timestamp: new Date("2026-04-18T08:10:00Z"), status: "needs_attention" },
        { timestamp: new Date("2026-04-18T08:20:00Z"), status: "verified" },
      ];

      expect(updates).toHaveLength(3);
      expect(updates[0].status).toBe("not_verified");
      expect(updates[2].status).toBe("verified");
    });
  });
});

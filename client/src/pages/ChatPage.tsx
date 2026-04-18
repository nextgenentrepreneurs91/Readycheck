import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Send, Loader2, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { Streamdown } from "streamdown";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function ChatPage() {
  const [, navigate] = useLocation();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Hi! I'm ReadyCheck AI. I'm here to help you plan your deployment. Let's start by understanding what you need to accomplish.\n\nCould you tell me:\n1. **What's your deployment objective?** (e.g., disaster relief, community outreach, emergency response)\n2. **Where will this take place?** (location or region)\n3. **How many volunteers will be involved?**",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const responses = [
        "Thank you for that information. Let me understand better:\n\n- **Objective**: Understood\n- **Location**: Got it\n- **Team Size**: Perfect\n\nNow, what **resources** do you have available? (e.g., vehicles, equipment, supplies, communication tools)",
        "Great! Based on what you've shared, I can see this is a well-planned operation. Let me ask about the **specific roles** you'll need:\n\n- **Team Lead/Coordinator**: Overall supervision\n- **Field Volunteers**: On-ground execution\n- **Logistics Support**: Resource management\n- **Safety Officer**: Risk management\n\nWould you like me to suggest additional roles based on your objective?",
        "Perfect! I'm now ready to generate your deployment plan. Let me create a comprehensive plan with:\n\n✓ Structured roles and responsibilities\n✓ Risk assessment and mitigation strategies\n✓ Verification questions for each role\n✓ Deployment timeline\n\nShall I proceed with generating the plan?",
      ];

      const randomResponse = responses[Math.floor(Math.random() * responses.length)];

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: randomResponse,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1500);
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
              <h1 className="font-semibold">Deployment Planning</h1>
              <p className="text-xs text-muted-foreground">Chat with AI to create your deployment plan</p>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Container */}
      <div className="container max-w-2xl py-8">
        <div className="flex flex-col h-[calc(100vh-200px)] gap-6">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-md lg:max-w-lg ${
                    message.role === "user"
                      ? "card-elevated bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800"
                      : "card-elevated"
                  } p-4`}
                >
                  {message.role === "assistant" ? (
                    <Streamdown>{message.content}</Streamdown>
                  ) : (
                    <p className="text-sm">{message.content}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">
                    {message.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="card-elevated p-4 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm text-muted-foreground">AI is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-border pt-4 space-y-3">
            <div className="flex gap-2">
              <Textarea
                placeholder="Type your message here... (Shift+Enter for new line, Enter to send)"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                className="resize-none"
                rows={3}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!input.trim() || isLoading}
                size="lg"
                className="self-end"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

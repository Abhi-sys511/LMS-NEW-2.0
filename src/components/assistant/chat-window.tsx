"use client";

import { useState, useRef, useEffect } from "react";
import { useAssistant } from "@/contexts/AssistantContext";
import { chatWithAssistant } from "@/app/actions/chatWithAssistant";
import { Send, Loader2, User, Bot, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ReactMarkdown from "react-markdown";

interface Message {
    role: "user" | "model";
    content: string;
}

export function ChatWindow({ onClose }: { onClose: () => void }) {
    const { courseData, roadmap, completedLessons, activeLessonIndex, quizResults, totalScore } = useAssistant();
    const [messages, setMessages] = useState<Message[]>([
        { role: "model", content: "Hi! I'm your AI learning assistant. How can I help you today?" }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMsg = input.trim();
        setInput("");
        const newMessages: Message[] = [...messages, { role: "user", content: userMsg }];
        setMessages(newMessages);
        setIsLoading(true);

        try {
            const response = await chatWithAssistant(newMessages, {
                courseData,
                roadmap,
                completedLessons,
                activeLessonIndex,
                quizResults,
                totalScore
            });
            setMessages([...newMessages, { role: "model", content: response || "I'm sorry, I couldn't generate a response." }]);
        } catch (error) {
            console.error(error);
            setMessages([...newMessages, { role: "model", content: "Sorry, I encountered an error. Please try again." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[500px] w-full max-w-[400px] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950/50 backdrop-blur-md">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                        <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-white">AI Assistant</h3>
                        <div className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            <span className="text-[10px] text-slate-400">Online</span>
                        </div>
                    </div>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 text-slate-400 hover:text-white hover:bg-slate-800">
                    <X className="w-4 h-4" />
                </Button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                        <div className={`flex gap-2 max-w-[85%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                            <div className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center mt-1 ${msg.role === "user" ? "bg-indigo-600" : "bg-slate-800"}`}>
                                {msg.role === "user" ? <User className="w-3.5 h-3.5 text-white" /> : <Bot className="w-3.5 h-3.5 text-blue-400" />}
                            </div>
                            <div className={`p-3 rounded-2xl text-sm ${msg.role === "user"
                                ? "bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-900/20"
                                : "bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700/50 shadow-sm"
                                }`}>
                                <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-slate-950 prose-code:text-blue-300">
                                    <ReactMarkdown>
                                        {msg.content}
                                    </ReactMarkdown>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="flex gap-2 max-w-[85%]">
                            <div className="w-6 h-6 rounded-full bg-slate-800 shrink-0 flex items-center justify-center mt-1">
                                <Bot className="w-3.5 h-3.5 text-blue-400" />
                            </div>
                            <div className="p-3 bg-slate-800 rounded-2xl rounded-tl-none border border-slate-700/50">
                                <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Input */}
            <div className="p-4 bg-slate-950/50 border-t border-slate-800">
                <form
                    onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                    className="flex gap-2"
                >
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask a doubt..."
                        className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500 rounded-xl focus-visible:ring-blue-600 h-10"
                    />
                    <Button
                        type="submit"
                        disabled={!input.trim() || isLoading}
                        size="icon"
                        className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-10 w-10 shrink-0 shadow-lg shadow-blue-900/20 transition-all duration-200 active:scale-95"
                    >
                        <Send className="w-4 h-4" />
                    </Button>
                </form>
            </div>
        </div>
    );
}

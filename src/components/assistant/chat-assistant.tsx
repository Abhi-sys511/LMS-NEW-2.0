"use client";

import { useState } from "react";
import { MessageCircle, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatWindow } from "./chat-window";

export function ChatAssistant() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4 pointer-events-none">
            {isOpen && (
                <div className="pointer-events-auto w-[400px] max-w-[calc(100vw-3rem)]">
                    <ChatWindow onClose={() => setIsOpen(false)} />
                </div>
            )}
            <div className="pointer-events-auto">
                <Button
                    onClick={() => setIsOpen(!isOpen)}
                    size="icon"
                    className={`
                        w-14 h-14 rounded-full shadow-2xl transition-all duration-300 active:scale-95
                        ${isOpen
                            ? "bg-slate-800 hover:bg-slate-700 text-white rotate-90"
                            : "bg-blue-600 hover:bg-blue-700 text-white hover:scale-110"
                        }
                    `}
                >
                    {isOpen ? (
                        <X className="w-6 h-6" />
                    ) : (
                        <div className="relative">
                            <MessageCircle className="w-6 h-6" />
                            <div className="absolute -top-1 -right-1">
                                <span className="relative flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
                                </span>
                            </div>
                        </div>
                    )}
                </Button>
            </div>
        </div>
    );
}

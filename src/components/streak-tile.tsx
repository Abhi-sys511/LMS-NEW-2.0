"use client";

import { useAssistant } from "@/contexts/AssistantContext";
import { Flame } from "lucide-react";
import { useEffect } from "react";

export function StreakTile() {
    const { streak, setStreak, lastActiveDate, setLastActiveDate } = useAssistant();

    useEffect(() => {
        const today = new Date().toDateString();
        if (!lastActiveDate) {
            // First visit
            setStreak(1);
            setLastActiveDate(today);
        } else if (lastActiveDate !== today) {
            const last = new Date(lastActiveDate);
            const now = new Date(today);
            const diffDays = Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
            if (diffDays === 1) {
                // Consecutive day
                setStreak(prev => prev + 1);
            } else {
                // Streak broken
                setStreak(1);
            }
            setLastActiveDate(today);
        }
        // Only run on mount
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const flameColor =
        streak >= 30 ? "text-red-400" :
            streak >= 14 ? "text-orange-400" :
                streak >= 7 ? "text-amber-400" :
                    "text-yellow-400";

    const bgColor =
        streak >= 30 ? "bg-red-500/10 border-red-500/20" :
            streak >= 14 ? "bg-orange-500/10 border-orange-500/20" :
                streak >= 7 ? "bg-amber-500/10 border-amber-500/20" :
                    "bg-yellow-500/10 border-yellow-500/20";

    const label =
        streak >= 30 ? "Inferno" :
            streak >= 14 ? "On Fire" :
                streak >= 7 ? "Hot Streak" :
                    "Keep Going!";

    return (
        <div className={`relative overflow-hidden p-5 rounded-2xl border ${bgColor} backdrop-blur-xl group`}>
            {/* Ghost icon */}
            <div className="absolute -right-3 -top-3 opacity-10 group-hover:opacity-20 transition-opacity">
                <Flame className={`w-20 h-20 ${flameColor}`} />
            </div>

            <div className="flex items-center gap-4 relative z-10">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${bgColor} border`}>
                    <Flame className={`w-6 h-6 ${flameColor}`} />
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-0.5">Daily Streak</p>
                    <div className="flex items-baseline gap-1.5">
                        <span className={`text-4xl font-black ${flameColor}`}>{streak}</span>
                        <span className="text-sm text-slate-500 font-medium">
                            {streak === 1 ? "day" : "days"}
                        </span>
                    </div>
                </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                <span className={`text-xs font-bold ${flameColor} uppercase tracking-widest`}>{label}</span>
                <div className="flex gap-1">
                    {Array.from({ length: Math.min(streak, 7) }).map((_, i) => (
                        <div key={i} className={`w-2 h-2 rounded-full ${flameColor.replace("text-", "bg-")}`} />
                    ))}
                    {streak < 7 && Array.from({ length: 7 - streak }).map((_, i) => (
                        <div key={i} className="w-2 h-2 rounded-full bg-slate-800" />
                    ))}
                </div>
            </div>
        </div>
    );
}

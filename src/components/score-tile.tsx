"use client";

import { useAssistant } from "@/contexts/AssistantContext";
import { Trophy, Target, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";

export function ScoreTile() {
    const { totalScore } = useAssistant();
    const [displayScore, setDisplayScore] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            if (displayScore < totalScore) {
                setDisplayScore(prev => Math.min(prev + 1, totalScore));
            } else if (displayScore > totalScore) {
                setDisplayScore(totalScore);
            }
        }, 30);
        return () => clearInterval(timer);
    }, [totalScore, displayScore]);

    return (
        <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-800 shadow-2xl overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Trophy className="w-16 h-16 text-yellow-500" />
            </div>
            <CardContent className="p-6 relative">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-yellow-500/20 flex items-center justify-center">
                        <Star className="w-6 h-6 text-yellow-500 animate-pulse" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">Total Score</p>
                        <div className="flex items-baseline gap-1">
                            <h2 className="text-4xl font-bold text-white tracking-tighter">{displayScore}</h2>
                            <span className="text-slate-500 text-sm font-medium">pts</span>
                        </div>
                    </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-800/50 flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-widest">
                    <span>Rank: Novice</span>
                    <Target className="w-4 h-4 text-blue-500" />
                </div>
            </CardContent>
        </Card>
    );
}

"use client";

import { CheckCircle2 } from "lucide-react";

interface CompletionTileProps {
    completed: number;
    total: number;
}

export function CompletionTile({ completed, total }: CompletionTileProps) {
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    const colorClass =
        percentage === 100 ? "text-emerald-400" :
            percentage >= 60 ? "text-blue-400" :
                percentage >= 30 ? "text-indigo-400" :
                    "text-slate-400";

    const strokeColor =
        percentage === 100 ? "#34d399" :
            percentage >= 60 ? "#60a5fa" :
                percentage >= 30 ? "#818cf8" :
                    "#64748b";

    const radius = 30;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference - (percentage / 100) * circumference;

    return (
        <div className="relative overflow-hidden p-5 rounded-2xl border border-white/5 bg-slate-950/50 backdrop-blur-xl group">
            {/* Ghost icon */}
            <div className="absolute -right-3 -bottom-3 opacity-10 group-hover:opacity-20 transition-opacity">
                <CheckCircle2 className={`w-20 h-20 ${colorClass}`} />
            </div>

            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 relative z-10">
                Course Completion
            </p>

            <div className="flex items-center gap-4 relative z-10">
                {/* SVG Ring */}
                <div className="relative w-[80px] h-[80px] shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
                        {/* Background ring */}
                        <circle
                            cx="40" cy="40" r={radius}
                            fill="none"
                            stroke="#1e293b"
                            strokeWidth="8"
                        />
                        {/* Progress ring */}
                        <circle
                            cx="40" cy="40" r={radius}
                            fill="none"
                            stroke={strokeColor}
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={dashOffset}
                            style={{ transition: "stroke-dashoffset 0.8s ease" }}
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className={`text-xl font-black ${colorClass}`}>{percentage}%</span>
                    </div>
                </div>

                <div>
                    <div className={`text-3xl font-black ${colorClass}`}>
                        {completed}
                        <span className="text-lg text-slate-600 font-bold">/{total}</span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                        {total - completed > 0
                            ? `${total - completed} lesson${total - completed > 1 ? "s" : ""} left`
                            : "🎉 All Done!"}
                    </p>
                </div>
            </div>

            {/* Progress bar */}
            <div className="mt-4 pt-3 border-t border-white/5 relative z-10">
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${percentage}%`, backgroundColor: strokeColor }}
                    />
                </div>
            </div>
        </div>
    );
}

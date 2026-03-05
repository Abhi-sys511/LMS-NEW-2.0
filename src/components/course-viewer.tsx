"use client";

import { useState, useEffect } from "react";
import { useAssistant } from "@/contexts/AssistantContext";
import ReactMarkdown from "react-markdown";
import { PlayCircle, Lock, CheckCircle2, ChevronRight, BookOpen, GraduationCap, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Quiz } from "@/components/quiz";
import { ScoreTile } from "@/components/score-tile";
import { StreakTile } from "@/components/streak-tile";
import { CompletionTile } from "@/components/completion-tile";
import { generateLessonQuiz } from "@/app/actions/generateLessonQuiz";
import { Loader2 } from "lucide-react";

interface Question {
    question: string;
    options: string[];
    correctAnswer: string;
}

interface Lesson {
    title: string;
    type: string;
    duration: string;
    content: string;
    quiz?: Question[];
}

interface CourseViewerProps {
    courseContentJson: string;
}

export function CourseViewer({ courseContentJson }: CourseViewerProps) {
    const { setCompletedLessons: setAssistantCompleted, setActiveLessonIndex: setAssistantActive } = useAssistant();

    const [isMounted, setIsMounted] = useState(false);
    const [activeLessonIndex, setActiveLessonIndex] = useState<number | null>(null);
    const [completedLessons, setCompletedLessons] = useState<Set<number>>(new Set());
    const [isGeneratingQuiz, setIsGeneratingQuiz] = useState<Record<number, boolean>>({});
    const [localModules, setLocalModules] = useState<Lesson[]>([]);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        let parsedModules: Lesson[] = [];
        try {
            if (typeof courseContentJson === "string") {
                const sanitized = courseContentJson.replace(/```json/g, "").replace(/```/g, "").trim();
                parsedModules = JSON.parse(sanitized);
            } else if (typeof courseContentJson === "object") {
                parsedModules = courseContentJson as any;
            }
            setLocalModules(parsedModules);
        } catch (e) {
            console.error("Failed to parse course content JSON:", e);
        }
    }, [courseContentJson]);

    const toggleLesson = (index: number) => {
        const nextActive = activeLessonIndex === index ? null : index;
        setActiveLessonIndex(nextActive);
        setAssistantActive(nextActive);
    };

    const handleGenerateQuiz = async (idx: number) => {
        if (localModules[idx].quiz || isGeneratingQuiz[idx]) return;

        setIsGeneratingQuiz(prev => ({ ...prev, [idx]: true }));
        try {
            const quiz = await generateLessonQuiz(localModules[idx].title, localModules[idx].content);
            setLocalModules(prev => {
                const updated = [...prev];
                updated[idx] = { ...updated[idx], quiz };
                return updated;
            });
            setIsGeneratingQuiz(prev => ({ ...prev, [idx]: false }));
        } catch (error) {
            console.error("Quiz generation failed:", error);
            setIsGeneratingQuiz(prev => ({ ...prev, [idx]: false }));
        }
    };

    const markCompleted = (index: number) => {
        const newCompleted = new Set(completedLessons);
        newCompleted.add(index);
        setCompletedLessons(newCompleted);
        setAssistantCompleted(Array.from(newCompleted));

        // Auto-advance to next if we're not at the end
        if (index < localModules.length - 1) {
            setActiveLessonIndex(index + 1);
            setAssistantActive(index + 1);
        } else {
            setActiveLessonIndex(null);
            setAssistantActive(null);
        }
    };

    if (!isMounted) {
        return <div className="p-8 text-center text-slate-400">Loading course layout...</div>;
    }

    if (!localModules || localModules.length === 0) {
        return (
            <div className="p-8 text-center text-slate-400 bg-slate-900 rounded-xl border border-slate-800">
                Failed to load course modules. Please try generating again.
            </div>
        );
    }

    return (
        <div className="w-full max-w-6xl mx-auto mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Main Content Area */}
                <div className="lg:col-span-8 space-y-6">
                    <h3 className="flex items-center gap-2 text-xl font-semibold text-indigo-100">
                        <BookOpen className="w-5 h-5 text-indigo-400" />
                        Continue Learning
                    </h3>

                    <div className="space-y-4">
                        {localModules.map((lesson, idx) => {
                            const isUnlocked = idx === 0 || completedLessons.has(idx - 1);
                            const isCompleted = completedLessons.has(idx);
                            const isActive = activeLessonIndex === idx;

                            return (
                                <div
                                    key={idx}
                                    className={`
                                        rounded-2xl overflow-hidden transition-all duration-300
                                        ${isActive ? 'bg-slate-900/80 ring-1 ring-indigo-500/50 shadow-lg shadow-indigo-500/10' : 'bg-slate-900 shadow-sm hover:shadow-md'}
                                        ${!isUnlocked && 'opacity-60 grayscale-[50%]'}
                                    `}
                                >
                                    {/* Card Header */}
                                    <div
                                        onClick={() => isUnlocked && toggleLesson(idx)}
                                        className={`
                                            p-4 sm:p-5 flex items-center justify-between gap-4 
                                            ${isUnlocked ? 'cursor-pointer hover:bg-slate-800/50' : 'cursor-not-allowed'}
                                        `}
                                    >
                                        <div className="flex items-center gap-5">
                                            <div className={`
                                                w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors
                                                ${isCompleted ? 'bg-emerald-500/20 text-emerald-400' :
                                                    isActive ? 'bg-indigo-500/20 text-indigo-400' :
                                                        isUnlocked ? 'bg-indigo-500/10 text-indigo-400' :
                                                            'bg-slate-800 text-slate-500'}
                                            `}>
                                                {isCompleted ? (
                                                    <CheckCircle2 className="w-6 h-6" />
                                                ) : isUnlocked ? (
                                                    <PlayCircle className="w-6 h-6 ml-0.5" />
                                                ) : (
                                                    <Lock className="w-5 h-5" />
                                                )}
                                            </div>

                                            <div className="flex flex-col">
                                                <span className={`font-semibold text-lg transition-colors ${isUnlocked ? 'text-slate-100' : 'text-slate-400'}`}>
                                                    {lesson.title}
                                                </span>
                                                <span className="text-sm text-slate-500 mt-0.5 font-medium flex items-center gap-2">
                                                    {lesson.type} <span className="w-1 h-1 rounded-full bg-slate-700 block"></span> {lesson.duration}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="shrink-0 flex items-center">
                                            {isCompleted ? (
                                                <span className="hidden sm:inline-flex items-center justify-center px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold tracking-wide">
                                                    COMPLETED
                                                </span>
                                            ) : isUnlocked && !isActive ? (
                                                <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                                                    <PlayCircle className="w-5 h-5" />
                                                </div>
                                            ) : isActive ? (
                                                <ChevronRight className="w-5 h-5 text-indigo-400 rotate-90 transition-transform" />
                                            ) : null}
                                        </div>
                                    </div>

                                    {/* Active Content Area */}
                                    {isActive && isUnlocked && (
                                        <div className="border-t border-slate-800 bg-slate-950/50 p-6 sm:p-8 animate-in slide-in-from-top-4 duration-300">
                                            <div className="prose prose-invert prose-indigo max-w-none text-white prose-headings:text-white prose-p:text-white prose-li:text-white prose-strong:text-white text-base sm:text-lg">
                                                <ReactMarkdown>{lesson.content}</ReactMarkdown>
                                            </div>

                                            {/* Quiz Section */}
                                            <div className="mt-8 pt-8 border-t border-slate-800">
                                                <div className="flex items-center gap-2 mb-6">
                                                    <GraduationCap className="w-5 h-5 text-blue-400" />
                                                    <h4 className="text-lg font-bold text-white">Lesson Quiz</h4>
                                                </div>

                                                {lesson.quiz ? (
                                                    <Quiz questions={lesson.quiz} lessonIndex={idx} />
                                                ) : (
                                                    <div className="p-10 border-2 border-dashed border-slate-800 rounded-3xl text-center bg-slate-900/30">
                                                        <GraduationCap className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                                                        <h5 className="text-white font-bold mb-2">Quiz Ready</h5>
                                                        <p className="text-slate-500 text-sm mb-6">Test your knowledge of "{lesson.title}" with a 5-question challenge.</p>
                                                        <Button
                                                            onClick={(e) => { e.stopPropagation(); handleGenerateQuiz(idx); }}
                                                            disabled={isGeneratingQuiz[idx]}
                                                            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-8 shadow-lg shadow-blue-900/40"
                                                        >
                                                            {isGeneratingQuiz[idx] ? (
                                                                <>
                                                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                                    Generating...
                                                                </>
                                                            ) : (
                                                                "Generate Lesson Quiz"
                                                            )}
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="mt-8 pt-6 border-t border-slate-800 flex justify-end">
                                                <Button
                                                    onClick={(e) => { e.stopPropagation(); markCompleted(idx); }}
                                                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                                                >
                                                    <CheckCircle2 className="w-4 h-4 mr-2" />
                                                    Mark Lesson as Completed
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Sidebar */}
                <aside className="lg:col-span-4 sticky top-6 space-y-4">
                    <ScoreTile />
                    <StreakTile />
                    <CompletionTile completed={completedLessons.size} total={localModules.length} />

                    <div className="p-6 bg-indigo-900/10 border border-indigo-500/20 rounded-2xl">
                        <h4 className="flex items-center gap-2 text-sm font-bold text-indigo-300 uppercase tracking-widest mb-3">
                            <Sparkles className="w-4 h-4" />
                            Next Achievement
                        </h4>
                        <p className="text-sm text-slate-400 leading-relaxed">
                            Complete 3 more quizzes highlighting key concepts to reach <span className="text-indigo-300 font-bold">Apprentice</span> rank.
                        </p>
                    </div>
                </aside>
            </div>
        </div>
    );
}

"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

interface AssistantContextType {
    courseData: any;
    setCourseData: (data: any) => void;
    roadmap: string | null;
    setRoadmap: (roadmap: string | null) => void;
    completedLessons: number[];
    setCompletedLessons: (lessons: number[]) => void;
    activeLessonIndex: number | null;
    setActiveLessonIndex: (index: number | null) => void;
    totalScore: number;
    setTotalScore: (score: number | ((prev: number) => number)) => void;
    quizResults: Record<number, number>;
    setQuizResults: (results: Record<number, number> | ((prev: Record<number, number>) => Record<number, number>)) => void;
    streak: number;
    setStreak: (streak: number | ((prev: number) => number)) => void;
    lastActiveDate: string | null;
    setLastActiveDate: (date: string | null) => void;
}

const AssistantContext = createContext<AssistantContextType | undefined>(undefined);

export function AssistantProvider({ children }: { children: ReactNode }) {
    const [courseData, setCourseData] = useState<any>(null);
    const [roadmap, setRoadmap] = useState<string | null>(null);
    const [completedLessons, setCompletedLessons] = useState<number[]>([]);
    const [activeLessonIndex, setActiveLessonIndex] = useState<number | null>(null);
    const [totalScore, setTotalScore] = useState<number>(0);
    const [quizResults, setQuizResults] = useState<Record<number, number>>({});
    const [streak, setStreak] = useState<number>(0);
    const [lastActiveDate, setLastActiveDate] = useState<string | null>(null);

    return (
        <AssistantContext.Provider
            value={{
                courseData,
                setCourseData,
                roadmap,
                setRoadmap,
                completedLessons,
                setCompletedLessons,
                activeLessonIndex,
                setActiveLessonIndex,
                totalScore,
                setTotalScore,
                quizResults,
                setQuizResults,
                streak,
                setStreak,
                lastActiveDate,
                setLastActiveDate,
            }}
        >
            {children}
        </AssistantContext.Provider>
    );
}

export function useAssistant() {
    const context = useContext(AssistantContext);
    if (context === undefined) {
        throw new Error("useAssistant must be used within an AssistantProvider");
    }
    return context;
}

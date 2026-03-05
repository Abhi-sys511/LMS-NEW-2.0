"use client";

import { useState } from "react";
import { useAssistant } from "@/contexts/AssistantContext";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertCircle, Sparkles, ChevronRight } from "lucide-react";

interface Question {
    question: string;
    options: string[];
    correctAnswer: string;
}

interface QuizProps {
    questions: Question[];
    lessonIndex: number;
}

export function Quiz({ questions, lessonIndex }: QuizProps) {
    const { setTotalScore, setQuizResults, quizResults } = useAssistant();
    const [currentStep, setCurrentStep] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [showResult, setShowResult] = useState(false);
    const [score, setScore] = useState(0);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const hasTakenQuiz = quizResults[lessonIndex] !== undefined;

    const handleOptionSelect = (option: string) => {
        if (isSubmitted) return;
        setSelectedOption(option);
    };

    const handleNext = () => {
        const isCorrect = selectedOption === questions[currentStep].correctAnswer;
        const newScore = isCorrect ? score + 10 : score;
        setScore(newScore);

        if (currentStep < questions.length - 1) {
            setCurrentStep(currentStep + 1);
            setSelectedOption(null);
        } else {
            setIsSubmitted(true);
            setShowResult(true);
            if (!hasTakenQuiz) {
                setTotalScore((prev: number) => prev + newScore);
                setQuizResults((prev: Record<number, number>) => ({
                    ...prev,
                    [lessonIndex]: newScore,
                }));
            }
        }
    };

    if (hasTakenQuiz && !showResult) {
        return (
            <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl text-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-white mb-2">Quiz Completed!</h3>
                <p className="text-slate-400">You scored {quizResults[lessonIndex]} points on this quiz.</p>
            </div>
        );
    }

    if (showResult) {
        return (
            <div className="p-8 bg-slate-950/80 border border-blue-500/30 rounded-3xl text-center animate-in zoom-in-95 duration-500">
                <div className="w-20 h-20 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Trophy className="w-10 h-10 text-blue-400" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Quiz Finished!</h3>
                <div className="text-5xl font-black text-blue-400 mb-4">{score} / {questions.length * 10}</div>
                <p className="text-slate-400 mb-6">Great job completing the lesson quiz. Points have been added to your total score!</p>
                <Button
                    onClick={() => setShowResult(false)}
                    className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-8"
                >
                    Review Responses
                </Button>
            </div>
        );
    }

    const question = questions[currentStep];

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Question {currentStep + 1} of {questions.length}</span>
                </div>
                <div className="h-1.5 w-32 bg-slate-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-blue-500 transition-all duration-500"
                        style={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}
                    />
                </div>
            </div>

            <h3 className="text-xl font-bold text-slate-100 leading-tight">
                {question.question}
            </h3>

            <div className="grid gap-3">
                {question.options.map((option, i) => (
                    <button
                        key={i}
                        onClick={() => handleOptionSelect(option)}
                        className={`
                            p-4 rounded-xl text-left transition-all duration-200 border flex items-center justify-between group
                            ${selectedOption === option
                                ? "bg-blue-600/20 border-blue-500 text-blue-400"
                                : "bg-slate-900/50 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800"
                            }
                        `}
                    >
                        <span className="font-medium">{option}</span>
                        <div className={`
                            w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0
                            ${selectedOption === option ? "border-blue-400 bg-blue-400 text-white" : "border-slate-700"}
                        `}>
                            {selectedOption === option && <CheckCircle2 className="w-4 h-4" />}
                        </div>
                    </button>
                ))}
            </div>

            <div className="flex justify-end pt-4">
                <Button
                    onClick={handleNext}
                    disabled={!selectedOption}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 rounded-xl shadow-lg shadow-blue-900/20"
                >
                    {currentStep === questions.length - 1 ? "Complete Quiz" : "Next Question"}
                    <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
            </div>
        </div>
    );
}

function Trophy({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></svg>
    )
}

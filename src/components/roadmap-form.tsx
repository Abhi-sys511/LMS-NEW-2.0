"use client";

import { useState, useRef, useEffect } from "react";
import { useUser, UserButton } from "@clerk/nextjs";
import { generateRoadmap } from "@/app/actions/generateRoadmap";
import { generateCourse } from "@/app/actions/generateCourse";
import { CourseViewer } from "@/components/course-viewer";
import { useAssistant } from "@/contexts/AssistantContext";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2, Sparkles, BookOpen, Download, PlayCircle, ArrowLeft } from "lucide-react";
import { jsPDF } from "jspdf";

export function RoadmapForm() {
    const { user, isLoaded } = useUser();
    const { setRoadmap: setAssistantRoadmap, setCourseData } = useAssistant();
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const [courseName, setCourseName] = useState("");
    const [level, setLevel] = useState("Beginner");
    const [hoursPerDay, setHoursPerDay] = useState("");

    const [isLoading, setIsLoading] = useState(false);
    const [roadmap, setRoadmap] = useState<string | null>(null);

    const [isDownloading, setIsDownloading] = useState(false);

    const [isGeneratingCourse, setIsGeneratingCourse] = useState(false);
    const [courseContent, setCourseContent] = useState<string | null>(null);

    const handleGenerateCourse = async () => {
        if (!roadmap) return;
        setIsGeneratingCourse(true);
        try {
            const result = await generateCourse(roadmap);
            setCourseContent(result || "Failed to generate course content.");
            setCourseData(result);
        } catch (error) {
            console.error(error);
            alert("Failed to generate course.");
        } finally {
            setIsGeneratingCourse(false);
        }
    };

    const handleDownloadPdf = async () => {
        if (!roadmap) return;
        setIsDownloading(true);
        try {
            const pdf = new jsPDF("p", "mm", "a4");
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const margin = 15;
            const maxWidth = pageWidth - margin * 2;
            let y = margin;

            const addPageIfNeeded = (lineHeight: number) => {
                if (y + lineHeight > pageHeight - margin) {
                    pdf.addPage();
                    y = margin;
                }
            };

            // Title
            pdf.setFillColor(2, 6, 23);
            pdf.rect(0, 0, pageWidth, pageHeight, 'F');

            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(20);
            pdf.setTextColor(99, 179, 237); // blue-300
            pdf.text(`${courseName} — Learning Roadmap`, margin, y);
            y += 8;

            pdf.setFontSize(11);
            pdf.setTextColor(148, 163, 184); // slate-400
            pdf.setFont("helvetica", "normal");
            pdf.text(`Level: ${level}  •  ${hoursPerDay}h/day`, margin, y);
            y += 12;

            // Parse and write markdown lines
            const lines = roadmap.split("\n");
            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed) { y += 3; continue; }

                if (trimmed.startsWith("## ")) {
                    // Week heading
                    y += 4;
                    addPageIfNeeded(12);
                    pdf.setDrawColor(59, 130, 246); // blue-500
                    pdf.setLineWidth(0.4);
                    pdf.line(margin, y, pageWidth - margin, y);
                    y += 5;
                    pdf.setFont("helvetica", "bold");
                    pdf.setFontSize(14);
                    pdf.setTextColor(96, 165, 250); // blue-400
                    pdf.text(trimmed.replace(/^## /, "").toUpperCase(), margin, y);
                    y += 8;
                } else if (trimmed.startsWith("#### ")) {
                    // Day heading
                    addPageIfNeeded(10);
                    pdf.setFont("helvetica", "bold");
                    pdf.setFontSize(11);
                    pdf.setTextColor(224, 231, 255); // indigo-100
                    pdf.text(`▸ ${trimmed.replace(/^#### /, "")}`, margin + 3, y);
                    y += 7;
                } else if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
                    // Bullet point
                    addPageIfNeeded(7);
                    pdf.setFont("helvetica", "normal");
                    pdf.setFontSize(10);
                    pdf.setTextColor(148, 163, 184); // slate-400
                    const bullet = trimmed.replace(/^[*-] /, "");
                    const wrappedLines = pdf.splitTextToSize(`• ${bullet}`, maxWidth - 10);
                    pdf.text(wrappedLines, margin + 8, y);
                    y += wrappedLines.length * 5.5;
                } else if (trimmed.startsWith("# ")) {
                    // Main title (skip, already added)
                } else {
                    // Regular text
                    addPageIfNeeded(7);
                    pdf.setFont("helvetica", "normal");
                    pdf.setFontSize(10);
                    pdf.setTextColor(203, 213, 225); // slate-300
                    const wrappedLines = pdf.splitTextToSize(trimmed, maxWidth);
                    pdf.text(wrappedLines, margin, y);
                    y += wrappedLines.length * 5.5;
                }
            }

            // Footer on each page
            const totalPages = pdf.getNumberOfPages();
            for (let i = 1; i <= totalPages; i++) {
                pdf.setPage(i);
                pdf.setFillColor(2, 6, 23);
                pdf.setFont("helvetica", "normal");
                pdf.setFontSize(8);
                pdf.setTextColor(71, 85, 105); // slate-600
                pdf.text(`LearnFlow.ai  •  Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 8, { align: "center" });
            }

            pdf.save(`${courseName.replace(/\s+/g, '_')}_Roadmap.pdf`);
        } catch (error) {
            console.error("Error generating PDF:", error);
            alert("Failed to download PDF.");
        } finally {
            setIsDownloading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!courseName || !level || !hoursPerDay) return;

        setIsLoading(true);
        try {
            const result = await generateRoadmap(courseName, level, hoursPerDay);
            setRoadmap(result || "Failed to generate roadmap.");
            setAssistantRoadmap(result || null);
        } catch (error) {
            console.error(error);
            alert("Failed to generate roadmap.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setRoadmap(null);
        setAssistantRoadmap(null);
        setCourseData(null);
        setCourseName("");
        setLevel("Beginner");
        setHoursPerDay("");
    };

    if (!isMounted || !isLoaded) {
        return (
            <div className="w-full max-w-2xl mx-auto flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (courseContent) {
        return (
            <div className="w-full max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-600/20 rounded-lg">
                            <Sparkles className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-100">{courseName} Course</h2>
                            <p className="text-slate-400 text-sm">Interactive Course Material</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button onClick={() => setCourseContent(null)} variant="outline" className="border-slate-700 hover:bg-slate-800 hover:text-white">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Roadmap
                        </Button>
                        <UserButton />
                    </div>
                </div>

                <CourseViewer courseContentJson={courseContent} />
            </div>
        );
    }

    if (roadmap) {
        return (
            <div className="w-full max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-1000">
                {/* Modern Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-white/5">
                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 bg-blue-600/10 rounded-2xl flex items-center justify-center border border-blue-500/20 shadow-inner">
                            <BookOpen className="w-8 h-8 text-blue-400" />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-white tracking-tight">{courseName}</h2>
                            <div className="flex items-center gap-3 mt-1">
                                <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-bold uppercase tracking-wider border border-blue-500/20">{level}</span>
                                <span className="text-slate-500 text-sm font-medium">{hoursPerDay}h / day</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <Button
                            onClick={handleDownloadPdf}
                            disabled={isDownloading}
                            variant="outline"
                            className="flex-1 md:flex-none h-11 bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-all rounded-xl"
                        >
                            {isDownloading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                            PDF
                        </Button>
                        <Button onClick={handleReset} variant="outline" className="flex-1 md:flex-none h-11 border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white rounded-xl">
                            New
                        </Button>
                        <UserButton />
                    </div>
                </div>

                <div className="flex justify-center -mt-4 pb-4">
                    <Button
                        size="lg"
                        onClick={handleGenerateCourse}
                        disabled={isGeneratingCourse}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-10 h-14 rounded-2xl shadow-xl shadow-indigo-600/20 transition-all hover:scale-105 active:scale-95 border border-indigo-500/30"
                    >
                        {isGeneratingCourse ? (
                            <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Crafting Course...</>
                        ) : (
                            <><PlayCircle className="w-5 h-5 mr-2" /> Start Your Journey</>
                        )}
                    </Button>
                </div>

                {/* Timeline View */}
                <Card className="bg-slate-950/40 backdrop-blur-3xl border-white/5 shadow-2xl rounded-[2rem] overflow-hidden">
                    <CardContent className="p-8 md:p-12">
                        <ReactMarkdown
                            components={{
                                h2: ({ ...props }) => (
                                    <div className="flex items-center gap-4 mt-12 mb-8 first:mt-0">
                                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
                                        <h2 className="text-2xl font-black text-blue-400 tracking-[0.2em] uppercase" {...props} />
                                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
                                    </div>
                                ),
                                h4: ({ ...props }) => (
                                    <div className="relative pl-10 mb-6 group">
                                        <div className="absolute left-0 top-1 w-6 h-6 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <div className="w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]" />
                                        </div>
                                        <h4 className="text-xl font-bold text-white group-hover:text-indigo-300 transition-colors" {...props} />
                                    </div>
                                ),
                                ul: ({ ...props }) => <ul className="grid gap-3 ml-10 mb-10" {...props} />,
                                li: ({ ...props }) => (
                                    <li className="flex items-center gap-3 text-slate-400 group/item">
                                        <div className="w-1.5 h-1.5 rounded-full bg-slate-700 group-hover/item:bg-indigo-500 transition-colors" />
                                        <span className="text-base font-medium group-hover/item:text-slate-200 transition-colors" {...props} />
                                    </li>
                                )
                            }}
                        >
                            {roadmap}
                        </ReactMarkdown>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="w-full max-w-2xl mx-auto animate-in zoom-in-95 fade-in duration-700">
            <div className="absolute top-4 right-4 sm:top-8 sm:right-8 z-20">
                <UserButton />
            </div>

            <Card className="bg-slate-950/40 backdrop-blur-3xl border-white/10 shadow-[0_32px_128px_-16px_rgba(0,0,0,0.5)] rounded-[2.5rem] overflow-hidden">
                <CardHeader className="text-center pt-12 pb-8">
                    <div className="mx-auto w-16 h-16 bg-blue-600/10 rounded-[1.25rem] flex items-center justify-center mb-6 border border-blue-500/20 shadow-inner group">
                        <Sparkles className="w-8 h-8 text-blue-400 transition-transform group-hover:rotate-12 duration-500" />
                    </div>
                    <CardTitle className="text-4xl font-black text-white mb-3 tracking-tight">
                        Dream it. <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">Learn it.</span>
                    </CardTitle>
                    <CardDescription className="text-slate-400 text-lg font-medium max-w-[80%] mx-auto">
                        Your personalized AI pathfinder for mastering any skill.
                    </CardDescription>
                </CardHeader>
                <CardContent className="px-8 pb-12">
                    <form onSubmit={handleSubmit} className="space-y-10">
                        <div className="space-y-4">
                            <Label htmlFor="courseName" className="text-slate-300 text-sm font-bold uppercase tracking-widest pl-1">
                                Intent
                            </Label>
                            <Input
                                id="courseName"
                                placeholder="What do you want to master?"
                                className="bg-white/[0.03] border-white/5 text-white placeholder:text-slate-600 focus-visible:ring-indigo-500/50 h-14 rounded-2xl px-6 text-lg transition-all focus:bg-white/[0.05]"
                                value={courseName}
                                onChange={(e) => setCourseName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-4">
                            <Label className="text-slate-300 text-sm font-bold uppercase tracking-widest pl-1">
                                Proficiency
                            </Label>
                            <RadioGroup value={level} onValueChange={setLevel} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {["Beginner", "Intermediate", "Advanced"].map((l) => (
                                    <div key={l}>
                                        <RadioGroupItem value={l} id={l} className="peer sr-only" />
                                        <Label
                                            htmlFor={l}
                                            className="flex flex-col items-center justify-center rounded-2xl border-2 border-white/5 bg-white/[0.03] p-5 hover:bg-white/[0.06] hover:border-white/10 peer-data-[state=checked]:border-indigo-500/50 peer-data-[state=checked]:bg-indigo-500/10 peer-data-[state=checked]:text-white text-slate-400 cursor-pointer transition-all font-bold"
                                        >
                                            {l}
                                        </Label>
                                    </div>
                                ))}
                            </RadioGroup>
                        </div>

                        <div className="space-y-4">
                            <Label htmlFor="hours" className="text-slate-300 text-sm font-bold uppercase tracking-widest pl-1">
                                Commitment
                            </Label>
                            <div className="relative">
                                <Input
                                    id="hours"
                                    type="number"
                                    min="1"
                                    max="24"
                                    placeholder="Hours per day"
                                    className="bg-white/[0.03] border-white/5 text-white placeholder:text-slate-600 focus-visible:ring-indigo-500/50 h-14 rounded-2xl px-6 text-lg transition-all focus:bg-white/[0.05]"
                                    value={hoursPerDay}
                                    onChange={(e) => setHoursPerDay(e.target.value)}
                                    required
                                />
                                <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-sm">HRS/DAY</span>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={isLoading || !courseName || !hoursPerDay}
                            className="w-full h-16 rounded-[1.25rem] bg-indigo-600 hover:bg-indigo-700 text-white text-xl font-black tracking-tight transition-all shadow-xl shadow-indigo-600/20 active:scale-[0.98] border border-indigo-500/30"
                        >
                            {isLoading ? (
                                <div className="flex items-center gap-3">
                                    <Loader2 className="h-6 w-6 animate-spin" />
                                    <span>Synthesizing...</span>
                                </div>
                            ) : (
                                "Generate Roadmap"
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

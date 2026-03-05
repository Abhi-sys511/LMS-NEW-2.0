import { RoadmapForm } from "@/components/roadmap-form";

export default function DashboardPage() {
    return (
        <div className="min-h-screen bg-[#020617] p-4 md:p-8 flex flex-col justify-center relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse delay-700" />
            <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-purple-600/5 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-[20%] left-[10%] w-[30%] h-[30%] bg-emerald-600/5 rounded-full blur-[100px] pointer-events-none" />

            <main className="z-10 w-full relative max-w-7xl mx-auto">
                <RoadmapForm />
            </main>
        </div>
    );
}

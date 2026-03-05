import Link from "next/link";
import { Button } from "@/components/ui/button";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Sparkles, BrainCircuit, Activity, ShieldCheck, ArrowRight } from "lucide-react";

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-xl">
            A
          </div>
          <span className="text-xl font-bold tracking-tight">LearnFlow.ai</span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <Link href="#" className="hover:text-slate-900 transition-colors">Features</Link>
          <Link href="#" className="hover:text-slate-900 transition-colors">How it works</Link>
          <Link href="#" className="hover:text-slate-900 transition-colors">Pricing</Link>
        </nav>

        <div>
          <Button asChild className="rounded-full bg-indigo-600 hover:bg-indigo-700 text-white px-6 font-medium shadow-sm shadow-indigo-600/20">
            <Link href="/sign-in">Dashboard</Link>
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="w-full max-w-5xl mx-auto px-6 pt-20 pb-32 text-center flex flex-col items-center">

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold tracking-wider uppercase mb-8">
          <Sparkles className="w-3.5 h-3.5" />
          AI-Powered Personalization
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1] mb-6">
          Master Any Skill with <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">
            Adaptive AI Intelligence
          </span>
        </h1>

        <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
          Stop following generic courses. LearnFlow creates unique learning paths tailored to your speed, goals, and prior knowledge.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
          <Button asChild size="lg" className="w-full sm:w-auto rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 h-14 shadow-lg shadow-indigo-600/20 transition-all hover:scale-[1.02]">
            <Link href="/sign-up">
              Start Learning Free <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="w-full sm:w-auto rounded-full border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold px-8 h-14 transition-all">
            <Link href="#features">View Demo Course</Link>
          </Button>
        </div>
      </main>

      {/* Features Section */}
      <section id="features" className="w-full bg-slate-50 py-32 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6">

          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Why LearnFlow?</h2>
            <p className="text-slate-500 font-medium font-lg">Traditional LMS are static. We are dynamic.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">

            {/* Feature 1 */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 transition-all hover:shadow-md hover:-translate-y-1">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6">
                <BrainCircuit className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Onboarding Chatbot</h3>
              <p className="text-slate-500 leading-relaxed">
                Our AI asks the right questions to understand your baseline and personal goals before generating content.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 transition-all hover:shadow-md hover:-translate-y-1">
              <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center mb-6">
                <Activity className="w-6 h-6 text-amber-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Dynamic Roadmaps</h3>
              <p className="text-slate-500 leading-relaxed">
                Get a week-by-week plan that adjusts if you fall behind or accelerate faster than expected.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 transition-all hover:shadow-md hover:-translate-y-1">
              <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6">
                <ShieldCheck className="w-6 h-6 text-emerald-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Adaptive Learning</h3>
              <p className="text-slate-500 leading-relaxed">
                Questions get harder as you master concepts, just like Duolingo, ensuring maximum retention.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center justify-between border-t border-slate-100 text-sm text-slate-500">
        <div className="flex items-center gap-2 mb-4 md:mb-0">
          <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
            A
          </div>
          <span className="font-bold text-slate-900">LearnFlow.ai</span>
        </div>

        <div className="flex items-center gap-6 mb-4 md:mb-0">
          <Link href="#" className="hover:text-slate-900 transition-colors">Twitter</Link>
          <Link href="#" className="hover:text-slate-900 transition-colors">LinkedIn</Link>
          <Link href="#" className="hover:text-slate-900 transition-colors">GitHub</Link>
        </div>

        <div>
          © 2024 LearnFlow. Powered by Gemini AI.
        </div>
      </footer>

    </div>
  );
}

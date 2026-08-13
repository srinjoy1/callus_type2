"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LoginPage } from "@/components/LoginPage";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EssayInputView } from "@/components/EssayInputView";
import { AnalysisResultsView } from "@/components/AnalysisResultsView";
import { DatasetView } from "@/components/DatasetView";
import { EvaluationView } from "@/components/EvaluationView";
import { MethodologyView } from "@/components/MethodologyView";
import { LimitationsView } from "@/components/LimitationsView";
import { LoadingStateView } from "@/components/LoadingStateView";

import { analyzeEssay } from "@/lib/analysisService";
import type { AnalysisResult } from "@/lib/types";

import {
  LayoutDashboard,
  FileText,
  BarChart2,
  ShieldCheck,
  LogOut,
} from "lucide-react";

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState("analyzer");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [activeTool, setActiveTool] = useState("overview");

  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(
    null,
  );

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /*
   * ---------------------------------------------------------
   * THEME INITIALIZATION
   * ---------------------------------------------------------
   */

  useEffect(() => {
    const saved = window.localStorage.getItem("veritas-theme");

    const next: "light" | "dark" = saved === "light" ? "light" : "dark";

    setTheme(next);

    document.documentElement.classList.toggle("dark", next === "dark");

    document.documentElement.dataset.theme = next;
  }, []);

  /*
   * ---------------------------------------------------------
   * THEME UPDATE
   * ---------------------------------------------------------
   */

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");

    document.documentElement.dataset.theme = theme;

    window.localStorage.setItem("veritas-theme", theme);
  }, [theme]);

  /*
   * ---------------------------------------------------------
   * ANALYZE ESSAY
   * ---------------------------------------------------------
   */

  const handleAnalyze = async (text: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await analyzeEssay(text);

      setAnalysisResult(result);
      setActiveTab("analyzer");
      setActiveTool("overview");
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "An error occurred during analysis.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  /*
   * ---------------------------------------------------------
   * NEW ANALYSIS
   * ---------------------------------------------------------
   */

  const handleReset = () => {
    setAnalysisResult(null);
    setError(null);
    setActiveTab("analyzer");
    setActiveTool("overview");
  };

  /*
   * ---------------------------------------------------------
   * LOGOUT
   *
   * No /logout route is used.
   * This directly returns the application to LoginPage.
   * ---------------------------------------------------------
   */

  const handleLogout = () => {
    setIsLoggedIn(false);
    setAnalysisResult(null);
    setError(null);
    setIsLoading(false);
    setActiveTab("analyzer");
    setActiveTool("overview");
  };

  /*
   * ---------------------------------------------------------
   * LOGIN SCREEN
   * ---------------------------------------------------------
   */

  if (!isLoggedIn) {
    return (
      <LoginPage
        onLoginSuccess={() => {
          setIsLoggedIn(true);
          setActiveTab("analyzer");
          setActiveTool("overview");
        }}
      />
    );
  }

  /*
   * ---------------------------------------------------------
   * ANALYSIS TOOLS
   * ---------------------------------------------------------
   */

  const analysisTools = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
    },
    {
      id: "evidence",
      label: "Evidence Panel",
      icon: FileText,
    },
    {
      id: "metrics",
      label: "Metrics",
      icon: BarChart2,
    },
    {
      id: "ethics",
      label: "Ethics Charter",
      icon: ShieldCheck,
    },
  ];

  /*
   * ---------------------------------------------------------
   * MAIN APPLICATION
   * ---------------------------------------------------------
   */

  return (
    <div className="min-h-screen flex flex-col justify-between bg-background text-on-surface transition-colors duration-300">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        theme={theme}
        setTheme={setTheme}
      />

      {/* Top actions */}
      <div className="flex justify-end px-4 pt-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10 focus:outline-none focus:ring-2 focus:ring-red-500/30"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>

      <main className="container mx-auto flex-grow px-4 py-8">
        <AnimatePresence mode="wait">
          {/* -------------------------------------------------
              ANALYZER
             ------------------------------------------------- */}

          {activeTab === "analyzer" && (
            <motion.div
              key="analyzer"
              initial={{
                opacity: 0,
                y: 10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -10,
              }}
              transition={{
                duration: 0.2,
              }}
            >
              {isLoading ? (
                <LoadingStateView />
              ) : analysisResult ? (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
                  {/* Analysis Tools Sidebar */}
                  <div className="h-fit space-y-1 rounded-2xl border border-outline-variant bg-surface-container-lowest p-4 shadow-sm">
                    <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                      Analysis Tools
                    </div>

                    <div className="px-3 pb-2 text-[10px] text-on-surface-variant">
                      DIAGNOSTIC FRAMEWORK
                    </div>

                    {analysisTools.map((tool) => {
                      const Icon = tool.icon;

                      const isActive = activeTool === tool.id;

                      return (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => setActiveTool(tool.id)}
                          className={`relative flex w-full items-center space-x-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                            isActive
                              ? "text-indigo-400"
                              : "text-on-surface-variant hover:text-on-surface"
                          }`}
                        >
                          {isActive && (
                            <motion.div
                              layoutId="activeAnalysisTool"
                              className="absolute inset-0 rounded-xl border border-indigo-500/30 bg-indigo-600/10"
                              transition={{
                                type: "spring",
                                stiffness: 400,
                                damping: 30,
                              }}
                            />
                          )}

                          <Icon className="relative z-10 h-4 w-4" />

                          <span className="relative z-10">{tool.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Analysis Content */}
                  <div className="lg:col-span-3">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeTool}
                        initial={{
                          opacity: 0,
                          scale: 0.98,
                        }}
                        animate={{
                          opacity: 1,
                          scale: 1,
                        }}
                        exit={{
                          opacity: 0,
                          scale: 0.98,
                        }}
                        transition={{
                          duration: 0.15,
                        }}
                      >
                        <AnalysisResultsView
                          result={analysisResult}
                          activeTool={activeTool}
                          theme={theme}
                          onReset={handleReset}
                        />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              ) : (
                <EssayInputView onAnalyze={handleAnalyze} error={error} />
              )}
            </motion.div>
          )}

          {/* -------------------------------------------------
              DATASET
             ------------------------------------------------- */}

          {activeTab === "dataset" && (
            <motion.div
              key="dataset"
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
            >
              <DatasetView />
            </motion.div>
          )}

          {/* -------------------------------------------------
              EVALUATION
             ------------------------------------------------- */}

          {activeTab === "evaluation" && (
            <motion.div
              key="evaluation"
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
            >
              <EvaluationView />
            </motion.div>
          )}

          {/* -------------------------------------------------
              METHODOLOGY
             ------------------------------------------------- */}

          {activeTab === "methodology" && (
            <motion.div
              key="methodology"
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
            >
              <MethodologyView />
            </motion.div>
          )}

          {/* -------------------------------------------------
              LIMITATIONS
             ------------------------------------------------- */}

          {activeTab === "limitations" && (
            <motion.div
              key="limitations"
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
            >
              <LimitationsView />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
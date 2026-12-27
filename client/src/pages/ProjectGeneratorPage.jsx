import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { AlertTriangle, Check } from 'lucide-react';
import PromptSection from '../components/PromptSection';
import TechStackSelector from '../components/TechStackSelector';
import ProjectPlanReview from '../components/ProjectPlanReview';
import StepProgressTracker from '../components/StepProgressTracker';
import ProjectResultsView from '../components/ProjectResultsView';
import { apiService } from '../services/api';

const WIZARD_STEPS = [
  { id: 'prompt', num: 1, label: 'Requirements' },
  { id: 'tech_selection', num: 2, label: 'Tech Stack' },
  { id: 'plan_review', num: 3, label: 'Blueprint Plan' },
  { id: 'building', num: 4, label: 'Build Engine' },
  { id: 'export', num: 5, label: 'Studio & Export' },
];

const DEFAULT_PROMPT =
  'Build an online food ordering website with user registration, login, restaurant browsing, food menus, shopping cart, checkout, order tracking, and an admin dashboard.';

const BUILD_STAGES = [
  { stepNumber: 1, name: 'Creating folder structure', desc: 'frontend/, backend/, database/', status: 'pending' },
  { stepNumber: 2, name: 'Generating frontend', desc: 'Pages, components, styling and navigation', status: 'pending' },
  { stepNumber: 3, name: 'Generating backend', desc: 'APIs, authentication and business logic', status: 'pending' },
  { stepNumber: 4, name: 'Creating database', desc: 'Collections, schemas and relationships', status: 'pending' },
  { stepNumber: 5, name: 'Testing and fixing errors', desc: 'Run safe automated checks and fix detected issues', status: 'pending' },
];

export default function ProjectGeneratorPage() {
  const [searchParams] = useSearchParams();
  const [currentStage, setCurrentStage] = useState('prompt');
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [screenshot, setScreenshot] = useState(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isPlanning, setIsPlanning] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const [analysis, setAnalysis] = useState(null);
  const [selectedTech, setSelectedTech] = useState(null);
  const [generatedPlan, setGeneratedPlan] = useState(null);

  const [buildStepNumber, setBuildStepNumber] = useState(0);
  const [buildSteps, setBuildSteps] = useState(BUILD_STAGES);
  const [logs, setLogs] = useState([]);
  const [completedProject, setCompletedProject] = useState(null);
  const [error, setError] = useState(null);

  // Load existing generated project if ?projectId=... is passed
  useEffect(() => {
    const pid = searchParams.get('projectId');
    if (pid) {
      apiService
        .getProject(pid)
        .then((proj) => {
          setCompletedProject(proj);
          setCurrentStage('export');
        })
        .catch((err) => setError(err.message));
    }
  }, [searchParams]);

  const handleAnalyzePrompt = async (textPrompt, screenshotData = screenshot) => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const data = await apiService.analyzeRequirements(textPrompt, screenshotData);
      setAnalysis(data);
      if (screenshotData && (!textPrompt || !textPrompt.trim()) && data.prompt) {
        setPrompt(data.prompt);
      }
      setCurrentStage('tech_selection');
    } catch (err) {
      setError(err.message || 'Failed to analyze requirements.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGeneratePlan = async (techChoices) => {
    setIsPlanning(true);
    setError(null);
    setSelectedTech(techChoices);
    try {
      const plan = await apiService.generateProjectPlan(prompt, techChoices, analysis?.visualDesign);
      if (analysis?.visualDesign) plan.visualDesign = analysis.visualDesign;
      setGeneratedPlan(plan);
      setCurrentStage('plan_review');
    } catch (err) {
      setError(err.message || 'Failed to formulate project plan.');
    } finally {
      setIsPlanning(false);
    }
  };

  const handleApprovePlan = async () => {
    setIsStarting(true);
    setError(null);
    try {
      const initRes = await apiService.startGeneration(
        prompt,
        selectedTech,
        generatedPlan,
        analysis?.visualDesign,
        screenshot
      );
      const newProjectId = initRes.projectId;
      setCurrentStage('building');
      setBuildStepNumber(0);
      setBuildSteps(BUILD_STAGES);
      setLogs([{ time: new Date().toLocaleTimeString(), message: 'Project plan approved. Initializing AI build stages...' }]);

      apiService.listenToPipeline(
        newProjectId,
        (progress) => {
          if (progress.step) {
            setBuildStepNumber(progress.step);
            setBuildSteps((prev) =>
              prev.map((s) => {
                if (s.stepNumber < progress.step) return { ...s, status: 'completed' };
                if (s.stepNumber === progress.step) {
                  return { ...s, status: progress.status === 'completed' ? 'completed' : 'in-progress' };
                }
                return s;
              })
            );
          }
          if (progress.message) {
            setLogs((prev) => [...prev, { time: new Date().toLocaleTimeString(), message: progress.message }]);
          }
        },
        (finalProject) => {
          setCompletedProject(finalProject);
          setBuildSteps((prev) => prev.map((s) => ({ ...s, status: 'completed' })));
          setLogs((prev) => [
            ...prev,
            { time: new Date().toLocaleTimeString(), message: '✓ All 5 Build Stages Complete! Ready for export.' },
          ]);
          try {
            confetti({ particleCount: 100, spread: 75, origin: { y: 0.6 } });
          } catch (_) {}
          setTimeout(() => setCurrentStage('export'), 600);
        },
        (errMsg) => {
          setError(errMsg || 'Generation error');
        }
      );
    } catch (err) {
      setError(err.message || 'Failed to launch generation pipeline');
    } finally {
      setIsStarting(false);
    }
  };

  const handleReset = () => {
    setCurrentStage('prompt');
    setAnalysis(null);
    setGeneratedPlan(null);
    setCompletedProject(null);
    setError(null);
  };

  const activeWizardIdx = WIZARD_STEPS.findIndex((s) => s.id === currentStage);

  return (
    <div className="space-y-6">
      {/* Sleek 5-Step Pipeline Indicator */}
      <div className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between gap-2 overflow-x-auto">
          {WIZARD_STEPS.map((step, idx) => {
            const isDone = idx < activeWizardIdx;
            const isCurrent = idx === activeWizardIdx;
            return (
              <div key={step.id} className="flex items-center space-x-2 shrink-0">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold transition ${
                    isDone
                      ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30'
                      : isCurrent
                      ? 'bg-indigo-600 text-white ring-4 ring-indigo-500/20'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                  }`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5" /> : step.num}
                </div>
                <span
                  className={`text-xs font-bold whitespace-nowrap ${
                    isCurrent
                      ? 'text-slate-900 dark:text-white'
                      : isDone
                      ? 'text-emerald-500'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {step.label}
                </span>
                {idx < WIZARD_STEPS.length - 1 && (
                  <div className={`hidden sm:block w-8 lg:w-16 h-0.5 rounded ${isDone ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-start space-x-3 text-red-400 text-xs">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-bold">Generation Notice</p>
            <p>{error}</p>
          </div>
        </div>
      )}

      {currentStage === 'prompt' && (
        <PromptSection
          prompt={prompt}
          setPrompt={setPrompt}
          screenshot={screenshot}
          setScreenshot={setScreenshot}
          onAnalyze={handleAnalyzePrompt}
          isAnalyzing={isAnalyzing}
        />
      )}

      {currentStage === 'tech_selection' && analysis && (
        <TechStackSelector
          analysis={analysis}
          initialSelection={selectedTech}
          onGeneratePlan={handleGeneratePlan}
          onBack={() => setCurrentStage('prompt')}
          isPlanning={isPlanning}
        />
      )}

      {currentStage === 'plan_review' && generatedPlan && (
        <ProjectPlanReview
          plan={generatedPlan}
          onApprove={handleApprovePlan}
          onBack={() => setCurrentStage('tech_selection')}
          isStarting={isStarting}
        />
      )}

      {currentStage === 'building' && (
        <StepProgressTracker steps={buildSteps} currentStep={buildStepNumber} logs={logs} error={error} />
      )}

      {currentStage === 'export' && completedProject && (
        <ProjectResultsView project={completedProject} onStartNew={handleReset} />
      )}
    </div>
  );
}

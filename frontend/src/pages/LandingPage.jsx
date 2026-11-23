import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Shield,
  ArrowRight,
  CheckCircle2,
  FileText,
  TrendingUp,
  Bot,
  HeartPulse,
  BrainCircuit,
  Award,
  AlertTriangle,
  ChevronRight,
  Database,
  Sliders,
  ExternalLink,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { AnatomicalLiver, TorsoWithLiver, LabTestVisual } from '../components/common/LiverVisuals';
import { useAuth } from '../context/AuthContext';

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-teal-500 selection:text-white">
      {/* Header */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/70 via-white to-slate-50 pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Hero Text */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-teal-100/80 border border-teal-200 text-teal-800 text-xs font-semibold shadow-sm">
                <BrainCircuit className="w-4 h-4 text-teal-600" />
                <span>Machine Learning Liver Health Screening System</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Understand Your <span className="text-teal-600 underline decoration-teal-300 decoration-wavy decoration-2">Liver Health</span> with AI Precision
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                LiverLens AI turns complex blood test numbers into clear, accessible health insights.
                Screen your Liver Function Test (LFT) biomarkers, review risk trends, download medical-grade reports, and consult our conversational AI health educator.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start space-y-3 sm:space-y-0 sm:space-x-4 pt-2">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/signup'}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-base shadow-lg shadow-teal-600/30 hover:shadow-teal-600/40 transition-all flex items-center justify-center space-x-2 group"
                >
                  <span>{isAuthenticated ? 'Open Dashboard' : 'Get Started Free'}</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>

                <a
                  href="#how-it-works"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-semibold text-base border border-slate-300 shadow-sm transition-all flex items-center justify-center"
                >
                  <span>Explore Features</span>
                </a>
              </div>

              {/* Highlights Pill Row */}
              <div className="pt-4 grid grid-cols-3 gap-3 border-t border-slate-200/80 text-left">
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-slate-900">100%</div>
                  <div className="text-xs text-slate-500">Accessible English</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-teal-600">8 LFT</div>
                  <div className="text-xs text-slate-500">Biomarkers Tested</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-slate-900">UCI ILPD</div>
                  <div className="text-xs text-slate-500">Benchmark Trained</div>
                </div>
              </div>
            </div>

            {/* Right Hero Visuals */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
              <div className="w-full max-w-md bg-white p-6 rounded-3xl border border-slate-200 shadow-xl relative overflow-hidden">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                  <div className="flex items-center space-x-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                      Interactive Anatomical Visualizer
                    </span>
                  </div>
                  <span className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded font-semibold border border-teal-100">
                    Hepatic Anatomy
                  </span>
                </div>

                {/* Anatomical Liver Vector */}
                <AnatomicalLiver status="healthy" className="w-full" />

                <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-teal-50/60 border border-teal-100 text-slate-700">
                    <span className="font-bold text-teal-800 block text-[11px]">Primary Detoxifier</span>
                    <span>Processes drugs, alcohol, and metabolic waste products.</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-teal-50/60 border border-teal-100 text-slate-700">
                    <span className="font-bold text-teal-800 block text-[11px]">Protein Synthesizer</span>
                    <span>Builds albumin & critical blood clotting factors.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section A: About LiverLens AI */}
      <section id="about" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 flex justify-center">
              <TorsoWithLiver className="w-72 sm:w-80" />
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-md bg-teal-50 text-teal-700 text-xs font-bold uppercase tracking-wider">
                <Shield className="w-3.5 h-3.5" />
                <span>About The Project</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Empowering Early Awareness for the Body's Most Resilient Organ
              </h2>

              <p className="text-slate-600 text-base leading-relaxed">
                The human liver performs over <strong>500 vital functions</strong> every day—from synthesizing essential proteins to filtering blood toxins and regulating metabolic energy. Often referred to as the <em>silent organ</em>, the liver rarely exhibits obvious symptoms in the early stages of strain.
              </p>

              <p className="text-slate-600 text-base leading-relaxed">
                <strong>LiverLens AI</strong> was built to bridge the gap between complex clinical laboratory reports and everyday individuals. By feeding your standard blood test parameters into a trained machine learning model, our system assesses patterns associated with hepatic disease risk, explains what each enzyme level indicates in plain English, and guides you on when to consult a physician.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex items-start space-x-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <strong className="text-slate-900 block font-semibold mb-0.5">Demystifying Blood Panels</strong>
                    <span className="text-slate-600">Translates complex terms like ALT, AST, ALP, and Albumin into clear guidance.</span>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <strong className="text-slate-900 block font-semibold mb-0.5">Educational Screening Only</strong>
                    <span className="text-slate-600">Transparently distinguishes statistical prediction from licensed clinical diagnoses.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section B: How It Works */}
      <section id="how-it-works" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-100/70 px-3 py-1 rounded-full">
              Seamless 4-Step Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              How LiverLens AI Works
            </h2>
            <p className="text-base text-slate-600">
              From your routine laboratory blood test to clear insights in less than two minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Step 1 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative">
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-extrabold text-lg mb-4 border border-teal-100">
                01
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Enter LFT Results</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Provide your basic patient information and routine Liver Function Test numbers (Bilirubin, ALT, AST, ALP, Albumin).
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative">
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-extrabold text-lg mb-4 border border-teal-100">
                02
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">ML Model Analysis</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Our pre-trained Random Forest model cross-references your multi-variable biomarkers against established clinical patterns.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative">
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-extrabold text-lg mb-4 border border-teal-100">
                03
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">View Screening Result</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Receive an immediate risk assessment accompanied by color-coded parameter cards and standard reference intervals.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative">
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-extrabold text-lg mb-4 border border-teal-100">
                04
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Next Steps & Assistant</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Download an official PDF report, track historical trends, or chat with our AI Health Assistant for personalized educational context.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section C: Key Features */}
      <section id="features" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-100/70 px-3 py-1 rounded-full">
              Full-Stack Architecture
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Comprehensive Health Screening Capabilities
            </h2>
            <p className="text-base text-slate-600">
              Engineered with medical clarity, patient data confidentiality, and actionable health guidance at every step.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-teal-300 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center mb-4 shadow-sm">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">ML Disease Prediction</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Ensemble classification pipeline evaluated on real patients from the UCI ILPD benchmark, providing nuanced multi-marker pattern recognition.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-teal-300 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center mb-4 shadow-sm">
                <HeartPulse className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">LFT Parameter Analysis</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Detailed breakdowns for each biomarker (ALT, AST, ALP, Direct & Total Bilirubin, Albumin, A/G Ratio) matched with standard laboratory intervals.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-teal-300 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center mb-4 shadow-sm">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Historical Health Trends</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Interactive Recharts time-series tracking to visualize enzyme fluctuations across multiple tests and track lifestyle intervention progress.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-teal-300 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center mb-4 shadow-sm">
                <Bot className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">AI Health Assistant</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Conversational health assistant grounded in your latest screening report. Ask questions about enzyme elevation, bilirubin, and liver-friendly nutrition.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-teal-300 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center mb-4 shadow-sm">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Medical PDF Reports</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                One-click export of an official medical-format PDF report complete with patient identifiers, test values, status indicators, and disclaimers.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-teal-300 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center mb-4 shadow-sm">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">User Isolation & Security</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Bcrypt password hashing and JWT token authorization ensure every patient accesses solely their own confidential records.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section D: Understand Your Liver (Anatomy & Functions) */}
      <section id="anatomy" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-100/70 px-3 py-1 rounded-full">
              Anatomical Education
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Understand Your Liver: The Metabolic Engine
            </h2>
            <p className="text-base text-slate-600">
              Discover the anatomical lobes and primary physiological functions that sustain human life every second.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center">
              <h4 className="text-sm font-bold text-slate-800 mb-2">Explore Hepatic Lobes & Vessels</h4>
              <AnatomicalLiver status="healthy" className="w-full max-w-md" />
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
                <h4 className="font-bold text-slate-900 text-sm flex items-center space-x-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                  <span>1. Filtration & Detoxification</span>
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Neutralizes alcohol, prescription pharmaceuticals, ammonia, and environmental compounds through multi-phase enzymatic conjugation.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
                <h4 className="font-bold text-slate-900 text-sm flex items-center space-x-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                  <span>2. Bile Production & Digestion</span>
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Synthesizes up to 1 liter of bile fluid daily to emulsify dietary lipids and absorb fat-soluble vitamins (A, D, E, K).
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
                <h4 className="font-bold text-slate-900 text-sm flex items-center space-x-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                  <span>3. Glucose & Glycogen Metabolism</span>
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Acts as the body's glucose buffer, converting excess blood sugar to glycogen for storage and mobilizing it during fasting.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
                <h4 className="font-bold text-slate-900 text-sm flex items-center space-x-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                  <span>4. Protein & Clotting Synthesis</span>
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Creates virtually all circulating albumin (which maintains fluid volume) alongside fibrinogen and essential coagulation factors.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section E: Dataset Transparency & ML Comparison */}
      <section className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-100/70 px-3 py-1 rounded-full">
              Scientific Rigor & Transparency
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Trained on Genuine Clinical Data
            </h2>
            <p className="text-base text-slate-600">
              We never fabricate performance numbers or claim synthetic data is real. LiverLens AI is benchmarked strictly against the Indian Liver Patient Dataset from UCI.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Model Comparison Table */}
            <div className="lg:col-span-7 bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-teal-600" />
                <span>Model Comparison Benchmark (Stratified 80/20 Split)</span>
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-200/80 text-slate-700 font-semibold uppercase tracking-wider">
                    <tr>
                      <th className="py-2.5 px-3 rounded-l-lg">Algorithm</th>
                      <th className="py-2.5 px-3">Accuracy</th>
                      <th className="py-2.5 px-3">Recall</th>
                      <th className="py-2.5 px-3">Precision</th>
                      <th className="py-2.5 px-3">F1-Score</th>
                      <th className="py-2.5 px-3 rounded-r-lg">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr className="bg-teal-50/60 font-semibold text-teal-950">
                      <td className="py-3 px-3">Random Forest (Selected)</td>
                      <td className="py-3 px-3">75.2%</td>
                      <td className="py-3 px-3 text-emerald-700 font-bold">75.9%</td>
                      <td className="py-3 px-3">87.5%</td>
                      <td className="py-3 px-3 text-teal-700 font-bold">0.813</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          Active Engine
                        </span>
                      </td>
                    </tr>
                    <tr className="text-slate-600">
                      <td className="py-3 px-3">Logistic Regression</td>
                      <td className="py-3 px-3">72.6%</td>
                      <td className="py-3 px-3">67.5%</td>
                      <td className="py-3 px-3 font-semibold">91.8%</td>
                      <td className="py-3 px-3">0.778</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px]">
                          Evaluated Baseline
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-[11px] text-slate-500 italic">
                *Random Forest was chosen because higher sensitivity (Recall: 75.9%) and balanced F1-score are critical in preventative health screening to minimize false negatives.
              </p>
            </div>

            {/* Dataset Metadata Box */}
            <div className="lg:col-span-5 bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <Database className="w-4 h-4 text-teal-600" />
                <span>Dataset Specifications & Limitations</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
                <li>
                  <strong>Source:</strong> UCI Machine Learning Repository (ILPD, 2012).
                </li>
                <li>
                  <strong>Sample Size:</strong> 583 patient records collected in Andhra Pradesh, India.
                </li>
                <li>
                  <strong>Distribution:</strong> 416 liver disease cases vs 167 non-liver disease records.
                </li>
                <li>
                  <strong>Missing Values:</strong> 4 values in Albumin/Globulin ratio resolved via median imputation.
                </li>
                <li>
                  <strong>Historical Context:</strong> Dataset represents 2012 epidemiological patterns; not clinically validated for diagnostic reliance.
                </li>
              </ul>
              <div className="pt-2">
                <a
                  href="https://archive.ics.uci.edu/dataset/225/ilpd+indian+"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center space-x-1.5 text-xs text-teal-700 hover:text-teal-900 font-semibold"
                >
                  <span>View UCI ILPD Official Documentation</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section F: Prominent Medical Disclaimer Banner */}
      <section className="py-12 bg-amber-50/70 border-b border-amber-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Official Clinical Advisory</span>
          </div>
          <h3 className="text-xl font-bold text-slate-900">
            Educational Screening Software • Not a Medical Diagnosis
          </h3>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-3xl mx-auto">
            LiverLens AI is an educational health literacy tool. The predictions and statistical probabilities provided by our algorithms do not constitute a medical diagnosis, clinical opinion, or therapeutic prescription. Always consult a licensed healthcare professional, gastroenterologist, or hepatologist for medical decision-making.
          </p>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

import React, { useState } from 'react';
import {
  BookOpen,
  Activity,
  Shield,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Heart,
  CheckCircle2,
  AlertTriangle,
  Droplets,
  Layers,
  Sparkles,
} from 'lucide-react';
import { AnatomicalLiver, TorsoWithLiver, LabTestVisual } from '../components/common/LiverVisuals';

export const LiverEducation = () => {
  const [openFaq, setOpenFaq] = useState(0);

  const faqs = [
    {
      q: 'Why is the liver called the "silent organ"?',
      a: 'The liver has very few pain receptors within its inner tissue (parenchyma). In early-stage fatty liver, hepatitis, or inflammation, patients rarely experience sharp pain. Often, mild fatigue or slight fullness in the upper right abdomen are the only early clues, making periodic blood screening essential.',
    },
    {
      q: 'Does an elevated ALT or AST level automatically mean permanent liver disease?',
      a: 'No. Moderately elevated aminotransferases reflect liver cell irritation or leakage, but can be triggered by temporary factors such as a recent viral bug, strenuous weight lifting, alcohol consumption within 48 hours, or medications like acetaminophen/paracetamol. Always consult a physician for repeat confirmation.',
    },
    {
      q: 'What is the difference between Direct and Total Bilirubin?',
      a: 'Total Bilirubin measures all circulating yellow breakdown products of red blood cells. Direct (conjugated) bilirubin has been processed and made water-soluble by the liver for excretion in bile. Elevations in direct bilirubin usually point toward bile duct obstruction or acute liver clearance difficulties.',
    },
    {
      q: 'Can a fatty liver heal or reverse?',
      a: 'Yes. In its early stages (steatosis), the liver is remarkably regenerative. Gradual weight loss (5-10% of body weight), a Mediterranean diet low in refined carbohydrates and fructose, regular cardiovascular exercise, and limiting alcohol can significantly reduce hepatic fat accumulation.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-fadeIn pb-20">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3 pb-4 border-b border-slate-200">
        <div className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full bg-teal-50 text-teal-800 text-xs font-bold uppercase tracking-wider">
          <BookOpen className="w-4 h-4 text-teal-600" />
          <span>Patient Health Literacy & Anatomical Guide</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Liver Health Education & Biology
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Comprehensive, clear explanations of liver anatomy, crucial physiological roles, and standard Liver Function Test (LFT) biomarkers.
        </p>
      </div>

      {/* Section 1: Anatomical Exploration */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 flex flex-col items-center">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Interactive Hepatic Anatomy
            </h3>
            <AnatomicalLiver status="healthy" className="w-full max-w-sm" />
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-2xl font-bold text-slate-900">What is the Human Liver?</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Weighing approximately 1.5 kilograms (3.3 pounds) in an adult, the liver is the second-largest organ in the human body (after skin) and its largest internal gland.
              Tucked protectively under the right ribcage in the upper right abdominal quadrant, it receives blood through two distinct streams:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <strong className="text-teal-800 block mb-1">Hepatic Artery (25%)</strong>
                <span className="text-slate-600">Supplies oxygen-rich arterial blood directly from the heart.</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <strong className="text-teal-800 block mb-1">Portal Vein (75%)</strong>
                <span className="text-slate-600">Delivers nutrient-dense, metabolite-filled venous blood directly from the digestive tract.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: 5 Vital Functions of the Liver */}
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            5 Crucial Roles the Liver Performs Every Day
          </h2>
          <p className="text-xs text-slate-500">How this resilient metabolic organ sustains daily health</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              1
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Filtration & Detoxification</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Enzymes convert fat-soluble drugs, alcohol, bacterial endotoxins, and ammonia into safe, water-soluble byproducts that can be flushed out via kidneys or bile.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              2
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Bile Fluid Production</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Produces continuous yellowish-green bile to emulsify fatty meals in the small intestine, facilitating the absorption of vitamins A, D, E, and K.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              3
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Energy & Sugar Regulation</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Acts as the body's glucose reserve. It stores excess glucose as glycogen and synthesizes fresh glucose (gluconeogenesis) during overnight fasting.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              4
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Protein Synthesis</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Synthesizes albumin (which keeps fluid from leaking out of vessels) along with fibrinogen and clotting factors that prevent runaway bleeding.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2 md:col-span-2">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              5
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Micronutrient & Iron Storage</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Houses vital stores of iron (ferritin), copper, and fat-soluble vitamins (A, D, B12), supplying them back into circulation whenever bodily levels decline.
            </p>
          </div>
        </div>
      </div>

      {/* Section 3: Understanding LFT Biomarkers */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Understanding Your Liver Function Test (LFT)
          </h2>
          <p className="text-xs text-slate-500">What each measured parameter actually reveals about your liver health</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-xs">ALT / SGPT</span>
              <span className="text-[10px] bg-teal-100 text-teal-800 font-semibold px-2 py-0.5 rounded">
                7 - 56 IU/L
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Alanine Aminotransferase is heavily concentrated in liver cell cytoplasm. Elevation is the most sensitive direct indicator of hepatocellular irritation, fatty infiltration, or viral injury.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-xs">AST / SGOT</span>
              <span className="text-[10px] bg-teal-100 text-teal-800 font-semibold px-2 py-0.5 rounded">
                10 - 40 IU/L
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Aspartate Aminotransferase is present in liver cells, heart, and skeletal muscle. When AST rises disproportionately higher than ALT, physicians explore alcoholic or advanced fibrotic patterns.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-xs">Total & Direct Bilirubin</span>
              <span className="text-[10px] bg-teal-100 text-teal-800 font-semibold px-2 py-0.5 rounded">
                0.1 - 1.2 mg/dL
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Produced by normal breakdown of aged red blood cells. If bilirubin builds up in the blood, it causes jaundice (yellowing of eyes and skin), reflecting clearance issues or gallstone blockage.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-xs">Albumin & A/G Ratio</span>
              <span className="text-[10px] bg-teal-100 text-teal-800 font-semibold px-2 py-0.5 rounded">
                3.5 - 5.5 g/dL
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Measures synthetic liver efficiency. Chronically depressed albumin or an inverted A/G ratio below 0.8 is commonly observed in longstanding chronic hepatic conditions.
            </p>
          </div>
        </div>
      </div>

      {/* Section 4: Risk Factors & Lifestyle Guidance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Risk Factors */}
        <div className="bg-rose-50/60 rounded-3xl border border-rose-200 p-6 space-y-3">
          <div className="flex items-center space-x-2 text-rose-800 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            <span>Common Liver Disease Risk Factors</span>
          </div>
          <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
            <li>• <strong>Metabolic Syndrome:</strong> Insulin resistance, obesity, and high triglycerides lead to fat accumulation in liver cells (NAFLD / MASLD).</li>
            <li>• <strong>Excessive Alcohol Consumption:</strong> Causes direct toxic metabolic strain and inflammatory cellular death over time.</li>
            <li>• <strong>Hepatotoxic Medications:</strong> High unmonitored doses of acetaminophen/paracetamol or contaminated herbal supplements.</li>
            <li>• <strong>Viral Infections:</strong> Hepatitis B and C spread through blood/fluids and can cause chronic silent fibrosis.</li>
          </ul>
        </div>

        {/* Habits */}
        <div className="bg-emerald-50/60 rounded-3xl border border-emerald-200 p-6 space-y-3">
          <div className="flex items-center space-x-2 text-emerald-800 font-bold text-sm">
            <Heart className="w-5 h-5 text-emerald-600" />
            <span>Habits for Optimal Liver Health</span>
          </div>
          <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
            <li>• <strong>Mediterranean Whole Foods:</strong> Emphasize leafy greens, berries, olive oil, and omega-3s.</li>
            <li>• <strong>Regular Aerobic Activity:</strong> 150 minutes per week of brisk walking or cycling significantly clears hepatic steatosis.</li>
            <li>• <strong>Optimal Daily Hydration:</strong> Drink 2+ liters of water daily to assist renal and biliary excretion.</li>
            <li>• <strong>Moderate Coffee Intake:</strong> Regular filtered coffee contains polyphenols clinically linked to reduced liver stiffness.</li>
          </ul>
        </div>
      </div>

      {/* Section 5: Educational FAQ Accordion */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          Frequently Asked Questions About Liver Tests
        </h2>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="border border-slate-200 rounded-2xl overflow-hidden transition-colors"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full p-4 text-left font-semibold text-xs sm:text-sm text-slate-800 flex items-center justify-between hover:bg-slate-50"
                >
                  <span>{faq.q}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

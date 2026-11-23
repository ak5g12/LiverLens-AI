import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Activity,
  FileDown,
  Bot,
  History,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  User,
  ShieldAlert,
  ArrowLeft,
  Share2,
  Check,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { predictionAPI } from '../services/api';
import { AnatomicalLiver } from '../components/common/LiverVisuals';

export const PredictionResult = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloadingPDF, setDownloadingPDF] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchPrediction();
  }, [id]);

  const fetchPrediction = async () => {
    try {
      setLoading(true);
      const res = await predictionAPI.getById(id);
      setPrediction(res.data.prediction);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load report details.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      setDownloadingPDF(true);
      const res = await predictionAPI.downloadPDF(id);
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `LiverLens_Report_${id.slice(-6)}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Could not download PDF report: ' + (err.message || 'Server error'));
    } finally {
      setDownloadingPDF(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <div className="w-12 h-12 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold text-slate-600">Retrieving screening assessment details...</p>
      </div>
    );
  }

  if (error || !prediction) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white rounded-3xl border border-slate-200 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-bold text-slate-900">Report Unavailable</h3>
        <p className="text-xs text-slate-500">{error || 'This screening record could not be found.'}</p>
        <Link
          to="/dashboard"
          className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    );
  }

  const isRisk = prediction.prediction_code === 1;
  const params = prediction.parameter_analysis || {};

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn pb-16">
      {/* Top Breadcrumb & Action Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/reports')}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Back to Reports"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="text-xs text-slate-400 font-medium">Screening ID: {prediction.id}</div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Liver Health Assessment Report
            </h1>
          </div>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex items-center space-x-2.5">
          <button
            onClick={handleShare}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center space-x-1.5"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4 text-slate-500" />}
            <span>{copied ? 'Link Copied' : 'Share'}</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            disabled={downloadingPDF}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-md shadow-teal-600/20 transition-all flex items-center space-x-1.5 disabled:opacity-50"
          >
            <FileDown className="w-4 h-4" />
            <span>{downloadingPDF ? 'Generating PDF...' : 'Download Official PDF'}</span>
          </button>
        </div>
      </div>

      {/* Patient Profile Ribbon */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <span className="text-slate-400 block text-[11px]">Patient Age & Gender</span>
          <span className="font-bold text-slate-800 text-sm">
            {prediction.patient_age} yrs • {prediction.patient_gender}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block text-[11px]">Screening Date</span>
          <span className="font-bold text-slate-800 text-sm">
            {new Date(prediction.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block text-[11px]">Inference Engine</span>
          <span className="font-bold text-slate-800 text-sm">{prediction.model_version || 'Random Forest'}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[11px]">Abnormal Biomarkers</span>
          <span className={`font-extrabold text-sm ${prediction.abnormal_parameters_count > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
            {prediction.abnormal_parameters_count} / {Object.keys(params).length} Flagged
          </span>
        </div>
      </div>

      {/* Main Assessment Showcase Card */}
      <div className={`p-6 sm:p-8 rounded-3xl border shadow-md transition-all ${
        isRisk
          ? 'bg-gradient-to-br from-rose-50/50 via-white to-rose-50/30 border-rose-200'
          : 'bg-gradient-to-br from-teal-50/50 via-white to-emerald-50/30 border-emerald-200'
      }`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Organ Visualizer Column */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-slate-200/80 pb-6 lg:pb-0 lg:pr-8">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Anatomical Liver Screening Status
            </span>
            <AnatomicalLiver status={isRisk ? 'risk' : 'healthy'} className="w-full max-w-xs" />
            <div className="mt-3 flex items-center space-x-2">
              <span className={`w-2.5 h-2.5 rounded-full ${isRisk ? 'bg-rose-500' : 'bg-emerald-500'}`} />
              <span className="text-xs font-semibold text-slate-700">
                Pattern: {prediction.prediction_label}
              </span>
            </div>
          </div>

          {/* Clinical Interpretation Column */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Overall ML Assessment
                </span>
                <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${
                  isRisk ? 'text-rose-600' : 'text-emerald-700'
                }`}>
                  {prediction.assessment_category}
                </h2>
              </div>
              <div className="text-right">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold ${
                  isRisk ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}>
                  {prediction.risk_level} Risk Level
                </span>
                <div className="text-[11px] text-slate-500 mt-1">
                  Confidence: <strong>{prediction.confidence_percentage}%</strong>
                </div>
              </div>
            </div>

            {/* Plain English Explanation */}
            <div className="p-4 rounded-2xl bg-white/90 border border-slate-200/90 text-xs sm:text-sm text-slate-700 leading-relaxed space-y-2">
              <p className="font-bold text-slate-900">What does this result mean?</p>
              <p>{prediction.summary_explanation}</p>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                to="/assistant"
                className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm transition-colors flex items-center space-x-1.5"
              >
                <Bot className="w-4 h-4 text-teal-200" />
                <span>Ask AI Assistant About This Report</span>
              </Link>
              <button
                onClick={handleDownloadPDF}
                disabled={downloadingPDF}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold transition-colors flex items-center space-x-1.5"
              >
                <FileDown className="w-4 h-4 text-teal-600" />
                <span>Save PDF</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* LFT Parameters Detailed Table & Breakdown */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Liver Function Test (LFT) Parameter Breakdown
            </h3>
            <p className="text-xs text-slate-500">
              Detailed breakdown of your individual blood test biomarkers against standard laboratory reference ranges
            </p>
          </div>
          <span className="text-[11px] text-slate-400 italic">
            *Reference ranges may vary slightly across clinical laboratories
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-semibold border-y border-slate-100">
              <tr>
                <th className="py-3 px-4">Biomarker / Test Name</th>
                <th className="py-3 px-4">Patient Result</th>
                <th className="py-3 px-4">Standard Reference Interval</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Clinical Significance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {Object.entries(params).map(([key, p]) => {
                const isAbnormal = p.status !== 'normal';
                return (
                  <tr key={key} className={isAbnormal ? 'bg-rose-50/30' : 'hover:bg-slate-50/50'}>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <div>{p.name}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{p.description}</div>
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-slate-800 text-sm whitespace-nowrap">
                      {p.value} <span className="text-xs font-normal text-slate-500">{p.unit}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {p.reference_range}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.status === 'normal'
                          ? 'bg-emerald-100 text-emerald-800'
                          : p.status === 'elevated'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {p.status_text}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-xs leading-relaxed text-[11px]">
                      {p.explanation}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section: What Should You Do Next? */}
      <div className="bg-gradient-to-r from-teal-50/60 to-slate-50 rounded-3xl border border-teal-200 p-6 sm:p-8 space-y-4">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">What Should You Do Next?</h3>
            <p className="text-xs text-slate-500">Cautious, evidence-based recommendations based on this screening</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700 pt-2">
          {prediction.recommendations?.map((rec, idx) => (
            <div key={idx} className="p-3.5 rounded-xl bg-white border border-teal-100/80 shadow-sm flex items-start space-x-2.5">
              <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <p className="leading-relaxed">{rec}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Prominent Educational Disclaimer Banner */}
      <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start space-x-3">
        <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="leading-relaxed space-y-1">
          <strong className="block font-bold">Important Clinical Advisory:</strong>
          <p>
            Educational screening result only. This software does not provide medical diagnoses, clinical opinions, or prescription treatments. Always consult a licensed medical doctor or gastroenterologist for formal clinical evaluation.
          </p>
        </div>
      </div>
    </div>
  );
};

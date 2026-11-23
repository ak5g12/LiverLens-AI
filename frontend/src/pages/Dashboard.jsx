import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  PlusCircle,
  FileText,
  TrendingUp,
  Bot,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowRight,
  ShieldAlert,
  ChevronRight,
  User,
  Sparkles,
} from 'lucide-react';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { AnatomicalLiver } from '../components/common/LiverVisuals';

export const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDemoSample, setShowDemoSample] = useState(false);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await dashboardAPI.getData();
      setData(res.data);
    } catch (err) {
      setError('Unable to load dashboard records. ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <div className="w-12 h-12 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold text-slate-600">Gathering your liver screening data...</p>
      </div>
    );
  }

  const hasRealData = data?.stats?.has_data;
  const latestPred = data?.stats?.latest_prediction;

  // Demonstrative Sample Profile for New Users
  const sampleDemonstrationReport = {
    id: 'demo-sample-01',
    patient_age: 48,
    patient_gender: 'Male',
    prediction_code: 0,
    prediction_label: 'Normal / Low Risk Pattern',
    assessment_category: 'Low Risk / Likely Healthy Range',
    risk_level: 'Low',
    confidence_percentage: 84.5,
    summary_explanation:
      'Demonstration Sample: Test parameters fall within typical physiological limits. No biometric indicators of acute or chronic hepatic inflammation detected.',
    created_at: '2026-10-30T10:15:00',
    parameter_analysis: {
      Alamine_Aminotransferase: { name: 'ALT / SGPT', value: 26, unit: 'IU/L', status: 'normal' },
      Aspartate_Aminotransferase: { name: 'AST / SGOT', value: 24, unit: 'IU/L', status: 'normal' },
      Total_Bilirubin: { name: 'Total Bilirubin', value: 0.8, unit: 'mg/dL', status: 'normal' },
      Albumin: { name: 'Albumin', value: 4.2, unit: 'g/dL', status: 'normal' },
    },
  };

  const activeAssessment = hasRealData ? latestPred : (showDemoSample ? sampleDemonstrationReport : null);
  const isRisk = activeAssessment?.prediction_code === 1;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-700 via-teal-600 to-teal-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-teal-900/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2 z-10 max-w-xl">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold backdrop-blur-sm">
            <Activity className="w-3.5 h-3.5" />
            <span>Patient Health Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.full_name || 'Patient'}
          </h1>
          <p className="text-teal-100 text-xs sm:text-sm leading-relaxed">
            Monitor your liver enzymes, track screening history over time, and ask our AI assistant for plain English explanations of your blood panel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 z-10">
          <Link
            to="/prediction"
            className="px-5 py-2.5 rounded-xl bg-white text-teal-800 hover:bg-teal-50 font-bold text-sm shadow-md transition-all flex items-center space-x-2"
          >
            <PlusCircle className="w-4 h-4 text-teal-600" />
            <span>Start New Prediction</span>
          </Link>
          <Link
            to="/assistant"
            className="px-5 py-2.5 rounded-xl bg-teal-800/80 hover:bg-teal-800 text-white font-semibold text-sm border border-teal-500/50 transition-all flex items-center space-x-2"
          >
            <Bot className="w-4 h-4 text-teal-300" />
            <span>Ask AI Assistant</span>
          </Link>
        </div>

        {/* Ambient background shape */}
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-64 h-64 bg-teal-500/20 rounded-full blur-2xl pointer-events-none" />
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Metrics Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Screenings */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{data?.stats?.total_reports || 0}</div>
            <div className="text-xs text-slate-500 font-medium">Completed Screenings</div>
          </div>
        </div>

        {/* Latest Result */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${
            isRisk ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
          }`}>
            {isRisk ? <AlertTriangle className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 truncate max-w-[150px]">
              {activeAssessment ? activeAssessment.assessment_category : 'No Reports Yet'}
            </div>
            <div className="text-xs text-slate-500 font-medium">Latest Screening Status</div>
          </div>
        </div>

        {/* Confidence / Model Reliability */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">
              {activeAssessment ? `${activeAssessment.confidence_percentage}%` : 'N/A'}
            </div>
            <div className="text-xs text-slate-500 font-medium">Assessment Confidence</div>
          </div>
        </div>

        {/* Last Screening Date */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900">
              {activeAssessment?.created_at ? new Date(activeAssessment.created_at).toLocaleDateString() : 'Never'}
            </div>
            <div className="text-xs text-slate-500 font-medium">Last Screened Date</div>
          </div>
        </div>
      </div>

      {/* Main Liver Health Assessment Card */}
      {activeAssessment ? (
        <div className={`bg-white rounded-3xl border shadow-sm p-6 sm:p-8 transition-all ${
          isRisk ? 'border-rose-200 bg-gradient-to-br from-white via-rose-50/20 to-white' : 'border-emerald-200 bg-gradient-to-br from-white via-teal-50/20 to-white'
        }`}>
          {showDemoSample && !hasRealData && (
            <div className="mb-4 inline-flex items-center space-x-1.5 px-3 py-1 rounded-md bg-amber-100 text-amber-900 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Sample Demonstration Mode (Labels and values are illustrative)</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Organ Visualizer Column */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-slate-100 pb-6 lg:pb-0 lg:pr-8">
              <div className="flex items-center space-x-2 mb-2">
                <span className={`w-3 h-3 rounded-full ${isRisk ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'}`}></span>
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Organ Health Visualization
                </span>
              </div>
              <AnatomicalLiver status={isRisk ? 'risk' : 'healthy'} className="w-full max-w-xs" />
              <div className="mt-3 text-center">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                  isRisk ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  Risk Level: {activeAssessment.risk_level}
                </span>
              </div>
            </div>

            {/* Assessment Details Column */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs text-slate-400 font-medium block">Machine Learning Outcome</span>
                  <h2 className={`text-xl sm:text-2xl font-black tracking-tight ${
                    isRisk ? 'text-rose-600' : 'text-emerald-700'
                  }`}>
                    {activeAssessment.assessment_category}
                  </h2>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-slate-400 block">Report Date</span>
                  <span className="text-xs font-semibold text-slate-700">
                    {new Date(activeAssessment.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>

              {/* Simple English Explanation */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 leading-relaxed space-y-2">
                <p className="font-semibold text-slate-900">Understanding this result:</p>
                <p>{activeAssessment.summary_explanation}</p>
              </div>

              {/* Latest LFT Quick Parameters Grid */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Key Biomarkers from this Assessment
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {Object.entries(activeAssessment.parameter_analysis || {}).slice(0, 4).map(([key, p]) => (
                    <div key={key} className="p-2.5 rounded-xl bg-white border border-slate-200">
                      <span className="text-[10px] text-slate-400 block truncate">{p.name}</span>
                      <span className="font-extrabold text-slate-900 text-sm">
                        {p.value} <span className="text-[10px] font-normal text-slate-500">{p.unit}</span>
                      </span>
                      <span className={`block text-[10px] font-bold mt-1 ${
                        p.status === 'normal' ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {p.status === 'normal' ? 'Normal' : 'Flagged'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                {hasRealData && (
                  <Link
                    to={`/reports/${activeAssessment.id}`}
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors flex items-center space-x-1.5"
                  >
                    <span>View Full Clinical Breakdown</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                )}
                <Link
                  to="/assistant"
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors flex items-center space-x-1.5"
                >
                  <Bot className="w-3.5 h-3.5 text-teal-600" />
                  <span>Discuss With AI Health Assistant</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State for New Users */
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center shadow-sm space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
            <Activity className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-xl font-bold text-slate-900">No Liver Screenings Yet</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              You haven't recorded a Liver Function Test screening yet. Submit your first test values to activate your health dashboard, trends, and risk assessment.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/prediction"
              className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold transition-all shadow-md shadow-teal-600/20 flex items-center space-x-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Start First Prediction</span>
            </Link>
            <button
              onClick={() => setShowDemoSample(true)}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors flex items-center space-x-1.5"
            >
              <Sparkles className="w-4 h-4 text-teal-600" />
              <span>Preview Demo Assessment</span>
            </button>
          </div>
        </div>
      )}

      {/* Recent Activity / Reports Table */}
      {data?.recent_reports && data.recent_reports.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Screening Activity</h3>
              <p className="text-xs text-slate-500">Your most recently completed liver assessments</p>
            </div>
            <Link to="/reports" className="text-xs text-teal-600 hover:text-teal-700 font-bold flex items-center space-x-1">
              <span>View All Reports</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-y border-slate-100">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Patient Profile</th>
                  <th className="py-3 px-4">Assessment</th>
                  <th className="py-3 px-4">Enzymes (ALT / AST)</th>
                  <th className="py-3 px-4">Total Bilirubin</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recent_reports.map((report) => (
                  <tr key={report.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 text-slate-600 font-medium">
                      {new Date(report.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-slate-800">
                      {report.patient_age} yrs, {report.patient_gender}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        report.risk_level === 'High' || report.risk_level === 'Moderate'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {report.prediction_label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {report.alt ?? '-'} / {report.ast ?? '-'} IU/L
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {report.bilirubin ?? '-'} mg/dL
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        to={`/reports/${report.id}`}
                        className="text-teal-600 hover:text-teal-800 font-bold hover:underline"
                      >
                        Inspect
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Activity,
  Calendar,
  AlertCircle,
  PlusCircle,
  Info,
  ShieldAlert,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { predictionAPI } from '../services/api';

export const HealthTrends = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedParam, setSelectedParam] = useState('ALT');

  const parameterConfig = {
    ALT: {
      key: 'ALT',
      label: 'Alanine Aminotransferase (ALT / SGPT)',
      unit: 'IU/L',
      normalMin: 7,
      normalMax: 56,
      color: '#0d9488', // Teal
      description: 'Primary hepatocellular injury enzyme marker. Values persistently above 56 IU/L warrant medical review.',
    },
    AST: {
      key: 'AST',
      label: 'Aspartate Aminotransferase (AST / SGOT)',
      unit: 'IU/L',
      normalMin: 10,
      normalMax: 40,
      color: '#0284c7', // Sky Blue
      description: 'Enzyme found in liver, heart, and skeletal muscle. Standard upper normal limit is 40 IU/L.',
    },
    Bilirubin: {
      key: 'Bilirubin',
      label: 'Total Bilirubin',
      unit: 'mg/dL',
      normalMin: 0.1,
      normalMax: 1.2,
      color: '#f59e0b', // Amber
      description: 'Heme breakdown pigment excreted via bile. Standard adult reference range is 0.1 to 1.2 mg/dL.',
    },
    Albumin: {
      key: 'Albumin',
      label: 'Serum Albumin',
      unit: 'g/dL',
      normalMin: 3.5,
      normalMax: 5.5,
      color: '#8b5cf6', // Violet
      description: 'Synthesized exclusively in the liver. Values below 3.5 g/dL may suggest diminished hepatic synthetic function.',
    },
  };

  useEffect(() => {
    fetchTrendsData();
  }, []);

  const fetchTrendsData = async () => {
    try {
      setLoading(true);
      const res = await predictionAPI.getAll();
      setReports(res.data.predictions || []);
    } catch (err) {
      setError('Unable to fetch history for analytics: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  // Format chronological chart data
  const chartData = [...reports]
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .map((r, index) => {
      const inp = r.input_parameters || {};
      const dateStr = new Date(r.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      return {
        index: index + 1,
        date: dateStr,
        fullDate: new Date(r.created_at).toLocaleDateString(),
        ALT: inp.Alamine_Aminotransferase != null ? parseFloat(inp.Alamine_Aminotransferase) : null,
        AST: inp.Aspartate_Aminotransferase != null ? parseFloat(inp.Aspartate_Aminotransferase) : null,
        Bilirubin: inp.Total_Bilirubin != null ? parseFloat(inp.Total_Bilirubin) : null,
        Albumin: inp.Albumin != null ? parseFloat(inp.Albumin) : null,
        risk: r.prediction_label,
      };
    });

  const activeCfg = parameterConfig[selectedParam];

  // Calculate stats (Min, Max, Latest, Average)
  const validValues = chartData.map((d) => d[selectedParam]).filter((v) => v !== null && !isNaN(v));
  const latestValue = validValues.length > 0 ? validValues[validValues.length - 1] : null;
  const minValue = validValues.length > 0 ? Math.min(...validValues) : null;
  const maxValue = validValues.length > 0 ? Math.max(...validValues) : null;
  const avgValue = validValues.length > 0 ? (validValues.reduce((a, b) => a + b, 0) / validValues.length).toFixed(1) : null;

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Liver Biomarker Health Trends
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Track and visualize enzyme levels across routine laboratory blood screenings over time
          </p>
        </div>

        <Link
          to="/prediction"
          className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-600/20 transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Test</span>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center space-y-3">
          <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-500">Analyzing longitudinal biomarker trends...</p>
        </div>
      ) : chartData.length < 2 ? (
        /* Informative Empty State for insufficient history */
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
            <TrendingUp className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-lg font-bold text-slate-900">
              {chartData.length === 1 ? '1 Screening Recorded' : 'Insufficient Trend History'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Longitudinal tracking requires at least two separate screening records to generate meaningful trend curves.
              Continuous tracking helps doctors identify subtle elevations in ALT or Bilirubin before clinical symptoms emerge.
            </p>
          </div>
          <div className="pt-2">
            <Link
              to="/prediction"
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 transition-colors shadow-md shadow-teal-600/20"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Record Another Test</span>
            </Link>
          </div>
        </div>
      ) : (
        /* Real Trends Display */
        <div className="space-y-6">
          {/* Parameter Selector Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {Object.keys(parameterConfig).map((paramKey) => {
              const cfg = parameterConfig[paramKey];
              const isSelected = selectedParam === paramKey;
              return (
                <button
                  key={paramKey}
                  onClick={() => setSelectedParam(paramKey)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow-md'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: cfg.color }}
                  />
                  <span>{paramKey}</span>
                </button>
              );
            })}
          </div>

          {/* Metric Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-[11px] text-slate-400 font-medium block">Latest Recorded</span>
              <span className="text-xl font-extrabold text-slate-900">
                {latestValue ?? '-'} <span className="text-xs font-normal text-slate-500">{activeCfg.unit}</span>
              </span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-[11px] text-slate-400 font-medium block">Historical Average</span>
              <span className="text-xl font-extrabold text-slate-900">
                {avgValue ?? '-'} <span className="text-xs font-normal text-slate-500">{activeCfg.unit}</span>
              </span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-[11px] text-slate-400 font-medium block">Minimum Recorded</span>
              <span className="text-xl font-extrabold text-slate-900">
                {minValue ?? '-'} <span className="text-xs font-normal text-slate-500">{activeCfg.unit}</span>
              </span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-[11px] text-slate-400 font-medium block">Maximum Recorded</span>
              <span className="text-xl font-extrabold text-slate-900">
                {maxValue ?? '-'} <span className="text-xs font-normal text-slate-500">{activeCfg.unit}</span>
              </span>
            </div>
          </div>

          {/* Main Recharts Line Chart Card */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">{activeCfg.label}</h3>
                <p className="text-xs text-slate-500">{activeCfg.description}</p>
              </div>
              <div className="flex items-center space-x-3 text-xs text-slate-500">
                <span className="flex items-center space-x-1">
                  <span className="w-3 h-0.5 bg-rose-400 block"></span>
                  <span>Normal Limit ({activeCfg.normalMax} {activeCfg.unit})</span>
                </span>
              </div>
            </div>

            {/* Recharts Container */}
            <div className="h-80 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="date"
                    stroke="#94a3b8"
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    unit={` ${activeCfg.unit}`}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-lg text-xs space-y-1">
                            <p className="font-bold text-slate-800">{d.fullDate}</p>
                            <p style={{ color: activeCfg.color }} className="font-semibold">
                              {activeCfg.label}: {payload[0].value} {activeCfg.unit}
                            </p>
                            <p className="text-slate-500 text-[10px]">Assessment: {d.risk}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  {/* Reference line for upper normal limit */}
                  <ReferenceLine
                    y={activeCfg.normalMax}
                    stroke="#f43f5e"
                    strokeDasharray="4 4"
                    label={{
                      value: `Upper Normal (${activeCfg.normalMax})`,
                      position: 'top',
                      fill: '#f43f5e',
                      fontSize: 10,
                    }}
                  />
                  {/* Reference line for lower normal limit */}
                  {activeCfg.normalMin > 0 && (
                    <ReferenceLine
                      y={activeCfg.normalMin}
                      stroke="#10b981"
                      strokeDasharray="4 4"
                      label={{
                        value: `Lower Normal (${activeCfg.normalMin})`,
                        position: 'bottom',
                        fill: '#10b981',
                        fontSize: 10,
                      }}
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey={selectedParam}
                    stroke={activeCfg.color}
                    strokeWidth={3}
                    dot={{ r: 5, fill: activeCfg.color, strokeWidth: 2, stroke: '#ffffff' }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

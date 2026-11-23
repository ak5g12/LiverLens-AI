import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  User,
  Info,
  RotateCcw,
  Sparkles,
  AlertCircle,
  HelpCircle,
  ShieldAlert,
  ArrowRight,
  FlaskConical,
} from 'lucide-react';
import { predictionAPI } from '../services/api';

export const NewPrediction = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    Age: '',
    Gender: 'Male',
    Total_Bilirubin: '',
    Direct_Bilirubin: '',
    Alkaline_Phosphotase: '',
    Alamine_Aminotransferase: '',
    Aspartate_Aminotransferase: '',
    Total_Protiens: '',
    Albumin: '',
    Albumin_and_Globulin_Ratio: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTooltip, setActiveTooltip] = useState(null);

  const parameterTooltips = {
    Total_Bilirubin: 'Overall bilirubin level in blood serum. Standard healthy interval: 0.1 - 1.2 mg/dL.',
    Direct_Bilirubin: 'Conjugated water-soluble bilirubin processed by liver cells. Standard interval: 0.0 - 0.3 mg/dL.',
    Alkaline_Phosphotase: 'Enzyme related to bile ducts and bone turnover. Standard interval: 44 - 147 IU/L.',
    Alamine_Aminotransferase: 'ALT (SGPT): Primary liver-specific intracellular enzyme. Standard interval: 7 - 56 IU/L.',
    Aspartate_Aminotransferase: 'AST (SGOT): Enzyme present in hepatocytes, muscle, and heart tissue. Standard interval: 10 - 40 IU/L.',
    Total_Protiens: 'Sum of all circulating serum proteins, mainly albumin and globulins. Standard interval: 6.0 - 8.3 g/dL.',
    Albumin: 'Crucial protein synthesized only in the liver that regulates fluid pressure. Standard interval: 3.5 - 5.5 g/dL.',
    Albumin_and_Globulin_Ratio: 'Ratio comparing albumin to serum globulins. Standard reference: 0.8 - 2.0.',
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleClear = () => {
    setFormData({
      Age: '',
      Gender: 'Male',
      Total_Bilirubin: '',
      Direct_Bilirubin: '',
      Alkaline_Phosphotase: '',
      Alamine_Aminotransferase: '',
      Aspartate_Aminotransferase: '',
      Total_Protiens: '',
      Albumin: '',
      Albumin_and_Globulin_Ratio: '',
    });
    setError('');
  };

  // Preset 1: Genuine Healthy Patient Biomarker Sample (from UCI ILPD Non-Liver Patient Group)
  const loadHealthyPreset = () => {
    setFormData({
      Age: '45',
      Gender: 'Male',
      Total_Bilirubin: '0.8',
      Direct_Bilirubin: '0.2',
      Alkaline_Phosphotase: '115',
      Alamine_Aminotransferase: '24',
      Aspartate_Aminotransferase: '28',
      Total_Protiens: '7.1',
      Albumin: '4.1',
      Albumin_and_Globulin_Ratio: '1.3',
    });
    setError('');
  };

  // Preset 2: Genuine Elevated Patient Biomarker Sample (from UCI ILPD Liver Patient Group)
  const loadElevatedPreset = () => {
    setFormData({
      Age: '52',
      Gender: 'Male',
      Total_Bilirubin: '2.5',
      Direct_Bilirubin: '1.2',
      Alkaline_Phosphotase: '298',
      Alamine_Aminotransferase: '74',
      Aspartate_Aminotransferase: '88',
      Total_Protiens: '6.7',
      Albumin: '3.1',
      Albumin_and_Globulin_Ratio: '0.7',
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Client-side validation
    for (const [key, value] of Object.entries(formData)) {
      if (value === '' || value === null) {
        setError(`Please provide a value for ${key.replace(/_/g, ' ')}.`);
        return;
      }
    }

    if (parseFloat(formData.Direct_Bilirubin) > parseFloat(formData.Total_Bilirubin)) {
      setError('Direct Bilirubin cannot be higher than Total Bilirubin.');
      return;
    }

    try {
      setLoading(true);
      const res = await predictionAPI.create(formData);
      const predictionId = res.data.prediction.id;
      // Navigate to detailed result page
      navigate(`/reports/${predictionId}`, { state: { justCreated: true } });
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed. Please check your inputs and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-md bg-teal-50 text-teal-800 text-xs font-bold uppercase tracking-wider mb-1">
            <FlaskConical className="w-3.5 h-3.5 text-teal-600" />
            <span>Biometric Input & Inference</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            New Liver Health Screening
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Enter your serum laboratory test values to run our Machine Learning screening model.
          </p>
        </div>

        {/* Demo Preset Buttons */}
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={loadHealthyPreset}
            className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold transition-colors flex items-center space-x-1"
            title="Load healthy patient sample from UCI dataset"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Healthy Sample</span>
          </button>
          <button
            type="button"
            onClick={loadElevatedPreset}
            className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold transition-colors flex items-center space-x-1"
            title="Load elevated liver enzymes sample from UCI dataset"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Elevated Sample</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start space-x-2">
          <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Form Card */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-8">
        {/* Section 1: Patient Information */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 flex items-center space-x-2">
            <User className="w-4 h-4 text-teal-600" />
            <span>1. Patient Demographics</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Age */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Age <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  name="Age"
                  required
                  min="1"
                  max="120"
                  step="1"
                  value={formData.Age}
                  onChange={handleChange}
                  placeholder="e.g. 45"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
                <span className="absolute right-3 top-2 text-xs text-slate-400">years</span>
              </div>
            </div>

            {/* Gender */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Biological Gender <span className="text-rose-500">*</span>
              </label>
              <select
                name="Gender"
                required
                value={formData.Gender}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Liver Function Test (LFT) Parameters */}
        <div>
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <FlaskConical className="w-4 h-4 text-teal-600" />
              <span>2. Liver Function Test (LFT) Serum Parameters</span>
            </h3>
            <span className="text-[11px] text-slate-400">Hover ? for reference guidance</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Total Bilirubin */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center space-x-1">
                  <span>Total Bilirubin</span>
                  <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setActiveTooltip(activeTooltip === 'Total_Bilirubin' ? null : 'Total_Bilirubin')}
                  className="text-slate-400 hover:text-teal-600"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="relative">
                <input
                  type="number"
                  name="Total_Bilirubin"
                  required
                  step="0.01"
                  min="0"
                  value={formData.Total_Bilirubin}
                  onChange={handleChange}
                  placeholder="0.1 - 1.2"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
                <span className="absolute right-3 top-2 text-xs text-slate-400">mg/dL</span>
              </div>
              {activeTooltip === 'Total_Bilirubin' && (
                <p className="mt-1 text-[11px] text-teal-800 bg-teal-50 p-2 rounded-lg border border-teal-100">
                  {parameterTooltips.Total_Bilirubin}
                </p>
              )}
            </div>

            {/* Direct Bilirubin */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center space-x-1">
                  <span>Direct Bilirubin (Conjugated)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setActiveTooltip(activeTooltip === 'Direct_Bilirubin' ? null : 'Direct_Bilirubin')}
                  className="text-slate-400 hover:text-teal-600"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="relative">
                <input
                  type="number"
                  name="Direct_Bilirubin"
                  required
                  step="0.01"
                  min="0"
                  value={formData.Direct_Bilirubin}
                  onChange={handleChange}
                  placeholder="0.0 - 0.3"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
                <span className="absolute right-3 top-2 text-xs text-slate-400">mg/dL</span>
              </div>
              {activeTooltip === 'Direct_Bilirubin' && (
                <p className="mt-1 text-[11px] text-teal-800 bg-teal-50 p-2 rounded-lg border border-teal-100">
                  {parameterTooltips.Direct_Bilirubin}
                </p>
              )}
            </div>

            {/* Alkaline Phosphatase */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center space-x-1">
                  <span>Alkaline Phosphatase (ALP)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setActiveTooltip(activeTooltip === 'Alkaline_Phosphotase' ? null : 'Alkaline_Phosphotase')}
                  className="text-slate-400 hover:text-teal-600"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="relative">
                <input
                  type="number"
                  name="Alkaline_Phosphotase"
                  required
                  step="0.1"
                  min="0"
                  value={formData.Alkaline_Phosphotase}
                  onChange={handleChange}
                  placeholder="44 - 147"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
                <span className="absolute right-3 top-2 text-xs text-slate-400">IU/L</span>
              </div>
              {activeTooltip === 'Alkaline_Phosphotase' && (
                <p className="mt-1 text-[11px] text-teal-800 bg-teal-50 p-2 rounded-lg border border-teal-100">
                  {parameterTooltips.Alkaline_Phosphotase}
                </p>
              )}
            </div>

            {/* ALT / SGPT */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center space-x-1">
                  <span>Alanine Aminotransferase (ALT / SGPT)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setActiveTooltip(activeTooltip === 'Alamine_Aminotransferase' ? null : 'Alamine_Aminotransferase')}
                  className="text-slate-400 hover:text-teal-600"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="relative">
                <input
                  type="number"
                  name="Alamine_Aminotransferase"
                  required
                  step="0.1"
                  min="0"
                  value={formData.Alamine_Aminotransferase}
                  onChange={handleChange}
                  placeholder="7 - 56"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
                <span className="absolute right-3 top-2 text-xs text-slate-400">IU/L</span>
              </div>
              {activeTooltip === 'Alamine_Aminotransferase' && (
                <p className="mt-1 text-[11px] text-teal-800 bg-teal-50 p-2 rounded-lg border border-teal-100">
                  {parameterTooltips.Alamine_Aminotransferase}
                </p>
              )}
            </div>

            {/* AST / SGOT */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center space-x-1">
                  <span>Aspartate Aminotransferase (AST / SGOT)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setActiveTooltip(activeTooltip === 'Aspartate_Aminotransferase' ? null : 'Aspartate_Aminotransferase')}
                  className="text-slate-400 hover:text-teal-600"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="relative">
                <input
                  type="number"
                  name="Aspartate_Aminotransferase"
                  required
                  step="0.1"
                  min="0"
                  value={formData.Aspartate_Aminotransferase}
                  onChange={handleChange}
                  placeholder="10 - 40"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
                <span className="absolute right-3 top-2 text-xs text-slate-400">IU/L</span>
              </div>
              {activeTooltip === 'Aspartate_Aminotransferase' && (
                <p className="mt-1 text-[11px] text-teal-800 bg-teal-50 p-2 rounded-lg border border-teal-100">
                  {parameterTooltips.Aspartate_Aminotransferase}
                </p>
              )}
            </div>

            {/* Total Proteins */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center space-x-1">
                  <span>Total Proteins</span>
                  <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setActiveTooltip(activeTooltip === 'Total_Protiens' ? null : 'Total_Protiens')}
                  className="text-slate-400 hover:text-teal-600"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="relative">
                <input
                  type="number"
                  name="Total_Protiens"
                  required
                  step="0.1"
                  min="0"
                  value={formData.Total_Protiens}
                  onChange={handleChange}
                  placeholder="6.0 - 8.3"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
                <span className="absolute right-3 top-2 text-xs text-slate-400">g/dL</span>
              </div>
              {activeTooltip === 'Total_Protiens' && (
                <p className="mt-1 text-[11px] text-teal-800 bg-teal-50 p-2 rounded-lg border border-teal-100">
                  {parameterTooltips.Total_Protiens}
                </p>
              )}
            </div>

            {/* Albumin */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center space-x-1">
                  <span>Albumin</span>
                  <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setActiveTooltip(activeTooltip === 'Albumin' ? null : 'Albumin')}
                  className="text-slate-400 hover:text-teal-600"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="relative">
                <input
                  type="number"
                  name="Albumin"
                  required
                  step="0.1"
                  min="0"
                  value={formData.Albumin}
                  onChange={handleChange}
                  placeholder="3.5 - 5.5"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
                <span className="absolute right-3 top-2 text-xs text-slate-400">g/dL</span>
              </div>
              {activeTooltip === 'Albumin' && (
                <p className="mt-1 text-[11px] text-teal-800 bg-teal-50 p-2 rounded-lg border border-teal-100">
                  {parameterTooltips.Albumin}
                </p>
              )}
            </div>

            {/* Albumin & Globulin Ratio */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center space-x-1">
                  <span>Albumin and Globulin (A/G) Ratio</span>
                  <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setActiveTooltip(activeTooltip === 'Albumin_and_Globulin_Ratio' ? null : 'Albumin_and_Globulin_Ratio')}
                  className="text-slate-400 hover:text-teal-600"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="relative">
                <input
                  type="number"
                  name="Albumin_and_Globulin_Ratio"
                  required
                  step="0.01"
                  min="0"
                  value={formData.Albumin_and_Globulin_Ratio}
                  onChange={handleChange}
                  placeholder="0.8 - 2.0"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
                <span className="absolute right-3 top-2 text-xs text-slate-400">ratio</span>
              </div>
              {activeTooltip === 'Albumin_and_Globulin_Ratio' && (
                <p className="mt-1 text-[11px] text-teal-800 bg-teal-50 p-2 rounded-lg border border-teal-100">
                  {parameterTooltips.Albumin_and_Globulin_Ratio}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Disclaimer Note */}
        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-start space-x-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>Educational Screening Reminder:</strong> General reference intervals are provided for guidance. Individual laboratory reference standards may vary. Do not adjust medications based on this screening.
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={handleClear}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-sm font-semibold transition-colors flex items-center justify-center space-x-2"
          >
            <RotateCcw className="w-4 h-4 text-slate-400" />
            <span>Clear Form</span>
          </button>

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-8 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold shadow-md shadow-teal-600/30 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {loading ? (
              <span>Analyzing Biometric Pattern...</span>
            ) : (
              <>
                <span>Analyze Liver Health</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

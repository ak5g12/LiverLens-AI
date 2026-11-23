import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Search,
  Filter,
  Trash2,
  FileDown,
  Eye,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  User,
  PlusCircle,
  X,
} from 'lucide-react';
import { predictionAPI } from '../services/api';

export const MyReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterRisk, setFilterRisk] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModalId, setDeleteModalId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await predictionAPI.getAll();
      setReports(res.data.predictions || []);
    } catch (err) {
      setError('Unable to fetch reports. ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async (reportId) => {
    try {
      const res = await predictionAPI.downloadPDF(reportId);
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `LiverLens_Report_${reportId.slice(-6)}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Error downloading PDF: ' + (err.message || 'Server error'));
    }
  };

  const confirmDelete = async () => {
    if (!deleteModalId) return;
    try {
      setDeleting(true);
      await predictionAPI.delete(deleteModalId);
      setReports((prev) => prev.filter((r) => r.id !== deleteModalId && r._id !== deleteModalId));
      setDeleteModalId(null);
    } catch (err) {
      alert('Failed to delete report: ' + (err.response?.data?.error || err.message));
    } finally {
      setDeleting(false);
    }
  };

  // Filter & Search logic
  const filteredReports = reports.filter((r) => {
    const isRisk = r.prediction_code === 1;
    if (filterRisk === 'risk' && !isRisk) return false;
    if (filterRisk === 'normal' && isRisk) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const dateStr = new Date(r.created_at).toLocaleDateString().toLowerCase();
      const labelStr = (r.prediction_label || '').toLowerCase();
      const idStr = (r.id || r._id || '').toLowerCase();
      return dateStr.includes(q) || labelStr.includes(q) || idStr.includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Screening Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Complete history of your liver health predictions and laboratory parameter analyses
          </p>
        </div>

        <Link
          to="/prediction"
          className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-600/20 transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Screening</span>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by date, outcome, or ID..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-2 self-start sm:self-auto text-xs">
          <span className="text-slate-400 font-medium">Filter:</span>
          <button
            onClick={() => setFilterRisk('all')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
              filterRisk === 'all'
                ? 'bg-teal-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({reports.length})
          </button>
          <button
            onClick={() => setFilterRisk('normal')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
              filterRisk === 'normal'
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            Low Risk
          </button>
          <button
            onClick={() => setFilterRisk('risk')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
              filterRisk === 'risk'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
            }`}
          >
            Elevated Risk
          </button>
        </div>
      </div>

      {/* Reports Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-slate-500">Loading your reports...</p>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No Screening Reports Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery || filterRisk !== 'all'
                ? 'Try adjusting your search query or filter settings.'
                : 'Run your first liver health screening to see reports listed here.'}
            </p>
            {reports.length === 0 && (
              <Link
                to="/prediction"
                className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Start Screening</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-4">Screening Date</th>
                  <th className="py-3.5 px-4">Patient Profile</th>
                  <th className="py-3.5 px-4">Assessment Result</th>
                  <th className="py-3.5 px-4">Key Biomarkers</th>
                  <th className="py-3.5 px-4">Risk Level</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReports.map((report) => {
                  const rId = report.id || report._id;
                  const isRisk = report.prediction_code === 1;
                  const inp = report.input_parameters || {};

                  return (
                    <tr key={rId} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-slate-700 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{new Date(report.created_at).toLocaleDateString()}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          ID: {String(rId).slice(-6)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-800 whitespace-nowrap">
                        {report.patient_age} yrs • {report.patient_gender}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          isRisk
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {report.prediction_label}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        <div>ALT: <strong>{inp.Alamine_Aminotransferase ?? '-'}</strong> IU/L</div>
                        <div className="text-[10px] text-slate-400">
                          AST: {inp.Aspartate_Aminotransferase ?? '-'} • Bili: {inp.Total_Bilirubin ?? '-'}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-bold text-slate-800">{report.risk_level}</span>
                        <div className="text-[10px] text-slate-400">Conf: {report.confidence_percentage}%</div>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end space-x-1.5">
                          {/* View details */}
                          <Link
                            to={`/reports/${rId}`}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                            title="View Full Report"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>

                          {/* Download PDF */}
                          <button
                            onClick={() => handleDownloadPDF(rId)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                            title="Download PDF Report"
                          >
                            <FileDown className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => setDeleteModalId(rId)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete Report"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation Modal for Deletion */}
      {deleteModalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-slate-900">Delete Screening Report?</h3>
              <p className="text-xs text-slate-500">
                Are you sure you want to delete this screening record? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalId(null)}
                className="flex-1 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

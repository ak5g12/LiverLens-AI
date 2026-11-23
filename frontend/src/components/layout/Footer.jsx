import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ShieldAlert, Heart, ExternalLink } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Medical Disclaimer Banner */}
        <div className="mb-12 p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 flex-shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="text-xs leading-relaxed text-slate-400">
            <strong className="text-slate-200 block text-sm font-semibold mb-0.5">
              Strict Medical & Educational Disclaimer
            </strong>
            LiverLens AI is an educational screening software system developed for health literacy and academic research.
            It utilizes machine learning algorithms trained on the 2012 Indian Liver Patient Dataset (ILPD) from the UCI Machine Learning Repository.
            It does NOT provide clinical diagnoses, medical opinions, or treatment recommendations. Always consult a licensed healthcare professional for any medical concerns.
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center text-white font-bold">
                <Activity className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl text-white tracking-tight">
                Liver<span className="text-teal-400">Lens</span> AI
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Empowering proactive liver health literacy through accessible machine learning screening and comprehensive Liver Function Test (LFT) explanations.
            </p>
            <div className="text-xs text-slate-500">
              Dataset: UCI ILPD (2012) • Andhra Pradesh, India
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Screening System</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/prediction" className="hover:text-teal-400 transition-colors">
                  Start New Screening
                </Link>
              </li>
              <li>
                <Link to="/education" className="hover:text-teal-400 transition-colors">
                  Liver Health Education
                </Link>
              </li>
              <li>
                <Link to="/trends" className="hover:text-teal-400 transition-colors">
                  Biomarker Trends
                </Link>
              </li>
              <li>
                <Link to="/assistant" className="hover:text-teal-400 transition-colors">
                  AI Health Assistant
                </Link>
              </li>
            </ul>
          </div>

          {/* Scientific Reference */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Research & Sources</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <a
                  href="https://archive.ics.uci.edu/dataset/225/ilpd+indian+"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-teal-400 transition-colors flex items-center space-x-1"
                >
                  <span>UCI ILPD Repository</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.who.int/news-room/fact-sheets/detail/hepatitis-b"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-teal-400 transition-colors flex items-center space-x-1"
                >
                  <span>WHO Global Hepatitis Data</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a
                  href="https://liverfoundation.org/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-teal-400 transition-colors flex items-center space-x-1"
                >
                  <span>American Liver Foundation</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
            </ul>
          </div>

          {/* Safety & Compliance */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Safety & Privacy</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              We uphold strict confidentiality. Patient health inputs are bound strictly to your authenticated session and never traded or sold.
            </p>
            <div className="flex items-center space-x-2 text-xs text-teal-400">
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
              <span>Encrypted Session • JWT Protected</span>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} LiverLens AI System. Built for educational and health awareness purposes.</p>
          <div className="flex items-center space-x-1 mt-4 sm:mt-0">
            <span>Built with care for preventive health</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline ml-1" />
          </div>
        </div>
      </div>
    </footer>
  );
};

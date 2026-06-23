import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import Layout from '../components/Layout';
import { LoadingPage } from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import Badge from '../components/ui/Badge';
import {
  TrendingUp, Users, MousePointer, DollarSign,
  Newspaper, Building2, ArrowUpRight, ExternalLink
} from 'lucide-react';

function MetricCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="card card-body">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

function SparklineBar({ value, max, label }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="flex items-end gap-1 flex-col" title={`${label}: ${value.toLocaleString()}`}>
      <div className="w-full bg-gray-100 rounded-sm" style={{ height: 48 }}>
        <div
          className="bg-primary-500 rounded-sm transition-all duration-300 w-full"
          style={{ height: `${pct}%`, marginTop: `${100 - pct}%` }}
        />
      </div>
      <span className="text-xs text-gray-400 truncate w-full text-center">{label.slice(0, 3)}</span>
    </div>
  );
}

function SessionsChart({ monthly }) {
  if (!monthly || monthly.length === 0) return null;
  const max = Math.max(...monthly.map(m => m.sessions));
  return (
    <div>
      <p className="text-xs font-medium text-gray-500 mb-2">Sessions by Month</p>
      <div className="flex items-end gap-1" style={{ height: 64 }}>
        {monthly.map(m => (
          <SparklineBar key={m.month} value={m.sessions} max={max} label={m.month} />
        ))}
      </div>
    </div>
  );
}

function publicationColor(pub) {
  const map = {
    TechCrunch: 'badge-success',
    Forbes: 'badge-warning',
    Reuters: 'badge-primary',
    Wired: 'badge bg-purple-50 text-purple-700',
    Axios: 'badge bg-orange-50 text-orange-700',
    'Fast Company': 'badge bg-cyan-50 text-cyan-700',
    'MedCity News': 'badge bg-teal-50 text-teal-700',
    'Health Affairs': 'badge bg-indigo-50 text-indigo-700',
  };
  return map[pub] || 'badge-gray';
}

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [coverages, setCoverages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  function load() {
    setLoading(true);
    setError(null);
    Promise.all([
      api.get('/metrics/summary'),
      api.get('/coverages'),
    ])
      .then(([metRes, covRes]) => {
        setSummary(metRes.data);
        setCoverages(covRes.data.slice(0, 5));
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  if (loading) return <Layout><LoadingPage /></Layout>;
  if (error) return <Layout><ErrorState message={error} onRetry={load} /></Layout>;

  const fmt = (n) => n?.toLocaleString() ?? '0';
  const fmtMoney = (n) => `$${((n || 0) / 1000).toFixed(0)}k`;

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Attribution Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            PR coverage impact on traffic, leads, and revenue
          </p>
        </div>

        {/* Metric cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            icon={MousePointer}
            label="Total Sessions"
            value={fmt(summary?.totals?.sessions)}
            sub={`${fmt(summary?.counts?.coverages)} coverage items`}
            color="bg-primary-50 text-primary-600"
          />
          <MetricCard
            icon={Users}
            label="Total Leads"
            value={fmt(summary?.totals?.leads)}
            sub={`${fmt(summary?.totals?.contacts)} HubSpot contacts`}
            color="bg-emerald-50 text-emerald-600"
          />
          <MetricCard
            icon={TrendingUp}
            label="Conversions"
            value={fmt(summary?.totals?.conversions)}
            sub="Across all campaigns"
            color="bg-amber-50 text-amber-600"
          />
          <MetricCard
            icon={DollarSign}
            label="Attributed Revenue"
            value={fmtMoney(summary?.totals?.attributedRevenue)}
            sub={`${fmt(summary?.totals?.deals)} deals closed`}
            color="bg-violet-50 text-violet-600"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sessions chart */}
          <div className="card card-body lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900">Traffic Over Time</h2>
              <Badge variant="primary">{summary?.counts?.coverages} pieces</Badge>
            </div>
            <SessionsChart monthly={summary?.monthly} />
            {summary?.topCoverage && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-500">
                  Top coverage: <span className="font-medium text-gray-700">{summary.topCoverage.title}</span>
                  {' '}in <span className="text-primary-600">{summary.topCoverage.publication}</span>
                  {' '}— {fmt(summary.topCoverage.totalSessions)} sessions
                </p>
              </div>
            )}
          </div>

          {/* Stats summary */}
          <div className="card card-body">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Campaign Overview</h2>
            <div className="space-y-4">
              {[
                { label: 'Active Clients', value: summary?.counts?.clients, icon: Building2 },
                { label: 'Coverage Items', value: summary?.counts?.coverages, icon: Newspaper },
                { label: 'Attributed Deals', value: summary?.totals?.deals, icon: DollarSign },
                { label: 'HubSpot Contacts', value: summary?.totals?.contacts, icon: Users },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Icon className="w-4 h-4 text-gray-400" />
                    {label}
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{fmt(value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Coverage */}
        <div className="card">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">Recent Coverage</h2>
            <Link to="/coverages" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {coverages.map(c => (
              <div key={c.id} className="flex items-start justify-between px-6 py-4 hover:bg-gray-50 transition-colors">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">{c.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={publicationColor(c.publication)}>{c.publication}</span>
                    <span className="text-xs text-gray-400">
                      {new Date(c.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span className="text-xs text-gray-400">· {c.clientName}</span>
                  </div>
                </div>
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-3 text-gray-400 hover:text-primary-600 transition-colors shrink-0"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}

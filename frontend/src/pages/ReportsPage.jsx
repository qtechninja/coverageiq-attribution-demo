import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import Layout from '../components/Layout';
import { LoadingPage } from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import {
  FileText, Download, TrendingUp, MousePointer, Users,
  DollarSign, Newspaper, Award, Building2, ExternalLink
} from 'lucide-react';

const CLIENTS = [
  { id: '1', slug: 'novatech', name: 'NovaTech Solutions' },
  { id: '2', slug: 'greenpath', name: 'GreenPath Energy' },
  { id: '3', slug: 'meridian', name: 'Meridian Health' },
];

function MetricTile({ icon: Icon, label, value, color }) {
  return (
    <div className="card card-body text-center">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-500 mt-1">{label}</p>
    </div>
  );
}

export default function ReportsPage() {
  const toast = useToast();
  const [selectedClient, setSelectedClient] = useState(CLIENTS[0].slug);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(false);

  function loadReport(slug) {
    setLoading(true);
    setError(null);
    setReport(null);
    api.get(`/reports/${slug}`)
      .then(r => setReport(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadReport(selectedClient); }, [selectedClient]);

  async function handleExport() {
    setExporting(true);
    try {
      const res = await api.post(`/reports/${selectedClient}/export`, {});
      toast(`Report export queued: ${res.data.filename}`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setExporting(false);
    }
  }

  const fmt = n => (n ?? 0).toLocaleString();
  const fmtMoney = n => `$${((n || 0) / 1000).toFixed(0)}k`;

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Campaign Reports</h1>
            <p className="text-sm text-gray-500 mt-1">Coverage impact summary per client campaign</p>
          </div>
          <button
            onClick={handleExport}
            disabled={exporting || !report}
            className="btn-primary gap-2 self-start sm:self-auto"
          >
            <Download className="w-4 h-4" />
            {exporting ? 'Exporting…' : 'Export PDF'}
          </button>
        </div>

        {/* Client selector */}
        <div className="card card-body">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Campaign</label>
          <div className="flex flex-wrap gap-2">
            {CLIENTS.map(c => (
              <button
                key={c.slug}
                onClick={() => setSelectedClient(c.slug)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                  selectedClient === c.slug
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {loading && <LoadingPage />}
        {error && <ErrorState message={error} onRetry={() => loadReport(selectedClient)} />}

        {report && !loading && (
          <>
            {/* Client info */}
            <div className="card card-body">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">{report.client.name}</h2>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant="primary">{report.client.industry}</Badge>
                    <span className="text-xs text-gray-400">
                      Client since {new Date(report.client.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Summary metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <MetricTile icon={Newspaper} label="Coverage Items" value={fmt(report.summary.totalCoverages)} color="bg-primary-50 text-primary-600" />
              <MetricTile icon={MousePointer} label="Total Sessions" value={fmt(report.summary.totalSessions)} color="bg-blue-50 text-blue-600" />
              <MetricTile icon={Users} label="Total Leads" value={fmt(report.summary.totalLeads)} color="bg-emerald-50 text-emerald-600" />
              <MetricTile icon={TrendingUp} label="Conversions" value={fmt(report.summary.totalConversions)} color="bg-amber-50 text-amber-600" />
              <MetricTile icon={DollarSign} label="Attributed Revenue" value={fmtMoney(report.summary.totalAttributedRevenue)} color="bg-violet-50 text-violet-600" />
              <MetricTile icon={Award} label="Peak Sessions" value={fmt(report.summary.peakSessions)} color="bg-rose-50 text-rose-600" />
            </div>

            {/* Top publication */}
            {report.summary.topPublication && (
              <div className="card card-body bg-primary-50 border-primary-200">
                <div className="flex items-center gap-3">
                  <Award className="w-5 h-5 text-primary-600" />
                  <p className="text-sm text-primary-800">
                    <span className="font-semibold">Top Publication:</span> {report.summary.topPublication}
                    {' '}drove the most coverage for this campaign.
                  </p>
                </div>
              </div>
            )}

            {/* Coverage breakdown */}
            {report.coverages.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No coverage items"
                message="No press mentions tracked for this client yet."
              />
            ) : (
              <div className="card overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h2 className="text-base font-semibold text-gray-900">Coverage Breakdown</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Headline</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Publication</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Date</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500">Link</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {report.coverages.map(c => (
                        <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3.5 max-w-xs">
                            <p className="font-medium text-gray-900 truncate">{c.title}</p>
                          </td>
                          <td className="px-4 py-3.5">
                            <Badge variant="primary">{c.publication}</Badge>
                          </td>
                          <td className="px-4 py-3.5 text-gray-500 whitespace-nowrap">
                            {new Date(c.publishedAt).toLocaleDateString('en-US', {
                              month: 'short', day: 'numeric', year: 'numeric'
                            })}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <a
                              href={c.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-gray-400 hover:text-primary-600 transition-colors inline-flex"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Attribution deals */}
            {report.attributions.length > 0 && (
              <div className="card overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h2 className="text-base font-semibold text-gray-900">Attributed Revenue</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Deal</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Coverage</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Window</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500">Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {report.attributions.map(a => (
                        <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3.5">
                            <span className="font-mono text-xs text-primary-600 bg-primary-50 px-2 py-0.5 rounded">{a.dealId}</span>
                          </td>
                          <td className="px-4 py-3.5 max-w-xs">
                            <p className="text-gray-700 truncate">{a.coverageTitle}</p>
                            <p className="text-xs text-gray-400">{a.publication}</p>
                          </td>
                          <td className="px-4 py-3.5 text-gray-500">{a.windowDays} days</td>
                          <td className="px-4 py-3.5 text-right font-semibold text-emerald-600">
                            {fmtMoney(a.dealValue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="border-t border-gray-200 bg-gray-50">
                      <tr>
                        <td colSpan={3} className="px-4 py-3 text-sm font-semibold text-gray-700">Total Attributed</td>
                        <td className="px-4 py-3 text-right font-bold text-emerald-600">
                          {fmtMoney(report.summary.totalAttributedRevenue)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}

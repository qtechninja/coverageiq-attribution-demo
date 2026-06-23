import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import Layout from '../components/Layout';
import { LoadingPage } from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import { Zap, DollarSign, Users, CheckCircle, TrendingUp, Building2 } from 'lucide-react';

function HubSpotBadge({ connected }) {
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
      connected ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
    }`}>
      <span className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
      {connected ? 'Connected' : 'Not Connected'}
    </div>
  );
}

function StageColor(stage) {
  return stage === 'Closed Won' ? 'success' : stage === 'Proposal Sent' ? 'warning' : 'primary';
}

export default function IntegrationsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  function load() {
    setLoading(true);
    setError(null);
    api.get('/integrations/hubspot/deals')
      .then(r => setData(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  if (loading) return <Layout><LoadingPage /></Layout>;
  if (error) return <Layout><ErrorState message={error} onRetry={load} /></Layout>;

  const { deals, totals } = data;
  const fmtMoney = n => `$${((n || 0) / 1000).toFixed(0)}k`;
  const fmt = n => (n ?? 0).toLocaleString();

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Integrations</h1>
            <p className="text-sm text-gray-500 mt-1">CRM connections and attributed deal pipeline</p>
          </div>
          <HubSpotBadge connected={data.connected} />
        </div>

        {/* HubSpot integration card */}
        <div className="card card-body">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-orange-500" />
            </div>
            <div className="flex-1">
              <h2 className="text-base font-semibold text-gray-900">HubSpot CRM</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Deals and contacts created within 7 days of a coverage event are automatically surfaced as attributed revenue.
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-gray-400">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              7-day attribution window
            </div>
          </div>
        </div>

        {/* Totals */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: DollarSign, label: 'Total Revenue', value: fmtMoney(totals.totalRevenue), color: 'bg-emerald-50 text-emerald-600' },
            { icon: TrendingUp, label: 'Total Deals', value: fmt(totals.totalDeals), color: 'bg-primary-50 text-primary-600' },
            { icon: Users, label: 'Contacts', value: fmt(totals.totalContacts), color: 'bg-violet-50 text-violet-600' },
            { icon: CheckCircle, label: 'Closed Won', value: fmt(totals.closedWon), color: 'bg-amber-50 text-amber-600' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="card card-body text-center">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-2 ${color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Deals table */}
        {deals.length === 0 ? (
          <EmptyState
            icon={Zap}
            title="No attributed deals yet"
            message="Add coverage items with published dates and HubSpot deals will appear here within the attribution window."
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-900">Attributed Deals</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Deal ID</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Coverage</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Client</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Stage</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Contacts</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {deals.map(d => (
                    <tr key={d.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3.5">
                        <span className="font-mono text-xs text-primary-600 bg-primary-50 px-2 py-0.5 rounded">
                          {d.dealId}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 max-w-xs">
                        <p className="font-medium text-gray-900 truncate">{d.coverage.title}</p>
                        <p className="text-xs text-gray-400">{d.coverage.publication}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5 text-gray-700">
                          <Building2 className="w-3.5 h-3.5 text-gray-400" />
                          {d.client.name}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={StageColor(d.stage)}>{d.stage}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-gray-600">{d.contactCount}</td>
                      <td className="px-4 py-3.5 text-right font-semibold text-emerald-600">
                        {fmtMoney(d.dealValue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-gray-200 bg-gray-50">
                  <tr>
                    <td colSpan={5} className="px-4 py-3 text-sm font-semibold text-gray-700">Total</td>
                    <td className="px-4 py-3 text-right font-bold text-emerald-600">
                      {fmtMoney(totals.totalRevenue)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}

        {/* Other integrations (coming soon) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { name: 'Google Analytics', desc: 'Traffic and session data', status: 'Connected' },
            { name: 'Salesforce', desc: 'Enterprise CRM pipeline', status: 'Coming Soon' },
            { name: 'Slack', desc: 'Real-time coverage alerts', status: 'Coming Soon' },
          ].map(({ name, desc, status }) => (
            <div key={name} className="card card-body opacity-70">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-800">{name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                </div>
                <Badge variant={status === 'Connected' ? 'success' : 'gray'}>{status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}

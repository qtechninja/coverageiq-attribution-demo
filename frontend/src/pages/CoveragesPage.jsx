import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import Layout from '../components/Layout';
import { LoadingPage } from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import {
  Plus, ExternalLink, Search, Trash2, TrendingUp, Newspaper,
  ChevronUp, ChevronDown, X
} from 'lucide-react';

const PUBLICATION_COLORS = {
  TechCrunch: 'success', Forbes: 'warning', Reuters: 'primary',
  Wired: 'gray', Axios: 'gray', 'Fast Company': 'primary',
  'MedCity News': 'success', 'Health Affairs': 'primary',
};

function AttributionPanel({ coverageId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get(`/coverages/${coverageId}/attribution`)
      .then(r => setData(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [coverageId]);

  const fmt = n => (n ?? 0).toLocaleString();
  const fmtMoney = n => `$${((n || 0) / 1000).toFixed(0)}k`;

  if (loading) return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl p-8 flex items-center justify-center min-h-32">
        <div className="w-6 h-6 border-2 border-gray-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    </div>
  );

  if (error || !data) return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl p-8 text-center">
        <p className="text-red-500 text-sm">{error || 'No attribution data'}</p>
        <button onClick={onClose} className="btn-secondary mt-4">Close</button>
      </div>
    </div>
  );

  const { coverage, metrics, attributions, summary } = data;
  const publishedDate = coverage.publishedAt?.slice(0, 10);
  const maxSessions = metrics.length > 0 ? Math.max(...metrics.map(m => m.sessions)) : 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl my-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-base font-semibold text-gray-900 truncate">{coverage.title}</h2>
            <p className="text-xs text-gray-500">{coverage.publication} · {new Date(coverage.publishedAt).toLocaleDateString()}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-6">
          {/* Summary metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Session Lift', value: `+${summary.sessionLift}%`, color: 'text-emerald-600' },
              { label: 'Lead Lift', value: `+${summary.leadLift}%`, color: 'text-emerald-600' },
              { label: 'Attributed Revenue', value: fmtMoney(summary.totalAttributedRevenue), color: 'text-violet-600' },
              { label: 'Deals', value: summary.totalDeals, color: 'text-primary-600' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-gray-50 rounded-xl p-3 text-center">
                <p className={`text-lg font-bold ${color}`}>{value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          {/* Session timeline */}
          {metrics.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-3">Traffic Timeline</p>
              <div className="space-y-1.5">
                {metrics.map(m => {
                  const isPublishedDay = m.date === publishedDate;
                  const pct = maxSessions > 0 ? (m.sessions / maxSessions) * 100 : 0;
                  return (
                    <div key={m.id} className="flex items-center gap-3">
                      <span className={`text-xs w-20 shrink-0 ${isPublishedDay ? 'font-semibold text-primary-700' : 'text-gray-400'}`}>
                        {m.date.slice(5)}
                        {isPublishedDay && ' ★'}
                      </span>
                      <div className="flex-1 bg-gray-100 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${isPublishedDay ? 'bg-primary-500' : 'bg-gray-300'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-600 w-16 text-right shrink-0">
                        {fmt(m.sessions)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* HubSpot deals */}
          {attributions.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-3">Attributed HubSpot Deals</p>
              <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
                {attributions.map(a => (
                  <div key={a.id} className="flex items-center justify-between px-4 py-3 bg-white hover:bg-gray-50">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{a.dealId}</p>
                      <p className="text-xs text-gray-500">{a.contactCount} contacts · {a.windowDays}d window</p>
                    </div>
                    <span className="text-sm font-semibold text-emerald-600">{fmtMoney(a.dealValue)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AddCoverageModal({ open, onClose, clients, onCreated }) {
  const toast = useToast();
  const [form, setForm] = useState({ title: '', publication: '', publishedAt: '', url: '', clientId: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const e = {};
    if (!form.title.trim()) e.title = 'Required';
    if (!form.publication.trim()) e.publication = 'Required';
    if (!form.publishedAt) e.publishedAt = 'Required';
    if (!form.url.trim()) e.url = 'Required';
    if (!form.clientId) e.clientId = 'Required';
    return e;
  }

  async function submit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      await api.post('/coverages', { ...form, clientId: Number(form.clientId) });
      toast('Coverage item added successfully');
      setForm({ title: '', publication: '', publishedAt: '', url: '', clientId: '' });
      onCreated();
      onClose();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  function field(key, label, type = 'text', opts = {}) {
    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        {opts.as === 'select' ? (
          <select
            className="input-field"
            value={form[key]}
            onChange={e => { setForm(p => ({ ...p, [key]: e.target.value })); setErrors(p => ({ ...p, [key]: '' })); }}
          >
            <option value="">Select client…</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        ) : (
          <input
            type={type}
            className="input-field"
            value={form[key]}
            onChange={e => { setForm(p => ({ ...p, [key]: e.target.value })); setErrors(p => ({ ...p, [key]: '' })); }}
            placeholder={opts.placeholder}
          />
        )}
        {errors[key] && <p className="text-xs text-red-500 mt-1">{errors[key]}</p>}
      </div>
    );
  }

  return (
    <Modal open={open} onClose={onClose} title="Add Coverage Item">
      <form onSubmit={submit} className="space-y-4">
        {field('title', 'Headline', 'text', { placeholder: 'e.g. Company Raises $10M Series A' })}
        {field('publication', 'Publication', 'text', { placeholder: 'e.g. TechCrunch' })}
        {field('publishedAt', 'Published Date', 'datetime-local')}
        {field('url', 'Article URL', 'url', { placeholder: 'https://' })}
        {field('clientId', 'Client', 'text', { as: 'select' })}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={submitting} className="btn-primary flex-1">
            {submitting ? 'Adding…' : 'Add Coverage'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function CoveragesPage() {
  const toast = useToast();
  const [coverages, setCoverages] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [clientFilter, setClientFilter] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [attributionId, setAttributionId] = useState(null);
  const [sortBy, setSortBy] = useState('publishedAt');
  const [sortDir, setSortDir] = useState('desc');

  function load() {
    setLoading(true);
    setError(null);
    Promise.all([api.get('/coverages'), api.get('/coverages').then(() => api.get('/metrics/summary'))])
      .then(([covRes]) => {
        setCoverages(covRes.data);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));

    // load clients from coverages list
    api.get('/coverages').then(r => {
      const unique = {};
      r.data.forEach(c => { unique[c.clientId] = { id: c.clientId, name: c.clientName }; });
      setClients(Object.values(unique));
    });
  }

  useEffect(() => { load(); }, []);

  async function deleteCoverage(id) {
    if (!confirm('Delete this coverage item?')) return;
    try {
      await api.delete(`/coverages/${id}`);
      setCoverages(p => p.filter(c => c.id !== id));
      toast('Coverage deleted');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  function toggleSort(col) {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('desc'); }
  }

  function SortIcon({ col }) {
    if (sortBy !== col) return null;
    return sortDir === 'asc' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />;
  }

  const filtered = coverages
    .filter(c => {
      const q = search.toLowerCase();
      const matchSearch = !q || c.title.toLowerCase().includes(q) || c.publication.toLowerCase().includes(q);
      const matchClient = !clientFilter || String(c.clientId) === clientFilter;
      return matchSearch && matchClient;
    })
    .sort((a, b) => {
      let av = a[sortBy], bv = b[sortBy];
      if (typeof av === 'string') av = av.toLowerCase(), bv = bv.toLowerCase();
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  if (loading) return <Layout><LoadingPage /></Layout>;
  if (error) return <Layout><ErrorState message={error} onRetry={load} /></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Coverage Items</h1>
            <p className="text-sm text-gray-500 mt-1">{coverages.length} total press mentions tracked</p>
          </div>
          <button onClick={() => setAddOpen(true)} className="btn-primary gap-2">
            <Plus className="w-4 h-4" />
            Add Coverage
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title or publication…"
              className="input-field pl-9"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input-field sm:w-48"
            value={clientFilter}
            onChange={e => setClientFilter(e.target.value)}
          >
            <option value="">All clients</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={Newspaper}
            title="No coverage items found"
            message={search || clientFilter ? "Try adjusting your filters." : "Add your first press mention to get started."}
            action={
              !search && !clientFilter && (
                <button onClick={() => setAddOpen(true)} className="btn-primary gap-2">
                  <Plus className="w-4 h-4" /> Add Coverage
                </button>
              )
            }
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    {[
                      { col: 'title', label: 'Headline' },
                      { col: 'publication', label: 'Publication' },
                      { col: 'publishedAt', label: 'Date' },
                      { col: 'clientName', label: 'Client' },
                    ].map(({ col, label }) => (
                      <th
                        key={col}
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-500 cursor-pointer hover:text-gray-800 select-none"
                        onClick={() => toggleSort(col)}
                      >
                        <span className="flex items-center gap-1">
                          {label} <SortIcon col={col} />
                        </span>
                      </th>
                    ))}
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(c => (
                    <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3.5 max-w-xs">
                        <p className="font-medium text-gray-900 truncate">{c.title}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={PUBLICATION_COLORS[c.publication] || 'gray'}>
                          {c.publication}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-gray-500 whitespace-nowrap">
                        {new Date(c.publishedAt).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric'
                        })}
                      </td>
                      <td className="px-4 py-3.5 text-gray-700">{c.clientName}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setAttributionId(c.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                            title="View attribution"
                          >
                            <TrendingUp className="w-4 h-4" />
                          </button>
                          <a
                            href={c.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                            title="Open article"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => deleteCoverage(c.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <AddCoverageModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        clients={clients}
        onCreated={load}
      />

      {attributionId && (
        <AttributionPanel coverageId={attributionId} onClose={() => setAttributionId(null)} />
      )}
    </Layout>
  );
}

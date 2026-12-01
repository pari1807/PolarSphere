import { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle2, AlertTriangle, XCircle, Server, Database, Globe } from 'lucide-react';
import api from '../../api/client';

function StatusBadge({ status }) {
  const styles = {
    Operational: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    Degraded: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    Unavailable: 'bg-red-500/15 text-red-300 border-red-500/30',
  };
  const Icon = status === 'Operational' ? CheckCircle2 : status === 'Degraded' ? AlertTriangle : XCircle;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono border ${styles[status] || styles.Unavailable}`}>
      <Icon size={12} /> {status}
    </span>
  );
}

export default function AdminHealth() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const runProbe = () => {
    setLoading(true);
    api.get('/admin-panel/health/')
      .then(res => setHealth(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { runProbe(); }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">API & Infrastructure Health Diagnostics</h1>
          <p className="text-xs text-slate-400">
            Real-time HTTP & database connectivity probes. Never exposes secret tokens or credentials.
          </p>
        </div>
        <button
          onClick={runProbe}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Probing Live Services...' : 'Re-run Live Diagnostics'}
        </button>
      </div>

      {/* Core Stack */}
      <div className="grid md:grid-cols-2 gap-4">
        {health?.django_backend && (
          <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Server size={20} className="text-cyan-400 mt-0.5" />
              <div>
                <h3 className="font-bold text-sm text-white">{health.django_backend.service}</h3>
                <p className="text-xs text-slate-400 mt-1">{health.django_backend.detail}</p>
              </div>
            </div>
            <StatusBadge status={health.django_backend.status} />
          </div>
        )}

        {health?.database && (
          <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Database size={20} className="text-emerald-400 mt-0.5" />
              <div>
                <h3 className="font-bold text-sm text-white">{health.database.service}</h3>
                <p className="text-xs text-slate-400 mt-1">{health.database.detail}</p>
                {health.database.latency_ms != null && (
                  <p className="text-[11px] font-mono text-cyan-300 mt-1">Query latency: {health.database.latency_ms} ms</p>
                )}
              </div>
            </div>
            <StatusBadge status={health.database.status} />
          </div>
        )}
      </div>

      {/* External Climate APIs */}
      <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
          <Globe size={16} className="text-cyan-400" />
          External Polar & Climate Data Agencies (Live Connectivity Test)
        </h3>

        <div className="space-y-3">
          {(health?.external_apis || []).map((apiItem, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-[#07131F] border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm text-white">{apiItem.service}</div>
                <div className="text-[11px] font-mono text-slate-400 mt-1 space-x-3">
                  <span>HTTP: {apiItem.http_code ?? 'No Response'}</span>
                  <span>Latency: {apiItem.latency_ms} ms</span>
                  {apiItem.credential_configured !== undefined && (
                    <span>Credential Configured: {apiItem.credential_configured ? 'Yes (Masked)' : 'No'}</span>
                  )}
                  {apiItem.detail && <span className="text-rose-300">Error: {apiItem.detail}</span>}
                </div>
              </div>
              <StatusBadge status={apiItem.status} />
            </div>
          ))}
        </div>
      </div>

      {/* Sync Logs */}
      {health?.data_source_logs?.length > 0 && (
        <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-3">Database Ingestion Logs</h3>
          <div className="space-y-2 text-xs">
            {health.data_source_logs.map(log => (
              <div key={log.id} className="p-3 rounded-lg bg-[#07131F] border border-white/5 flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-semibold text-white">{log.dataset_name}</span>
                  <span className="text-slate-400 ml-2">({log.provider})</span>
                </div>
                <div className="font-mono text-cyan-300">
                  {log.status} · {log.record_count} records
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

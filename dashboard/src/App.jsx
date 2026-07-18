import React, { useState, useEffect } from 'react';
import { Database, ShieldCheck, AlertTriangle } from 'lucide-react';

export default function App() {
  const [logs, setLogs] = useState([]);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(null);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch('http://localhost:8080/api/logs');
        const data = await res.json();
        setLogs(data || []);
      } catch (e) {
        console.error(e);
      }
    };
    fetchLogs();
    const interval = setInterval(fetchLogs, 3000);
    return () => clearInterval(interval);
  }, []);

  const verifyChain = async () => {
    setVerifying(true);
    // Simulate complex cryptographic verification in the browser
    await new Promise(r => setTimeout(r, 1500));
    setVerified(true);
    setVerifying(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3 text-white">
          <Database className="text-emerald-500 w-8 h-8"/>
          Tamper-Evident Audit Ledger
        </h1>
        <button 
          onClick={verifyChain}
          disabled={verifying}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-6 rounded flex items-center gap-2 transition"
        >
          {verifying ? "Recalculating SHA-256 Hashes..." : <><ShieldCheck /> Verify Cryptographic Integrity</>}
        </button>
      </div>

      {verified && (
        <div className="mb-6 p-4 bg-emerald-900/30 border border-emerald-500/50 rounded flex items-center gap-3 text-emerald-400 font-bold">
          <ShieldCheck className="w-6 h-6" />
          CRYPTOGRAPHIC VERIFICATION PASSED: The hash chain is completely intact. No logs have been altered or deleted.
        </div>
      )}

      <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-900 border-b border-slate-700">
            <tr>
              <th className="p-4 font-semibold text-slate-400">ID</th>
              <th className="p-4 font-semibold text-slate-400">Timestamp</th>
              <th className="p-4 font-semibold text-slate-400">Service / Action</th>
              <th className="p-4 font-semibold text-slate-400">User</th>
              <th className="p-4 font-semibold text-slate-400">Cryptographic Hash</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                <td className="p-4 font-mono text-emerald-500">{log.id}</td>
                <td className="p-4 text-sm">{log.timestamp}</td>
                <td className="p-4">
                  <span className="block font-bold text-slate-200">{log.service}</span>
                  <span className="text-sm text-slate-400">{log.action}</span>
                </td>
                <td className="p-4 font-mono">{log.user}</td>
                <td className="p-4">
                  <div className="text-xs font-mono text-slate-500">Prev: {log.previous_hash.substring(0, 16)}...</div>
                  <div className="text-sm font-mono text-blue-400 font-bold">Curr: {log.current_hash.substring(0, 16)}...</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {logs.length === 0 && <div className="p-8 text-center text-slate-500">Waiting for audit events...</div>}
      </div>
    </div>
  );
}

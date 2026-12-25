"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shield, Users, Gift, HeartHandshake, BarChart3, LogOut, Package, Building2, CheckCircle2, RefreshCw } from "lucide-react";

type Tab = "overview" | "donations" | "needs" | "matches";

export default function AdminDashboard() {
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<any>({ users: 0, donations: 0, needs: 0, matches: 0, organizations: 0, beneficiaries: 0 });
  const [donations, setDonations] = useState<any[]>([]);
  const [needs, setNeeds] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [tab, setTab] = useState<Tab>("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const meRes = await fetch("/api/auth/me", { credentials: "include" });
      const me = await meRes.json();
      if (!me.user || me.user.role !== "ADMIN") { window.location.href = "/admin/login"; return; }
      setUser(me.user);

      const [dRes, nRes, mRes] = await Promise.all([
        fetch("/api/donations"),
        fetch("/api/needs"),
        fetch("/api/matches"),
      ]);
      const d = await dRes.json();
      const n = await nRes.json();
      const m = await mRes.json();
      setDonations(d.donations || []);
      setNeeds(n.needs || []);
      setMatches(m.matches || []);

      // stats endpoint (server-protected)
      const sRes = await fetch("/api/admin/stats", { credentials: "include" });
      if (sRes.ok) {
        const s = await sRes.json();
        setStats(s.stats || stats);
      } else {
        setStats({ users: 0, donations: (d.donations||[]).length, needs: (n.needs||[]).length, matches: (m.matches||[]).length, organizations: 0, beneficiaries: 0 });
      }
    } catch (e: any) {
      setError(e.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadAll(); }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }

  async function deleteDonation(id: string) {
    if (!confirm("Delete this donation?")) return;
    await fetch(`/api/donations?id=${id}`, { method: "DELETE" });
    setDonations(prev => prev.filter(x => x.id !== id));
  }
  async function deleteNeed(id: string) {
    if (!confirm("Delete this request?")) return;
    await fetch(`/api/needs?id=${id}`, { method: "DELETE" });
    setNeeds(prev => prev.filter(x => x.id !== id));
  }
  async function updateMatch(id: string, status: string) {
    await fetch("/api/matches", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    setMatches(prev => prev.map(m => m.id === id ? { ...m, status } : m));
  }

  if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-600">Loading admin panel...</div>;
  if (!user) return null;

  const statCards = [
    { label: "Users", value: stats.users, icon: Users, color: "text-blue-700 bg-blue-50" },
    { label: "Donations", value: stats.donations, icon: Gift, color: "text-emerald-700 bg-emerald-50" },
    { label: "Requests", value: stats.needs, icon: HeartHandshake, color: "text-amber-700 bg-amber-50" },
    { label: "Matches", value: stats.matches, icon: BarChart3, color: "text-violet-700 bg-violet-50" },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="w-64 bg-slate-900 text-white hidden md:flex flex-col">
          <div className="p-5 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center"><Shield className="w-5 h-5" /></div>
              <div>
                <div className="font-bold">KhidmatLink</div>
                <div className="text-xs text-slate-400">Admin Panel</div>
              </div>
            </div>
          </div>
          <nav className="p-3 space-y-1 flex-1">
            {[
              { id: "overview", label: "Overview", icon: BarChart3 },
              { id: "donations", label: "Donations", icon: Gift },
              { id: "needs", label: "Requests", icon: Package },
              { id: "matches", label: "Matches", icon: CheckCircle2 },
            ].map(item => (
              <button key={item.id} onClick={() => setTab(item.id as Tab)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${tab === item.id ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800"}`}>
                <item.icon className="w-4 h-4" /> {item.label}
              </button>
            ))}
          </nav>
          <div className="p-4 border-t border-slate-800">
            <div className="text-sm font-medium">{user.name}</div>
            <div className="text-xs text-slate-400 mb-3">Administrator</div>
            <button onClick={logout} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1">
          <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
              <p className="text-sm text-slate-500">Manage platform activity and data</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={loadAll} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 hover:bg-slate-50">
                <RefreshCw className="w-4 h-4" /> Refresh
              </button>
              <Link href="/" className="text-sm text-blue-700 hover:underline hidden sm:inline">View site</Link>
              <button onClick={logout} className="md:hidden px-3 py-2 rounded-lg bg-slate-900 text-white text-sm">Logout</button>
            </div>
          </header>

          {/* Mobile tabs */}
          <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex gap-2 overflow-x-auto">
            {(["overview","donations","needs","matches"] as Tab[]).map(t => (
              <button key={t} onClick={() => setTab(t)} className={`px-3 py-2 rounded-lg text-sm whitespace-nowrap ${tab===t?"bg-blue-600 text-white":"bg-slate-100 text-slate-700"}`}>{t}</button>
            ))}
          </div>

          <main className="p-6 space-y-6">
            {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

            {tab === "overview" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {statCards.map(s => (
                    <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-500">{s.label}</p>
                          <p className="text-3xl font-bold text-slate-900 mt-1">{s.value}</p>
                        </div>
                        <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${s.color}`}><s.icon className="w-5 h-5" /></div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <h3 className="font-semibold text-slate-900 mb-4">Recent Donations</h3>
                    <div className="space-y-3">
                      {donations.slice(0,5).map(d => (
                        <div key={d.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                          <div>
                            <p className="text-sm font-medium text-slate-900">{d.item}</p>
                            <p className="text-xs text-slate-500">{d.donor} • {d.city}</p>
                          </div>
                          <span className="text-xs px-2 py-1 rounded-full bg-emerald-50 text-emerald-700">{d.status}</span>
                        </div>
                      ))}
                      {donations.length === 0 && <p className="text-sm text-slate-500">No donations yet.</p>}
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <h3 className="font-semibold text-slate-900 mb-4">Recent Requests</h3>
                    <div className="space-y-3">
                      {needs.slice(0,5).map(n => (
                        <div key={n.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                          <div>
                            <p className="text-sm font-medium text-slate-900">{n.item}</p>
                            <p className="text-xs text-slate-500">{n.organization} • {n.urgency}</p>
                          </div>
                          <span className="text-xs px-2 py-1 rounded-full bg-amber-50 text-amber-700">{n.status}</span>
                        </div>
                      ))}
                      {needs.length === 0 && <p className="text-sm text-slate-500">No requests yet.</p>}
                    </div>
                  </div>
                </div>
              </>
            )}

            {tab === "donations" && (
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-5 border-b border-slate-200"><h3 className="font-semibold text-slate-900">All Donations</h3></div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-slate-600"><tr>
                      <th className="text-left px-4 py-3 font-medium">Item</th><th className="text-left px-4 py-3 font-medium">Donor</th><th className="text-left px-4 py-3 font-medium">Qty</th><th className="text-left px-4 py-3 font-medium">City</th><th className="text-left px-4 py-3 font-medium">Status</th><th className="text-left px-4 py-3 font-medium">Action</th>
                    </tr></thead>
                    <tbody>
                      {donations.map(d => (
                        <tr key={d.id} className="border-t border-slate-100">
                          <td className="px-4 py-3 text-slate-900">{d.item}</td>
                          <td className="px-4 py-3 text-slate-600">{d.donor}</td>
                          <td className="px-4 py-3 text-slate-600">{d.quantity} {d.unit}</td>
                          <td className="px-4 py-3 text-slate-600">{d.city}</td>
                          <td className="px-4 py-3"><span className="text-xs px-2 py-1 rounded-full bg-emerald-50 text-emerald-700">{d.status}</span></td>
                          <td className="px-4 py-3"><button onClick={() => deleteDonation(d.id)} className="text-red-600 hover:underline text-xs">Delete</button></td>
                        </tr>
                      ))}
                      {donations.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No donations found.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "needs" && (
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-5 border-b border-slate-200"><h3 className="font-semibold text-slate-900">All Requests</h3></div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-slate-600"><tr>
                      <th className="text-left px-4 py-3 font-medium">Item</th><th className="text-left px-4 py-3 font-medium">Organization</th><th className="text-left px-4 py-3 font-medium">Qty</th><th className="text-left px-4 py-3 font-medium">Urgency</th><th className="text-left px-4 py-3 font-medium">Status</th><th className="text-left px-4 py-3 font-medium">Action</th>
                    </tr></thead>
                    <tbody>
                      {needs.map(n => (
                        <tr key={n.id} className="border-t border-slate-100">
                          <td className="px-4 py-3 text-slate-900">{n.item}</td>
                          <td className="px-4 py-3 text-slate-600">{n.organization}</td>
                          <td className="px-4 py-3 text-slate-600">{n.quantity} {n.unit}</td>
                          <td className="px-4 py-3 text-slate-600">{n.urgency}</td>
                          <td className="px-4 py-3"><span className="text-xs px-2 py-1 rounded-full bg-amber-50 text-amber-700">{n.status}</span></td>
                          <td className="px-4 py-3"><button onClick={() => deleteNeed(n.id)} className="text-red-600 hover:underline text-xs">Delete</button></td>
                        </tr>
                      ))}
                      {needs.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No requests found.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "matches" && (
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-5 border-b border-slate-200"><h3 className="font-semibold text-slate-900">Donation Matches</h3></div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-slate-600"><tr>
                      <th className="text-left px-4 py-3 font-medium">Match ID</th><th className="text-left px-4 py-3 font-medium">Score</th><th className="text-left px-4 py-3 font-medium">Status</th><th className="text-left px-4 py-3 font-medium">Reason</th><th className="text-left px-4 py-3 font-medium">Action</th>
                    </tr></thead>
                    <tbody>
                      {matches.map(m => (
                        <tr key={m.id} className="border-t border-slate-100">
                          <td className="px-4 py-3 text-slate-900 font-mono text-xs">{m.id}</td>
                          <td className="px-4 py-3 text-slate-600">{m.score}%</td>
                          <td className="px-4 py-3"><span className="text-xs px-2 py-1 rounded-full bg-blue-50 text-blue-700">{m.status}</span></td>
                          <td className="px-4 py-3 text-slate-600 max-w-xs truncate">{m.reason}</td>
                          <td className="px-4 py-3">
                            <select value={m.status} onChange={e => updateMatch(m.id, e.target.value)} className="text-xs border border-slate-300 rounded px-2 py-1 bg-white">
                              {["Suggested","Accepted","In Transit","Completed","Declined"].map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </td>
                        </tr>
                      ))}
                      {matches.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No matches found.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

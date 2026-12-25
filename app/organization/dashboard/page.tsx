"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, LogOut, Plus, Package, X, AlertCircle, Sparkles } from "lucide-react";

const CATEGORIES = ["Food", "Clothing", "Medicine", "Education", "Shelter", "Other"];
const UNITS = ["items", "kg", "meals", "boxes", "bags", "liters"];
const URGENCY = ["Low", "Normal", "High", "Critical"];

export default function OrganizationDashboard() {
  const [user, setUser] = useState<any>(null);
  const [needs, setNeeds] = useState<any[]>([]);
  const [donations, setDonations] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState({ item: "", category: "Food", quantity: 1, unit: "items", city: "Karachi", area: "", urgency: "Normal", neededBy: "", notes: "" });

  async function load(userData?: any) {
    const u = userData || user;
    const [nRes, dRes, mRes] = await Promise.all([fetch("/api/needs"), fetch("/api/donations"), fetch("/api/matches")]);
    const n = await nRes.json(); const d = await dRes.json(); const m = await mRes.json();
    const all = n.needs || [];
    const mine = u ? all.filter((x: any) => x.orgId === u.id) : all;
    setNeeds(mine.length > 0 ? mine : all);
    setDonations(d.donations || []);
    setMatches(m.matches || []);
  }

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        const data = await res.json();
        if (!data.user) { window.location.href = "/signin"; return; }
        setUser(data.user);
        setForm(f => ({ ...f, city: data.user.city || "Karachi", area: data.user.area || "" }));
        await load(data.user);
      } finally { setLoading(false); }
    })();
  }, []);

  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); window.location.href = "/"; }

  async function createNeed(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true); setMsg(null);
    try {
      const res = await fetch("/api/needs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, organization: user.name, orgId: user.id, quantity: Number(form.quantity) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create request");
      setMsg("Welfare request created successfully.");
      setShowForm(false);
      setForm({ item: "", category: "Food", quantity: 1, unit: "items", city: user.city || "Karachi", area: user.area || "", urgency: "Normal", neededBy: "", notes: "" });
      await load();
    } catch (err: any) { setMsg(err.message); }
    finally { setSaving(false); }
  }

  async function deleteNeed(id: string) {
    if (!confirm("Delete this request?")) return;
    await fetch(`/api/needs?id=${id}`, { method: "DELETE" });
    setNeeds(prev => prev.filter(n => n.id !== id));
  }

  async function findMatchesForNeed(need: any) {
    setMsg("Finding matching donations...");
    try {
      // Use the match endpoint by sending a synthetic "donation-like" query? Easier: match each donation against this need.
      // We'll pick donations and call /api/match per donation, then filter matches for this need.
      const candidates = donations.filter((d:any) => d.status === "Available");
      let found: any[] = [];
      for (const donation of candidates.slice(0, 8)) {
        const res = await fetch("/api/match", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ donation, needs: [need] }) });
        const data = await res.json();
        const ms = (data.result?.matches || []).filter((m:any) => m.needId === need.id).map((m:any) => ({
          id: `M-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,
          donationId: donation.id,
          needId: need.id,
          score: m.score || 70,
          reason: m.reason || "Matched by category/location",
          status: "Suggested"
        }));
        found = found.concat(ms);
      }
      // fallback rule-based if no API key / no results
      if (found.length === 0) {
        found = candidates.filter((d:any) => d.category === need.category).map((d:any) => ({
          id: `M-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,
          donationId: d.id,
          needId: need.id,
          score: (d.city === need.city ? 80 : 60) + (d.category === need.category ? 15 : 0),
          reason: `Category match${d.city===need.city ? ", same city" : ""}`,
          status: "Suggested"
        }));
      }
      if (found.length > 0) {
        await fetch("/api/matches", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ matches: found }) });
        setMsg(`Found ${found.length} match(es).`);
        await load();
      } else {
        setMsg("No matching donations found yet.");
      }
    } catch (e:any) {
      setMsg(e.message || "Matching failed");
    }
  }

  if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-600">Loading...</div>;
  if (!user) return null;

  const mine = needs.filter((n:any) => n.orgId === user.id);
  const list = mine.length ? mine : needs;
  const myMatches = matches.filter((m:any) => list.some((n:any) => n.id === m.needId));

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center"><Heart className="w-5 h-5 text-white" /></div>
          <span className="text-lg font-bold text-slate-900">KhidmatLink</span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-medium text-slate-900">{user.name}</div>
            <div className="text-xs text-slate-500">Organization</div>
          </div>
          <button onClick={logout} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 text-sm hover:bg-slate-50"><LogOut className="w-4 h-4" /> Logout</button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Organization Dashboard</h1>
            <p className="text-slate-600 mt-1">Post welfare needs and connect with donors.</p>
            <div className="mt-3 inline-flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg">
              <AlertCircle className="w-4 h-4" /> Verification: Pending admin review
            </div>
          </div>
          <button onClick={() => setShowForm(true)} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700">
            <Plus className="w-4 h-4" /> Add Request
          </button>
        </div>

        {msg && <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">{msg}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5"><p className="text-sm text-slate-500">My Requests</p><p className="text-3xl font-bold text-slate-900 mt-1">{list.length}</p></div>
          <div className="bg-white border border-slate-200 rounded-xl p-5"><p className="text-sm text-slate-500">Open</p><p className="text-3xl font-bold text-amber-600 mt-1">{list.filter((n:any)=>n.status==="Open").length}</p></div>
          <div className="bg-white border border-slate-200 rounded-xl p-5"><p className="text-sm text-slate-500">Matches</p><p className="text-3xl font-bold text-emerald-600 mt-1">{myMatches.length}</p></div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Welfare Requests</h2>
          {list.length === 0 ? (
            <div className="text-center py-10 text-slate-500">
              <Package className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <p>No requests yet. Post a welfare need to get matched with donors.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {list.map((n:any) => (
                <div key={n.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg border border-slate-200">
                  <div>
                    <p className="font-medium text-slate-900">{n.item} <span className="text-slate-400 font-normal">• {n.category}</span></p>
                    <p className="text-sm text-slate-500">{n.quantity} {n.unit} • {n.urgency} • {n.area}, {n.city}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${n.status==="Open"?"bg-amber-50 text-amber-700":"bg-emerald-50 text-emerald-700"}`}>{n.status}</span>
                    <button onClick={() => findMatchesForNeed(n)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 text-xs font-medium hover:bg-amber-100"><Sparkles className="w-3.5 h-3.5" /> Find Matches</button>
                    <button onClick={() => deleteNeed(n.id)} className="px-3 py-1.5 rounded-lg text-red-600 text-xs hover:bg-red-50">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Recent Matches</h2>
          {myMatches.length === 0 ? <p className="text-sm text-slate-500">No matches yet. Click "Find Matches" on a request.</p> : (
            <div className="space-y-3">
              {myMatches.slice(0,8).map((m:any) => {
                const need = needs.find((n:any)=>n.id===m.needId);
                const don = donations.find((d:any)=>d.id===m.donationId);
                return (
                  <div key={m.id} className="p-4 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{don?.item || m.donationId} → {need?.item || m.needId}</p>
                      <p className="text-xs text-slate-500">{m.reason}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-blue-700">{m.score}%</span>
                      <span className="text-xs px-2 py-1 rounded-full bg-blue-50 text-blue-700">{m.status}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {showForm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-slate-900">Add Welfare Request</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-lg hover:bg-slate-100"><X className="w-5 h-5 text-slate-500" /></button>
            </div>
            <form onSubmit={createNeed} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Item / Need</label>
                <input value={form.item} onChange={e=>setForm({...form, item:e.target.value})} required className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="e.g. Rice bags" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <select value={form.category} onChange={e=>setForm({...form, category:e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white">
                    {CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Urgency</label>
                  <select value={form.urgency} onChange={e=>setForm({...form, urgency:e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white">
                    {URGENCY.map(u=><option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
                  <input type="number" min={1} value={form.quantity} onChange={e=>setForm({...form, quantity:Number(e.target.value)})} required className="w-full px-4 py-2.5 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Unit</label>
                  <select value={form.unit} onChange={e=>setForm({...form, unit:e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white">
                    {UNITS.map(u=><option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
                  <input value={form.city} onChange={e=>setForm({...form, city:e.target.value})} required className="w-full px-4 py-2.5 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Area</label>
                  <input value={form.area} onChange={e=>setForm({...form, area:e.target.value})} required className="w-full px-4 py-2.5 rounded-lg border border-slate-300" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Needed by</label>
                <input type="date" value={form.neededBy} onChange={e=>setForm({...form, neededBy:e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
                <textarea value={form.notes} onChange={e=>setForm({...form, notes:e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-slate-300" rows={3} />
              </div>
              <button type="submit" disabled={saving} className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-60">{saving ? "Saving..." : "Create Request"}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

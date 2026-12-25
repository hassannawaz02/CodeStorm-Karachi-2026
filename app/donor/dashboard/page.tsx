"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Gift, LogOut, Plus, Package, X, Sparkles } from "lucide-react";

const CATEGORIES = ["Food", "Clothing", "Medicine", "Education", "Shelter", "Other"];
const UNITS = ["items", "kg", "meals", "boxes", "bags", "liters"];

export default function DonorDashboard() {
  const [user, setUser] = useState<any>(null);
  const [donations, setDonations] = useState<any[]>([]);
  const [needs, setNeeds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState({ item: "", category: "Food", quantity: 1, unit: "items", city: "Karachi", area: "", availableUntil: "", notes: "" });

  async function load(userData?: any) {
    const u = userData || user;
    const [dRes, nRes] = await Promise.all([fetch("/api/donations"), fetch("/api/needs")]);
    const d = await dRes.json();
    const n = await nRes.json();
    const all = d.donations || [];
    const mine = u ? all.filter((x: any) => x.donorId === u.id) : all;
    setDonations(mine.length > 0 ? mine : all);
    setNeeds(n.needs || []);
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

  async function createDonation(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true); setMsg(null);
    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, donor: user.name, donorId: user.id, quantity: Number(form.quantity) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create donation");
      setMsg("Donation added successfully.");
      setShowForm(false);
      setForm({ item: "", category: "Food", quantity: 1, unit: "items", city: user.city || "Karachi", area: user.area || "", availableUntil: "", notes: "" });
      await load();
    } catch (err: any) { setMsg(err.message); }
    finally { setSaving(false); }
  }

  async function deleteDonation(id: string) {
    if (!confirm("Delete this donation?")) return;
    await fetch(`/api/donations?id=${id}`, { method: "DELETE" });
    setDonations(prev => prev.filter(d => d.id !== id));
  }

  async function findMatches(donation: any) {
    setMsg("Finding matches...");
    try {
      const res = await fetch("/api/match", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ donation, needs }) });
      const data = await res.json();
      let matches = (data.result?.matches || []).map((m: any) => ({
        id: `M-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,
        donationId: donation.id,
        needId: m.needId,
        score: m.score || 70,
        reason: m.reason || "Matched by category/location",
        status: "Suggested"
      }));
      // Fallback rule-based matching when AI is unavailable
      if (matches.length === 0) {
        matches = needs.filter((n:any) => n.status === "Open" && n.category === donation.category).map((n:any) => ({
          id: `M-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,
          donationId: donation.id,
          needId: n.id,
          score: (n.city === donation.city ? 80 : 60) + (n.urgency === "Critical" ? 15 : n.urgency === "High" ? 10 : 0),
          reason: `Category match${n.city===donation.city ? ", same city" : ""}${n.urgency==="High"||n.urgency==="Critical" ? ", urgent need" : ""}`,
          status: "Suggested"
        }));
      }
      if (matches.length > 0) {
        await fetch("/api/matches", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ matches }) });
        setMsg(`Found ${matches.length} match(es) and saved them.`);
      } else {
        setMsg("No strong matches found yet. Try adding more requests.");
      }
    } catch (e: any) {
      setMsg(e.message || "Matching failed");
    }
  }

  if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-600">Loading...</div>;
  if (!user) return null;

  const mine = donations.filter((d:any) => d.donorId === user.id);
  const list = mine.length ? mine : donations;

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
            <div className="text-xs text-slate-500">Donor</div>
          </div>
          <button onClick={logout} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 text-sm hover:bg-slate-50"><LogOut className="w-4 h-4" /> Logout</button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Donor Dashboard</h1>
            <p className="text-slate-600 mt-1">Manage your donations and match them with real needs.</p>
          </div>
          <button onClick={() => setShowForm(true)} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700">
            <Plus className="w-4 h-4" /> Add Donation
          </button>
        </div>

        {msg && <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">{msg}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5"><p className="text-sm text-slate-500">My Donations</p><p className="text-3xl font-bold text-slate-900 mt-1">{list.length}</p></div>
          <div className="bg-white border border-slate-200 rounded-xl p-5"><p className="text-sm text-slate-500">Available</p><p className="text-3xl font-bold text-emerald-600 mt-1">{list.filter((d:any)=>d.status==="Available").length}</p></div>
          <div className="bg-white border border-slate-200 rounded-xl p-5"><p className="text-sm text-slate-500">Open Needs Nearby</p><p className="text-3xl font-bold text-amber-600 mt-1">{needs.filter((n:any)=>n.status==="Open").length}</p></div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Your Donations</h2>
          {list.length === 0 ? (
            <div className="text-center py-10 text-slate-500">
              <Package className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <p>No donations yet. Create your first donation listing.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {list.map((d:any) => (
                <div key={d.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center"><Gift className="w-5 h-5 text-blue-700" /></div>
                    <div>
                      <p className="font-medium text-slate-900">{d.item} <span className="text-slate-400 font-normal">• {d.category}</span></p>
                      <p className="text-sm text-slate-500">{d.quantity} {d.unit} • {d.area}, {d.city}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">{d.status}</span>
                    <button onClick={() => findMatches(d)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 text-xs font-medium hover:bg-amber-100"><Sparkles className="w-3.5 h-3.5" /> Match</button>
                    <button onClick={() => deleteDonation(d.id)} className="px-3 py-1.5 rounded-lg text-red-600 text-xs hover:bg-red-50">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {showForm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-slate-900">Add Donation</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-lg hover:bg-slate-100"><X className="w-5 h-5 text-slate-500" /></button>
            </div>
            <form onSubmit={createDonation} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Item name</label>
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
                  <label className="block text-sm font-medium text-slate-700 mb-1">Unit</label>
                  <select value={form.unit} onChange={e=>setForm({...form, unit:e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white">
                    {UNITS.map(u=><option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
                  <input type="number" min={1} value={form.quantity} onChange={e=>setForm({...form, quantity:Number(e.target.value)})} required className="w-full px-4 py-2.5 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Available until</label>
                  <input type="date" value={form.availableUntil} onChange={e=>setForm({...form, availableUntil:e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-slate-300" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
                  <input value={form.city} onChange={e=>setForm({...form, city:e.target.value})} required className="w-full px-4 py-2.5 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Area</label>
                  <input value={form.area} onChange={e=>setForm({...form, area:e.target.value})} required className="w-full px-4 py-2.5 rounded-lg border border-slate-300" placeholder="e.g. Gulshan" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notes (optional)</label>
                <textarea value={form.notes} onChange={e=>setForm({...form, notes:e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-slate-300" rows={3} placeholder="Any details..." />
              </div>
              <button type="submit" disabled={saving} className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-60">{saving ? "Saving..." : "Create Donation"}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

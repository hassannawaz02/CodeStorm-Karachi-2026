"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, LogOut, Search, Clock, CheckCircle2, MapPin, Calendar, HandHeart } from "lucide-react";

export default function VolunteerDashboard() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [needs, setNeeds] = useState<any[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  async function load(u: any) {
    const [oRes, aRes, nRes] = await Promise.all([
      fetch("/api/opportunities").then(r=>r.json()).catch(()=>({opportunities:[]})),
      fetch("/api/applications").then(r=>r.json()).catch(()=>({applications:[]})),
      fetch("/api/needs").then(r=>r.json()).catch(()=>({needs:[]})),
    ]);
    setOpportunities(oRes.opportunities || []);
    setApplications((aRes.applications || []).filter((a:any)=>a.volunteerId === u.id));
    setNeeds((nRes.needs || []).filter((n:any)=>n.status === "Open"));
  }

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        const data = await res.json();
        if (!data.user) { window.location.href = "/signin"; return; }
        setUser(data.user);
        await load(data.user);
      } finally { setLoading(false); }
    })();
  }, []);

  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); window.location.href = "/"; }

  async function apply(opportunityId: string) {
    if (!user) return;
    setMsg(null);
    const res = await fetch("/api/applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ volunteerId: user.id, opportunityId }) });
    const data = await res.json();
    if (!res.ok) { setMsg(data.error || "Failed to apply"); return; }
    setMsg("Application submitted!");
    await load(user);
  }

  if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-600">Loading...</div>;
  if (!user) return null;

  const appliedIds = new Set(applications.map((a:any)=>a.opportunityId));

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
            <div className="text-xs text-slate-500">Volunteer</div>
          </div>
          <button onClick={logout} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 text-sm hover:bg-slate-50"><LogOut className="w-4 h-4" /> Logout</button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h1 className="text-2xl font-bold text-slate-900">Volunteer Dashboard</h1>
          <p className="text-slate-600 mt-1">Welcome, {user.name}. Discover opportunities and help your community.</p>
        </div>

        {msg && <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">{msg}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5"><div className="flex items-center gap-3 mb-2"><div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center"><Search className="w-5 h-5 text-blue-700" /></div><p className="text-sm text-slate-500">Open Opportunities</p></div><p className="text-2xl font-bold text-slate-900">{opportunities.length}</p></div>
          <div className="bg-white border border-slate-200 rounded-xl p-5"><div className="flex items-center gap-3 mb-2"><div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center"><Clock className="w-5 h-5 text-amber-700" /></div><p className="text-sm text-slate-500">My Applications</p></div><p className="text-2xl font-bold text-slate-900">{applications.length}</p></div>
          <div className="bg-white border border-slate-200 rounded-xl p-5"><div className="flex items-center gap-3 mb-2"><div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center"><CheckCircle2 className="w-5 h-5 text-emerald-700" /></div><p className="text-sm text-slate-500">Open Community Needs</p></div><p className="text-2xl font-bold text-slate-900">{needs.length}</p></div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Volunteer Opportunities</h2>
          {opportunities.length === 0 ? (
            <div className="text-center py-10 text-slate-500">
              <HandHeart className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <p className="font-medium text-slate-700">No opportunities posted yet.</p>
              <p className="text-sm mt-1">When organizations post volunteer tasks, they will appear here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {opportunities.map((o:any) => (
                <div key={o.id} className="p-4 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-900">{o.title}</p>
                    <p className="text-sm text-slate-500 mt-1">{o.description || "Community support opportunity"}</p>
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500">
                      {o.location && <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{o.location}</span>}
                      {o.date && <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{o.date}</span>}
                      <span>{o.requiredVolunteers} volunteers needed</span>
                    </div>
                  </div>
                  <button disabled={appliedIds.has(o.id)} onClick={() => apply(o.id)} className={`px-4 py-2 rounded-lg text-sm font-medium ${appliedIds.has(o.id) ? "bg-slate-100 text-slate-500" : "bg-blue-600 text-white hover:bg-blue-700"}`}>
                    {appliedIds.has(o.id) ? "Applied" : "Apply"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Community Needs You Can Support</h2>
          {needs.length === 0 ? <p className="text-sm text-slate-500">No open needs right now.</p> : (
            <div className="grid sm:grid-cols-2 gap-3">
              {needs.slice(0,6).map((n:any) => (
                <div key={n.id} className="p-4 rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-slate-900">{n.item}</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${n.urgency==="Critical"||n.urgency==="High"?"bg-red-50 text-red-700":"bg-amber-50 text-amber-700"}`}>{n.urgency}</span>
                  </div>
                  <p className="text-sm text-slate-500 mt-1">{n.quantity} {n.unit} • {n.area}, {n.city}</p>
                  <p className="text-xs text-slate-400 mt-1">{n.organization}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

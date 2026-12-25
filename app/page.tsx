"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Users, Leaf, Search, Utensils, HandHeart, Menu, X, MapPin, ArrowRight, ShieldCheck, Clock, CheckCircle2 } from "lucide-react";

export default function Home() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">KhidmatLink</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#how-it-works" className="hover:text-blue-700 transition-colors">How It Works</a>
            <a href="#community" className="hover:text-blue-700 transition-colors">Community</a>
            <Link href="/signin" className="hover:text-blue-700 transition-colors">Sign In</Link>
            <Link href="/signup" className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors">Join Khidmat</Link>
          </nav>

          <button className="md:hidden p-2 rounded-lg border border-slate-200" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
        {open && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
            <a href="#how-it-works" onClick={() => setOpen(false)} className="block py-2 text-slate-700">How It Works</a>
            <a href="#community" onClick={() => setOpen(false)} className="block py-2 text-slate-700">Community</a>
            <Link href="/signin" className="block py-2 text-slate-700">Sign In</Link>
            <Link href="/signup" className="block py-2 text-blue-700 font-semibold">Join Khidmat</Link>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-sm text-blue-700 bg-blue-100 px-3 py-1 rounded-full mb-6">
              <MapPin className="w-4 h-4" />
              <span>Karachi, Pakistan</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-tight">
              A community that <span className="text-blue-700">looks out for you.</span>
            </h1>
            <p className="mt-6 text-lg text-slate-600 leading-relaxed max-w-xl">
              Find the support you need, share what you have, and connect with people who care. A stronger community starts with us.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/signup" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors shadow-sm">
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#community" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition-colors">
                Explore the Community
              </a>
            </div>
            <p className="mt-4 text-sm text-slate-500">No payment required to join.</p>
          </div>

          <div className="relative">
            <div className="rounded-2xl overflow-hidden shadow-xl border border-slate-200">
              <img
                src="https://images.unsplash.com/photo-1593113598332-cd288d649433?q=80&w=1200&auto=format&fit=crop"
                alt="Volunteers organizing food donations for community support"
                className="w-full h-[420px] object-cover"
              />
            </div>
            <div className="absolute -bottom-5 -left-5 bg-white rounded-xl shadow-lg border border-slate-200 p-4 hidden sm:flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Trusted community support</p>
                <p className="text-xs text-slate-500">Connect donors, volunteers & NGOs</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How you can help */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-blue-700 font-semibold text-sm mb-2">How you can help</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">How you can make a difference.</h2>
            <p className="mt-4 text-slate-600">Choose how you want to contribute to your community.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: HandHeart, title: "Zakat & Sadaqah", desc: "Connect donations with reviewed community needs." },
              { icon: Utensils, title: "Food Rescue", desc: "Share safe surplus meals before they go to waste." },
              { icon: Leaf, title: "Reuse & Donate", desc: "Give clothes, equipment and useful items a second life." },
              { icon: Users, title: "Volunteer", desc: "Share your skills and time to support people in need." },
            ].map((c) => (
              <div key={c.title} className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-md hover:border-blue-200 transition-all">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                  <c.icon className="w-6 h-6 text-blue-700" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{c.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-blue-700 font-semibold text-sm mb-2">Simple process</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">How it works</h2>
            <p className="mt-4 text-slate-600">Three simple steps to start making an impact.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Join the Community", desc: "Create your volunteer, donor, or organization profile.", icon: Users },
              { step: "02", title: "Find a Match", desc: "Discover relevant welfare needs and opportunities near you.", icon: Search },
              { step: "03", title: "Make an Impact", desc: "Contribute resources, skills, or time to support people in need.", icon: Heart },
            ].map((s) => (
              <div key={s.step} className="bg-white rounded-2xl p-8 border border-slate-200">
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center">
                    <s.icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-3xl font-bold text-blue-100">{s.step}</span>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">{s.title}</h3>
                <p className="text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community / Features */}
      <section id="community" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-blue-700 font-semibold text-sm mb-2">Built for trust</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-6">A platform your community can rely on.</h2>
            <p className="text-slate-600 mb-8 leading-relaxed">
              KhidmatLink brings donors, volunteers, and welfare organizations together in one place — with clear workflows and transparent coordination.
            </p>
            <div className="space-y-4">
              {[
                { icon: ShieldCheck, title: "Verified welfare organizations", desc: "Organizations are reviewed before publishing public requests." },
                { icon: Clock, title: "Smart donation matching", desc: "Match surplus donations with real needs by category and location." },
                { icon: Users, title: "Volunteer skill matching", desc: "Connect volunteers to opportunities that fit their skills and time." },
                { icon: CheckCircle2, title: "Transparent tracking", desc: "Track requests, allocations, and progress in one place." },
              ].map((f) => (
                <div key={f.title} className="flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                    <f.icon className="w-5 h-5 text-blue-700" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{f.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl overflow-hidden shadow-lg border border-slate-200">
            <img
              src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=1200&auto=format&fit=crop"
              alt="Community volunteers helping with donations"
              className="w-full h-[480px] object-cover"
            />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-blue-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Together, We Can Make a Difference.</h2>
          <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
            Join KhidmatLink today and be part of a community that cares.
          </p>
          <Link href="/signup" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-blue-700 font-semibold hover:bg-blue-50 transition-colors">
            Join KhidmatLink <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center">
                  <Heart className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white">KhidmatLink</span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Connecting skills, sharing resources, and changing lives across Karachi.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#how-it-works" className="hover:text-white">How It Works</a></li>
                <li><a href="#community" className="hover:text-white">Community</a></li>
                <li><Link href="/signup" className="hover:text-white">Join Khidmat</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Account</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/signin" className="hover:text-white">Sign In</Link></li>
                <li><Link href="/signup" className="hover:text-white">Create Account</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>Karachi, Pakistan</li>
                <li>contact@khidmatlink.pk</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-10 pt-6 text-sm text-slate-500 flex flex-col sm:flex-row justify-between gap-2">
            <p>© 2026 KhidmatLink. All rights reserved.</p>
            <p>Built for community welfare.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

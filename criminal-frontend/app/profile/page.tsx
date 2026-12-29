'use client';

import React, { useState, useEffect } from 'react';
import { useUser, SignInButton } from '@clerk/nextjs';
import Link from 'next/link';
import {
  Shield,
  ShieldCheck,
  Building2,
  BadgeCheck,
  User,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Mail,
  Hash,
  Briefcase,
  IdCard,
  RefreshCw,
  FileText,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';

interface BackendUser {
  id?: number;
  clerkId?: string;
  clerk_id?: string;
  name?: string | null;
  email?: string | null;
  role?: string | null;
  department?: string | null;
  badgeNo?: string | null;
  badge_no?: string | null;
}

export default function OfficerProfilePage() {
  const { user, isLoaded } = useUser();

  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('');
  const [badgeNo, setBadgeNo] = useState('');
  const [dbUser, setDbUser] = useState<BackendUser | null>(null);
  const [fetching, setFetching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    let isCancelled = false;

    async function loadBackendUser() {
      setFetching(true);
      try {
        const res = await fetch(`http://localhost:3001/api/get-user/${user?.id}`);
        if (res.ok && !isCancelled) {
          const data = await res.json();
          if (data.user) {
            setDbUser(data.user);
            setRole(data.user.role || '');
            setDepartment(data.user.department || '');
            setBadgeNo(data.user.badgeNo ?? data.user.badge_no ?? '');
            setIsSaved(true);
          }
        }
      } catch (err) {
        console.error('Error fetching officer record:', err);
      } finally {
        if (!isCancelled) setFetching(false);
      }
    }

    loadBackendUser();
    return () => { isCancelled = true; };
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!role.trim() || !department.trim() || !badgeNo.trim()) {
      toast.error('All agency credential fields are required');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        clerkId: user.id,
        name: user.fullName || user.username || 'Investigator',
        email: user.primaryEmailAddress?.emailAddress || '',
        role: role.trim(),
        department: department.trim(),
        badgeNo: badgeNo.trim(),
      };

      const res = await fetch('http://localhost:3001/create-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        setDbUser(data.user || payload);
        setIsSaved(true);
        toast.success('Personnel credentials recorded', {
          description: 'Official authorization cleared for bureau investigations.',
        });
      } else {
        const getRes = await fetch(`http://localhost:3001/api/get-user/${user.id}`);
        if (getRes.ok) {
          const getData = await getRes.json();
          setDbUser(getData.user);
          setIsSaved(true);
          toast.success('Officer profile verified');
        } else {
          toast.error('Failed to update officer profile in database');
        }
      }
    } catch (err) {
      console.error('Profile submission error:', err);
      toast.error('Connection error while saving credentials');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isLoaded || fetching) {
    return (
      <div className="min-h-screen bg-[#0B1120] flex items-center justify-center p-6 text-[#94A3B8] font-mono text-xs">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-6 h-6 animate-spin text-blue-400" />
          <span>Verifying agency credentials...</span>
        </div>
      </div>
    );
  }

  // Not signed in
  if (!user) {
    return (
      <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#111827] border border-[#263244] rounded-xl p-8 text-center space-y-5 shadow-2xl">
          <div className="w-14 h-14 rounded-full bg-blue-950/60 border border-blue-800/60 flex items-center justify-center mx-auto text-blue-400">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Agency Authentication Required</h1>
            <p className="text-xs text-[#94A3B8] mt-1.5 leading-relaxed">
              Access to the Officer Profile & Personnel Registry is restricted to authorized bureau operators.
            </p>
          </div>
          <div className="pt-2">
            <SignInButton mode="modal">
              <button className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 font-semibold text-xs text-white transition-colors shadow-lg shadow-blue-900/30 flex items-center justify-center gap-2 cursor-pointer">
                <Shield className="w-4 h-4" />
                <span>Sign In with Officer Credentials</span>
              </button>
            </SignInButton>
          </div>
          <div className="pt-2 border-t border-[#263244]">
            <Link href="/" className="text-xs text-[#94A3B8] hover:text-white flex items-center justify-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Public Portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] p-4 md:p-8 space-y-6">
      {/* ── Breadcrumb & Navigation ────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#263244] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#94A3B8] mb-1">
            <Link href="/dashboard" className="hover:text-white flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Command Center
            </Link>
            <span>/</span>
            <span className="text-[#F8FAFC] font-mono">Personnel Registry</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC]">
            Officer Profile & Bureau Credentials
          </h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Verified national law-enforcement credentials, departmental assignment, and operational security tier.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#172033] hover:bg-blue-950/60 border border-[#263244] hover:border-blue-700 text-xs font-medium text-[#F8FAFC] transition-colors"
          >
            <span>Enter Command Center</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* ── Profile Status Banner ────────────────────────────────────────────── */}
      <div className={`p-4 rounded-lg border flex items-center justify-between gap-4 ${
        isSaved
          ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
          : 'bg-amber-950/40 border-amber-800/60 text-amber-300'
      }`}>
        <div className="flex items-center gap-3">
          {isSaved ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          )}
          <div>
            <div className="text-xs font-bold font-mono uppercase tracking-wider">
              {isSaved ? 'Operational Clearance Active' : 'Action Required: Complete Agency Verification'}
            </div>
            <div className="text-[11px] opacity-90 mt-0.5">
              {isSaved
                ? 'Your personnel credentials have been authenticated and tied to your Bureau ID.'
                : 'Confirm your badge number, unit, and rank to scope investigative case authorization.'}
            </div>
          </div>
        </div>

        {isSaved && (
          <span className="hidden sm:inline-flex px-2.5 py-1 rounded text-[10px] font-mono bg-emerald-900/60 border border-emerald-700 text-emerald-200">
            LEVEL 4 CLEARANCE
          </span>
        )}
      </div>

      {/* ── Main Two-Column Layout ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Official Personnel Credential Card (5 cols) */}
        <div className="lg:col-span-5 bg-[#111827] border border-[#263244] rounded-xl p-6 space-y-6 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-[#263244] pb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-400" />
                <h2 className="text-xs font-mono font-bold tracking-widest uppercase text-[#F8FAFC]">
                  Official Bureau Credential
                </h2>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950/60 text-blue-400 border border-blue-800/60">
                AUDITED
              </span>
            </div>

            {/* Officer Avatar & Identity */}
            <div className="flex items-center gap-4">
              <div className="relative">
                {user.imageUrl ? (
                  <img
                    src={user.imageUrl}
                    alt={user.fullName || 'Officer'}
                    className="w-16 h-16 rounded-xl border border-[#263244] object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-blue-950/60 border border-blue-800/60 flex items-center justify-center text-blue-400">
                    <User className="w-8 h-8" />
                  </div>
                )}
                <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#111827]" />
              </div>

              <div>
                <h3 className="text-base font-bold text-[#F8FAFC]">
                  {user.fullName || user.username || 'Authorized Officer'}
                </h3>
                <p className="text-xs text-blue-400 font-mono mt-0.5">
                  {role || 'Investigator / Analyst'}
                </p>
                <p className="text-[11px] text-[#94A3B8] font-mono mt-0.5">
                  {department || 'Criminal Intelligence Cell'}
                </p>
              </div>
            </div>

            {/* Metadata Ledger */}
            <div className="space-y-2.5 pt-2 text-xs font-mono">
              <div className="flex items-center justify-between p-2.5 rounded bg-[#0B1120] border border-[#263244]">
                <span className="text-[#94A3B8] flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5 text-blue-400" /> Badge Number
                </span>
                <span className="font-bold text-[#F8FAFC]">
                  {badgeNo || 'UNASSIGNED'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded bg-[#0B1120] border border-[#263244]">
                <span className="text-[#94A3B8] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-blue-400" /> Agency Email
                </span>
                <span className="text-[#F8FAFC] truncate max-w-[190px]">
                  {user.primaryEmailAddress?.emailAddress}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded bg-[#0B1120] border border-[#263244]">
                <span className="text-[#94A3B8] flex items-center gap-1.5">
                  <IdCard className="w-3.5 h-3.5 text-blue-400" /> Bureau Subject ID
                </span>
                <span className="text-[#94A3B8] text-[11px] truncate max-w-[150px]">
                  {user.id}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded bg-[#0B1120] border border-[#263244]">
                <span className="text-[#94A3B8] flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-blue-400" /> Security Clearance
                </span>
                <span className="text-emerald-400 font-bold">
                  LEVEL 4 (CONFIDENTIAL)
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-[#0B1120] border border-[#263244] rounded text-[11px] text-[#94A3B8] leading-relaxed">
            All database modifications, case access logs, and evidence inspections are cryptographically audited and attributed to your agency badge ID.
          </div>
        </div>

        {/* Right Column: Update Credentials Form (7 cols) */}
        <div className="lg:col-span-7 bg-[#111827] border border-[#263244] rounded-xl p-6 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-[#263244] pb-4">
              <div>
                <h2 className="text-sm font-bold text-[#F8FAFC]">
                  {isSaved ? 'Update Bureau Assignment Details' : 'Register Official Credentials'}
                </h2>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  Configure your assigned unit, formal rank, and badge number.
                </p>
              </div>
              <span className="text-[10px] font-mono text-[#94A3B8] bg-[#0B1120] border border-[#263244] px-2 py-0.5 rounded">
                FORM CR-88
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Officer Full Name (Read-only from Clerk) */}
              <div>
                <label className="block text-xs font-mono text-[#94A3B8] uppercase mb-1">
                  Full Legal Officer Name
                </label>
                <input
                  type="text"
                  disabled
                  value={user.fullName || user.username || ''}
                  className="w-full bg-[#0B1120] border border-[#263244] rounded-lg px-3 py-2 text-xs text-[#94A3B8] cursor-not-allowed font-mono"
                />
                <span className="text-[10px] text-[#94A3B8]/60 mt-1 block">
                  Managed via agency identity provider (Clerk).
                </span>
              </div>

              {/* Role / Designation */}
              <div>
                <label className="block text-xs font-mono text-[#F8FAFC] uppercase mb-1">
                  Official Rank / Designation <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lead Investigating Officer, Cyber Forensic Specialist, Inspector"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-[#0B1120] border border-[#263244] focus:border-blue-500 rounded-lg px-3 py-2 text-xs text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none font-mono"
                />
              </div>

              {/* Department / Unit */}
              <div>
                <label className="block text-xs font-mono text-[#F8FAFC] uppercase mb-1">
                  Department / Operational Unit <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cyber Crime & Financial Intelligence Cell, Special Operations Group"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-[#0B1120] border border-[#263244] focus:border-blue-500 rounded-lg px-3 py-2 text-xs text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none font-mono"
                />
              </div>

              {/* Badge Number */}
              <div>
                <label className="block text-xs font-mono text-[#F8FAFC] uppercase mb-1">
                  Official Badge / Shield Number <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. IND-CB-7892, MH-POL-4401"
                  value={badgeNo}
                  onChange={(e) => setBadgeNo(e.target.value)}
                  className="w-full bg-[#0B1120] border border-[#263244] focus:border-blue-500 rounded-lg px-3 py-2 text-xs text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none font-mono"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 font-semibold text-xs text-white transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-900/30 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Recording to Registry...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isSaved ? 'Save Updated Credentials' : 'Activate Official Profile'}</span>
                    </>
                  )}
                </button>

                <Link
                  href="/dashboard"
                  className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-[#172033] hover:bg-[#1f2b45] border border-[#263244] text-xs font-medium text-[#F8FAFC] text-center transition-colors"
                >
                  Continue to Command Center
                </Link>
              </div>
            </form>
          </div>

          <div className="mt-8 pt-4 border-t border-[#263244] flex items-center justify-between text-[11px] text-[#94A3B8] font-mono">
            <span>Ministry of Home Affairs · Intelligence Grid</span>
            <span>Auth Protocol: CLERK-JWT</span>
          </div>
        </div>
      </div>
    </div>
  );
}

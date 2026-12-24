import { useEffect, useRef, useState } from 'react'
import { BrowserRouter, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { jsPDF } from 'jspdf'
import {
  Activity, Bell, BrainCircuit, CalendarDays, ChevronDown, ChevronRight,
  CircleUserRound, ClipboardCheck, Download, FileText, FolderHeart,
  LayoutDashboard, LogOut, Menu, ShieldCheck, UploadCloud, X,
  Search, SlidersHorizontal, Calendar, Eye, RotateCcw, ZoomIn, ZoomOut,
  CheckCircle2, Clock3, LoaderCircle, AlertTriangle, UserCheck,
  BadgeCheck, Printer, ChevronLeft, Plus, MapPin, Stethoscope, Video,
  ListFilter, Camera, KeyRound, Pencil, LockKeyhole, HeartPulse
} from 'lucide-react'

const API_BASE = (import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

function isFlaggedPrediction(item) {
  const notumorProb = item?.probabilities?.notumor
  if (typeof notumorProb === 'number') {
    return 1 - notumorProb >= 0.5
  }
  return item?.predicted_class && item.predicted_class !== 'notumor'
}

function formatShortDate(iso) {
  if (!iso) return 'N/A'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

async function fetchImageAsDataUrl(url) {
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const blob = await res.blob()
    return await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

async function downloadLiveReportPdf(item, modelName) {
  const doc = new jsPDF()
  doc.setFillColor(7, 55, 47)
  doc.rect(0, 0, 210, 28, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.text('NeuroNex', 14, 18)
  doc.setFontSize(9)
  doc.text('Brain MRI Review Assistant', 145, 18)
  doc.setTextColor(30, 50, 45)
  doc.setFontSize(16)
  doc.text('MRI Analysis Report', 14, 40)
  doc.setFontSize(10)
  doc.text(`Scan ID: MRI_${String(item.id).padStart(5, '0')}`, 14, 50)
  doc.text(`File: ${item.filename}`, 14, 56)
  doc.text(`Predicted class: ${String(item.predicted_class || '').toUpperCase()}`, 14, 62)
  doc.text(`Confidence: ${((item.confidence || 0) * 100).toFixed(2)}%`, 14, 68)
  const flagged = isFlaggedPrediction(item)
  doc.text(`Status: ${flagged ? 'FLAGGED (Requires Review)' : 'NOT FLAGGED'}`, 14, 74)
  doc.text(`Model: ${modelName || 'cnn-v1'}  |  Summary source: ${item.summary_source || 'template'}`, 14, 80)
  doc.text(`Date: ${formatShortDate(item.created_at)}`, 14, 86)

  let y = 94
  // Embed BOTH Original MRI and Grad-CAM Flagged Spot side by side
  const [origDataUrl, heatDataUrl] = await Promise.all([
    fetchImageAsDataUrl(`${API_BASE}/history/${item.id}/image`),
    fetchImageAsDataUrl(`${API_BASE}/history/${item.id}/heatmap`),
  ])
  if (origDataUrl || heatDataUrl) {
    doc.setFontSize(10)
    if (origDataUrl) {
      doc.text('Original MRI', 14, y)
      const imgFmt = origDataUrl.startsWith('data:image/png') ? 'PNG' : 'JPEG'
      doc.addImage(origDataUrl, imgFmt, 14, y + 3, 58, 58)
    }
    if (heatDataUrl) {
      const hx = origDataUrl ? 80 : 14
      doc.text('Grad-CAM Flagged Spot', hx, y)
      doc.addImage(heatDataUrl, 'PNG', hx, y + 3, 58, 58)
    }
    doc.setFontSize(10)
    doc.text('Probabilities', 146, y + 8)
    doc.setFontSize(9)
    let py = y + 16
    Object.entries(item.probabilities || {}).forEach(([k, v]) => {
      doc.text(`${k}: ${(Number(v) * 100).toFixed(1)}%`, 146, py)
      py += 7
    })
    y += 70
  }

  doc.setFontSize(11)
  doc.text('AI Summary', 14, y)
  doc.setFontSize(9)
  const summaryLines = doc.splitTextToSize(item.summary || 'No summary available.', 182)
  doc.text(summaryLines, 14, y + 7)
  y += 10 + summaryLines.length * 4.2

  const nextSteps = item.explanation?.next_steps || []
  if (nextSteps.length > 0 && y < 255) {
    doc.setFontSize(11)
    doc.text('AI Recommended Next Steps', 14, y + 4)
    doc.setFontSize(9)
    let ny = y + 11
    nextSteps.forEach(step => {
      const lines = doc.splitTextToSize(`- ${step}`, 182)
      doc.text(lines, 14, ny)
      ny += lines.length * 4.2 + 1
    })
    y = ny
  }

  doc.setTextColor(180, 55, 55)
  doc.setFontSize(8)
  const disclaimer = 'Educational AI prototype (NeuroLensAI) — not a medical diagnosis. Always consult a qualified radiologist or physician.'
  doc.text(doc.splitTextToSize(disclaimer, 182), 14, Math.min(y + 8, 282))
  doc.save(`NeuroNex_MRI_${String(item.id).padStart(5, '0')}_Report.pdf`)
}

function getMajorityFinding(items) {
  const counts = {}
  const tumorCounts = {}
  items.forEach(item => {
    const cls = item.predicted_class || 'notumor'
    counts[cls] = (counts[cls] || 0) + 1
    if (cls !== 'notumor') tumorCounts[cls] = (tumorCounts[cls] || 0) + 1
  })
  const pool = Object.keys(tumorCounts).length > 0 ? tumorCounts : counts
  const entries = Object.entries(pool).sort((a, b) => b[1] - a[1])
  if (!entries.length) return { cls: 'notumor', count: 0, counts }
  return { cls: entries[0][0], count: entries[0][1], counts }
}

async function downloadFullTumorReportPdf(items, modelName, latestJudge, onProgress) {
  const doc = new jsPDF()
  const flaggedItems = items.filter(item => Boolean(item.flagged ?? isFlaggedPrediction(item)))
  const majority = getMajorityFinding(items)
  const refItem = flaggedItems.find(i => i.predicted_class === majority.cls) || items[0]
  const explanation = refItem?.explanation || {}

  // Page 1: Executive Summary, Class Distribution & AI Evaluation
  doc.setFillColor(7, 55, 47)
  doc.rect(0, 0, 210, 28, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(17)
  doc.text('NeuroNex — Full Multi-Slice Tumor Evaluation PDF', 14, 18)
  doc.setTextColor(30, 50, 45)
  doc.setFontSize(10)
  doc.text(`Total Slices Evaluated: ${items.length}  |  Flagged: ${flaggedItems.length}  |  Not Flagged: ${items.length - flaggedItems.length}`, 14, 40)
  doc.text(`Majority Finding: ${majority.cls.toUpperCase()} (${majority.count}/${items.length} slices)`, 14, 47)
  doc.text(`Active Model: ${modelName || 'cnn-v1'}`, 14, 54)
  doc.text(`Generated: ${new Date().toLocaleString('en-US')}`, 14, 61)

  let y = 70
  if (latestJudge) {
    doc.setFillColor(238, 247, 243)
    doc.rect(14, y - 4, 182, 22, 'F')
    doc.setFontSize(10)
    doc.setTextColor(22, 62, 53)
    doc.text(`AI Judge Audit (#${latestJudge.id}) — Verdict: ${latestJudge.verdict}`, 18, y + 2)
    doc.setFontSize(8.5)
    doc.text(
      `Golden Accuracy: ${(latestJudge.accuracy * 100).toFixed(2)}%  |  Tumor Recall: ${(latestJudge.tumor_recall * 100).toFixed(2)}%  |  Precision: ${(latestJudge.tumor_precision * 100).toFixed(2)}%  |  Missed: ${latestJudge.missed}  |  False Alerts: ${latestJudge.false_alerts}`,
      18,
      y + 9
    )
    const ev = latestJudge.metrics?.evaluator_model
    if (ev) {
      doc.text(
        `Independent Evaluator (${ev.model_name}): Acc ${(ev.accuracy * 100).toFixed(1)}%, Recall ${(ev.tumor_recall * 100).toFixed(1)}%  |  Flag Agreement: ${((latestJudge.metrics?.flag_agreement_rate || 0) * 100).toFixed(1)}%`,
        18,
        y + 14.5
      )
    }
    y += 28
  }

  doc.setTextColor(30, 50, 45)
  doc.setFontSize(11)
  doc.text('Class Distribution Across All Slices', 14, y)
  y += 6
  doc.setFontSize(9)
  Object.entries(majority.counts).sort((a, b) => b[1] - a[1]).forEach(([cls, cnt]) => {
    const pct = items.length ? ((cnt / items.length) * 100).toFixed(1) : '0.0'
    doc.text(`- ${cls.toUpperCase()}: ${cnt} slice(s) (${pct}%)`, 18, y)
    y += 5.5
  })

  y += 5
  doc.setFontSize(11)
  doc.text(explanation.title || 'Unified Condition Overview', 14, y)
  doc.setFontSize(9)
  const overviewLines = doc.splitTextToSize(explanation.overview || 'See individual slice evaluation below.', 182)
  doc.text(overviewLines, 14, y + 6)
  y += 9 + overviewLines.length * 4.2

  const causes = explanation.possible_causes || []
  if (causes.length) {
    doc.setFontSize(10)
    doc.text('Possible Causes / Risk Factors:', 14, y + 2)
    y += 8
    doc.setFontSize(8.5)
    causes.forEach(c => {
      const lines = doc.splitTextToSize(`- ${c}`, 182)
      doc.text(lines, 14, y)
      y += lines.length * 4.0 + 1
    })
  }

  const nextSteps = explanation.next_steps || []
  if (nextSteps.length) {
    doc.setFontSize(10)
    doc.text('AI Recommended Next Steps:', 14, y + 3)
    y += 9
    doc.setFontSize(8.5)
    nextSteps.forEach(s => {
      const lines = doc.splitTextToSize(`- ${s}`, 182)
      doc.text(lines, 14, y)
      y += lines.length * 4.0 + 1
    })
  }

  // Paginated Full Per-Slice Evaluation Table (ALL slices)
  doc.addPage()
  doc.setFontSize(13)
  doc.setTextColor(22, 62, 53)
  doc.text(`Full Per-Slice Evaluation Table (${items.length} slices)`, 14, 18)
  let ty = 26
  const drawTableHeader = () => {
    doc.setFillColor(235, 243, 240)
    doc.rect(14, ty - 4.5, 182, 7, 'F')
    doc.setFontSize(8)
    doc.setTextColor(40, 65, 58)
    doc.text('Scan ID', 16, ty)
    doc.text('File', 42, ty)
    doc.text('Class', 102, ty)
    doc.text('Conf.', 128, ty)
    doc.text('Tumor Score', 146, ty)
    doc.text('Status', 171, ty)
    ty += 6.5
  }
  drawTableHeader()
  items.forEach(item => {
    if (ty > 280) {
      doc.addPage()
      ty = 18
      drawTableHeader()
    }
    const flagged = Boolean(item.flagged ?? isFlaggedPrediction(item))
    const tumorScore = typeof item.tumor_score === 'number'
      ? item.tumor_score
      : (1 - Number(item?.probabilities?.notumor ?? 0))
    doc.setFontSize(7.5)
    doc.setTextColor(flagged ? 165 : 35, flagged ? 35 : 85, flagged ? 35 : 65)
    doc.text(`MRI_${String(item.id).padStart(5, '0')}`, 16, ty)
    const shortName = String(item.filename || '').length > 26
      ? `${String(item.filename).slice(0, 23)}...`
      : String(item.filename || '')
    doc.text(shortName, 42, ty)
    doc.text(String(item.predicted_class || '').toUpperCase(), 102, ty)
    doc.text(`${((item.confidence || 0) * 100).toFixed(1)}%`, 128, ty)
    doc.text(`${(tumorScore * 100).toFixed(1)}%`, 146, ty)
    doc.text(flagged ? 'FLAGGED' : 'NOT FLAGGED', 171, ty)
    ty += 5.5
  })

  // Full Visual Multi-Slice Gallery: Original MRI + Grad-CAM Flagged Spot for EVERY slice
  doc.addPage()
  doc.setFontSize(13)
  doc.setTextColor(22, 62, 53)
  doc.text(`Full Visual Multi-Slice Gallery (${items.length} slices — Original + Grad-CAM)`, 14, 18)
  let vy = 25
  const pairH = 52
  const blockH = pairH + 14
  for (let i = 0; i < items.length; i++) {
    const it = items[i]
    if (onProgress) onProgress(i + 1, items.length)
    if (vy + blockH > 282) {
      doc.addPage()
      vy = 16
    }
    const [origUrl, heatUrl] = await Promise.all([
      fetchImageAsDataUrl(`${API_BASE}/history/${it.id}/image`),
      fetchImageAsDataUrl(`${API_BASE}/history/${it.id}/heatmap`),
    ])
    const flagged = Boolean(it.flagged ?? isFlaggedPrediction(it))
    const tumorScore = typeof it.tumor_score === 'number'
      ? it.tumor_score
      : (1 - Number(it?.probabilities?.notumor ?? 0))

    doc.setDrawColor(215, 230, 224)
    doc.rect(14, vy - 2, 182, blockH - 3)
    if (origUrl) {
      const fmt = origUrl.startsWith('data:image/png') ? 'PNG' : 'JPEG'
      doc.addImage(origUrl, fmt, 18, vy, 50, pairH)
    }
    if (heatUrl) {
      doc.addImage(heatUrl, 'PNG', 72, vy, 50, pairH)
    }
    doc.setFontSize(9)
    doc.setTextColor(22, 62, 53)
    doc.text(`#${i + 1}  MRI_${String(it.id).padStart(5, '0')} — ${flagged ? 'FLAGGED' : 'NOT FLAGGED'}`, 128, vy + 7)
    doc.setFontSize(8)
    doc.setTextColor(60, 80, 75)
    doc.text(`Class: ${String(it.predicted_class || '').toUpperCase()}`, 128, vy + 14)
    doc.text(`Confidence: ${((it.confidence || 0) * 100).toFixed(2)}%`, 128, vy + 20)
    doc.text(`Tumor Score: ${(tumorScore * 100).toFixed(2)}%`, 128, vy + 26)
    doc.text(`Summary: ${it.summary_source || 'template'}`, 128, vy + 32)
    doc.text(`Date: ${formatShortDate(it.created_at)}`, 128, vy + 38)
    const fileLabel = doc.splitTextToSize(`File: ${it.filename || ''}`, 64)
    doc.setFontSize(7)
    doc.text(fileLabel.slice(0, 2), 128, vy + 44)
    vy += blockH
  }

  // Disclaimer footer on final page
  doc.setTextColor(180, 55, 55)
  doc.setFontSize(8)
  doc.text('Educational AI prototype (NeuroLensAI) — not a medical diagnosis. Always consult a qualified radiologist or physician.', 14, 290)
  doc.save(`NeuroNex_Full_MultiSlice_Evaluation_${items.length}_Slices.pdf`)
}

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'My Scans', icon: Activity },
  { label: 'My Reports', icon: FolderHeart },
  { label: 'Appointments', icon: CalendarDays },
  { label: 'Profile', icon: CircleUserRound },
]

const scans = [
  { id: 'MRI_00427', type: 'Brain MRI (T1)', date: 'Dec 22, 2026', status: 'Under Review', action: 'View' },
  { id: 'MRI_00411', type: 'Brain MRI (T2)', date: 'Nov 30, 2026', status: 'Completed', action: 'Report' },
  { id: 'MRI_00398', type: 'Brain MRI (T1)', date: 'Nov 10, 2026', status: 'Completed', action: 'Report' },
]

function SignOutModal({ open, onClose, onConfirm, signingOut }) {
  useEffect(() => {
    if (!open) return
    const handleKey = event => {
      if (event.key === 'Escape' && !signingOut) onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, signingOut, onClose])

  if (!open) return null
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={e => e.target === e.currentTarget && !signingOut && onClose()} className="fixed inset-0 z-[90] grid place-items-center bg-[#102923]/60 p-4 backdrop-blur-sm">
      <motion.div role="dialog" aria-modal="true" aria-labelledby="signout-title" initial={{ y: 18, scale: .98, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 18, opacity: 0 }} className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-2xl">
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-red-50 text-red-600"><LogOut size={26} /></div>
        <h2 id="signout-title" className="mt-5 text-xl font-bold text-[#173E35]">Ready to sign out?</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#718078]">Are you sure you want to sign out of your NeuroNex patient account?</p>
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onClose} disabled={signingOut} className="flex-1 rounded-xl border border-[#DCEAE5] px-4 py-3 text-sm font-semibold text-[#61756E] transition hover:bg-[#F7FAF8] disabled:opacity-50">Cancel</button>
          <button type="button" onClick={onConfirm} disabled={signingOut} aria-label="Confirm sign out" className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70">{signingOut && <LoaderCircle size={17} className="animate-spin" />}{signingOut ? 'Signing out…' : 'Sign Out'}</button>
        </div>
      </motion.div>
    </motion.div>
  )
}

function Sidebar({ open, onClose, onSignOut, collapsed, isMobile, onToggle }) {
  const rail = collapsed && !isMobile
  const width = isMobile ? 248 : rail ? 88 : 248
  const mainItems = navItems.filter(item => item.label !== 'Profile')
  const profileItem = navItems.find(item => item.label === 'Profile')
  const NavItem = ({ item }) => {
    const Icon = item.icon
    return (
      <NavLink key={item.label} end={item.label === 'Dashboard'} to={item.label === 'Dashboard' ? '/' : `/${item.label.toLowerCase().replaceAll(' ', '-')}`}
        onClick={isMobile ? onClose : undefined}
        title={rail ? item.label : undefined}
        className={({ isActive }) => `flex items-center ${rail ? 'justify-center px-2' : 'gap-3 px-3.5'} rounded-xl py-3 text-sm font-medium transition ${isActive ? 'bg-[#20A67A] text-white shadow-lg shadow-emerald-950/20' : 'text-emerald-50/75 hover:bg-white/10 hover:text-white'}`}>
        <Icon size={19} strokeWidth={1.8} className="shrink-0" />
        {!rail && <span>{item.label}</span>}
      </NavLink>
    )
  }
  return (
    <>
      {isMobile && open && <button aria-label="Close navigation" onClick={onClose} className="fixed inset-0 z-40 bg-slate-900/40" />}
      <aside style={{ width, paddingInline: rail ? 12 : 20 }} className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#07372F] py-6 text-white shadow-2xl transition-[width,transform] duration-300 ${isMobile ? (open ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}`}>
        <div className={`mb-7 flex items-center ${rail ? 'flex-col gap-3' : 'gap-3'} px-1`}>
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#D9F99D] text-[#07372F]">
            <BrainCircuit size={27} strokeWidth={1.8} />
          </div>
          {!rail && <div className="min-w-0 flex-1"><div className="text-xl font-bold tracking-tight">NeuroNex</div><div className="mt-0.5 text-[10px] font-medium leading-tight text-emerald-100/70">Brain MRI Review Assistant</div></div>}
          <button onClick={isMobile ? onClose : onToggle} className={`${rail ? 'grid size-9 place-items-center rounded-lg text-emerald-100 hover:bg-white/10' : 'ml-auto grid size-9 place-items-center rounded-lg text-emerald-100 hover:bg-white/10'}`} aria-label={isMobile ? 'Close navigation' : rail ? 'Expand navigation' : 'Collapse navigation'}>
            {isMobile ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="space-y-2">
          {mainItems.map(item => <NavItem key={item.label} item={item} />)}
        </nav>

        <div className="mt-auto border-t border-white/10 pt-4 space-y-2">
          {profileItem && <NavItem item={profileItem} />}
          <button type="button" onClick={onSignOut} title={rail ? 'Sign Out' : undefined} aria-label="Open sign out confirmation" className={`flex w-full items-center ${rail ? 'justify-center px-2' : 'gap-3 px-3.5'} rounded-xl py-3 text-sm font-medium text-emerald-50/75 transition hover:bg-red-500/15 hover:text-red-100`}>
            <LogOut size={19} className="shrink-0" /> {!rail && <span>Sign Out</span>}
          </button>
          {!rail && <div className="mt-3 rounded-xl bg-white/[0.07] px-3.5 py-3 text-[10px] leading-relaxed text-emerald-100/55">
            DEMONSTRATION DATA<br />Patient dashboard preview
          </div>}
        </div>
      </aside>
    </>
  )
}

function TopBar({ onMenu, onSignOut, activePatient }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  useEffect(() => {
    if (!accountMenuOpen) return
    const closeOnEscape = event => {
      if (event.key === 'Escape') setAccountMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [accountMenuOpen])
  const displayName = activePatient?.full_name || 'Guest Patient'
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('') || 'PT'
  const title = location.pathname === '/my-scans' ? 'My MRI Scans'
    : location.pathname === '/my-reports' ? 'My MRI Reports'
    : location.pathname === '/appointments' ? 'Appointments'
    : location.pathname === '/profile' ? 'My Profile'
    : 'Patient Dashboard'
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center border-b border-[#DDEAE5] bg-[#F7FCF9]/95 px-4 backdrop-blur md:px-8">
      <button onClick={onMenu} className="mr-3 grid size-10 place-items-center rounded-xl border border-[#DDEAE5] bg-white lg:hidden" aria-label="Open menu"><Menu size={21} /></button>
      <h1 className="text-lg font-bold text-[#15362F] md:text-xl">{title}</h1>
      <div className="ml-auto flex items-center gap-3 md:gap-5">
        {location.pathname === '/my-reports' && <label className="hidden items-center gap-2 rounded-xl border border-[#DCEAE5] bg-white px-3 md:flex"><Search size={16} className="text-[#82918C]" /><input placeholder="Search reports..." className="h-9 w-44 bg-transparent text-xs outline-none" /></label>}
        <button className="relative grid size-10 place-items-center rounded-full text-[#315A51] transition hover:bg-[#E4F3EC]" aria-label="Notifications">
          <Bell size={21} />
          <span className="absolute right-2 top-2 size-2 rounded-full border-2 border-white bg-[#F59E0B]" />
        </button>
        <div className="relative">
          <button type="button" onClick={() => setAccountMenuOpen(open => !open)} aria-expanded={accountMenuOpen} aria-haspopup="menu" aria-label="Open account menu" className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#16815F]/40">
            <div className="grid size-9 place-items-center rounded-full bg-[#D7EFE5] text-sm font-bold text-[#176B58]">{initials}</div>
            <span className="hidden text-sm font-semibold text-[#254B43] sm:inline">{displayName}</span>
            <ChevronDown size={16} className={`hidden text-[#668078] transition-transform sm:block ${accountMenuOpen ? 'rotate-180' : ''}`} />
          </button>
          {accountMenuOpen && (
            <>
              <button aria-label="Close account menu" onClick={() => setAccountMenuOpen(false)} className="fixed inset-0 z-40 cursor-default" />
              <div role="menu" className="absolute right-0 top-[calc(100%+8px)] z-50 w-52 rounded-xl border border-[#DCEAE5] bg-white p-2 shadow-xl">
                <button type="button" role="menuitem" onClick={() => { setAccountMenuOpen(false); navigate('/profile') }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#294C44] hover:bg-[#EDF5F1]">
                  <CircleUserRound size={18} className="text-[#16815F]" /> Profile
                </button>
                <button type="button" role="menuitem" onClick={() => { setAccountMenuOpen(false); onSignOut() }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50">
                  <LogOut size={18} /> Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

function TopLoadingBar({ active }) {
  if (!active) return null
  return (
    <div className="fixed left-0 right-0 top-0 z-[100] h-1 overflow-hidden bg-[#DFF3EA]">
      <motion.div
        initial={{ x: '-100%' }}
        animate={{ x: '200%' }}
        transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
        className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#16815F] via-[#54C99B] to-[#16815F]"
      />
    </div>
  )
}

function SkeletonBlock({ className = '' }) {
  return <div className={`animate-pulse rounded-xl bg-[#E1EFE9] ${className}`} />
}

function SkeletonTable({ rows = 4 }) {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="grid grid-cols-5 gap-4">
          <SkeletonBlock className="h-5" />
          <SkeletonBlock className="h-5 col-span-2" />
          <SkeletonBlock className="h-5" />
          <SkeletonBlock className="h-5" />
        </div>
      ))}
    </div>
  )
}

function StatCard({ title, value, icon: Icon, tone }) {
  const tones = {
    emerald: 'bg-[#E3F4ED] text-[#16815F]',
    purple: 'bg-[#F0EBFF] text-[#7657C5]',
    mint: 'bg-[#EAF7D8] text-[#668C32]',
  }
  return (
    <div className="group flex min-h-[112px] items-center gap-4 rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,0.07)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_35px_rgba(30,74,62,0.12)]">
      <div className={`grid size-12 shrink-0 place-items-center rounded-2xl ${tones[tone]}`}><Icon size={24} strokeWidth={1.8} /></div>
      <div>
        <div className="text-sm font-medium text-[#718078]">{title}</div>
        <div className="mt-1 text-3xl font-bold text-[#173E35]">{value}</div>
      </div>
    </div>
  )
}

function StatusBadge({ status }) {
  const review = status === 'Under Review'
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${review ? 'bg-[#FFF4C7] text-[#9A7100]' : 'bg-[#DCF6E8] text-[#247C59]'}`}>
      <span className={`size-1.5 rounded-full ${review ? 'bg-[#EAB308]' : 'bg-[#22A66F]'}`} />{status}
    </span>
  )
}

function Dashboard({ activePatient }) {
  const navigate = useNavigate()
  const [history, setHistory] = useState([])
  const [health, setHealth] = useState(null)
  const [judgeReports, setJudgeReports] = useState([])
  const [patientUploads, setPatientUploads] = useState([])
  const [userAppointments, setUserAppointments] = useState([])
  const [pdfModalUrl, setPdfModalUrl] = useState(null)
  const [loading, setLoading] = useState(true)
  const [backendOnline, setBackendOnline] = useState(false)

  useEffect(() => {
    let active = true
    const patientCode = (() => {
      try { return localStorage.getItem('neuronex-active-patient') || 'user001' } catch { return 'user001' }
    })()
    const uidParam = encodeURIComponent(patientCode)
    async function loadDashboardData() {
      try {
        const [histRes, healthRes, judgeRes, uploadRes, aptRes] = await Promise.all([
          fetch(`${API_BASE}/history?limit=100&user_id=${uidParam}`),
          fetch(`${API_BASE}/health`),
          fetch(`${API_BASE}/admin/reports?limit=5`),
          fetch(`${API_BASE}/admin/patient-uploads?limit=100&user_id=${uidParam}`),
          fetch(`${API_BASE}/appointments?user_id=${uidParam}`),
        ])
        if (!active) return
        if (aptRes.ok) {
          const aptData = await aptRes.json()
          setUserAppointments(Array.isArray(aptData) ? aptData : [])
        }
        if (histRes.ok) {
          const histData = await histRes.json()
          setHistory(Array.isArray(histData) ? histData : [])
          setBackendOnline(true)
        }
        if (healthRes.ok) setHealth(await healthRes.json())
        if (judgeRes.ok) {
          const repData = await judgeRes.json()
          setJudgeReports(Array.isArray(repData) ? repData : [])
        }
        if (uploadRes.ok) {
          const upData = await uploadRes.json()
          setPatientUploads(Array.isArray(upData) ? upData : [])
        }
      } catch {
        if (active) setBackendOnline(false)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadDashboardData()
    return () => { active = false }
  }, [])

  const uploadById = new Map(patientUploads.map(u => [u.id, u]))
  const isItemFlagged = item => {
    const linked = item?.upload_id ? uploadById.get(item.upload_id) : null
    if (linked) return linked.patient_status === 'FLAGGED'
    return isFlaggedPrediction(item)
  }

  const totalScans = backendOnline ? history.length : scans.length
  const inReviewCount = backendOnline
    ? history.filter(isItemFlagged).length
    : scans.filter(s => s.status === 'Under Review').length
  const reportsAvailableCount = backendOnline
    ? history.filter(item => Boolean(item.summary)).length
    : scans.filter(s => s.status === 'Completed').length

  const displayScans = backendOnline
    ? history.slice(0, 5).map(item => {
        const flagged = isItemFlagged(item)
        const linked = item?.upload_id ? uploadById.get(item.upload_id) : null
        return {
          id: `MRI_${String(item.id).padStart(5, '0')}`,
          type: linked
            ? `${String(linked.majority_class || '').toUpperCase()} (${linked.flagged_count}/${linked.total_scans} flagged)`
            : `${String(item.predicted_class || '').toUpperCase()} (${((item.confidence || 0) * 100).toFixed(1)}%)`,
          date: formatShortDate(item.created_at),
          status: flagged ? 'Under Review' : 'Completed',
          action: flagged ? 'View' : 'Report',
        }
      })
    : scans

  const latestItem = backendOnline && history.length > 0 ? history[0] : null
  const latestJudge = judgeReports.length > 0 ? judgeReports[0] : null
  const latestUpload = patientUploads.length > 0 ? patientUploads[0] : null
  const latestPdfUrl = latestUpload ? `${API_BASE}/admin/patient-uploads/${latestUpload.id}/pdf` : null
  const activeModel = health?.predictor_name || 'cnn-v1'

  return (
        <main className="mx-auto max-w-[1440px] px-4 py-6 md:px-8 md:py-8">
          <TopLoadingBar active={loading} />
          <section className="relative overflow-hidden rounded-[22px] bg-[#DFF3EA] px-6 py-7 md:px-8">
            <div className="relative z-10 max-w-xl">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#438171]">
                Admin Patient Dashboard · {loading ? 'Syncing…' : backendOnline ? `Patient: ${activePatient?.patient_code || latestUpload?.user_id || latestItem?.user_id || 'user001'} (${activePatient?.full_name ? 'live' : 'default'})` : 'Offline preview'}
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-[#15382F] md:text-[30px]">
                Welcome back, {activePatient?.full_name ? activePatient.full_name.split(' ')[0] : 'Patient'}! <span aria-hidden="true">👋</span>
              </h2>
              <p className="mt-2 text-sm text-[#58776E] md:text-base">
                {backendOnline
                  ? `Showing live results from ${activeModel} (${totalScans} analyzed scans).`
                  : 'View your MRI scans, reports and review status.'}
              </p>
            </div>
            <div className="absolute right-2 top-1/2 hidden -translate-y-1/2 opacity-90 md:block">
              <div className="relative grid size-36 place-items-center rounded-full bg-white/50">
                <BrainCircuit size={86} strokeWidth={0.8} className="text-[#70A997]" />
                <div className="absolute inset-5 rounded-full border border-dashed border-[#79A999]" />
              </div>
            </div>
          </section>

          <section className="mt-5 grid gap-4 md:grid-cols-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex min-h-[112px] items-center gap-4 rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,0.07)]">
                  <SkeletonBlock className="size-12 shrink-0 rounded-2xl" />
                  <div className="flex-1 space-y-2">
                    <SkeletonBlock className="h-3.5 w-24" />
                    <SkeletonBlock className="h-8 w-16" />
                  </div>
                </div>
              ))
            ) : (
              <>
                <StatCard title="Total Scans" value={String(totalScans)} icon={Activity} tone="emerald" />
                <StatCard title="Flagged / In Review" value={String(inReviewCount)} icon={ClipboardCheck} tone="purple" />
                <StatCard title="Reports Available" value={String(reportsAvailableCount)} icon={FileText} tone="mint" />
              </>
            )}
          </section>

          <section className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,.75fr)]">
            <div className="overflow-hidden rounded-2xl border border-white bg-white shadow-[0_8px_30px_rgba(30,74,62,0.07)]">
              <div className="flex items-center justify-between px-5 py-5 md:px-6">
                <h3 className="font-bold text-[#173E35]">My Scans</h3>
                <button type="button" onClick={() => navigate('/my-scans')} className="flex items-center gap-1 text-sm font-semibold text-[#16815F] hover:text-[#0B6047]">View All <ChevronRight size={16} /></button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[660px] text-left">
                  <thead>
                    <tr className="bg-[#F7FAF8] text-[11px] uppercase tracking-wider text-[#7A8984]">
                      <th className="px-6 py-3 font-semibold">Scan ID</th><th className="px-4 py-3 font-semibold">Prediction / Type</th>
                      <th className="px-4 py-3 font-semibold">Date</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-6 py-3 font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF2EF]">
                    {displayScans.map(scan => (
                      <tr key={scan.id} className="text-sm transition hover:bg-[#F8FCFA]">
                        <td className="px-6 py-4 font-semibold text-[#294C44]">{scan.id}</td>
                        <td className="px-4 py-4 text-[#61736D]">{scan.type}</td>
                        <td className="px-4 py-4 text-[#61736D]">{scan.date}</td>
                        <td className="px-4 py-4"><StatusBadge status={scan.status} /></td>
                        <td className="px-6 py-4">
                          <button type="button" onClick={() => navigate(scan.action === 'Report' ? '/my-reports' : '/my-scans')} className="rounded-lg border border-[#CDE2DA] px-3 py-1.5 text-xs font-semibold text-[#16815F] transition hover:border-[#16815F] hover:bg-[#ECF8F3]">{scan.action}</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,0.07)] md:p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-bold text-[#173E35]">Upcoming Appointment</h3>
                <CalendarDays size={20} className="text-[#16815F]" />
              </div>
              {(() => {
                const nextApt = userAppointments.find(a => a.status === 'Confirmed')
                if (!nextApt) {
                  return (
                    <div className="rounded-xl border border-dashed border-[#C8DDD5] bg-[#F7FBF9] p-5 text-center text-xs text-[#61756E]">
                      No upcoming appointment scheduled for this patient.
                    </div>
                  )
                }
                const dt = nextApt.appointment_date ? new Date(`${nextApt.appointment_date}T12:00:00`) : null
                const mon = dt && !Number.isNaN(dt.getTime()) ? dt.toLocaleDateString('en-US', { month: 'short' }).toUpperCase() : 'TBD'
                const dayNum = dt && !Number.isNaN(dt.getTime()) ? dt.getDate() : '--'
                return (
                  <div className="rounded-xl border border-[#DCEAE5] bg-[#F7FBF9] p-4">
                    <div className="text-sm font-bold text-[#294C44]">{nextApt.appointment_type || 'MRI Review Consultation'}</div>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="grid size-12 place-items-center rounded-xl bg-[#E2F3EC] text-center text-[#16815F]"><span className="text-[10px] font-bold leading-3">{mon}<br /><b className="text-lg">{dayNum}</b></span></div>
                      <div className="text-sm"><div className="font-semibold text-[#294C44]">{nextApt.appointment_time || '-'}</div><div className="mt-1 text-xs text-[#73827D]">{nextApt.doctors?.full_name || 'Dr. Meena'}</div></div>
                    </div>
                  </div>
                )
              })()}
              <button type="button" onClick={() => navigate('/appointments')} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#CDE2DA] py-2.5 text-sm font-semibold text-[#16815F] transition hover:bg-[#ECF8F3]">View Appointment Details <ChevronRight size={16} /></button>
            </div>
          </section>

          <section className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,.75fr)]">
            <div className="rounded-2xl bg-[#173F36] p-5 text-white shadow-[0_12px_35px_rgba(23,63,54,.18)] md:p-6">
              <div className="flex items-start gap-4">
                <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/10"><FileText size={25} /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9FCBBB]">
                        {latestUpload ? 'Latest Supabase Multi-Slice PDF Report' : 'Latest Report'}
                      </p>
                      <h3 className="mt-1 text-xl font-bold">
                        {latestUpload
                          ? `CASE_${String(latestUpload.id).padStart(5, '0')}`
                          : latestItem
                            ? `MRI_${String(latestItem.id).padStart(5, '0')}`
                            : 'No report yet'}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2E8067] px-3 py-1 text-xs font-semibold">
                      <ShieldCheck size={13} /> {latestUpload ? latestUpload.patient_status : latestItem ? (isFlaggedPrediction(latestItem) ? 'Flagged' : 'Not Flagged') : 'Pending'}
                    </span>
                  </div>
                  <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <span className="text-[#98BBB0]">Majority / predicted finding</span>
                      <div className="mt-1 font-semibold">
                        {latestUpload
                          ? `${String(latestUpload.majority_class || '').toUpperCase()} (${latestUpload.flagged_count}/${latestUpload.total_scans} flagged)`
                          : latestItem
                            ? `${String(latestItem.predicted_class || '').toUpperCase()} (${((latestItem.confidence || 0) * 100).toFixed(1)}%)`
                            : 'Upload MRI slices to generate'}
                      </div>
                    </div>
                    <div>
                      <span className="text-[#98BBB0]">Model / Source</span>
                      <div className="mt-1 font-semibold">
                        {latestUpload
                          ? `${activeModel} · ${latestUpload.summary_source}`
                          : latestItem
                            ? `${activeModel} · ${latestItem.summary_source}`
                            : activeModel}
                      </div>
                    </div>
                    <div>
                      <span className="text-[#98BBB0]">Storage path</span>
                      <div className="mt-1 truncate text-xs font-semibold text-emerald-100/90">
                        {latestUpload?.storage_path || (latestUpload ? `${latestUpload.user_id}/documents/CASE_${String(latestUpload.id).padStart(5, '0')}/full_marked_report.pdf` : formatShortDate(latestItem?.created_at))}
                      </div>
                    </div>
                    <div>
                      <span className="text-[#98BBB0]">AI Judge status</span>
                      <div className="mt-1 flex items-center gap-1 font-semibold">
                        <ShieldCheck size={15} className="text-[#91D7B7]" />
                        {latestJudge
                          ? `${latestJudge.verdict} · ${(latestJudge.accuracy * 100).toFixed(1)}% acc`
                          : 'Awaiting audit'}
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-3">
                    {latestPdfUrl ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setPdfModalUrl(latestPdfUrl)}
                          className="rounded-xl bg-[#54C99B] px-4 py-2.5 text-sm font-bold text-[#10372F] transition hover:bg-[#71D7AD]"
                        >
                          View Stored PDF
                        </button>
                        <a
                          href={latestPdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-sm font-semibold transition hover:bg-white/10"
                        >
                          <Download size={16} /> Open / Download PDF
                        </a>
                      </>
                    ) : (
                      <>
                        <button type="button" onClick={() => navigate('/my-reports')} className="rounded-xl bg-[#54C99B] px-4 py-2.5 text-sm font-bold text-[#10372F] transition hover:bg-[#71D7AD]">View Report</button>
                        <button
                          type="button"
                          onClick={() => latestItem && downloadLiveReportPdf(latestItem, activeModel)}
                          disabled={!latestItem}
                          className="flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-sm font-semibold transition hover:bg-white/10 disabled:opacity-50"
                        >
                          <Download size={16} /> Download PDF
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,0.07)]">
              <h3 className="font-bold text-[#173E35]">Recent Activity</h3>
              <div className="mt-5 space-y-5">
                {latestItem ? (
                  <>
                    <div className="flex gap-3">
                      <div className="grid size-9 shrink-0 place-items-center rounded-full bg-[#E3F4ED] text-[#16815F]"><UploadCloud size={17} /></div>
                      <div>
                        <p className="text-sm font-semibold text-[#294C44]">Latest scan analyzed</p>
                        <p className="mt-1 text-xs text-[#7A8984]">
                          {`MRI_${String(latestItem.id).padStart(5, '0')}`} · {String(latestItem.predicted_class || '').toUpperCase()} · {formatShortDate(latestItem.created_at)}
                        </p>
                      </div>
                    </div>
                    {latestJudge && (
                      <div className="flex gap-3">
                        <div className="grid size-9 shrink-0 place-items-center rounded-full bg-[#F0EBFF] text-[#7657C5]"><ClipboardCheck size={17} /></div>
                        <div>
                          <p className="text-sm font-semibold text-[#294C44]">AI Judge audit completed</p>
                          <p className="mt-1 text-xs text-[#7A8984]">
                            Report #{latestJudge.id} · {latestJudge.verdict} · Recall {(latestJudge.tumor_recall * 100).toFixed(1)}%
                          </p>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex gap-3">
                      <div className="grid size-9 shrink-0 place-items-center rounded-full bg-[#E3F4ED] text-[#16815F]"><UploadCloud size={17} /></div>
                      <div><p className="text-sm font-semibold text-[#294C44]">MRI scan uploaded</p><p className="mt-1 text-xs text-[#7A8984]">MRI_00427 · 2 days ago</p></div>
                    </div>
                    <div className="flex gap-3">
                      <div className="grid size-9 shrink-0 place-items-center rounded-full bg-[#F0EBFF] text-[#7657C5]"><ClipboardCheck size={17} /></div>
                      <div><p className="text-sm font-semibold text-[#294C44]">Review status updated</p><p className="mt-1 text-xs text-[#7A8984]">MRI_00427 · Yesterday</p></div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>

          {(latestUpload?.unified_summary || latestItem?.summary) && (
            <section className="mt-5 rounded-2xl border border-[#CDE2DA] bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,0.07)] md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#E3F4ED] text-[#16815F]">
                    <BrainCircuit size={18} />
                  </div>
                  <h3 className="font-bold text-[#173E35]">AI Suggestion &amp; Summary</h3>
                </div>
                <span className="rounded-full bg-[#DCF6E8] px-3 py-1 text-xs font-semibold uppercase text-[#247C59]">
                  {latestUpload?.summary_source || latestItem?.summary_source || 'template'}
                  {latestUpload ? ` · CASE_${String(latestUpload.id).padStart(5, '0')}` : ''}
                </span>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#3C5C53]">
                {latestUpload?.unified_summary || latestItem?.summary}
              </p>
            </section>
          )}

          <div className="mt-5 flex gap-3 rounded-xl border border-[#D7E5DF] bg-[#F8FBF9] px-4 py-3.5 text-xs leading-relaxed text-[#61756E]">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#16815F]" />
            <p><b className="text-[#425F57]">Medical information:</b> AI-assisted results shown in this dashboard are preliminary and require interpretation by a qualified healthcare professional.</p>
          </div>
          {pdfModalUrl && (
            <div className="fixed inset-0 z-[80] grid place-items-center bg-[#102923]/75 p-4 backdrop-blur-sm" onMouseDown={e => e.target === e.currentTarget && setPdfModalUrl(null)}>
              <div className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#E6EEEA] px-5 py-3">
                  <div>
                    <h3 className="font-bold text-[#173E35]">Supabase Stored Multi-Slice Report (PDF)</h3>
                    <p className="text-xs text-[#718078]">{latestUpload?.storage_path || 'full_marked_report.pdf'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a href={pdfModalUrl} target="_blank" rel="noreferrer" className="rounded-lg border border-[#CDE2DA] px-3 py-1.5 text-xs font-semibold text-[#16815F]">Open in New Tab</a>
                    <button type="button" onClick={() => setPdfModalUrl(null)} className="grid size-9 place-items-center rounded-full hover:bg-[#EDF5F1]" aria-label="Close PDF viewer"><X size={20} /></button>
                  </div>
                </div>
                <iframe title="Supabase Stored PDF Report" src={pdfModalUrl} className="h-full w-full flex-1 border-0" />
              </div>
            </div>
          )}
        </main>
  )
}

const myScans = [
  { id: 'MRI_00427', type: 'Brain MRI (T1)', date: 'December 22, 2026', status: 'Under Review', dimensions: '256 × 256 px' },
  { id: 'MRI_00411', type: 'Brain MRI (T2)', date: 'November 30, 2026', status: 'Completed', dimensions: '512 × 512 px' },
  { id: 'MRI_00398', type: 'Brain MRI (T1)', date: 'November 10, 2026', status: 'Completed', dimensions: '256 × 256 px' },
]

function MriPlaceholder({ compact = false }) {
  return (
    <div className={`relative overflow-hidden bg-[#DDEBE7] ${compact ? 'h-full' : 'h-full min-h-[300px]'}`}>
      <div className="absolute inset-[10%] rounded-[48%] border-[10px] border-[#91AAA3] bg-[#263E39]/90 shadow-inner" />
      <div className="absolute left-1/2 top-[18%] h-[64%] w-[44%] -translate-x-1/2 rounded-[48%] bg-[radial-gradient(circle_at_55%_35%,#BBD1CA_0_8%,#718E87_9%_22%,#4F6963_23%_38%,#263E39_39%)] opacity-95" />
      <div className="absolute left-1/2 top-1/2 h-[2px] w-[60%] -translate-x-1/2 bg-white/15" />
    </div>
  )
}

function ScanStatus({ status }) {
  const styles = {
    'Under Review': 'bg-[#FFF4C7] text-[#946B00]',
    Processing: 'bg-[#DBEAFE] text-[#2563A8]',
    Completed: 'bg-[#DCF6E8] text-[#247C59]',
  }
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] || styles.Completed}`}><span className="size-1.5 rounded-full bg-current" />{status}</span>
}

function PreviewModal({ scan, onClose, modelName }) {
  const [zoom, setZoom] = useState(1)
  const [imgError, setImgError] = useState(false)
  useEffect(() => {
    setZoom(1)
    setImgError(false)
  }, [scan])
  if (!scan) return null
  const isLive = Boolean(scan.raw)
  const heatmapUrl = isLive && scan.raw.has_heatmap ? `${API_BASE}/history/${scan.raw.id}/heatmap` : null
  const nextSteps = scan.raw?.explanation?.next_steps || []
  const causes = scan.raw?.explanation?.possible_causes || []
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] grid place-items-center bg-[#102923]/70 p-4 backdrop-blur-sm" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E6EEEA] px-5 py-4">
          <div>
            <h3 className="font-bold text-[#173E35]">{scan.status === 'Under Review' ? 'Flagged Spot Preview (Grad-CAM)' : 'MRI Preview'}</h3>
            <p className="text-xs text-[#718078]">{scan.id} · {isLive ? scan.raw.filename : 'Demonstration placeholder'}</p>
          </div>
          <button onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-[#EDF5F1]" aria-label="Close preview"><X size={20} /></button>
        </div>
        <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[1.2fr_340px]">
          <div className="relative flex min-h-[380px] flex-col items-center justify-center overflow-hidden bg-[#152824] p-4">
            {heatmapUrl && !imgError ? (
              <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col items-center">
                  <img
                    src={`${API_BASE}/history/${scan.raw.id}/image`}
                    alt={`Original MRI ${scan.id}`}
                    onError={() => setImgError(true)}
                    style={{ transform: `scale(${zoom})` }}
                    className="max-h-[320px] rounded-xl object-contain transition-transform duration-200"
                  />
                  <span className="mt-2 text-xs font-semibold text-emerald-100/80">Original MRI</span>
                </div>
                <div className="flex flex-col items-center">
                  <img
                    src={heatmapUrl}
                    alt={`Grad-CAM heatmap for ${scan.id}`}
                    onError={() => setImgError(true)}
                    style={{ transform: `scale(${zoom})` }}
                    className="max-h-[320px] rounded-xl object-contain transition-transform duration-200"
                  />
                  <span className="mt-2 text-xs font-semibold text-emerald-100/80">Grad-CAM Flagged Spot</span>
                </div>
              </div>
            ) : (
              <div style={{ transform: `scale(${zoom})` }} className="h-[340px] w-[340px] transition-transform duration-200"><MriPlaceholder /></div>
            )}
            <div className="mt-4 flex gap-2 rounded-xl bg-white p-1.5 shadow-lg">
              <button onClick={() => setZoom(z => Math.max(.7, z - .2))} className="grid size-9 place-items-center rounded-lg hover:bg-[#EDF5F1]" aria-label="Zoom out"><ZoomOut size={18} /></button>
              <button onClick={() => setZoom(1)} className="grid size-9 place-items-center rounded-lg text-xs font-bold hover:bg-[#EDF5F1]" aria-label="Reset view"><RotateCcw size={17} /></button>
              <button onClick={() => setZoom(z => Math.min(2.2, z + .2))} className="grid size-9 place-items-center rounded-lg hover:bg-[#EDF5F1]" aria-label="Zoom in"><ZoomIn size={18} /></button>
            </div>
          </div>
          <div className="flex flex-col gap-4 p-5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-[#294C44]">{scan.id}</p>
              <ScanStatus status={scan.status} />
            </div>
            <div><p className="text-xs text-[#7A8984]">Prediction / Type</p><p className="mt-1 font-semibold text-[#294C44]">{scan.type}</p></div>
            <div><p className="text-xs text-[#7A8984]">Analyzed date</p><p className="mt-1 font-semibold text-[#294C44]">{scan.date}</p></div>
            {isLive && (
              <div><p className="text-xs text-[#7A8984]">Tumor Score</p><p className="mt-1 font-semibold text-[#294C44]">{((scan.raw.tumor_score || 0) * 100).toFixed(2)}%</p></div>
            )}
            {nextSteps.length > 0 && (
              <div className="rounded-xl border border-[#DCEAE5] bg-[#F7FBF9] p-3">
                <p className="text-xs font-bold text-[#173E35]">AI Next Steps</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#546B64]">
                  {nextSteps.map(step => <li key={step}>{step}</li>)}
                </ul>
              </div>
            )}
            {causes.length > 0 && (
              <div className="rounded-xl border border-[#E6EEEA] bg-white p-3">
                <p className="text-xs font-bold text-[#173E35]">Possible Causes</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#61736D]">
                  {causes.slice(0, 3).map(cause => <li key={cause}>{cause}</li>)}
                </ul>
              </div>
            )}
            {isLive && (
              <button
                type="button"
                onClick={() => downloadLiveReportPdf(scan.raw, modelName)}
                className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl bg-[#16815F] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#126C50]"
              >
                <Download size={15} /> Download Simple PDF Report
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

function MyScansPage() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All Scans')
  const [sort, setSort] = useState('Newest')
  const [liveItems, setLiveItems] = useState([])
  const [uploads, setUploads] = useState([])
  const [modelName, setModelName] = useState('cnn-v1')
  const [backendOnline, setBackendOnline] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const patientCode = (() => {
      try { return localStorage.getItem('neuronex-active-patient') || 'user001' } catch { return 'user001' }
    })()
    const uidParam = encodeURIComponent(patientCode)
    async function loadScans() {
      try {
        const [histRes, healthRes, upRes] = await Promise.all([
          fetch(`${API_BASE}/history?limit=100&user_id=${uidParam}`),
          fetch(`${API_BASE}/health`),
          fetch(`${API_BASE}/admin/patient-uploads?limit=100&user_id=${uidParam}`),
        ])
        if (!active) return
        if (histRes.ok) {
          const data = await histRes.json()
          setLiveItems(Array.isArray(data) ? data : [])
          setBackendOnline(true)
        }
        if (healthRes.ok) {
          const h = await healthRes.json()
          if (h?.predictor_name) setModelName(h.predictor_name)
        }
        if (upRes.ok) {
          const upData = await upRes.json()
          setUploads(Array.isArray(upData) ? upData : [])
        }
      } catch {
        if (active) setBackendOnline(false)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadScans()
    return () => { active = false }
  }, [])

  const uploadById = new Map(uploads.map(u => [u.id, u]))
  const rows = liveItems.map(item => {
    const linked = item?.upload_id ? uploadById.get(item.upload_id) : null
    const flagged = linked ? linked.patient_status === 'FLAGGED' : Boolean(item.flagged ?? isFlaggedPrediction(item))
    return {
      id: `MRI_${String(item.id).padStart(5, '0')}`,
      userId: item.user_id || 'user001',
      filename: item.filename || '-',
      finding: linked
        ? `${String(linked.majority_class || '').toUpperCase()} (${linked.flagged_count}/${linked.total_scans} flagged)`
        : `${String(item.predicted_class || '').toUpperCase()} (${((item.confidence || 0) * 100).toFixed(1)}%)`,
      date: formatShortDate(item.created_at),
      status: flagged ? 'Under Review' : 'Completed',
      raw: item,
    }
  })

  const totalCount = rows.length
  const flaggedCount = rows.filter(r => r.status === 'Under Review').length
  const completedCount = rows.filter(r => r.status === 'Completed').length

  const filtered = rows.filter(scan => (
    (!query || `${scan.id} ${scan.userId} ${scan.filename} ${scan.finding}`.toLowerCase().includes(query.toLowerCase())) &&
    (filter === 'All Scans' || scan.status === filter)
  ))
  const sorted = [...filtered].sort((a, b) => sort === 'Newest' ? rows.indexOf(a) - rows.indexOf(b) : rows.indexOf(b) - rows.indexOf(a))

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-6 md:px-8 md:py-8">
      <TopLoadingBar active={loading} />
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#438171]">
          MRI History · {loading ? 'Syncing…' : backendOnline ? `${totalCount} MRI visit(s)` : 'Offline'}
        </p>
        <h2 className="mt-1 text-2xl font-bold text-[#15382F] md:text-[30px]">My Scans History</h2>
        <p className="mt-2 text-sm text-[#687D76]">Record of how many times the user has taken an MRI scan.</p>
      </div>

      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,.07)]">
              <SkeletonBlock className="size-11 rounded-xl" />
              <div className="flex-1 space-y-2"><SkeletonBlock className="h-3 w-20" /><SkeletonBlock className="h-7 w-12" /></div>
            </div>
          ))
        ) : (
          [
            ['Total MRI Visits', String(totalCount), Activity, 'bg-[#E3F4ED] text-[#16815F]'],
            ['Flagged', String(flaggedCount), Clock3, 'bg-[#FFF4C7] text-[#946B00]'],
            ['Not Flagged', String(completedCount), CheckCircle2, 'bg-[#DCF6E8] text-[#247C59]'],
          ].map(([title, value, Icon, style]) => (
            <motion.div initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} key={title} className="flex items-center gap-4 rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,.07)]">
              <div className={`grid size-11 place-items-center rounded-xl ${style}`}><Icon size={21} /></div>
              <div><p className="text-xs font-medium text-[#718078]">{title}</p><p className="mt-1 text-2xl font-bold text-[#173E35]">{value}</p></div>
            </motion.div>
          ))
        )}
      </section>

      <section className="mt-5 rounded-2xl border border-white bg-white p-4 shadow-[0_8px_30px_rgba(30,74,62,.07)] md:p-5">
        <div className="flex flex-col gap-3 xl:flex-row">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#DCEAE5] px-3">
            <Search size={18} className="text-[#82918C]" />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by Scan ID, user ID, filename, or finding..." className="h-11 w-full bg-transparent text-sm outline-none" />
          </label>
          <div className="flex flex-wrap gap-2">
            {['All Scans', 'Under Review', 'Completed'].map(item => (
              <button key={item} onClick={() => setFilter(item)} className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition ${filter === item ? 'bg-[#173F36] text-white' : 'border border-[#DCEAE5] text-[#61756E] hover:bg-[#F1F7F4]'}`}>{item === 'Under Review' ? 'Flagged' : item === 'Completed' ? 'Not Flagged' : item}</button>
            ))}
            <label className="flex items-center gap-2 rounded-xl border border-[#DCEAE5] px-3 text-xs text-[#61756E]">
              <SlidersHorizontal size={16} />
              <select value={sort} onChange={e => setSort(e.target.value)} className="h-9 bg-transparent outline-none">
                <option>Newest</option>
                <option>Oldest</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="mt-5 overflow-hidden rounded-2xl border border-white bg-white shadow-[0_8px_30px_rgba(30,74,62,.07)]">
          <SkeletonTable rows={4} />
        </div>
      ) : sorted.length ? (
        <div className="mt-5 overflow-hidden rounded-2xl border border-white bg-white shadow-[0_8px_30px_rgba(30,74,62,.07)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left">
              <thead className="bg-[#F7FAF8] text-[11px] uppercase tracking-wider text-[#7A8984]">
                <tr>
                  <th className="px-5 py-3">Scan #</th>
                  <th className="px-4 py-3">Scan ID</th>
                  <th className="px-4 py-3">User ID</th>
                  <th className="px-4 py-3">File</th>
                  <th className="px-4 py-3">Finding</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2EF]">
                {sorted.map((scan, index) => (
                  <tr key={scan.id} className="text-sm transition hover:bg-[#F8FCFA]">
                    <td className="px-5 py-4 font-semibold text-[#61736D]">{sorted.length - index}</td>
                    <td className="px-4 py-4 font-bold text-[#294C44]">{scan.id}</td>
                    <td className="px-4 py-4 text-[#61736D]">{scan.userId}</td>
                    <td className="px-4 py-4 text-[#61736D]">{scan.filename}</td>
                    <td className="px-4 py-4 text-[#294C44]">{scan.finding}</td>
                    <td className="px-4 py-4 text-[#61736D]">{scan.date}</td>
                    <td className="px-5 py-4"><ScanStatus status={scan.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-dashed border-[#C8DDD5] bg-white py-16 text-center">
          <Search className="mx-auto text-[#91A8A0]" />
          <h3 className="mt-3 font-bold text-[#294C44]">{backendOnline ? 'No MRI scan history yet' : 'Backend offline — start FastAPI on port 8000'}</h3>
          <p className="mt-1 text-sm text-[#718078]">MRI visits will appear here once uploaded.</p>
        </div>
      )}
    </main>
  )
}

const reports = [
  { id: 'REP_00411', scanId: 'MRI_00411', type: 'Brain MRI (T2)', date: 'November 30, 2026', status: 'Reviewed', reviewer: 'Dr. Meena', dimensions: '512 × 512 px', uploadDate: 'November 30, 2026' },
  { id: 'REP_00398', scanId: 'MRI_00398', type: 'Brain MRI (T1)', date: 'November 10, 2026', status: 'Reviewed', reviewer: 'Dr. Meena', dimensions: '256 × 256 px', uploadDate: 'November 10, 2026' },
  { id: 'REP_00427', scanId: 'MRI_00427', type: 'Brain MRI (T1)', date: 'December 22, 2026', status: 'Pending Review', reviewer: 'Not Assigned', dimensions: '256 × 256 px', uploadDate: 'December 22, 2026' },
]

function ReportStatus({ status }) {
  const styles = status === 'Reviewed'
    ? 'bg-[#DCF6E8] text-[#247C59]'
    : status === 'Requires Recheck'
      ? 'bg-[#FFE1E1] text-[#B42318]'
      : 'bg-[#FFF4C7] text-[#946B00]'
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}><span className="size-1.5 rounded-full bg-current" />{status}</span>
}

function downloadReport(report) {
  const doc = new jsPDF()
  doc.setFillColor(7, 55, 47)
  doc.rect(0, 0, 210, 28, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.text('NeuroNex', 14, 18)
  doc.setFontSize(9)
  doc.text('Brain MRI Review Assistant', 145, 18)
  doc.setTextColor(30, 50, 45)
  doc.setFontSize(16)
  doc.text('MRI Analysis Report — Demonstration', 14, 42)
  doc.setFontSize(10)
  doc.text(`Report ID: ${report.id}`, 14, 54)
  doc.text(`Associated Scan ID: ${report.scanId}`, 14, 61)
  doc.text(`Scan type: ${report.type}`, 14, 68)
  doc.text(`Report date: ${report.date}`, 14, 75)
  doc.text(`Review status: ${report.status}`, 14, 82)
  doc.text(`Reviewer: ${report.reviewer}`, 14, 89)
  doc.setFontSize(12)
  doc.text('Illustrative AI Analysis (Demo Only)', 14, 103)
  doc.setFontSize(10)
  doc.text('Predicted category: No Tumor (illustrative placeholder)', 14, 112)
  doc.text('Four-class probabilities: Glioma 18%, Meningioma 12%,', 14, 119)
  doc.text('No Tumor 58%, Pituitary 12%', 14, 126)
  doc.text('Model version: Demo model v0 — not connected', 14, 133)
  doc.setFontSize(12)
  doc.text('Professional Review', 14, 147)
  doc.setFontSize(10)
  doc.text(report.status === 'Reviewed' ? 'Professional review recorded in demonstration data.' : 'Pending professional review.', 14, 156)
  doc.setTextColor(190, 60, 60)
  doc.setFontSize(9)
  const disclaimer = 'Medical disclaimer: This document contains clearly labelled illustrative demonstration data, not verified medical findings. It requires interpretation by a qualified healthcare professional.'
  doc.text(doc.splitTextToSize(disclaimer, 182), 14, 178)
  doc.save(`${report.id}_NeuroNex_demo.pdf`)
}

function ReportPreview({ report, onClose, modelName }) {
  if (!report) return null
  const isLive = Boolean(report.raw)
  const probs = isLive
    ? Object.entries(report.raw.probabilities || {}).map(([k, v]) => [k, Math.round(Number(v) * 100)])
    : [['Glioma', 18], ['Meningioma', 12], ['No Tumor', 58], ['Pituitary', 12]]
  const origUrl = isLive && report.raw.has_heatmap ? `${API_BASE}/history/${report.raw.id}/image` : null
  const heatUrl = isLive && report.raw.has_heatmap ? `${API_BASE}/history/${report.raw.id}/heatmap` : null
  const exp = report.raw?.explanation

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] overflow-y-auto bg-[#102923]/70 p-3 backdrop-blur-sm md:p-6" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0 }} className="mx-auto max-w-5xl overflow-hidden rounded-2xl bg-[#F7FAF8] shadow-2xl">
        <div className="flex items-center justify-between bg-[#07372F] px-5 py-4 text-white">
          <div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl bg-[#D9F99D] text-[#07372F]"><BrainCircuit size={24} /></div><div><p className="font-bold">NeuroNex</p><p className="text-[10px] text-emerald-100/70">Brain MRI Review Assistant</p></div></div>
          <button onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-white/10"><X size={20} /></button>
        </div>
        <div className="p-5 md:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DDEAE5] pb-5">
            <div><p className="text-xs font-bold uppercase tracking-wider text-[#16815F]">MRI Report Preview</p><h3 className="mt-1 text-2xl font-bold text-[#173E35]">{report.id}</h3><p className="mt-1 text-sm text-[#718078]">Associated scan: {report.scanId} · {isLive ? report.raw.filename : 'Demo report'}</p></div>
            <ReportStatus status={report.status} />
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
            <div className="rounded-xl border border-[#E1EBE7] bg-white p-5">
              <h4 className="font-bold text-[#173E35]">Original MRI vs Flagged Spot (Grad-CAM)</h4>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  {origUrl ? <img src={origUrl} alt="Original MRI" className="h-52 w-full rounded-xl bg-[#152824] object-contain" /> : <div className="h-44 overflow-hidden rounded-xl"><MriPlaceholder /></div>}
                  <p className="mt-1.5 text-center text-xs font-semibold text-[#61756E]">Original MRI</p>
                </div>
                <div>
                  {heatUrl ? <img src={heatUrl} alt="Grad-CAM flagged spot" className="h-52 w-full rounded-xl bg-[#152824] object-contain" /> : <div className="relative h-44 overflow-hidden rounded-xl bg-[#263E39]"><div className="absolute left-1/2 top-1/2 size-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#EF4444_0%,#F59E0B_35%,transparent_70%)] opacity-70" /></div>}
                  <p className="mt-1.5 text-center text-xs font-semibold text-[#61756E]">Grad-CAM Flagged Spot</p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-[#E1EBE7] bg-white p-5">
              <h4 className="font-bold text-[#173E35]">AI Analysis</h4>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div><p className="text-xs text-[#718078]">Predicted category</p><p className="mt-1 text-lg font-bold text-[#294C44]">{isLive ? String(report.raw.predicted_class).toUpperCase() : 'No Tumor'}</p></div>
                <div><p className="text-xs text-[#718078]">Model version</p><p className="mt-1 text-sm font-semibold">{isLive ? modelName : 'Demo model v0'}</p></div>
              </div>
              <p className="mt-4 text-xs font-semibold text-[#61756E]">Four-class probabilities</p>
              {probs.map(([label, value]) => <div key={label} className="mt-2"><div className="flex justify-between text-xs"><span className="capitalize">{label}</span><b>{value}%</b></div><div className="mt-1 h-1.5 rounded-full bg-[#E8EFEC]"><div className="h-full rounded-full bg-[#16815F]" style={{ width: `${value}%` }} /></div></div>)}
            </div>
          </div>
          {isLive && (
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="rounded-xl border border-[#E1EBE7] bg-white p-5">
                <h4 className="font-bold text-[#173E35]">AI Summary ({report.raw.summary_source})</h4>
                <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-[#546B64]">{report.raw.summary}</p>
              </div>
              <div className="rounded-xl border border-[#E1EBE7] bg-white p-5">
                <h4 className="font-bold text-[#173E35]">Possible Causes & AI Next Steps</h4>
                {exp?.next_steps?.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-[#3C5C53]">
                    {exp.next_steps.map(step => <li key={step}><b>Next:</b> {step}</li>)}
                  </ul>
                )}
                {exp?.possible_causes?.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-[#61736D]">
                    {exp.possible_causes.map(cause => <li key={cause}>{cause}</li>)}
                  </ul>
                )}
              </div>
            </div>
          )}
          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button onClick={onClose} className="rounded-xl border border-[#CDE2DA] px-4 py-2.5 text-sm font-semibold text-[#61756E]">Close</button>
            <button onClick={() => isLive ? downloadLiveReportPdf(report.raw, modelName) : downloadReport(report)} className="flex items-center gap-2 rounded-xl bg-[#16815F] px-4 py-2.5 text-sm font-bold text-white"><Download size={16} /> Download PDF</button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

function MyReportsPage() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All Reports')
  const [sort, setSort] = useState('Newest First')
  const [pdfModal, setPdfModal] = useState(null)
  const [uploads, setUploads] = useState([])
  const [latestJudge, setLatestJudge] = useState(null)
  const [modelName, setModelName] = useState('cnn-v1')
  const [backendOnline, setBackendOnline] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const patientCode = (() => {
      try { return localStorage.getItem('neuronex-active-patient') || 'user001' } catch { return 'user001' }
    })()
    const uidParam = encodeURIComponent(patientCode)
    async function loadReports() {
      try {
        const [upRes, healthRes, judgeRes] = await Promise.all([
          fetch(`${API_BASE}/admin/patient-uploads?limit=100&user_id=${uidParam}`),
          fetch(`${API_BASE}/health`),
          fetch(`${API_BASE}/admin/reports?limit=1`),
        ])
        if (!active) return
        if (upRes.ok) {
          const data = await upRes.json()
          setUploads(Array.isArray(data) ? data : [])
          setBackendOnline(true)
        }
        if (healthRes.ok) {
          const h = await healthRes.json()
          if (h?.predictor_name) setModelName(h.predictor_name)
        }
        if (judgeRes.ok) {
          const jr = await judgeRes.json()
          if (Array.isArray(jr) && jr.length > 0) setLatestJudge(jr[0])
        }
      } catch {
        if (active) setBackendOnline(false)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadReports()
    return () => { active = false }
  }, [])

  const sourceReports = backendOnline
    ? uploads.map(u => {
        const flagged = u.patient_status === 'FLAGGED'
        const pdfUrl = `${API_BASE}/admin/patient-uploads/${u.id}/pdf`
        const storagePath = u.storage_path || `${u.user_id}/documents/CASE_${String(u.id).padStart(5, '0')}/full_marked_report.pdf`
        return {
          id: `CASE_${String(u.id).padStart(5, '0')}`,
          userId: u.user_id || 'user001',
          type: `${String(u.majority_class || '').toUpperCase()} (${u.flagged_count}/${u.total_scans} flagged)`,
          date: formatShortDate(u.created_at),
          status: flagged ? 'Pending Review' : 'Reviewed',
          source: u.summary_source || 'template',
          summary: u.unified_summary || '',
          storagePath,
          pdfUrl,
          raw: u,
        }
      })
    : []

  const filtered = sourceReports.filter(report => (
    (!query || `${report.id} ${report.userId} ${report.type} ${report.storagePath}`.toLowerCase().includes(query.toLowerCase())) &&
    (filter === 'All Reports' || (filter === 'Not Flagged' ? report.status === 'Reviewed' : report.status === 'Pending Review'))
  ))
  const sorted = [...filtered].sort((a, b) => sort === 'Newest First' ? sourceReports.indexOf(a) - sourceReports.indexOf(b) : sourceReports.indexOf(b) - sourceReports.indexOf(a))

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-6 md:px-8 md:py-8">
      <TopLoadingBar active={loading} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#438171]">
            Supabase PDF Reports · {loading ? 'Syncing…' : backendOnline ? `${sourceReports.length} stored PDF report(s)` : 'Offline'}
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[#15382F] md:text-[30px]">My MRI Reports</h2>
          <p className="mt-2 text-sm text-[#687D76]">
            Finalized multi-slice marked PDF reports stored in Supabase Storage ({modelName}{latestJudge ? ` · Judge: ${latestJudge.verdict}` : ''}).
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Total PDF Reports', String(sourceReports.length), FileText, 'bg-[#E3F4ED] text-[#16815F]', 'From Supabase patient_uploads'],
          ['Not Flagged', String(sourceReports.filter(r => r.status === 'Reviewed').length), BadgeCheck, 'bg-[#DCF6E8] text-[#247C59]', 'Computed from stored cases'],
          ['Flagged Cases', String(sourceReports.filter(r => r.status === 'Pending Review').length), Clock3, 'bg-[#FFF4C7] text-[#946B00]', 'Requires clinician review'],
          ['Latest Report', sourceReports[0]?.date || 'N/A', CalendarDays, 'bg-[#E1EAFE] text-[#4772B8]', 'Most recent stored PDF'],
        ].map(([title, value, Icon, style, note]) => (
          <motion.div initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} key={title} className="rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,.07)]">
            <div className="flex items-center gap-3">
              <div className={`grid size-11 place-items-center rounded-xl ${style}`}><Icon size={21} /></div>
              <div><p className="text-xs text-[#718078]">{title}</p><p className="mt-1 text-lg font-bold text-[#173E35]">{value}</p></div>
            </div>
            <p className="mt-3 text-[10px] text-[#87958F]">{note}</p>
          </motion.div>
        ))}
      </div>

      <section className="mt-5 rounded-2xl border border-white bg-white p-4 shadow-[0_8px_30px_rgba(30,74,62,.07)] md:p-5">
        <label className="flex items-center gap-2 rounded-xl border border-[#DCEAE5] px-3">
          <Search size={18} className="text-[#82918C]" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by Case ID, user ID, finding, or storage path..." className="h-11 w-full bg-transparent text-sm outline-none" />
        </label>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {['All Reports', 'Not Flagged', 'Flagged'].map(item => (
            <button key={item} onClick={() => setFilter(item)} className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition ${filter === item ? 'bg-[#173F36] text-white' : 'border border-[#DCEAE5] text-[#61756E] hover:bg-[#F1F7F4]'}`}>{item}</button>
          ))}
          <select value={sort} onChange={e => setSort(e.target.value)} className="ml-auto h-10 rounded-xl border border-[#DCEAE5] px-3 text-xs text-[#61756E] outline-none">
            <option>Newest First</option>
            <option>Oldest First</option>
          </select>
        </div>
      </section>

      {loading ? (
        <div className="mt-5 overflow-hidden rounded-2xl border border-white bg-white shadow-[0_8px_30px_rgba(30,74,62,.07)]">
          <SkeletonTable rows={4} />
        </div>
      ) : sorted.length ? (
        <div className="mt-5 space-y-4">
          {sorted.map(report => (
            <article key={report.id} className="rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,.07)]">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-bold text-[#173E35]">{report.id}</h3>
                    <ReportStatus status={report.status} />
                    <span className="rounded-full bg-[#EDF5F1] px-2.5 py-1 text-[11px] font-semibold text-[#16815F]">User: {report.userId}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[#294C44]">{report.type}</p>
                  <p className="mt-1 text-xs text-[#718078]">{report.date} · AI Summary: {report.source} · Path: <code>{report.storagePath}</code></p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setPdfModal(report)} className="rounded-xl bg-[#16815F] px-4 py-2 text-xs font-bold text-white hover:bg-[#126C50]">View Stored PDF</button>
                  <a href={report.pdfUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-xl border border-[#CDE2DA] px-3.5 py-2 text-xs font-semibold text-[#16815F] hover:bg-[#ECF8F3]">
                    <Download size={15} /> Open / Download
                  </a>
                </div>
              </div>
              {report.summary && (
                <p className="mt-3 rounded-xl bg-[#F4FAF7] p-3 text-xs leading-relaxed text-[#3C5C53]">{report.summary}</p>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-dashed border-[#C8DDD5] bg-white py-16 text-center">
          <Search className="mx-auto text-[#91A8A0]" />
          <h3 className="mt-3 font-bold text-[#294C44]">{backendOnline ? 'No stored PDF reports match your filters' : 'Backend offline — start FastAPI on port 8000'}</h3>
          <p className="mt-1 text-sm text-[#718078]">Upload scans via Streamlit to generate a unified PDF stored in Supabase.</p>
        </div>
      )}

      {pdfModal && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-[#102923]/75 p-4 backdrop-blur-sm" onMouseDown={e => e.target === e.currentTarget && setPdfModal(null)}>
          <div className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E6EEEA] px-5 py-3">
              <div>
                <h3 className="font-bold text-[#173E35]">{pdfModal.id} — Stored Multi-Slice PDF</h3>
                <p className="text-xs text-[#718078]">{pdfModal.storagePath}</p>
              </div>
              <div className="flex items-center gap-2">
                <a href={pdfModal.pdfUrl} target="_blank" rel="noreferrer" className="rounded-lg border border-[#CDE2DA] px-3 py-1.5 text-xs font-semibold text-[#16815F]">Open in New Tab</a>
                <button type="button" onClick={() => setPdfModal(null)} className="grid size-9 place-items-center rounded-full hover:bg-[#EDF5F1]" aria-label="Close PDF viewer"><X size={20} /></button>
              </div>
            </div>
            <iframe title={`${pdfModal.id} PDF Report`} src={pdfModal.pdfUrl} className="h-full w-full flex-1 border-0" />
          </div>
        </div>
      )}
    </main>
  )
}

const appointmentsSeed = [
  { id: 'APT_001', type: 'MRI Review Consultation', doctor: 'Dr. Meena', date: '2027-01-05', displayDate: 'January 5, 2027', time: '10:30 AM', status: 'Confirmed', mode: 'In-person Consultation', location: 'NeuroNex Medical Review Centre (Demo Location)' },
  { id: 'APT_002', type: 'Follow-up Consultation', doctor: 'Dr. Arjun', date: '2027-01-12', displayDate: 'January 12, 2027', time: '11:00 AM', status: 'Confirmed', mode: 'Video Consultation', location: 'NeuroNex Virtual Care (Demo)' },
  { id: 'APT_003', type: 'MRI Review', doctor: 'Dr. Meena', date: '2026-11-30', displayDate: 'November 30, 2026', time: '02:00 PM', status: 'Completed', mode: 'In-person Consultation', location: 'NeuroNex Medical Review Centre (Demo Location)' },
  { id: 'APT_004', type: 'General Consultation', doctor: 'Dr. Arjun', date: '2026-11-15', displayDate: 'November 15, 2026', time: '09:30 AM', status: 'Cancelled', mode: 'In-person Consultation', location: 'NeuroNex Medical Review Centre (Demo Location)' },
]

function AppointmentStatus({ status }) {
  const styles = status === 'Confirmed' ? 'bg-[#DCF6E8] text-[#247C59]' : status === 'Completed' ? 'bg-[#DBEAFE] text-[#2563A8]' : 'bg-[#FFE1E1] text-[#B42318]'
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}><span className="size-1.5 rounded-full bg-current" />{status}</span>
}

function AppointmentModal({ appointment, mode, onClose, onSave }) {
  const [date, setDate] = useState(appointment?.date || '2027-01-06')
  const [time, setTime] = useState(appointment?.time || '10:30 AM')
  const [type, setType] = useState(appointment?.type || 'MRI Review Consultation')
  if (!appointment && mode !== 'book') return null
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] grid place-items-center bg-[#102923]/70 p-4 backdrop-blur-sm" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl md:p-6">
        <div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-[#16815F]">{mode === 'book' ? 'New appointment' : mode === 'reschedule' ? 'Reschedule' : 'Appointment details'}</p><h3 className="mt-1 text-xl font-bold text-[#173E35]">{mode === 'book' ? 'Book New Appointment' : appointment?.type}</h3></div><button onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-[#EDF5F1]"><X size={20} /></button></div>
        {mode === 'details' ? (
          <div className="mt-5 space-y-3 rounded-xl bg-[#F7FAF8] p-4 text-sm"><div className="flex justify-between"><span className="text-[#718078]">Appointment ID</span><b>{appointment.id}</b></div><div className="flex justify-between"><span className="text-[#718078]">Doctor</span><b>{appointment.doctor}</b></div><div className="flex justify-between"><span className="text-[#718078]">Date</span><b>{appointment.displayDate}</b></div><div className="flex justify-between"><span className="text-[#718078]">Time</span><b>{appointment.time}</b></div><div className="pt-2"><p className="text-xs text-[#718078]">Location</p><p className="mt-1 font-semibold">{appointment.location}</p></div></div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-semibold text-[#61756E] sm:col-span-2">Appointment Type<select value={type} onChange={e => setType(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#DCEAE5] px-3 text-sm"><option>MRI Review Consultation</option><option>Follow-up Consultation</option><option>General Consultation</option></select></label>
            <label className="text-xs font-semibold text-[#61756E]">Date<input type="date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#DCEAE5] px-3 text-sm" /></label>
            <label className="text-xs font-semibold text-[#61756E]">Time<select value={time} onChange={e => setTime(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#DCEAE5] px-3 text-sm"><option>09:30 AM</option><option>10:30 AM</option><option>11:00 AM</option><option>02:00 PM</option></select></label>
          </div>
        )}
        <div className="mt-5 flex justify-end gap-3"><button onClick={onClose} className="rounded-xl border border-[#CDE2DA] px-4 py-2.5 text-sm font-semibold text-[#61756E]">Close</button>{mode !== 'details' && <button onClick={() => onSave({ date, time, type })} className="rounded-xl bg-[#16815F] px-4 py-2.5 text-sm font-bold text-white">{mode === 'book' ? 'Book Appointment' : 'Save Changes'}</button>}</div>
      </motion.div>
    </motion.div>
  )
}

function AppointmentsPage() {
  const activeUser = (() => {
    try {
      return localStorage.getItem('neuronex-active-patient') || 'user001'
    } catch {
      return 'user001'
    }
  })()
  const [appointments, setAppointments] = useState([])
  const [loadingApts, setLoadingApts] = useState(true)
  const [aptError, setAptError] = useState('')
  const [doctorAvailableDates, setDoctorAvailableDates] = useState([])
  const [month, setMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  })
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [modal, setModal] = useState(null)

  const formatAptDate = iso => {
    if (!iso) return '-'
    const d = new Date(`${iso}T12:00:00`)
    return Number.isNaN(d.getTime())
      ? iso
      : d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  }

  const mapAptRow = row => ({
    dbId: row.id,
    id: row.appointment_code || `APT_${String(row.id).padStart(3, '0')}`,
    type: row.appointment_type || 'MRI Review Consultation',
    doctor: row.doctors?.full_name || 'Dr. Meena',
    date: row.appointment_date,
    displayDate: formatAptDate(row.appointment_date),
    time: row.appointment_time || '10:30 AM',
    status: row.status || 'Confirmed',
    mode: row.mode || 'In-person Consultation',
    location: row.location || 'NeuroNex Medical Review Centre',
  })

  const loadAppointments = async () => {
    setLoadingApts(true)
    setAptError('')
    try {
      const [aptRes, availRes] = await Promise.all([
        fetch(`${API_BASE}/appointments?user_id=${encodeURIComponent(activeUser)}`),
        fetch(`${API_BASE}/doctor-availability`),
      ])
      if (aptRes.ok) {
        const rows = await aptRes.json()
        setAppointments(Array.isArray(rows) ? rows.map(mapAptRow) : [])
      } else {
        setAptError(`Failed to load appointments (${aptRes.status}).`)
      }
      if (availRes.ok) {
        const availRows = await availRes.json()
        if (Array.isArray(availRows)) {
          setDoctorAvailableDates(availRows.filter(r => r.is_available !== false).map(r => r.available_date))
        }
      }
    } catch {
      setAptError(`Cannot reach backend API at ${API_BASE}. Make sure uvicorn is running.`)
    } finally {
      setLoadingApts(false)
    }
  }

  useEffect(() => {
    loadAppointments()
  }, [activeUser])

  const toISO = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const firstDay = new Date(year, monthIndex, 1).getDay()
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const prevMonth = () => setMonth(new Date(year, monthIndex - 1, 1))
  const nextMonth = () => setMonth(new Date(year, monthIndex + 1, 1))
  const monthLabel = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const selectedAppointments = appointments.filter(item => item.date === selectedDate)
  const filtered = appointments.filter(item => (
    (!query || `${item.id} ${item.type} ${item.doctor}`.toLowerCase().includes(query.toLowerCase())) &&
    (statusFilter === 'All' || item.status === statusFilter)
  ))
  const next = appointments.find(item => item.status === 'Confirmed')
  const saveModal = async values => {
    setAptError('')
    try {
      if (modal.mode === 'reschedule') {
        const res = await fetch(`${API_BASE}/appointments/${modal.appointment.dbId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            appointment_date: values.date,
            appointment_time: values.time,
            appointment_type: values.type,
          }),
        })
        if (!res.ok) {
          const d = await res.json().catch(() => ({}))
          throw new Error(d?.detail || `Failed to reschedule (${res.status})`)
        }
      } else if (modal.mode === 'book') {
        const res = await fetch(`${API_BASE}/appointments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: activeUser,
            appointment_type: values.type || 'MRI Review Consultation',
            appointment_date: values.date,
            appointment_time: values.time || '10:30 AM',
            mode: 'In-person Consultation',
            location: 'NeuroNex Medical Review Centre',
            status: 'Confirmed',
          }),
        })
        if (!res.ok) {
          const d = await res.json().catch(() => ({}))
          throw new Error(d?.detail || `Failed to book appointment (${res.status})`)
        }
      }
      setModal(null)
      await loadAppointments()
    } catch (err) {
      setAptError(err instanceof Error ? err.message : 'Failed to save appointment.')
    }
  }
  const cancelNext = async () => {
    if (!next?.dbId) return
    setAptError('')
    try {
      const res = await fetch(`${API_BASE}/appointments/${next.dbId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Cancelled' }),
      })
      if (!res.ok) throw new Error(`Failed to cancel appointment (${res.status})`)
      await loadAppointments()
    } catch (err) {
      setAptError(err instanceof Error ? err.message : 'Failed to cancel appointment.')
    }
  }
  const confirmedCount = appointments.filter(a => a.status === 'Confirmed').length
  const completedCount = appointments.filter(a => a.status === 'Completed').length
  const cancelledCount = appointments.filter(a => a.status === 'Cancelled').length
  return (
    <main className="mx-auto max-w-[1440px] px-4 py-6 md:px-8 md:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#438171]">Care schedule · {activeUser}</p><h2 className="mt-1 text-2xl font-bold text-[#15382F] md:text-[30px]">My Appointments</h2><p className="mt-2 text-sm text-[#687D76]">Schedule and manage your MRI consultations and review appointments (live Supabase).</p></div>
        <button onClick={() => setModal({ mode: 'book' })} className="flex items-center justify-center gap-2 rounded-xl bg-[#16815F] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-900/10 transition hover:-translate-y-0.5 hover:bg-[#126C50]"><Plus size={18} /> Book New Appointment</button>
      </div>
      {aptError && <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">{aptError}</div>}
      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Total Appointments', String(appointments.length).padStart(2, '0'), CalendarDays, 'bg-[#E3F4ED] text-[#16815F]'],
          ['Upcoming', String(confirmedCount).padStart(2, '0'), Clock3, 'bg-[#DBEAFE] text-[#2563A8]'],
          ['Completed', String(completedCount).padStart(2, '0'), CheckCircle2, 'bg-[#DCF6E8] text-[#247C59]'],
          ['Cancelled', String(cancelledCount).padStart(2, '0'), AlertTriangle, 'bg-[#FFE1E1] text-[#B42318]'],
        ].map(([title, value, Icon, style]) => <motion.div initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} key={title} className="rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,.07)]"><div className="flex items-center gap-3"><div className={`grid size-11 place-items-center rounded-xl ${style}`}><Icon size={21} /></div><div><p className="text-xs text-[#718078]">{title}</p><p className="mt-1 text-2xl font-bold text-[#173E35]">{loadingApts ? '…' : value}</p></div></div><p className="mt-3 text-[10px] text-[#87958F]">Live Supabase count</p></motion.div>)}
      </section>

      {next && (
        <section className="mt-5 overflow-hidden rounded-2xl bg-[#173F36] text-white shadow-[0_12px_35px_rgba(23,63,54,.18)]">
          <div className="grid md:grid-cols-[1fr_210px]">
            <div className="p-5 md:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9FCBBB]">Next scheduled appointment</p><h3 className="mt-2 text-xl font-bold">{next.type}</h3></div><span className="rounded-full bg-[#54C99B] px-3 py-1 text-xs font-bold text-[#10372F]">{next.status}</span></div>
              <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                <div><p className="text-[#98BBB0]">Appointment ID</p><b className="mt-1 block">{next.id}</b></div><div><p className="text-[#98BBB0]">Doctor</p><b className="mt-1 flex items-center gap-1.5"><Stethoscope size={15} /> {next.doctor}</b></div>
                <div><p className="text-[#98BBB0]">Date & Time</p><b className="mt-1 block">{next.displayDate} · {next.time}</b></div><div><p className="text-[#98BBB0]">Mode</p><b className="mt-1 flex items-center gap-1.5">{next.mode.includes('person') ? <MapPin size={15} /> : <Video size={15} />} {next.mode}</b></div>
              </div>
              <p className="mt-4 text-xs text-[#BBD1CA]"><MapPin size={13} className="mr-1 inline" />{next.location}</p>
              <div className="mt-5 flex flex-wrap gap-2"><button onClick={() => setModal({ mode: 'details', appointment: next })} className="rounded-xl bg-[#54C99B] px-4 py-2.5 text-sm font-bold text-[#10372F]">View Details</button><button onClick={() => setModal({ mode: 'reschedule', appointment: next })} className="rounded-xl border border-white/25 px-4 py-2.5 text-sm font-semibold">Reschedule</button><button onClick={cancelNext} className="rounded-xl border border-red-300/30 px-4 py-2.5 text-sm font-semibold text-red-200">Cancel Appointment</button></div>
            </div>
            <div className="flex items-center justify-center bg-white/[0.07] p-5"><div className="grid size-36 grid-rows-[1fr_auto] place-items-center rounded-full border border-[#54C99B]/50 text-center"><div><p className="text-xs uppercase tracking-widest text-[#9FCBBB]">{new Date(`${next.date}T12:00:00`).toLocaleDateString('en-US', { month: 'long' })}</p><p className="text-5xl font-bold">{String(new Date(`${next.date}T12:00:00`).getDate()).padStart(2, '0')}</p></div><p className="mb-4 text-xs text-[#9FCBBB]">{new Date(`${next.date}T12:00:00`).getFullYear()} · {next.time}</p></div></div>
          </div>
        </section>
      )}

      <section className="mt-5 rounded-2xl border border-emerald-200/70 bg-emerald-50/70 p-5 shadow-[0_8px_30px_rgba(30,74,62,.05)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#16815F]">Doctor Availability (Live)</p>
            <h3 className="mt-0.5 text-base font-bold text-[#173E35]">Dr. Meena — Marked Available Dates</h3>
          </div>
          <span className="rounded-full bg-emerald-200/80 px-3 py-1 text-xs font-bold text-emerald-900">
            {doctorAvailableDates.length} Available
          </span>
        </div>
        {doctorAvailableDates.length === 0 ? (
          <p className="mt-3 text-xs text-[#5B726A]">
            No doctor-available dates are marked yet. Remaining dates are still open for normal appointments.
          </p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {doctorAvailableDates.map(d => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  const dt = new Date(`${d}T12:00:00`)
                  if (!Number.isNaN(dt.getTime())) setMonth(new Date(dt.getFullYear(), dt.getMonth(), 1))
                  setSelectedDate(d)
                  setModal({ mode: 'book', appointment: { date: d, time: '10:30 AM', type: 'MRI Review Consultation' } })
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400 bg-white px-3 py-2 text-xs font-bold text-emerald-900 shadow-sm transition hover:bg-emerald-600 hover:text-white"
              >
                <CheckCircle2 size={14} />
                {new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="mt-5 grid gap-5 xl:grid-cols-[1.1fr_.9fr]">
        <div className="rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,.07)]">
          <div className="flex items-center justify-between"><button onClick={prevMonth} className="grid size-9 place-items-center rounded-lg border border-[#DCEAE5]"><ChevronLeft size={18} /></button><h3 className="font-bold text-[#173E35]">{monthLabel}</h3><button onClick={nextMonth} className="grid size-9 place-items-center rounded-lg border border-[#DCEAE5]"><ChevronRight size={18} /></button></div>
          <div className="mt-5 grid grid-cols-7 text-center text-[11px] font-semibold text-[#87958F]">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(day => <div key={day} className="pb-2">{day}</div>)}</div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const date = toISO(new Date(year, monthIndex, day))
              const dayAppointments = appointments.filter(item => item.date === date)
              const isDoctorAvailable = doctorAvailableDates.includes(date)
              return (
                <button
                  key={day}
                  onClick={() => setSelectedDate(date)}
                  title={isDoctorAvailable ? 'Doctor Available' : 'Normal Appointment Date'}
                  className={`relative aspect-square min-h-10 rounded-xl text-xs transition ${
                    selectedDate === date
                      ? 'bg-[#16815F] font-bold text-white ring-2 ring-[#16815F]/40'
                      : isDoctorAvailable
                        ? 'border border-emerald-400 bg-emerald-100 font-bold text-emerald-900 hover:bg-emerald-200'
                        : 'text-[#294C44] hover:bg-[#EDF5F1]'
                  }`}
                >
                  {day}
                  {(isDoctorAvailable || dayAppointments.length > 0) && (
                    <span className="absolute bottom-1 left-1/2 flex -translate-x-1/2 gap-0.5">
                      {isDoctorAvailable && <i className="size-1.5 rounded-full bg-emerald-600" />}
                      {dayAppointments.map(item => (
                        <i key={item.id} className={`size-1.5 rounded-full ${item.status === 'Confirmed' ? 'bg-[#16815F]' : item.status === 'Completed' ? 'bg-[#2563A8]' : 'bg-[#DC2626]'}`} />
                      ))}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-[10px] text-[#718078]">
            <span><i className="mr-1 inline-block size-2 rounded-full bg-emerald-500" />Doctor Available</span>
            <span><i className="mr-1 inline-block size-2 rounded-full border border-slate-300 bg-white" />Normal Appointment</span>
            <span><i className="mr-1 inline-block size-2 rounded-full bg-[#16815F]" />Confirmed</span>
            <span><i className="mr-1 inline-block size-2 rounded-full bg-[#2563A8]" />Completed</span>
            <span><i className="mr-1 inline-block size-2 rounded-full bg-[#DC2626]" />Cancelled</span>
          </div>
        </div>
        <div className="rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,.07)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-[#173E35]">Appointments on {new Date(`${selectedDate}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</h3>
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${doctorAvailableDates.includes(selectedDate) ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
              {doctorAvailableDates.includes(selectedDate) ? 'Doctor Available' : 'Normal Appointment'}
            </span>
          </div>
          {selectedAppointments.length ? <div className="mt-4 space-y-3">{selectedAppointments.map(item => <div key={item.id} className="rounded-xl border border-[#DCEAE5] p-4"><div className="flex items-start justify-between gap-2"><div><p className="text-sm font-bold text-[#294C44]">{item.type}</p><p className="mt-1 text-xs text-[#718078]">{item.time} · {item.doctor}</p></div><AppointmentStatus status={item.status} /></div></div>)}</div> : <div className="mt-4 rounded-xl border border-dashed border-[#C8DDD5] py-12 text-center text-sm text-[#718078]">No appointments scheduled.</div>}
        </div>
      </section>

      <section className="mt-5 overflow-hidden rounded-2xl border border-white bg-white shadow-[0_8px_30px_rgba(30,74,62,.07)]">
        <div className="flex flex-col gap-3 p-5 md:flex-row md:items-center"><h3 className="font-bold text-[#173E35] md:mr-2">All Appointments</h3><label className="flex flex-1 items-center gap-2 rounded-xl border border-[#DCEAE5] px-3 md:max-w-md"><Search size={17} className="text-[#82918C]" /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search appointments..." className="h-10 w-full bg-transparent text-sm outline-none" /></label><select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="h-10 rounded-xl border border-[#DCEAE5] px-3 text-xs text-[#61756E]"><option>All</option><option>Confirmed</option><option>Completed</option><option>Cancelled</option></select></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[940px] text-left"><thead className="bg-[#F7FAF8] text-[11px] uppercase tracking-wider text-[#7A8984]"><tr><th className="px-5 py-3">Appointment ID</th><th className="px-4 py-3">Appointment Type</th><th className="px-4 py-3">Doctor</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Time</th><th className="px-4 py-3">Status</th><th className="px-5 py-3">Action</th></tr></thead><tbody className="divide-y divide-[#EDF2EF]">{filtered.map(item => <tr key={item.id} className="text-sm hover:bg-[#F8FCFA]"><td className="px-5 py-4 font-bold text-[#294C44]">{item.id}</td><td className="px-4 py-4 text-[#61736D]">{item.type}</td><td className="px-4 py-4 text-[#61736D]">{item.doctor}</td><td className="px-4 py-4 text-[#61736D]">{item.displayDate}</td><td className="px-4 py-4 text-[#61736D]">{item.time}</td><td className="px-4 py-4"><AppointmentStatus status={item.status} /></td><td className="px-5 py-4"><button onClick={() => setModal({ mode: 'details', appointment: item })} className="rounded-lg border border-[#CDE2DA] px-3 py-2 text-xs font-semibold text-[#16815F]">View Details</button></td></tr>)}</tbody></table></div>
        {!filtered.length && <div className="py-12 text-center text-sm text-[#718078]">No appointments match your search.</div>}
      </section>
      <AnimatePresence>{modal && <AppointmentModal appointment={modal.appointment} mode={modal.mode} onClose={() => setModal(null)} onSave={saveModal} />}</AnimatePresence>
    </main>
  )
}

function PasswordModal({ onClose, notify }) {
  const [values, setValues] = useState({ current: '', next: '', confirm: '' })
  const [error, setError] = useState('')
  const submit = e => {
    e.preventDefault()
    if (!values.current || !values.next || !values.confirm) { setError('Complete all password fields.'); return }
    if (values.next.length < 8) { setError('New password must be at least 8 characters.'); return }
    if (values.next !== values.confirm) { setError('New password and confirmation do not match.'); return }
    notify('Password validation passed. Demo password not stored.', 'success')
    onClose()
  }
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] grid place-items-center bg-[#102923]/70 p-4 backdrop-blur-sm" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl md:p-6">
        <div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-[#16815F]">Account security</p><h3 className="mt-1 text-xl font-bold text-[#173E35]">Change Password</h3></div><button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-[#EDF5F1]"><X size={20} /></button></div>
        {['current', 'next', 'confirm'].map((field, i) => <label key={field} className="mt-4 block text-xs font-semibold text-[#61756E]">{i === 0 ? 'Current password' : i === 1 ? 'New password' : 'Confirm new password'}<input type="password" value={values[field]} onChange={e => setValues(v => ({ ...v, [field]: e.target.value }))} className="mt-1 h-11 w-full rounded-xl border border-[#DCEAE5] px-3 text-sm outline-none focus:border-[#16815F]" /></label>)}
        {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>}
        <p className="mt-3 text-[11px] leading-relaxed text-[#87958F]">Frontend demonstration: passwords are not stored or transmitted.</p>
        <div className="mt-5 flex justify-end gap-3"><button type="button" onClick={onClose} className="rounded-xl border border-[#CDE2DA] px-4 py-2.5 text-sm font-semibold">Cancel</button><button type="submit" className="rounded-xl bg-[#16815F] px-4 py-2.5 text-sm font-bold text-white">Save Changes</button></div>
      </form>
    </motion.div>
  )
}

function ProfilePage({ activePatient, activePatientCode, onPatientUpdated }) {
  const toForm = p => ({
    full_name: p?.full_name || '',
    date_of_birth: p?.date_of_birth || '',
    age: p?.age ?? '',
    gender: p?.gender || '',
    blood_group: p?.blood_group || '',
    phone: p?.phone || '',
    email: p?.email || '',
    address: p?.address || '',
    emergency_contact: p?.emergency_contact || '',
    medical_history: p?.medical_history || '',
    symptoms: p?.symptoms || '',
  })

  const [form, setForm] = useState(() => toForm(activePatient))
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [logs, setLogs] = useState([])
  const [toast, setToast] = useState(null)

  useEffect(() => {
    setForm(toForm(activePatient))
  }, [activePatient])

  const patientCode = activePatient?.patient_code || activePatientCode || 'user001'
  useEffect(() => {
    fetch(`${API_BASE}/admin/logs?user_id=${encodeURIComponent(patientCode)}&limit=6`)
      .then(res => res.ok ? res.json() : [])
      .then(data => setLogs(Array.isArray(data) ? data : []))
      .catch(() => setLogs([]))
  }, [patientCode])

  const notify = (message, tone = 'success') => {
    setToast({ message, tone })
    setTimeout(() => setToast(null), 3500)
  }

  const initials = (form.full_name || patientCode)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('') || 'PT'

  const saveProfile = async () => {
    setSaving(true)
    try {
      const payload = {
        ...form,
        age: form.age === '' || form.age === null ? null : Number(form.age),
      }
      const res = await fetch(`${API_BASE}/patients/${encodeURIComponent(patientCode)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.detail || `HTTP ${res.status}`)
      }
      const updated = await res.json()
      setForm(toForm(updated))
      setEditing(false)
      if (onPatientUpdated) onPatientUpdated(updated)
      notify('Patient profile saved to Supabase.', 'success')
    } catch (exc) {
      notify(`Save failed: ${exc.message}`, 'error')
    } finally {
      setSaving(false)
    }
  }

  const cancelEdit = () => {
    setForm(toForm(activePatient))
    setEditing(false)
  }

  const displayVal = v => (v === null || v === undefined || String(v).trim() === '' ? 'Not provided' : String(v))

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-6 md:px-8 md:py-8">
      <AnimatePresence>{toast && <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} className={`fixed right-5 top-20 z-[80] rounded-xl px-4 py-3 text-sm font-semibold shadow-xl ${toast.tone === 'error' ? 'bg-red-600 text-white' : 'bg-[#173F36] text-white'}`}>{toast.message}</motion.div>}</AnimatePresence>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#438171]">Supabase patient profile</p>
          <h2 className="mt-1 text-2xl font-bold text-[#15382F] md:text-[30px]">My Profile</h2>
          <p className="mt-2 text-sm text-[#687D76]">Live patient information loaded from and saved directly to Supabase.</p>
        </div>
        {!editing && (
          <button onClick={() => setEditing(true)} className="flex items-center justify-center gap-2 rounded-xl bg-[#16815F] px-4 py-3 text-sm font-bold text-white"><Pencil size={16} /> Edit Profile</button>
        )}
      </div>

      <motion.section initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mt-6 overflow-hidden rounded-2xl bg-[linear-gradient(120deg,#DFF3EA,#EFF8F3)] p-5 md:p-7">
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <div className="grid size-24 place-items-center rounded-full border-4 border-white bg-[#CBE8DE] text-3xl font-bold text-[#176B58] shadow-lg">{initials}</div>
          <div className="text-center sm:text-left">
            <h3 className="text-2xl font-bold text-[#173E35]">{displayVal(form.full_name)}</h3>
            <p className="mt-1 text-sm text-[#61756E]">Patient Code: <b>{patientCode}</b> · Role: Patient</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              <span className="rounded-full bg-[#DCF6E8] px-3 py-1 text-xs font-bold text-[#247C59]">Live Supabase Record</span>
              {activePatient?.created_at && <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-[#61756E]">Created {formatShortDate(activePatient.created_at)}</span>}
            </div>
          </div>
        </div>
      </motion.section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.3fr_.7fr]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,.07)] md:p-6">
            <h3 className="font-bold text-[#173E35]">Personal Information</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {[
                ['Full Name', 'full_name', 'text'],
                ['Date of Birth (YYYY-MM-DD)', 'date_of_birth', 'text'],
                ['Age', 'age', 'number'],
                ['Gender', 'gender', 'select:Male,Female,Other,Prefer not to say'],
                ['Blood Group', 'blood_group', 'select:A+,A-,B+,B-,AB+,AB-,O+,O-'],
                ['Phone Number', 'phone', 'text'],
                ['Email Address', 'email', 'email'],
                ['Address', 'address', 'textarea'],
              ].map(([label, field, type]) => (
                <div key={field}>
                  <p className="text-xs text-[#718078]">{label}</p>
                  {editing ? (
                    type.startsWith('select:') ? (
                      <select value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-[#DCEAE5] bg-white px-3 text-sm outline-none">
                        <option value="">Not provided</option>
                        {type.slice(7).split(',').map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    ) : type === 'textarea' ? (
                      <textarea value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} className="mt-1 min-h-16 w-full rounded-lg border border-[#DCEAE5] px-3 py-2 text-sm outline-none" />
                    ) : (
                      <input type={type} value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-[#DCEAE5] px-3 text-sm outline-none" />
                    )
                  ) : (
                    <p className="mt-1 text-sm font-semibold text-[#294C44]">{displayVal(form[field])}</p>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,.07)] md:p-6">
            <h3 className="font-bold text-[#173E35]">Medical Information</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {[
                ['Emergency Contact', 'emergency_contact'],
                ['Relevant Medical History', 'medical_history'],
                ['Current Symptoms', 'symptoms'],
              ].map(([label, field]) => (
                <div key={field}>
                  <p className="text-xs text-[#718078]">{label}</p>
                  {editing ? (
                    <textarea value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} className="mt-1 min-h-16 w-full rounded-lg border border-[#DCEAE5] px-3 py-2 text-sm outline-none" />
                  ) : (
                    <p className="mt-1 text-sm font-semibold text-[#294C44]">{displayVal(form[field])}</p>
                  )}
                </div>
              ))}
            </div>
            {editing && (
              <div className="mt-5 flex justify-end gap-3">
                <button onClick={cancelEdit} disabled={saving} className="rounded-xl border border-[#CDE2DA] px-4 py-2.5 text-sm font-semibold">Cancel</button>
                <button onClick={saveProfile} disabled={saving} className="rounded-xl bg-[#16815F] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">{saving ? 'Saving to Supabase…' : 'Save to Supabase'}</button>
              </div>
            )}
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,.07)]">
            <h3 className="font-bold text-[#173E35]">Account Information</h3>
            <div className="mt-4 space-y-4 text-sm">
              {[
                ['Patient Code', patientCode],
                ['Registered Email', displayVal(form.email)],
                ['Account Type', 'Patient'],
                ['Database', 'Supabase PostgreSQL'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 border-b border-[#EDF2EF] pb-3">
                  <span className="text-xs text-[#718078]">{label}</span>
                  <b className="text-right text-xs text-[#294C44]">{value}</b>
                </div>
              ))}
            </div>
            <button onClick={() => setPasswordOpen(true)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#CDE2DA] py-2.5 text-sm font-semibold text-[#16815F]"><KeyRound size={16} /> Change Password</button>
          </section>

          <section className="rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(30,74,62,.07)]">
            <h3 className="font-bold text-[#173E35]">Recent Activity (event_logs)</h3>
            <div className="mt-4 space-y-3">
              {logs.length ? logs.map(log => (
                <div key={log.id} className="flex gap-3 border-b border-[#EDF2EF] pb-3 last:border-0">
                  <div className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E3F4ED] text-[#16815F]"><FileText size={14} /></div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#294C44]">{log.event_type}</p>
                    <p className="mt-0.5 text-[11px] text-[#61736D]">{log.message}</p>
                    <p className="mt-0.5 text-[10px] text-[#87958F]">{formatShortDate(log.created_at)}</p>
                  </div>
                </div>
              )) : (
                <p className="text-xs text-[#718078]">No activity logs found for {patientCode}.</p>
              )}
            </div>
          </section>
        </div>
      </div>
      <AnimatePresence>{passwordOpen && <PasswordModal onClose={() => setPasswordOpen(false)} notify={notify} />}</AnimatePresence>
    </main>
  )
}

function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [signOutOpen, setSignOutOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [patients, setPatients] = useState([])
  const [activePatientCode, setActivePatientCode] = useState(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('patient')
    if (fromUrl) {
      localStorage.setItem('neuronex-active-patient', fromUrl)
      return fromUrl
    }
    return localStorage.getItem('neuronex-active-patient') || 'user001'
  })
  const [viewport, setViewport] = useState(() => ({
    isMobile: window.innerWidth < 768,
    isTablet: window.innerWidth >= 768 && window.innerWidth < 1024,
  }))
  const [desktopExpanded, setDesktopExpanded] = useState(() => window.innerWidth >= 1024)
  const navigate = useNavigate()
  useEffect(() => {
    fetch(`${API_BASE}/patients`)
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data)) {
          setPatients(data)
          if (data.length > 0 && !data.some(p => p.patient_code === activePatientCode)) {
            setActivePatientCode(data[0].patient_code)
          }
        }
      })
      .catch(() => {})
  }, [])
  const handleSelectPatient = code => {
    setActivePatientCode(code)
    localStorage.setItem('neuronex-active-patient', code)
  }
  const activePatient = patients.find(p => p.patient_code === activePatientCode) || patients[0] || null
  useEffect(() => {
    const updateViewport = () => {
      const width = window.innerWidth
      setViewport({ isMobile: width < 768, isTablet: width >= 768 && width < 1024 })
      setDesktopExpanded(width >= 1024)
      if (width < 768) setMenuOpen(false)
    }
    window.addEventListener('resize', updateViewport)
    return () => window.removeEventListener('resize', updateViewport)
  }, [])
  const toggleSidebar = () => {
    if (viewport.isMobile) setMenuOpen(open => !open)
    else setDesktopExpanded(expanded => !expanded)
  }
  const sidebarCollapsed = !desktopExpanded
  const sidebarWidth = viewport.isMobile ? 0 : sidebarCollapsed ? 88 : 248
  const confirmSignOut = () => {
    if (signingOut) return
    setSigningOut(true)
    const loginUrl = (import.meta.env.VITE_LOGIN_URL || 'http://localhost:5174/login').replace(/\/$/, '')
    const target = `${loginUrl}${loginUrl.includes('?') ? '&' : '?'}logout=1`
    setTimeout(() => {
      localStorage.removeItem('neuronex-active-patient')
      localStorage.removeItem('neuronex-demo-auth')
      sessionStorage.removeItem('neuronex-demo-auth')
      setSigningOut(false)
      setSignOutOpen(false)
      window.location.replace(target)
    }, 300)
  }
  return (
    <div className="min-h-screen bg-[#EFF8F3]">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} onSignOut={() => setSignOutOpen(true)} collapsed={sidebarCollapsed} isMobile={viewport.isMobile} onToggle={toggleSidebar} />
      <div style={{ marginLeft: sidebarWidth }} className="transition-[margin-left] duration-300">
        <TopBar onMenu={toggleSidebar} onSignOut={() => setSignOutOpen(true)} activePatient={activePatient} />
        <Routes>
          <Route path="/" element={<Dashboard activePatient={activePatient} />} />
          <Route path="/my-scans" element={<MyScansPage />} />
          <Route path="/my-reports" element={<MyReportsPage />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/profile" element={<ProfilePage activePatient={activePatient} activePatientCode={activePatientCode} onPatientUpdated={updated => setPatients(list => list.map(p => p.patient_code === updated.patient_code ? updated : p))} />} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </div>
      <AnimatePresence>
        <SignOutModal open={signOutOpen} onClose={() => setSignOutOpen(false)} onConfirm={confirmSignOut} signingOut={signingOut} />
      </AnimatePresence>
    </div>
  )
}

function LoginPage() {
  const navigate = useNavigate()
  return (
    <main className="grid min-h-[calc(100vh-76px)] place-items-center p-5">
      <div className="w-full max-w-md rounded-2xl bg-white p-7 text-center shadow-[0_8px_30px_rgba(30,74,62,.09)]">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#D9F99D] text-[#07372F]"><BrainCircuit size={30} /></div>
        <h1 className="mt-5 text-2xl font-bold text-[#173E35]">NeuroNex</h1>
        <p className="mt-2 text-sm text-[#718078]">Prototype sign-in page</p>
        <p className="mt-5 rounded-xl bg-[#F7FAF8] p-3 text-xs leading-relaxed text-[#61756E]">You were redirected from the sign-out demonstration. No real account session was created or terminated.</p>
        <button onClick={() => { localStorage.setItem('neuronex-demo-auth', 'true'); navigate('/') }} className="mt-5 w-full rounded-xl bg-[#16815F] py-3 text-sm font-bold text-white">Return to Demo Dashboard</button>
      </div>
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<AppLayout />} />
      </Routes>
    </BrowserRouter>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { createWorker } from 'tesseract.js'
import {
  AlarmClock, ArrowLeft, ArrowRight, Bell, ChevronRight, ClipboardClock,
  Copy, Download, ExternalLink, FileText, FlaskConical, FolderOpen,
  Heart, Home, Image, Microscope, Pill, Printer, QrCode, ScanLine,
  Search, ShieldCheck, Sparkles, UploadCloud, UserRound, Eye, Trash2,
  Camera, Clock3, Check, Plus, RefreshCcw, WifiOff
} from 'lucide-react'
import { deleteRecord, getRecords, readLocal, saveRecord, writeLocal } from './storage'
import './App.css'

const sampleRecords = [
  { id: 'sample-discharge', title: 'discharge summary', type: 'Report', createdAt: Date.now() - 86400000, aiReady: true, extractedText: 'Discharge summary. A short recovery plan was provided. Follow-up advice and medication instructions should be reviewed with the treating clinician.', explanation: 'This discharge summary describes a recent hospital visit. The extracted text is provided exactly as entered for this fictional demonstration and should not be treated as medical advice.' },
  { id: 'sample-prescription', title: 'sample prescription', type: 'Prescription', createdAt: Date.now() - 172800000, aiReady: true, extractedText: 'Sample prescription text for demonstration. Medicine names and dosage text require manual verification.', explanation: 'This fictional local sample has not been scanned from a real prescription.' },
  { id: 'sample-lab', title: 'prescription', type: 'Prescription', createdAt: Date.now() - 259200000, aiReady: true, extractedText: 'Prescription. Please verify every medicine name and instruction manually.' },
]

function useAppData() {
  const [records, setRecords] = useState([])
  const [reminders, setReminders] = useState(() => readLocal('medpulse.reminders', [
    { id: 'demo-1', medicine: 'Vitamin D', dosage: '1 tablet', time: '09:00', frequency: 'Once daily', date: new Date().toISOString().slice(0, 10), completed: false },
  ]))
  const [profile, setProfile] = useState(() => readLocal('medpulse.profile', { name: 'Vaishali', age: '24', bloodGroup: 'O+', phone: '', emergencyName: '', emergencyPhone: '' }))

  useEffect(() => {
    const initialized = readLocal('medpulse.initialized', false)
    async function load() {
      if (!initialized) {
        for (const record of sampleRecords) await saveRecord(record)
        writeLocal('medpulse.initialized', true)
      }
      setRecords(await getRecords())
    }
    load().catch(() => setRecords([]))
  }, [])

  useEffect(() => writeLocal('medpulse.reminders', reminders), [reminders])
  useEffect(() => writeLocal('medpulse.profile', profile), [profile])

  async function refreshRecords() {
    setRecords(await getRecords())
  }

  return { records, setRecords, refreshRecords, reminders, setReminders, profile, setProfile }
}

function Logo() {
  return (
    <div className="brand">
      <div className="brand-mark"><Heart fill="white" size={20} strokeWidth={3} /></div>
      <strong>MedPulse</strong>
    </div>
  )
}

function Shell({ children, profile, hideNav = false }) {
  const nav = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/history', label: 'Records', icon: FolderOpen },
    { to: '/reminders', label: 'Reminders', icon: AlarmClock },
    { to: '/profile', label: 'Profile', icon: UserRound },
  ]
  return (
    <div className="phone-app">
      <header className="app-header">
        <Logo />
        <NavLink to="/profile" className="avatar" aria-label="Open profile">{profile.name?.charAt(0)?.toUpperCase() || 'V'}</NavLink>
      </header>
      <main className={hideNav ? 'page-main no-nav' : 'page-main'}>{children}</main>
      {!hideNav && (
        <nav className="bottom-nav" aria-label="Main navigation">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
              <Icon size={22} strokeWidth={2.1} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  )
}

function BackHeader({ title, back = -1 }) {
  const navigate = useNavigate()
  return (
    <header className="sub-header">
      <button className="icon-button" onClick={() => typeof back === 'number' ? navigate(back) : navigate(back)} aria-label="Back"><ArrowLeft size={23} /></button>
      <h2>{title}</h2>
    </header>
  )
}

function HomePage({ data }) {
  const navigate = useNavigate()
  const today = new Date()
  const dateLabel = today.toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase()
  const todayString = today.toISOString().slice(0, 10)
  const todayReminders = data.reminders.filter(r => !r.date || r.date === todayString)
  const completed = todayReminders.filter(r => r.completed).length
  const tools = [
    { icon: ScanLine, title: 'Scan Prescription', text: 'AI reads it for you', to: '/scan' },
    { icon: Sparkles, title: 'Explain Report', text: 'Simple AI summary', to: '/explain' },
    { icon: QrCode, title: 'Emergency QR', text: 'Quick access card', to: '/emergency' },
    { icon: Microscope, title: 'Connect Labs', text: 'Hospital & lab APIs', to: '/connect' },
    { icon: Clock3, title: 'Medical History', text: 'Your timeline', to: '/history' },
    { icon: Pill, title: 'Medicine Info', text: 'Search drug database', to: '/connect?tab=medicine' },
  ]

  return (
    <Shell profile={data.profile}>
      <section className="dashboard">
        <p className="date-label">{dateLabel}</p>
        <h1>Hello, {data.profile.name || 'Vaishali'}!</h1>
        <p className="greeting">Take care, always. Your health overview is ready.</p>

        <div className="summary-list">
          <button className="summary-card blue" onClick={() => navigate('/history')}>
            <div><p>Health records</p><strong>{data.records.length}</strong><span>Files</span></div>
            <FolderOpen size={25} />
            <small>Prescriptions, reports & notes</small>
          </button>
          <button className="summary-card mint" onClick={() => navigate('/history')}>
            <div><p>AI insights</p><strong>{data.records.filter(r => r.aiReady).length}</strong><span>Read by AI</span></div>
            <Sparkles size={25} />
            <small>Scanned prescriptions & explained reports</small>
          </button>
          <button className="summary-card peach" onClick={() => navigate('/reminders')}>
            <div><p>Today's reminders</p><strong>{completed}/{todayReminders.length}</strong><span>Done</span></div>
            <AlarmClock size={25} />
          </button>
        </div>

        <section>
          <div className="section-heading"><div><h2>Quick access</h2><p>AI-powered tools</p></div></div>
          <div className="tool-grid">
            {tools.map(({ icon: Icon, title, text, to }) => (
              <button className="tool-card" key={title} onClick={() => navigate(to)}>
                <Icon size={29} strokeWidth={1.8} />
                <strong>{title}</strong>
                <span>{text}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="schedule-section">
          <p className="eyebrow">SMART REMINDERS</p>
          <div className="inline-heading"><h2>Today's schedule</h2><button onClick={() => navigate('/reminders')}>View all <ArrowRight size={15} /></button></div>
          {todayReminders.length ? todayReminders.map(reminder => (
            <div className="schedule-row" key={reminder.id}>
              <Pill size={20} /><div><strong>{reminder.medicine}</strong><span>{reminder.time} · {reminder.dosage}</span></div>
              {reminder.completed ? <Check className="success-icon" size={20} /> : <span className="status-dot" />}
            </div>
          )) : <div className="empty-small"><Bell size={28} /><span>No reminders for today.</span></div>}
        </section>

        <section className="recent-section">
          <p className="eyebrow">LATEST UPDATES</p>
          <div className="inline-heading"><h2>Recent activity</h2><button onClick={() => navigate('/history')}>View all <ArrowRight size={15} /></button></div>
          {data.records.slice(0, 4).map(record => (
            <button className="activity-row" key={record.id} onClick={() => navigate(`/record/${record.id}`)}>
              <div className="activity-icon">{record.type === 'Prescription' ? <Pill size={21} /> : record.type === 'Report' ? <FlaskConical size={21} /> : <FileText size={21} />}</div>
              <div><strong>{record.title}</strong><span>{new Date(record.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</span></div>
              {record.aiReady && <span className="ai-ready">✦ AI ready</span>}
              <ChevronRight size={19} />
            </button>
          ))}
        </section>

        <section className="gentle-card">
          <Sparkles size={25} />
          <p className="eyebrow">A GENTLE REMINDER</p>
          <h2>Small steps matter.</h2>
          <p>Keep your prescriptions and reports together so they're easier to find during your next appointment.</p>
          <button className="outline-button" onClick={() => navigate('/upload')}>Add a record <ArrowRight size={17} /></button>
        </section>
        <footer className="footer"><span>© 2026 MedPulse</span><span>Made with care ♡</span></footer>
      </section>
    </Shell>
  )
}

function UploadPage({ data }) {
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [type, setType] = useState('Prescription')
  const [title, setTitle] = useState('')
  const [ocr, setOcr] = useState(true)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState('')
  const [saving, setSaving] = useState(false)

  function chooseFile(event) {
    const selected = event.target.files?.[0]
    setError('')
    if (!selected) return
    const ok = ['application/pdf', 'image/jpeg', 'image/png'].includes(selected.type)
    if (!ok) return setError('Please choose a PDF, JPG, or PNG file.')
    if (selected.size > 10 * 1024 * 1024) return setError('This file exceeds the 10 MB limit.')
    setFile(selected)
    setTitle(selected.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '))
    if (selected.type.startsWith('image/') || selected.type === 'application/pdf') setPreview(URL.createObjectURL(selected))
  }

  async function save() {
    if (!file) return setError('Choose a document before saving.')
    setSaving(true)
    let extractedText = ''
    let aiReady = false
    try {
      if (ocr && file.type.startsWith('image/')) {
        const worker = await createWorker('eng')
        const result = await worker.recognize(file)
        extractedText = result.data.text
        await worker.terminate()
        aiReady = Boolean(extractedText.trim())
      }
      await saveRecord({ id: crypto.randomUUID(), title: title.trim() || file.name, type, createdAt: Date.now(), aiReady, extractedText, fileName: file.name, fileType: file.type, file })
      await data.refreshRecords()
      navigate('/history')
    } catch (err) {
      setError('The document could not be processed. It may still be stored, but OCR was unavailable.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Shell profile={data.profile} hideNav>
      <BackHeader title="Upload" />
      <section className="form-page">
        <p className="eyebrow">KEEP IT TOGETHER</p>
        <h1>Upload records</h1>
        <p className="subtitle">Add prescriptions, lab reports, and other medical documents.</p>
        {error && <div className="alert">{error}</div>}
        <label className="upload-zone">
          {preview ? (file?.type === 'application/pdf' ? <FileText size={42} /> : <img src={preview} alt="Document preview" />) : <UploadCloud size={44} />}
          <strong>{file ? file.name : 'Add your document'}</strong>
          <span>{file ? 'Ready to save' : 'Take a clear photo or choose a file from your device'}</span>
          {!file && <small>Supported formats: PDF, JPG, PNG · Max 10 MB</small>}
          <input type="file" accept="image/jpeg,image/png,application/pdf" capture={undefined} onChange={chooseFile} />
        </label>
        <div className="upload-options">
          <label><Camera size={27} /><strong>Camera</strong><input type="file" accept="image/*" capture="environment" onChange={chooseFile} /></label>
          <label><Image size={27} /><strong>Photos</strong><input type="file" accept="image/jpeg,image/png" onChange={chooseFile} /></label>
          <label><Printer size={27} /><strong>PDF / File</strong><input type="file" accept="application/pdf" onChange={chooseFile} /></label>
        </div>
        <h3>Document type</h3>
        <div className="segmented">{['Prescription', 'Report', 'Document'].map(value => <button className={type === value ? 'selected' : ''} key={value} onClick={() => setType(value)}>{value}</button>)}</div>
        <label className="field-label">Record title<input className="text-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Blood test report" /></label>
        <label className="toggle-row"><span><Sparkles size={20} /><b>Scan text & medicines with AI (OCR)</b></span><input type="checkbox" checked={ocr} onChange={e => setOcr(e.target.checked)} /><i /></label>
        <button className="primary-button" disabled={saving} onClick={save}><Check size={19} />{saving ? 'Processing...' : 'Save record'}</button>
        <p className="privacy-copy">Files are stored privately and only you can open them.</p>
      </section>
    </Shell>
  )
}

async function runOcr(file, setProgress) {
  if (!file) throw new Error('Choose a file')
  const worker = await createWorker('eng', 1, { logger: message => {
    if (message.status === 'recognizing text' && setProgress) setProgress(Math.round(message.progress * 100))
  }})
  const result = await worker.recognize(file)
  await worker.terminate()
  return result.data.text
}

function OcrPage({ data, mode }) {
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [text, setText] = useState('')
  const [progress, setProgress] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function scan(event) {
    const selected = event.target.files?.[0]
    if (!selected) return
    setFile(selected)
    setBusy(true); setError(''); setProgress(0)
    try {
      const result = await runOcr(selected, setProgress)
      setText(result)
    } catch {
      setError('Local OCR could not read this file. Try a clearer image.')
    } finally { setBusy(false) }
  }

  async function save() {
    if (!file) return setError('Choose a document first.')
    await saveRecord({ id: crypto.randomUUID(), title: mode === 'scan' ? 'Scanned prescription' : 'Explained medical report', type: mode === 'scan' ? 'Prescription' : 'Report', createdAt: Date.now(), aiReady: Boolean(text.trim()), extractedText: text, explanation: mode === 'explain' ? explainText(text) : '', fileName: file.name, fileType: file.type, file })
    await data.refreshRecords()
    navigate('/history')
  }

  return (
    <Shell profile={data.profile} hideNav>
      <BackHeader title={mode === 'scan' ? 'Scan Prescription' : 'Explain Report'} />
      <section className="form-page">
        <p className="eyebrow">{mode === 'scan' ? 'LOCAL OCR DEMO' : 'LOCAL DEMONSTRATION'}</p>
        <h1>{mode === 'scan' ? 'Scan prescription' : 'Explain report'}</h1>
        <p className="subtitle">{mode === 'scan' ? 'Extract readable text and identify possible medicine names for manual review.' : 'Extract and organize common report text. No diagnosis is inferred.'}</p>
        <label className="upload-zone compact"><UploadCloud size={38} /><strong>{file ? file.name : 'Choose image or PDF'}</strong><span>PDF and image files are supported</span><input type="file" accept="image/*,application/pdf" onChange={scan} /></label>
        {busy && <div className="progress-bar"><div style={{ width: `${progress}%` }} /></div>}
        {error && <div className="alert">{error}</div>}
        {(text || mode === 'explain') && (
          <>
            <h3>{mode === 'scan' ? 'Extracted text' : 'Extracted content'}</h3>
            <textarea className="text-area" value={text} onChange={e => setText(e.target.value)} placeholder="OCR text will appear here..." />
            {mode === 'scan' && <MedicineReview text={text} />}
            {mode === 'explain' && <Explanation text={text} />}
          </>
        )}
        {mode === 'scan' && <p className="medical-note">OCR may be uncertain. Nothing here is an automatic prescription. Verify every medicine, dosage, and frequency manually.</p>}
        {mode === 'explain' && <p className="medical-note">This information is for educational purposes and is not a substitute for professional medical advice.</p>}
        <button className="primary-button" onClick={save}><Check size={19} />Save {mode === 'scan' ? 'prescription' : 'explanation'}</button>
      </section>
    </Shell>
  )
}

function MedicineReview({ text }) {
  const medicines = [...new Set((text.match(/\b[A-Z][a-z]{3,}(?:cillin|formin|azole|pril|statin|sartan|mycin|prazole|olol)?\b/g) || []))].slice(0, 8)
  return (
    <div className="review-card">
      <h3>Possible medicines</h3>
      {medicines.length ? medicines.map((item, i) => <div className="review-row" key={i}><Pill size={17} /><span>{item}</span><small>Needs review</small></div>) : <p>No medicine names could be identified confidently. Please review the extracted text manually.</p>}
    </div>
  )
}

function explainText(text) {
  if (!text.trim()) return 'No report text was extracted.'
  return `Simple local summary: The report contains ${text.trim().length} characters of extracted text. Key terminology should be checked against the original document. This demonstration does not infer a diagnosis or interpret clinical meaning.`
}

function Explanation({ text }) {
  return (
    <div className="explanation-card">
      <h3>Simple local explanation</h3>
      <p>{explainText(text)}</p>
      <h3>Important values</h3>
      <p>{text.match(/\b\d+(?:\.\d+)?\b/g)?.join(', ') || 'No numeric values found in extracted text.'}</p>
    </div>
  )
}

function EmergencyPage({ data }) {
  const navigate = useNavigate()
  const [info, setInfo] = useState(() => readLocal('medpulse.emergency', {
    name: data.profile.name || 'Vaishali', blood: 'O+', allergies: '', medicines: '', conditions: '', contactName: '', contactPhone: ''
  }))
  const [token, setToken] = useState(() => readLocal('medpulse.emergencyToken', null))
  const [seconds, setSeconds] = useState(0)

  useEffect(() => writeLocal('medpulse.emergency', info), [info])

  useEffect(() => {
    if (!token) generate(false)
  }, [])

  useEffect(() => {
    if (!token) return
    const update = () => setSeconds(Math.max(0, Math.ceil((token.expiresAt - Date.now()) / 1000)))
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [token])

  function generate(next = true) {
    const nextToken = { value: crypto.randomUUID().replaceAll('-', '').slice(0, 16), expiresAt: Date.now() + 300000 }
    setToken(nextToken)
    writeLocal('medpulse.emergencyToken', nextToken)
  }

  const shareUrl = `${window.location.origin}/doctor/${token?.value || ''}`
  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0')
  const secs = String(seconds % 60).padStart(2, '0')

  async function copyLink() {
    try { await navigator.clipboard.writeText(shareUrl) } catch { setSeconds(seconds) }
  }

  return (
    <Shell profile={data.profile} hideNav>
      <BackHeader title="Emergency" />
      <section className="form-page emergency-page">
        <p className="eyebrow">BE READY WHEN IT MATTERS</p>
        <h1>Emergency access</h1>
        <p className="subtitle">A doctor scans this code to see only your emergency details — nothing else.</p>
        {seconds > 0 ? (
          <>
            <div className="qr-card"><QRCodeSVG value={shareUrl} size={230} level="M" /><p>SCAN WITH ANY PHONE CAMERA</p><span>TEMPORARY ACCESS</span></div>
            <p className="expiry-label">Expires in <strong>{minutes}:{secs}</strong></p>
            <button className="primary-button" onClick={() => generate(true)}><RefreshCcw size={18} />Generate new code</button>
            <button className="outline-button full" onClick={copyLink}><Copy size={18} />Copy share link</button>
            <button className="danger-button full" onClick={() => navigate(`/doctor/${token.value}`)}><Eye size={18} />Preview doctor's view</button>
          </>
        ) : <div className="expired-card"><Clock3 size={38} /><h2>Emergency code expired</h2><button className="primary-button" onClick={() => generate(true)}>Generate new code</button></div>}
        <EmergencyForm info={info} setInfo={setInfo} />
        <div className="privacy-card"><ShieldCheck size={24} /><div><strong>Designed with privacy in mind</strong><p>Access is time-limited (5 minutes). Your full records, reports and history always stay private.</p></div></div>
      </section>
    </Shell>
  )
}

function EmergencyForm({ info, setInfo }) {
  const fields = [
    ['name', 'Patient name'], ['blood', 'Blood group'], ['allergies', 'Known allergies'],
    ['medicines', 'Current medicines'], ['conditions', 'Existing medical conditions'],
    ['contactName', 'Emergency contact name'], ['contactPhone', 'Emergency contact number'],
  ]
  return (
    <details className="edit-emergency">
      <summary>Edit emergency info</summary>
      {fields.map(([key, label]) => <label className="field-label" key={key}>{label}<input className="text-input" value={info[key] || ''} onChange={e => setInfo({ ...info, [key]: e.target.value })} /></label>)}
    </details>
  )
}

function DoctorPage() {
  const { token } = useParams()
  const [savedToken] = useState(() => readLocal('medpulse.emergencyToken', null))
  const [info] = useState(() => readLocal('medpulse.emergency', {}))
  const valid = savedToken?.value === token && savedToken.expiresAt > Date.now()
  return (
    <div className="standalone-page"><div className="doctor-card">
      <Logo />
      {valid ? <>
        <p className="eyebrow">TEMPORARY EMERGENCY ACCESS</p><h1>Emergency information</h1>
        <dl>{[['Patient name', info.name], ['Blood group', info.blood], ['Allergies', info.allergies || 'Not provided'], ['Current medicines', info.medicines || 'Not provided'], ['Existing conditions', info.conditions || 'Not provided'], ['Emergency contact', `${info.contactName || 'Not provided'} ${info.contactPhone ? '· ' + info.contactPhone : ''}`]].map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
      </> : <div className="expired-card"><Clock3 size={40} /><h2>Access expired or invalid</h2><p>This temporary emergency link is no longer available.</p></div>}
      <p className="local-limit">Local-only demonstration: cross-device access requires a secure deployed backend.</p>
    </div></div>
  )
}

function HistoryPage({ data }) {
  const navigate = useNavigate()
  const [filter, setFilter] = useState('All')
  const filtered = data.records.filter(r => filter === 'All' || r.type === (filter === 'Documents' ? 'Document' : filter.replace(/s$/, '')))
  return (
    <Shell profile={data.profile}>
      <BackHeader title="History" />
      <section className="form-page history-page">
        <p className="eyebrow">YOUR HEALTH TIMELINE</p>
        <h1>Medical history</h1>
        <p className="subtitle">A simple overview of past records and health notes.</p>
        <div className="tabs">{['All', 'Prescriptions', 'Reports', 'Documents'].map(item => <button className={filter === item ? 'active' : ''} key={item} onClick={() => setFilter(item)}>{item}</button>)}</div>
        <div className="record-list">
          {filtered.map(record => (
            <button className="record-row" key={record.id} onClick={() => navigate(`/record/${record.id}`)}>
              <div className="record-icon">{record.type === 'Prescription' ? <Pill size={24} /> : record.type === 'Report' ? <FlaskConical size={24} /> : <FileText size={24} />}</div>
              <div className="record-content"><strong>{record.title}</strong><span>{new Date(record.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span><b>{record.type}</b><small>{record.extractedText?.slice(0, 70) || 'No extracted text yet.'}</small></div>
              {record.aiReady && <em>✦ AI ready</em>}<ChevronRight size={18} />
            </button>
          ))}
          {!filtered.length && <div className="empty-small"><FolderOpen size={34} /><span>No records in this category.</span></div>}
        </div>
      </section>
    </Shell>
  )
}

function RecordDetail({ data }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const record = data.records.find(r => r.id === id)
  const [title, setTitle] = useState(record?.title || '')
  if (!record) return <Shell profile={data.profile}><BackHeader title="Record" /><div className="form-page"><p>Record not found.</p></div></Shell>

  async function remove() {
    if (!window.confirm('Delete this record permanently?')) return
    await deleteRecord(record.id)
    await data.refreshRecords()
    navigate('/history')
  }

  async function updateTitle() {
    await saveRecord({ ...record, title: title.trim() || record.title })
    await data.refreshRecords()
  }

  function download() {
    if (!record.file) return
    const url = URL.createObjectURL(record.file)
    const anchor = document.createElement('a')
    anchor.href = url; anchor.download = record.fileName || record.title
    anchor.click(); URL.revokeObjectURL(url)
  }

  return (
    <Shell profile={data.profile} hideNav>
      <BackHeader title="Record" back="/history" />
      <section className="form-page record-detail">
        <div className="detail-icon">{record.type === 'Prescription' ? <Pill size={31} /> : <FlaskConical size={31} />}</div>
        <p className="eyebrow">{record.type?.toUpperCase()}</p>
        <h1>{record.title}</h1>
        <p className="subtitle">Uploaded {new Date(record.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        {record.file && <button className="outline-button full" onClick={download}><Download size={18} />Download document</button>}
        <label className="field-label">Record title<div className="title-edit"><input className="text-input" value={title} onChange={e => setTitle(e.target.value)} /><button onClick={updateTitle}>Save</button></div></label>
        <h3>Extracted text</h3><pre className="extracted">{record.extractedText || 'No extracted text was stored for this record.'}</pre>
        {record.explanation && <><h3>AI explanation</h3><p className="explanation-text">{record.explanation}</p></>}
        <button className="delete-button" onClick={remove}><Trash2 size={18} />Delete record</button>
      </section>
    </Shell>
  )
}

function ConnectedPage({ data }) {
  const location = window.location
  const [tab, setTab] = useState(location.search.includes('medicine') ? 'medicine' : 'labs')
  const [connected, setConnected] = useState(() => readLocal('medpulse.connections', { city: false, careplus: false }))
  const [fetching, setFetching] = useState('')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => writeLocal('medpulse.connections', connected), [connected])

  async function fetchReport(service) {
    setFetching(service)
    await new Promise(resolve => setTimeout(resolve, 900))
    await saveRecord({
      id: crypto.randomUUID(), title: service === 'city' ? 'City Diagnostics blood panel' : 'CarePlus discharge summary',
      type: 'Report', createdAt: Date.now(), aiReady: false,
      extractedText: service === 'city' ? 'Simulated blood test report. Laboratory values and findings are fictional demonstration data.' : 'Simulated hospital discharge summary for local demonstration.',
      simulated: true,
    })
    await data.refreshRecords()
    setFetching('')
    setMessage('Sample report added to Medical History.')
  }

  async function searchMedicine(event) {
    event?.preventDefault()
    if (!query.trim()) return setMessage('Enter a medicine name.')
    setLoading(true); setMessage(''); setResults([])
    try {
      const response = await fetch(`https://api.fda.gov/drug/label.json?search=openfda.brand_name:"${encodeURIComponent(query)}"&limit=5`)
      if (!response.ok) throw new Error('No matching label')
      const payload = await response.json()
      setResults(payload.results || [])
    } catch {
      setMessage('No result or the openFDA service is unavailable. Try another name and check your internet connection.')
    } finally { setLoading(false) }
  }

  return (
    <Shell profile={data.profile} hideNav>
      <BackHeader title="Connected services" />
      <section className="form-page">
        <p className="eyebrow">API INTEGRATIONS</p>
        <h1>Connected services</h1>
        <p className="subtitle">Bring in reports from hospitals & labs, and look up medicines from a public drug database.</p>
        <div className="tabs"><button className={tab === 'labs' ? 'active' : ''} onClick={() => setTab('labs')}>Hospitals & labs</button><button className={tab === 'medicine' ? 'active' : ''} onClick={() => setTab('medicine')}>Medicine lookup</button></div>
        {tab === 'labs' ? (
          <>
            {message && <div className="success-message">{message}</div>}
            <div className="service-card">
              <div className="service-icon"><FlaskConical size={28} /></div><div className="service-content"><h3>City Diagnostics Lab</h3><p>Blood tests, thyroid & lipid panels.</p><span className={connected.city ? 'connected' : 'disconnected'}>{connected.city ? '● Connected' : 'Not connected'}</span></div>
              {connected.city ? <><button className="primary-button small" disabled={Boolean(fetching)} onClick={() => fetchReport('city')}>{fetching === 'city' ? 'Fetching...' : 'Fetch latest report'}</button><button className="text-button" onClick={() => setConnected({ ...connected, city: false })}>Disconnect</button></> : <button className="outline-button full" onClick={() => setConnected({ ...connected, city: true })}>Connect</button>}
            </div>
            <div className="service-card">
              <div className="service-icon"><Home size={28} /></div><div className="service-content"><h3>CarePlus Hospital</h3><p>Discharge summaries & visit notes.</p><span className={connected.careplus ? 'connected' : 'disconnected'}>{connected.careplus ? '● Connected' : 'Not connected'}</span></div>
              {connected.careplus ? <><button className="primary-button small" disabled={Boolean(fetching)} onClick={() => fetchReport('careplus')}>{fetching === 'careplus' ? 'Fetching...' : 'Fetch latest report'}</button><button className="text-button" onClick={() => setConnected({ ...connected, careplus: false })}>Disconnect</button></> : <button className="outline-button full" onClick={() => setConnected({ ...connected, careplus: true })}>Connect</button>}
            </div>
            <p className="medical-note"><WifiOff size={16} />These integrations are simulated. No real hospital or lab account is accessed.</p>
          </>
        ) : (
          <>
            <form className="search-box" onSubmit={searchMedicine}><Search size={20} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="e.g. Ibuprofen, Metformin" /><button disabled={loading} type="submit"><Sparkles size={17} />{loading ? 'Searching...' : 'Search medicine'}</button></form>
            {message && <div className="alert">{message}</div>}
            {results.map((result, i) => (
              <article className="drug-card" key={i}>
                <h3>{result.openfda?.brand_name?.[0] || 'Medicine label'}</h3>
                <p><b>Generic:</b> {result.openfda?.generic_name?.[0] || 'Not listed'}</p>
                <p><b>Uses:</b> {result.indications_and_usage?.[0]?.slice(0, 280) || 'Information unavailable.'}</p>
                <p><b>Warnings:</b> {result.warnings?.[0]?.slice(0, 280) || 'Information unavailable.'}</p>
              </article>
            ))}
            <p className="source-copy">Source: openFDA public drug label API. Always follow your doctor's instructions.</p>
          </>
        )}
      </section>
    </Shell>
  )
}

function RemindersPage({ data }) {
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [draft, setDraft] = useState({ medicine: '', dosage: '', time: '09:00', frequency: 'Once daily', date: new Date().toISOString().slice(0, 10), endDate: '' })

  function openEdit(reminder = null) {
    setEditing(reminder?.id || null)
    setDraft(reminder ? { ...reminder, endDate: reminder.endDate || '' } : { medicine: '', dosage: '', time: '09:00', frequency: 'Once daily', date: new Date().toISOString().slice(0, 10), endDate: '' })
    setFormOpen(true)
  }

  function saveReminder(event) {
    event.preventDefault()
    if (!draft.medicine.trim() || !draft.time) return
    const reminder = { ...draft, id: editing || crypto.randomUUID(), completed: editing ? data.reminders.find(r => r.id === editing)?.completed || false : false }
    data.setReminders(existing => editing ? existing.map(r => r.id === editing ? reminder : r) : [...existing, reminder])
    setFormOpen(false)
    if ('Notification' in window && Notification.permission === 'granted') new Notification(`MedPulse: ${reminder.medicine}`, { body: `${reminder.dosage || 'Reminder'} at ${reminder.time}` })
  }

  async function enableNotifications() {
    if ('Notification' in window) await Notification.requestPermission()
  }

  const today = new Date().toISOString().slice(0, 10)
  const todays = data.reminders.filter(r => !r.date || r.date === today)
  const upcoming = data.reminders.filter(r => r.date && r.date > today)

  return (
    <Shell profile={data.profile}>
      <section className="form-page reminder-page">
        <p className="eyebrow">MEDICINE REMINDERS</p>
        <div className="inline-heading"><h1>Reminders</h1><button className="add-button" onClick={() => openEdit()}><Plus size={17} />Add</button></div>
        <button className="notification-button" onClick={enableNotifications}><Bell size={17} />Enable browser notifications</button>
        {formOpen && <form className="reminder-form" onSubmit={saveReminder}>
          <h3>{editing ? 'Edit reminder' : 'Add reminder'}</h3>
          <label className="field-label">Medicine name<input className="text-input" value={draft.medicine} onChange={e => setDraft({ ...draft, medicine: e.target.value })} /></label>
          <label className="field-label">Dosage text<input className="text-input" value={draft.dosage} onChange={e => setDraft({ ...draft, dosage: e.target.value })} placeholder="e.g. 1 tablet" /></label>
          <div className="two-fields"><label className="field-label">Time<input className="text-input" type="time" value={draft.time} onChange={e => setDraft({ ...draft, time: e.target.value })} /></label><label className="field-label">Frequency<select className="text-input" value={draft.frequency} onChange={e => setDraft({ ...draft, frequency: e.target.value })}><option>Once daily</option><option>Twice daily</option><option>Three times daily</option><option>Custom schedule</option></select></label></div>
          <div className="two-fields"><label className="field-label">Start date<input className="text-input" type="date" value={draft.date} onChange={e => setDraft({ ...draft, date: e.target.value })} /></label><label className="field-label">End date<input className="text-input" type="date" value={draft.endDate} onChange={e => setDraft({ ...draft, endDate: e.target.value })} /></label></div>
          <div className="form-actions"><button type="button" className="outline-button" onClick={() => setFormOpen(false)}>Cancel</button><button type="submit" className="primary-button">Save reminder</button></div>
        </form>}
        <ReminderList title="Today" reminders={todays} data={data} edit={openEdit} />
        <ReminderList title="Upcoming" reminders={upcoming} data={data} edit={openEdit} />
      </section>
    </Shell>
  )
}

function ReminderList({ title, reminders, data, edit }) {
  function toggle(reminder) { data.setReminders(existing => existing.map(r => r.id === reminder.id ? { ...r, completed: !r.completed } : r)) }
  function remove(reminder) { if (window.confirm('Delete this reminder?')) data.setReminders(existing => existing.filter(r => r.id !== reminder.id)) }
  return (
    <section className="reminder-list"><h2>{title}</h2>
      {reminders.length ? reminders.map(reminder => <article className={reminder.completed ? 'reminder-row completed' : 'reminder-row'} key={reminder.id}>
        <button className="check-button" onClick={() => toggle(reminder)} aria-label="Mark complete">{reminder.completed && <Check size={16} />}</button>
        <div><strong>{reminder.medicine}</strong><span>{reminder.time} · {reminder.dosage || 'Dose not specified'} · {reminder.frequency}</span></div>
        <button className="icon-button" onClick={() => edit(reminder)} aria-label="Edit"><ClipboardClock size={18} /></button>
        <button className="icon-button" onClick={() => remove(reminder)} aria-label="Delete"><Trash2 size={18} /></button>
      </article>) : <div className="empty-small"><AlarmClock size={30} /><span>No {title.toLowerCase()} reminders.</span></div>}
    </section>
  )
}

function ProfilePage({ data }) {
  const [draft, setDraft] = useState(data.profile)
  const [editing, setEditing] = useState(false)
  function save(event) {
    event.preventDefault()
    data.setProfile(draft)
    setEditing(false)
  }
  return (
    <Shell profile={draft}>
      <section className="form-page profile-page">
        <div className="profile-hero"><div className="profile-avatar">{draft.name?.charAt(0)?.toUpperCase() || 'V'}</div><h1>{draft.name || 'Vaishali'}</h1><p>MedPulse member</p></div>
        {editing ? <form onSubmit={save}>
          {[
            ['name', 'User name'], ['age', 'Age'], ['bloodGroup', 'Blood group'],
            ['phone', 'Phone number'], ['emergencyName', 'Emergency contact'], ['emergencyPhone', 'Emergency contact number'],
          ].map(([key, label]) => <label className="field-label" key={key}>{label}<input className="text-input" value={draft[key] || ''} onChange={e => setDraft({ ...draft, [key]: e.target.value })} /></label>)}
          <button className="primary-button" type="submit"><Check size={18} />Save changes</button>
        </form> : <>
          <dl className="profile-list">{[['Age', draft.age || 'Not set'], ['Blood group', draft.bloodGroup || 'Not set'], ['Phone', draft.phone || 'Not set'], ['Emergency contact', draft.emergencyName || 'Not set'], ['Emergency number', draft.emergencyPhone || 'Not set']].map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
          <button className="primary-button" onClick={() => setEditing(true)}>Edit profile</button>
        </>}
      </section>
    </Shell>
  )
}

function App() {
  const data = useAppData()
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage data={data} />} />
        <Route path="/upload" element={<UploadPage data={data} />} />
        <Route path="/scan" element={<OcrPage data={data} mode="scan" />} />
        <Route path="/explain" element={<OcrPage data={data} mode="explain" />} />
        <Route path="/emergency" element={<EmergencyPage data={data} />} />
        <Route path="/doctor/:token" element={<DoctorPage />} />
        <Route path="/history" element={<HistoryPage data={data} />} />
        <Route path="/record/:id" element={<RecordDetail data={data} />} />
        <Route path="/connect" element={<ConnectedPage data={data} />} />
        <Route path="/reminders" element={<RemindersPage data={data} />} />
        <Route path="/profile" element={<ProfilePage data={data} />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

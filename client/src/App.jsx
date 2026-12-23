import React, { useEffect, useMemo, useState } from 'react';
import {
  Routes, Route, NavLink, Navigate, Outlet, useNavigate, useLocation
} from 'react-router-dom';
import {
  Activity, ArrowDownRight, ArrowLeftRight, ArrowRight, ArrowUpRight,
  BookOpen, Braces, Check, CheckCircle2, ChevronRight, CircleHelp,
  Clock3, Code2, Copy, FileCode2, FileJson, FolderKanban, Gauge,
  GitCompareArrows, Globe2, Layers3, LayoutDashboard, Lightbulb,
  LogOut, Menu, Network, Plus, RefreshCw, Rocket, Save, Search,
  Send, Settings2, ShieldCheck, Sparkles, Trash2, UserRound,
  WandSparkles, X, Zap
} from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import api from './api.js';

const sampleStudent = {
  id: 101,
  name: 'Rahul Sharma',
  email: 'rahul@example.com',
  age: 22,
  active: true,
  skills: ['Java', 'Spring Boot', 'MongoDB']
};
const sampleSchema = {
  type: 'object',
  properties: {
    id: { type: 'number' },
    name: { type: 'string' },
    email: { type: 'string' },
    age: { type: 'number' },
    active: { type: 'boolean' },
    skills: { type: 'array', items: { type: 'string' } }
  },
  required: ['id', 'name', 'email']
};

function PageHeader({ eyebrow, title, description, actions }) {
  return <div className="page-heading">
    <div><div className="eyebrow">{eyebrow || 'WORKSPACE'}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>
    {actions && <div className="heading-actions">{actions}</div>}
  </div>;
}
function Panel({ title, subtitle, action, children, className = '' }) {
  return <section className={`panel ${className}`}><div className="panel-heading"><div>{title && <h2>{title}</h2>}{subtitle && <p>{subtitle}</p>}</div>{action}</div>{children}</section>;
}
function Notice({ error, message }) {
  if (!error && !message) return null;
  return <div className={`notice ${error ? 'notice-error' : 'notice-success'}`}><span>{error ? <X size={16}/> : <CheckCircle2 size={16}/>}</span>{error || message}</div>;
}
function PrimaryButton({ children, icon: Icon, variant = 'primary', ...props }) {
  return <button className={`button button-${variant}`} {...props}>{Icon && <Icon size={16}/>}<span>{children}</span></button>;
}
function CodeBlock({ value, language = 'json' }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(typeof value === 'string' ? value : JSON.stringify(value, null, 2)); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { setCopied(false); }
  }
  const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  return <div className="code-wrap"><div className="code-toolbar"><span><span className="code-dot"/><span className="code-dot"/><span className="code-dot"/> {language}</span><button type="button" className="copy-button" onClick={copy}>{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy'}</button></div><pre className="code-block">{text}</pre></div>;
}
function StatCard({ label, value, hint, icon: Icon, tone = 'violet' }) {
  return <div className="stat-card"><div className={`stat-icon tone-${tone}`}><Icon size={19}/></div><div className="stat-label">{label}</div><div className="stat-value">{value ?? '—'}</div><div className="stat-hint">{hint}</div></div>;
}

function Auth({ register = false, onAuthenticated }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const update = e => setForm(old => ({ ...old, [e.target.name]: e.target.value }));
  async function submit(e) {
    e.preventDefault(); setError('');
    const name = form.name.trim(); const email = form.email.trim().toLowerCase();
    if (register && !name) return setError('Please enter your name.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address.');
    if (form.password.length < 8) return setError('Password must contain at least 8 characters.');
    setLoading(true);
    try {
      const { data } = await api.post(register ? '/auth/register' : '/auth/login', register ? { name, email, password: form.password } : { email, password: form.password });
      if (!data?.token || !data?.user) throw new Error('The server returned an incomplete sign-in response.');
      localStorage.setItem('pp_token', data.token); onAuthenticated(data.user); navigate('/guide');
    } catch (err) { setError(err.response?.data?.message || err.message || 'Unable to authenticate.'); }
    finally { setLoading(false); }
  }
  return <div className="auth-screen">
    <div className="auth-art"><div className="auth-brand"><div className="brand-mark"><Braces size={23}/></div><span>Payload<span className="brand-accent">Pilot</span></span></div>
      <div className="auth-art-content"><div className="auth-kicker"><Sparkles size={14}/> YOUR API WORKSPACE</div><h1>Build better APIs.<br/><span>Ship with confidence.</span></h1><p>One focused workspace for JSON payloads, schema validation, API testing and developer workflows.</p>
        <div className="auth-feature-list"><div><CheckCircle2/> Inspect and validate JSON</div><div><CheckCircle2/> Compare payload versions</div><div><CheckCircle2/> Test endpoints and review history</div></div>
      </div><div className="auth-art-foot">Made for developers who care about clean data.</div>
      <div className="auth-orbit orbit-one"/><div className="auth-orbit orbit-two"/><div className="auth-orbit orbit-three"/>
    </div>
    <div className="auth-form-side"><div className="auth-form-box"><div className="mobile-brand"><div className="brand-mark"><Braces size={20}/></div>Payload<span className="brand-accent">Pilot</span></div>
      <div className="auth-form-heading"><div className="eyebrow">{register ? 'GET STARTED' : 'WELCOME BACK'}</div><h2>{register ? 'Create your account' : 'Sign in to PayloadPilot'}</h2><p>{register ? 'Set up your workspace in less than a minute.' : 'Enter your details to access your workspace.'}</p></div>
      <Notice error={error}/><form className="auth-form" onSubmit={submit}>
        {register && <label className="field-label">Full name<input name="name" value={form.name} onChange={update} placeholder="Your name" autoComplete="name" required/></label>}
        <label className="field-label">Email address<input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" autoComplete="email" required/></label>
        <label className="field-label">Password<input name="password" type="password" value={form.password} onChange={update} placeholder="At least 8 characters" minLength={8} autoComplete={register ? 'new-password' : 'current-password'} required/></label>
        <PrimaryButton type="submit" disabled={loading} icon={ArrowRight}>{loading ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</PrimaryButton>
      </form><div className="auth-switch">{register ? 'Already have an account?' : "Don't have an account?"} <NavLink to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create account'}</NavLink></div>
      <div className="auth-privacy"><ShieldCheck size={15}/> Your workspace is private to your account.</div>
    </div></div>
  </div>;
}

const navGroups = [
  { label: 'OVERVIEW', links: [{ label: 'Dashboard', path: '/', icon: LayoutDashboard }, { label: 'How to use', path: '/guide', icon: BookOpen }] },
  { label: 'WORKSPACE', links: [{ label: 'Projects', path: '/projects', icon: FolderKanban }, { label: 'Payloads', path: '/payloads', icon: FileJson }, { label: 'Schemas', path: '/schemas', icon: Braces }] },
  { label: 'DEVELOPER TOOLS', links: [{ label: 'Schema generator', path: '/schema-generator', icon: WandSparkles }, { label: 'JSON validator', path: '/validator', icon: ShieldCheck }, { label: 'Payload compare', path: '/compare', icon: GitCompareArrows }, { label: 'Intelligence', path: '/intelligence', icon: Network }, { label: 'Type generator', path: '/types', icon: Code2 }, { label: 'API tester', path: '/api-tester', icon: Globe2 }] },
  { label: 'INSIGHTS', links: [{ label: 'API history', path: '/history', icon: Clock3 }, { label: 'Analytics', path: '/analytics', icon: Activity }] }
];
function ProtectedLayout({ user, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false); const location = useLocation();
  useEffect(() => setMobileOpen(false), [location.pathname]);
  return <div className="app-shell">
    {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)}/>}
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <NavLink to="/" className="sidebar-brand"><div className="brand-mark"><Braces size={21}/></div><span>Payload<span className="brand-accent">Pilot</span></span></NavLink>
      <div className="workspace-switch"><div className="workspace-avatar">PP</div><div><strong>Personal workspace</strong><small>Free workspace</small></div><ChevronRight size={15}/></div>
      <nav className="side-nav">{navGroups.map(group => <div className="nav-group" key={group.label}><div className="nav-group-label">{group.label}</div>{group.links.map(link => <NavLink key={link.path} to={link.path} end={link.path === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><link.icon size={17}/><span>{link.label}</span>{link.path === '/guide' && <span className="new-pill">START</span>}</NavLink>)}</div>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-tip"><div className="tip-icon"><Lightbulb size={16}/></div><strong>Quick tip</strong><p>Use the guide to learn each tool with sample JSON.</p><NavLink to="/guide">Open guide <ArrowRight size={13}/></NavLink></div><button className="logout-button" onClick={onLogout}><LogOut size={17}/> Sign out</button></div>
    </aside>
    <main className="main-area"><header className="topbar"><div className="topbar-left"><button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20}/></button><div className="breadcrumb">Workspace <ChevronRight size={14}/> <span>{navGroups.flatMap(g => g.links).find(l => l.path === location.pathname)?.label || 'Dashboard'}</span></div></div><div className="topbar-right"><span className="status-indicator"><i/> All systems ready</span><div className="topbar-divider"/><div className="user-chip"><div className="user-avatar">{(user?.name || user?.email || 'U').slice(0,1).toUpperCase()}</div><div><strong>{user?.name || 'Developer'}</strong><small>{user?.email}</small></div></div></div></header>
      <div className="page-content"><Outlet/></div><footer className="app-footer"><span>© {new Date().getFullYear()} PayloadPilot</span><span>Built for thoughtful API development <Sparkles size={13}/></span></footer>
    </main>
  </div>;
}

function DataTable({ rows = [], columns = [], onDelete, emptyTitle = 'Nothing here yet', emptyText = 'Create your first record to see it here.' }) {
  if (!rows.length) return <div className="empty-state"><div className="empty-icon"><Layers3 size={22}/></div><strong>{emptyTitle}</strong><p>{emptyText}</p></div>;
  return <div className="table-scroll"><table className="data-table"><thead><tr>{columns.map(c => <th key={c}>{c.replace(/([A-Z])/g, ' $1')}</th>)}{onDelete && <th>Action</th>}</tr></thead><tbody>{rows.map((row, i) => <tr key={row._id || row.id || i}>{columns.map(c => <td key={c}>{row[c] && typeof row[c] === 'object' ? <span className="cell-code">{JSON.stringify(row[c]).slice(0, 100)}{JSON.stringify(row[c]).length > 100 ? '…' : ''}</span> : c === 'createdAt' ? (row[c] ? new Date(row[c]).toLocaleString() : '—') : c === 'success' ? <span className={`status-tag ${row[c] ? 'tag-success' : 'tag-error'}`}>{row[c] ? 'Success' : 'Failed'}</span> : String(row[c] ?? '—')}</td>)}{onDelete && <td><button className="icon-button danger-icon" title="Delete" onClick={() => onDelete(row._id)}><Trash2 size={15}/></button></td>}</tr>)}</tbody></table></div>;
}

function Dashboard() {
  const [data, setData] = useState(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  async function load() { setLoading(true); try { const { data: result } = await api.get('/analytics/dashboard'); setData(result.data); setError(''); } catch (err) { setError(err.response?.data?.message || err.message); } finally { setLoading(false); } }
  useEffect(() => { load(); }, []);
  const stats = data?.stats || {};
  return <>
    <PageHeader eyebrow="OVERVIEW" title="Good to have you back." description="Your API workspace at a glance." actions={<PrimaryButton icon={RefreshCw} variant="outline" onClick={load}>Refresh</PrimaryButton>}/>
    <Notice error={error}/>
    <div className="welcome-banner"><div className="welcome-copy"><div className="welcome-kicker"><Sparkles size={14}/> YOUR WORKSPACE, READY</div><h2>Make every payload count.</h2><p>Explore your tools, organize API data and catch issues before they reach production.</p><div className="welcome-actions"><NavLink className="button button-white" to="/guide">Explore the guide <ArrowRight size={16}/></NavLink><NavLink className="banner-text-link" to="/api-tester">Open API tester <ArrowUpRight size={15}/></NavLink></div></div><div className="welcome-graphic"><div className="graphic-orbit orbit-a"/><div className="graphic-orbit orbit-b"/><div className="graphic-core"><Braces size={42}/></div><div className="floating-chip chip-one"><CheckCircle2 size={14}/> Valid JSON</div><div className="floating-chip chip-two"><Zap size={14}/> API ready</div></div></div>
    <div className="section-label-row"><div><h2>Workspace activity</h2><p>A quick look at what you've been working on.</p></div><span className="live-label"><i/> LIVE OVERVIEW</span></div>
    <div className="stats-grid"><StatCard label="Saved payloads" value={loading ? '…' : stats.totalPayloads ?? 0} hint="JSON examples in your workspace" icon={FileJson} tone="violet"/><StatCard label="Comparisons" value={loading ? '…' : stats.totalComparisons ?? 0} hint="Payload comparisons run" icon={GitCompareArrows} tone="blue"/><StatCard label="Validation errors" value={loading ? '…' : stats.validationErrors ?? 0} hint="Issues found during validation" icon={ShieldCheck} tone="amber"/><StatCard label="API requests" value={loading ? '…' : stats.apiRequests ?? 0} hint="Requests sent with API tester" icon={Globe2} tone="green"/></div>
    <div className="dashboard-grid"><Panel title="Recent payloads" subtitle="Your latest saved JSON data" action={<NavLink className="panel-link" to="/payloads">View all <ArrowRight size={14}/></NavLink>}><DataTable rows={data?.recentPayloads || []} columns={['name', 'description', 'createdAt']} emptyTitle="No payloads saved yet" emptyText="Save a JSON payload to start building your library."/></Panel><Panel title="Recent API requests" subtitle="The latest requests from your API tester" action={<NavLink className="panel-link" to="/history">View history <ArrowRight size={14}/></NavLink>}><DataTable rows={data?.recentRequests || []} columns={['method', 'url', 'statusCode', 'responseTime']} emptyTitle="No API requests yet" emptyText="Run your first request from the API tester."/></Panel></div>
    <div className="quick-start-strip"><div className="quick-start-icon"><Rocket size={20}/></div><div><strong>New to PayloadPilot?</strong><p>Follow the guided walkthrough and try a complete Student API workflow.</p></div><NavLink to="/guide">Start learning <ArrowRight size={15}/></NavLink></div>
  </>;
}

function CrudPage({ title, endpoint, fields }) {
  const [rows, setRows] = useState([]); const [form, setForm] = useState({}); const [error, setError] = useState(''); const [message, setMessage] = useState(''); const [loading, setLoading] = useState(false);
  async function load() { try { const { data } = await api.get(endpoint); setRows(data.data || []); } catch (err) { setError(err.response?.data?.message || err.message); } }
  useEffect(() => { load(); }, [endpoint]);
  async function create(e) {
    e.preventDefault(); setError(''); setMessage(''); setLoading(true);
    try {
      const payload = { ...form };
      Object.keys(payload).forEach(key => { if (payload[key] === '') delete payload[key]; });
      if (typeof payload.tags === 'string') payload.tags = payload.tags.split(',').map(x => x.trim()).filter(Boolean);
      if (endpoint === '/payloads' && typeof payload.content === 'string') { try { payload.content = JSON.parse(payload.content); } catch { throw new Error('Payload content must be valid JSON.'); } }
      if (endpoint === '/schemas' && typeof payload.schemaContent === 'string') { try { payload.schemaContent = JSON.parse(payload.schemaContent); } catch { throw new Error('Schema must be valid JSON.'); } }
      await api.post(endpoint, payload); setForm({}); setMessage(`${title.slice(0, -1) || title} saved successfully.`); await load();
    } catch (err) { setError(err.response?.data?.message || err.message); } finally { setLoading(false); }
  }
  async function remove(id) { if (!window.confirm('Delete this record? This cannot be undone.')) return; try { await api.delete(`${endpoint}/${id}`); setMessage('Record deleted.'); await load(); } catch (err) { setError(err.response?.data?.message || err.message); } }
  const columns = fields.map(f => f.name).concat(['createdAt']);
  return <><PageHeader eyebrow="WORKSPACE" title={title} description={`Create, organize and manage your ${title.toLowerCase()} in one place.`}/><Notice error={error} message={message}/><div className="crud-layout"><Panel title={`Create ${title.slice(0, -1).toLowerCase()}`} subtitle="Add a new item to your personal workspace"><form className="stack-form" onSubmit={create}>{fields.map(field => <label className="field-label" key={field.name}>{field.label}{field.type === 'textarea' ? <textarea rows={field.name === 'content' || field.name === 'schemaContent' ? 9 : 3} placeholder={field.placeholder || (field.name === 'content' ? JSON.stringify(sampleStudent, null, 2) : field.name === 'schemaContent' ? JSON.stringify(sampleSchema, null, 2) : field.label)} value={form[field.name] || ''} onChange={e => setForm({ ...form, [field.name]: e.target.value })} required={field.required !== false}/> : <input type={field.type || 'text'} placeholder={field.placeholder || field.label} value={form[field.name] || ''} onChange={e => setForm({ ...form, [field.name]: e.target.value })} required={field.required !== false}/>}</label>)}<div className="form-footnote"><ShieldCheck size={14}/> Only you can access your saved records.</div><PrimaryButton type="submit" icon={Plus} disabled={loading}>{loading ? 'Saving…' : 'Save to workspace'}</PrimaryButton></form></Panel><Panel title={`Your ${title.toLowerCase()}`} subtitle={`${rows.length} item${rows.length === 1 ? '' : 's'} saved`}><DataTable rows={rows} columns={columns} onDelete={remove} emptyTitle={`No ${title.toLowerCase()} yet`} emptyText="Use the form to create your first item."/></Panel></div></>;
}

function ToolPage({ eyebrow = 'DEVELOPER TOOLS', title, description, endpoint, inputs, makeBody, resultRenderer }) {
  const [values, setValues] = useState({}); const [result, setResult] = useState(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  async function submit(e) { e.preventDefault(); setError(''); setResult(null); setLoading(true); try { const { data } = await api.post(endpoint, makeBody ? makeBody(values) : values); setResult(data.data ?? data); } catch (err) { setError(err.response?.data?.message || err.message || 'Unable to process input.'); } finally { setLoading(false); } }
  return <><PageHeader eyebrow={eyebrow} title={title} description={description}/><div className="tool-layout"><Panel title="Input" subtitle="Provide your data and run the tool"><form className="stack-form" onSubmit={submit}>{inputs.map(input => <label className="field-label" key={input.name}>{input.label}{input.type === 'textarea' ? <textarea className="json-input" rows={input.rows || 11} spellCheck="false" placeholder={input.placeholder || 'Paste JSON here…'} value={values[input.name] || ''} onChange={e => setValues({ ...values, [input.name]: e.target.value })} required={input.required !== false}/> : <input placeholder={input.placeholder || input.label} value={values[input.name] || ''} onChange={e => setValues({ ...values, [input.name]: e.target.value })} required={input.required !== false}/>}</label>)}<Notice error={error}/><PrimaryButton type="submit" icon={Zap} disabled={loading}>{loading ? 'Working…' : 'Run analysis'}</PrimaryButton></form></Panel><Panel title="Output" subtitle="Your result will appear here">{result === null ? <div className="result-placeholder"><div className="result-placeholder-icon"><Braces size={25}/></div><strong>Waiting for input</strong><p>Submit the form to see the result.</p></div> : resultRenderer ? resultRenderer(result) : <CodeBlock value={result}/>}</Panel></div></>;
}

function ComparePage() {
  const [left, setLeft] = useState(JSON.stringify(sampleStudent, null, 2)); const [right, setRight] = useState(JSON.stringify({ ...sampleStudent, age: 23, city: 'Mumbai' }, null, 2)); const [result, setResult] = useState(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  async function submit(e) { e.preventDefault(); setError(''); setResult(null); setLoading(true); try { const { data } = await api.post('/compare', { left: JSON.parse(left), right: JSON.parse(right) }); setResult(data.data); } catch (err) { setError(err.response?.data?.message || err.message || 'Check that both inputs contain valid JSON.'); } finally { setLoading(false); } }
  return <><PageHeader eyebrow="DEVELOPER TOOLS" title="Payload comparator" description="Compare two JSON objects and understand exactly what changed."/><Notice error={error}/><Panel title="Compare JSON" subtitle="Paste two payload versions below"><form onSubmit={submit}><div className="compare-grid"><label className="field-label">Original payload<textarea className="json-input" rows={16} spellCheck="false" value={left} onChange={e => setLeft(e.target.value)}/></label><label className="field-label">Updated payload<textarea className="json-input" rows={16} spellCheck="false" value={right} onChange={e => setRight(e.target.value)}/></label></div><div className="form-actions"><span className="form-footnote"><GitCompareArrows size={14}/> Differences are calculated on the server.</span><PrimaryButton icon={ArrowLeftRight} disabled={loading}>{loading ? 'Comparing…' : 'Compare payloads'}</PrimaryButton></div></form></Panel>{result && <Panel title="Comparison result" subtitle="Structured difference report"><CodeBlock value={result}/></Panel>}</>;
}

function SchemaGenerator() {
  const [sample, setSample] = useState(JSON.stringify(sampleStudent, null, 2)); const [name, setName] = useState('Student Schema'); const [schema, setSchema] = useState(null); const [error, setError] = useState(''); const [message, setMessage] = useState(''); const [loading, setLoading] = useState(false);
  async function generate(e) { e.preventDefault(); setError(''); setMessage(''); setLoading(true); try { const { data } = await api.post('/schemas/generate', { sample: JSON.parse(sample) }); setSchema(data.data); } catch (err) { setError(err.response?.data?.message || err.message); } finally { setLoading(false); } }
  async function save() { try { await api.post('/schemas', { name, schemaContent: schema }); setMessage('Generated schema saved to your Schemas workspace.'); } catch (err) { setError(err.response?.data?.message || err.message); } }
  return <><PageHeader eyebrow="DEVELOPER TOOLS" title="Schema generator" description="Turn a sample JSON object into a reusable JSON Schema."/><Notice error={error} message={message}/><div className="tool-layout"><Panel title="Sample JSON" subtitle="Paste an example object to infer its structure"><form className="stack-form" onSubmit={generate}><label className="field-label">Example payload<textarea className="json-input" rows={17} value={sample} spellCheck="false" onChange={e => setSample(e.target.value)}/></label><PrimaryButton icon={WandSparkles} disabled={loading}>{loading ? 'Generating…' : 'Generate schema'}</PrimaryButton></form></Panel><Panel title="Generated schema" subtitle="Review the inferred JSON Schema">{schema ? <><CodeBlock value={schema}/><label className="field-label save-schema-name">Schema name<input value={name} onChange={e => setName(e.target.value)}/></label><PrimaryButton icon={Save} onClick={save}>Save schema</PrimaryButton></> : <div className="result-placeholder"><div className="result-placeholder-icon"><WandSparkles size={24}/></div><strong>Your schema will appear here</strong><p>Generate a schema from the sample JSON on the left.</p></div>}</Panel></div></>;
}

function ApiTester() {
  const [url, setUrl] = useState('https://jsonplaceholder.typicode.com/todos/1'); const [method, setMethod] = useState('GET'); const [body, setBody] = useState('{\n  "title": "Test request",\n  "completed": false\n}'); const [result, setResult] = useState(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  async function submit(e) { e.preventDefault(); setError(''); setResult(null); setLoading(true); try { const { data } = await api.post('/api-tester/execute', { url, method, headers: {}, params: {}, body: ['POST', 'PUT', 'PATCH'].includes(method) ? JSON.parse(body) : undefined }); setResult(data.data); } catch (err) { setError(err.response?.data?.message || err.message || 'Request failed.'); } finally { setLoading(false); } }
  return <><PageHeader eyebrow="DEVELOPER TOOLS" title="API tester" description="Send HTTP requests, inspect responses and keep a history of your tests."/><Panel title="New request" subtitle="Choose a method and enter the endpoint"><form className="stack-form" onSubmit={submit}><div className="request-bar"><select className="method-select" value={method} onChange={e => setMethod(e.target.value)}>{['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map(m => <option key={m}>{m}</option>)}</select><input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://api.example.com/resource" required/><PrimaryButton icon={Send} disabled={loading}>{loading ? 'Sending…' : 'Send request'}</PrimaryButton></div>{['POST', 'PUT', 'PATCH'].includes(method) && <label className="field-label">Request body (JSON)<textarea className="json-input" rows={8} value={body} onChange={e => setBody(e.target.value)}/></label>}<div className="form-footnote"><ShieldCheck size={14}/> Private, local and reserved network destinations are blocked by the server.</div><Notice error={error}/></form></Panel>{result && <Panel title="Response" subtitle="Response details returned by the endpoint"><div className="response-metrics"><div><small>Status code</small><strong className={result.statusCode >= 200 && result.statusCode < 300 ? 'text-success' : 'text-warning'}>{result.status ?? '—'}</strong></div><div><small>Response time</small><strong>{result.time ?? '—'} ms</strong></div><div><small>Method</small><strong>{method}</strong></div></div><CodeBlock value={result}/></Panel>}</>;
}

function HistoryPage() {
  const [rows, setRows] = useState([]); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/api-tester/history').then(r => setRows(r.data.data || [])).catch(e => setError(e.response?.data?.message || e.message)).finally(() => setLoading(false)); }, []);
  return <><PageHeader eyebrow="INSIGHTS" title="API history" description="Review the requests you've sent from PayloadPilot." actions={<PrimaryButton variant="outline" icon={RefreshCw} onClick={() => window.location.reload()}>Refresh</PrimaryButton>}/><Notice error={error}/><Panel title="Recent requests" subtitle={loading ? 'Loading request history…' : `${rows.length} recent request${rows.length === 1 ? '' : 's'}`}><DataTable rows={rows} columns={['method', 'url', 'statusCode', 'responseTime', 'success', 'createdAt']} emptyTitle="No request history" emptyText="Your API requests will appear here after you run them."/></Panel></>;
}

function AnalyticsPage() {
  const [dashboard, setDashboard] = useState(null); const [payloads, setPayloads] = useState([]); const [error, setError] = useState('');
  useEffect(() => { Promise.all([api.get('/analytics/dashboard'), api.get('/analytics/payloads')]).then(([d, p]) => { setDashboard(d.data.data); setPayloads(p.data.data || []); }).catch(e => setError(e.response?.data?.message || e.message)); }, []);
  const stats = dashboard?.stats || {};
  return <><PageHeader eyebrow="INSIGHTS" title="Analytics" description="Understand your workspace activity and API testing usage."/><Notice error={error}/><div className="stats-grid analytics-stats"><StatCard label="Saved payloads" value={stats.totalPayloads ?? 0} hint="Stored JSON objects" icon={FileJson}/><StatCard label="Comparisons" value={stats.totalComparisons ?? 0} hint="Diff operations completed" icon={GitCompareArrows} tone="blue"/><StatCard label="Validation errors" value={stats.validationErrors ?? 0} hint="Issues detected" icon={ShieldCheck} tone="amber"/><StatCard label="API requests" value={stats.apiRequests ?? 0} hint="Requests executed" icon={Globe2} tone="green"/></div><Panel title="Payload activity" subtitle="Number of payloads created by date">{payloads.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={payloads} margin={{ top: 10, right: 10, left: -18, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9edf5"/><XAxis dataKey="_id" tick={{ fill: '#8490a5', fontSize: 11 }} axisLine={false} tickLine={false}/><YAxis allowDecimals={false} tick={{ fill: '#8490a5', fontSize: 11 }} axisLine={false} tickLine={false}/><Tooltip contentStyle={{ border: '1px solid #e7ebf3', borderRadius: 10, boxShadow: '0 8px 30px #17203312' }}/><Bar dataKey="count" name="Payloads" fill="#6b65e8" radius={[6, 6, 0, 0]} maxBarSize={42}/></BarChart></ResponsiveContainer></div> : <div className="result-placeholder"><div className="result-placeholder-icon"><Activity size={23}/></div><strong>No activity data yet</strong><p>Create payloads to start seeing activity here.</p></div>}</Panel></>;
}

const guideSections = [
  { id: 'projects', number: '01', icon: FolderKanban, title: 'Create a project', summary: 'Keep related API work together.', steps: ['Open Projects from the sidebar.', 'Enter a project name, such as Student Management API.', 'Add a short description and save it.'], example: 'Student Management API', tip: 'Create one project per API or product so your work stays organized.' },
  { id: 'payloads', number: '02', icon: FileJson, title: 'Save a JSON payload', summary: 'Build a reusable library of request and response examples.', steps: ['Open Payloads and enter a clear name.', 'Paste a valid JSON object into JSON content.', 'Optionally add comma-separated tags, then save.'], example: sampleStudent, tip: 'Payload content must be valid JSON. Use double quotes around property names and string values.' },
  { id: 'schemas', number: '03', icon: Braces, title: 'Create or generate a schema', summary: 'Describe the structure your JSON should follow.', steps: ['Use Schema generator to infer a schema from sample JSON, or open Schemas to create one manually.', 'Give the schema a useful name.', 'Save it so you can reuse it in validation.'], example: sampleSchema, tip: 'Add fields to the required array when they must always be present.' },
  { id: 'validator', number: '04', icon: ShieldCheck, title: 'Validate JSON', summary: 'Find missing fields and incorrect data types.', steps: ['Open JSON validator.', 'Paste the JSON object into Payload JSON.', 'Paste the matching JSON Schema into Schema JSON.', 'Run validation and review the valid flag and errors.'], example: { payload: { id: 101, name: 'Rahul', age: '22' }, expected: 'age should be a number, not a string' }, tip: 'Try changing age from 22 to "22" to see a type validation error.' },
  { id: 'compare', number: '05', icon: GitCompareArrows, title: 'Compare two payloads', summary: 'Spot what changed between API response versions.', steps: ['Open Payload compare.', 'Paste the earlier JSON in Original payload.', 'Paste the newer JSON in Updated payload.', 'Select Compare payloads to get a difference report.'], example: { original: { name: 'Rahul', age: 22 }, updated: { name: 'Rahul', age: 23, city: 'Mumbai' } }, tip: 'This is useful when checking whether an API change has altered a response structure.' },
  { id: 'intelligence', number: '06', icon: Network, title: 'Inspect payload intelligence', summary: 'Analyze a set of JSON samples for structural patterns.', steps: ['Open Intelligence.', 'Enter a JSON array containing one or more sample objects.', 'Run analysis and inspect the returned issues.'], example: [{ id: 1, name: 'Rahul', age: 22 }, { id: 2, name: 'Priya', age: '21' }], tip: 'Use multiple representative records to make differences between samples easier to detect.' },
  { id: 'types', number: '07', icon: Code2, title: 'Generate TypeScript types', summary: 'Turn a JSON sample into a typed interface.', steps: ['Open Type generator.', 'Paste a sample JSON object.', 'Enter a root type name, such as Student.', 'Run the generator and copy the generated code.'], example: 'interface Student {\n  id: number;\n  name: string;\n  age: number;\n}', tip: 'Use the generated types as a starting point, then review them against your application requirements.' },
  { id: 'api', number: '08', icon: Globe2, title: 'Test an API endpoint', summary: 'Send HTTP requests and inspect the response.', steps: ['Open API tester.', 'Choose GET, POST, PUT, PATCH or DELETE.', 'Enter an HTTP(S) endpoint URL.', 'For POST, PUT or PATCH, provide a valid JSON request body.', 'Select Send request and inspect status, response time and response data.'], example: 'GET https://jsonplaceholder.typicode.com/todos/1', tip: 'The server blocks localhost, private and reserved destinations. Only test endpoints you own or are authorized to access.' },
  { id: 'history', number: '09', icon: Clock3, title: 'Review history and analytics', summary: 'Track your API testing and workspace activity.', steps: ['Open API history to review recent API requests.', 'Open Analytics to see payload counts and activity over time.', 'Use Dashboard for a quick overview of saved payloads, comparisons, validation errors and requests.'], example: 'Dashboard → API history → Analytics', tip: 'A request only appears in history after it has been executed through the API tester.' }
];
function GuidePage() {
  const [active, setActive] = useState('getting-started');
  const current = guideSections.find(s => s.id === active);
  return <><PageHeader eyebrow="LEARNING CENTER" title="How to use PayloadPilot" description="A practical walkthrough of every tool, from your first project to API testing." actions={<span className="guide-time"><Clock3 size={14}/> 8–10 min read</span>}/>
    <div className="guide-hero"><div className="guide-hero-icon"><BookOpen size={27}/></div><div><div className="welcome-kicker">QUICK START GUIDE</div><h2>Everything you need to get moving.</h2><p>Follow the steps in order for a simple end-to-end workflow, or jump straight to any tool.</p></div><div className="guide-hero-badge"><CheckCircle2 size={16}/> Beginner friendly</div></div>
    <div className="guide-layout"><aside className="guide-toc"><div className="guide-toc-title">IN THIS GUIDE</div><button className={`guide-toc-item ${active === 'getting-started' ? 'selected' : ''}`} onClick={() => setActive('getting-started')}><Rocket size={16}/> Getting started</button>{guideSections.map(s => <button key={s.id} className={`guide-toc-item ${active === s.id ? 'selected' : ''}`} onClick={() => setActive(s.id)}><s.icon size={16}/><span>{s.number}. {s.title}</span></button>)}</aside>
      <div className="guide-content">{active === 'getting-started' ? <><div className="guide-section-kicker">WELCOME TO YOUR WORKSPACE</div><h2>Start with one simple API workflow.</h2><p className="guide-lead">PayloadPilot helps you organize JSON data, define its structure, validate it, compare versions, generate types and test API endpoints. This walkthrough uses a Student API as a practical example.</p><div className="guide-callout"><div className="callout-icon"><Lightbulb size={18}/></div><div><strong>Before you begin</strong><p>Create an account and sign in. Your saved projects, payloads, schemas and API history are associated with your account.</p></div></div><h3>Your first workflow</h3><div className="workflow-steps">{[{n:'01',t:'Create a project',d:'Organize your Student API work.'},{n:'02',t:'Save a payload',d:'Store a sample student JSON object.'},{n:'03',t:'Generate a schema',d:'Describe the fields and data types.'},{n:'04',t:'Validate the data',d:'Check that your JSON follows the schema.'},{n:'05',t:'Compare versions',d:'Find changes between two payloads.'},{n:'06',t:'Test an endpoint',d:'Send a request and inspect the response.'}].map((s,i)=><button className="workflow-step" key={s.n} onClick={() => setActive(['projects','payloads','schemas','validator','compare','api'][i])}><span>{s.n}</span><div><strong>{s.t}</strong><small>{s.d}</small></div><ChevronRight size={16}/></button>)}</div><div className="guide-sample"><div><div className="guide-section-kicker">SAMPLE DATA</div><h3>Use this student object</h3><p>Paste this into Payloads, Schema generator or Type generator.</p></div><CodeBlock value={sampleStudent}/></div></> : <>
        <div className="guide-section-kicker">STEP {current.number} · TOOL WALKTHROUGH</div><div className="guide-tool-title"><div className="guide-tool-icon"><current.icon size={23}/></div><div><h2>{current.title}</h2><p>{current.summary}</p></div></div><h3>What to do</h3><ol className="instruction-list">{current.steps.map((step,i)=><li key={i}><span>{i+1}</span><p>{step}</p></li>)}</ol><div className="guide-example"><div className="guide-example-heading"><div><div className="guide-section-kicker">EXAMPLE</div><h3>Try this input</h3></div><span className="example-tag">SAMPLE DATA</span></div>{typeof current.example === 'string' ? <CodeBlock value={current.example} language="text"/> : <CodeBlock value={current.example}/>}</div><div className="guide-callout guide-tip"><div className="callout-icon"><Lightbulb size={18}/></div><div><strong>Helpful tip</strong><p>{current.tip}</p></div></div><div className="guide-navigation"><button className="button button-outline" onClick={() => { const i = guideSections.findIndex(s => s.id === active); setActive(i <= 0 ? 'getting-started' : guideSections[i-1].id); }}>Previous</button><button className="button button-primary" onClick={() => { const i = guideSections.findIndex(s => s.id === active); setActive(i >= guideSections.length-1 ? 'getting-started' : guideSections[i+1].id); }}>{guideSections.findIndex(s => s.id === active) >= guideSections.length-1 ? 'Back to start' : 'Next topic'} <ArrowRight size={15}/></button></div>
      </>}</div></div>
    <div className="guide-help"><div className="help-icon"><CircleHelp size={19}/></div><div><strong>Need a quick reminder?</strong><p>Use the sidebar to open any tool. You can return to this guide at any time.</p></div><NavLink to="/">Go to dashboard <ArrowRight size={15}/></NavLink></div>
  </>;
}

function AppRoutes() {
  const [user, setUser] = useState(null); const [ready, setReady] = useState(false);
  useEffect(() => { const token = localStorage.getItem('pp_token'); if (!token) { setReady(true); return; } api.get('/auth/me').then(r => setUser(r.data.user)).catch(() => { localStorage.removeItem('pp_token'); setUser(null); }).finally(() => setReady(true)); }, []);
  function logout() { localStorage.removeItem('pp_token'); setUser(null); }
  if (!ready) return <div className="loading-screen"><div className="brand-mark"><Braces size={22}/></div><strong>Loading PayloadPilot</strong><span>Preparing your workspace…</span></div>;
  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/" replace/> : <Auth onAuthenticated={setUser}/>}/>
    <Route path="/register" element={user ? <Navigate to="/" replace/> : <Auth register onAuthenticated={setUser}/>}/>
    <Route element={user ? <ProtectedLayout user={user} onLogout={logout}/> : <Navigate to="/login" replace/>}>
      <Route path="/" element={<Dashboard/>}/><Route path="/guide" element={<GuidePage/>}/>
      <Route path="/projects" element={<CrudPage title="Projects" endpoint="/projects" fields={[{name:'name',label:'Project name',required:true},{name:'description',label:'Description',type:'textarea',required:false}]}/>}/>
      <Route path="/payloads" element={<CrudPage title="Payloads" endpoint="/payloads" fields={[{name:'name',label:'Payload name',required:true},{name:'description',label:'Description',required:false},{name:'content',label:'JSON content',type:'textarea',required:true,placeholder:JSON.stringify(sampleStudent,null,2)},{name:'tags',label:'Tags (comma separated)',required:false},{name:'projectId',label:'Project ID (optional)',required:false}]}/>}/>
      <Route path="/schemas" element={<CrudPage title="Schemas" endpoint="/schemas" fields={[{name:'name',label:'Schema name',required:true},{name:'schemaContent',label:'JSON Schema',type:'textarea',required:true,placeholder:JSON.stringify(sampleSchema,null,2)}]}/>}/>
      <Route path="/schema-generator" element={<SchemaGenerator/>}/>
      <Route
        path="/validator"
        element={
          <ToolPage
            title="JSON validator"
            description="Check whether a JSON payload matches a JSON Schema."
            endpoint="/schemas/validate"
            inputs={[
              { name: 'payload', label: 'Payload JSON', type: 'textarea', placeholder: JSON.stringify(sampleStudent, null, 2) },
              { name: 'schema', label: 'Schema JSON', type: 'textarea', placeholder: JSON.stringify(sampleSchema, null, 2) }
            ]}
            makeBody={v => ({ payload: JSON.parse(v.payload), schema: JSON.parse(v.schema) })}
            resultRenderer={r => (
              <>
                <div className={`validation-result ${r.valid ? 'is-valid' : 'is-invalid'}`}>
                  <div>{r.valid ? <CheckCircle2 size={22}/> : <X size={22}/>}</div>
                  <strong>{r.valid ? 'Payload is valid' : 'Validation found issues'}</strong>
                  <p>{r.errors?.length || 0} error(s) reported</p>
                </div>
                <CodeBlock value={r}/>
              </>
            )}
          />
        }
      />
      <Route path="/compare" element={<ComparePage/>}/>
      <Route
        path="/intelligence"
        element={
          <ToolPage
            title="Payload intelligence"
            description="Analyze multiple JSON samples and inspect structural inconsistencies."
            endpoint="/intelligence/analyze"
            inputs={[{ name: 'samples', label: 'JSON samples (enter an array)', type: 'textarea', placeholder: JSON.stringify([sampleStudent, { ...sampleStudent, age: '22' }], null, 2) }]}
            makeBody={v => ({ samples: JSON.parse(v.samples) })}
          />
        }
      />
      <Route
        path="/types"
        element={
          <ToolPage
            title="Type generator"
            description="Generate TypeScript definitions from a JSON sample."
            endpoint="/types/generate"
            inputs={[
              { name: 'sample', label: 'Sample JSON', type: 'textarea', placeholder: JSON.stringify(sampleStudent, null, 2) },
              { name: 'rootName', label: 'Root type name', required: false, placeholder: 'Student' }
            ]}
            makeBody={v => ({ sample: JSON.parse(v.sample), rootName: v.rootName || 'Root' })}
            resultRenderer={r => <CodeBlock value={r.code || r} language="typescript"/>}
          />
        }
      />
      <Route path="/api-tester" element={<ApiTester/>}/><Route path="/history" element={<HistoryPage/>}/><Route path="/analytics" element={<AnalyticsPage/>}/>
    </Route>
    <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace/>}/>
  </Routes>;
}

export default function App() { return <AppRoutes/>; }

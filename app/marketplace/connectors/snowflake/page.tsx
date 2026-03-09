"use client"

import React, { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Snowflake, CheckCircle2, XCircle, Loader2, ArrowLeft, ArrowRight,
    Database, Table2, Columns3, Play, Shield, Server, User, Key,
    Warehouse, ChevronRight, ChevronDown, Eye, EyeOff, Terminal,
    RefreshCw, Layers, Globe
} from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// =============================================================================
// Types
// =============================================================================

interface Credentials {
    account: string
    username: string
    password: string
    warehouse: string
    role: string
    database: string
}

interface TestResult {
    success: boolean
    message: string
    version?: string
    region?: string
    warehouse?: string
    currentDatabase?: string
    currentRole?: string
}

interface SchemaNode {
    name: string
    type: 'database' | 'schema' | 'table' | 'view'
    children?: SchemaNode[]
    columns?: { name: string; type: string; nullable: boolean }[]
    rows?: number
    bytes?: number
    expanded?: boolean
    loading?: boolean
}

interface QueryResult {
    columns: string[]
    rows: Record<string, unknown>[]
    rowCount: number
    executionTime: number
    truncated: boolean
}

type WizardStep = 0 | 1 | 2 | 3

// =============================================================================
// Step Labels
// =============================================================================

const STEPS = [
    { label: 'Credentials', icon: Key },
    { label: 'Test Connection', icon: Shield },
    { label: 'Schema Browser', icon: Database },
    { label: 'Query Runner', icon: Terminal },
]

// =============================================================================
// Main Page
// =============================================================================

export default function SnowflakeConnectorPage() {
    const [step, setStep] = useState<WizardStep>(0)
    const [creds, setCreds] = useState<Credentials>({
        account: '', username: '', password: '',
        warehouse: '', role: '', database: '',
    })
    const [showPassword, setShowPassword] = useState(false)
    const [testResult, setTestResult] = useState<TestResult | null>(null)
    const [testing, setTesting] = useState(false)
    const [schemaTree, setSchemaTree] = useState<SchemaNode[]>([])
    const [loadingSchemas, setLoadingSchemas] = useState(false)
    const [sql, setSql] = useState('SELECT CURRENT_TIMESTAMP() AS NOW')
    const [queryResult, setQueryResult] = useState<QueryResult | null>(null)
    const [querying, setQuerying] = useState(false)
    const [queryError, setQueryError] = useState<string | null>(null)

    const canProceed = step === 0
        ? creds.account.trim() !== '' && creds.username.trim() !== '' && creds.password.trim() !== ''
        : step === 1 ? testResult?.success === true
            : true

    // =========================================================================
    // API Calls
    // =========================================================================

    const handleTest = useCallback(async () => {
        setTesting(true)
        setTestResult(null)
        try {
            const res = await fetch('/api/connectors/snowflake/test', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(creds),
            })
            const data = await res.json()
            setTestResult(data)
        } catch {
            setTestResult({ success: false, message: 'Network error. Please try again.' })
        }
        setTesting(false)
    }, [creds])

    const loadDatabases = useCallback(async () => {
        setLoadingSchemas(true)
        try {
            const res = await fetch('/api/connectors/snowflake/schemas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...creds, action: 'databases' }),
            })
            const data = await res.json()
            if (data.success) {
                setSchemaTree(data.data.map((db: any) => ({
                    name: db.name,
                    type: 'database' as const,
                    expanded: false,
                    children: [],
                })))
            }
        } catch { /* ignore */ }
        setLoadingSchemas(false)
    }, [creds])

    const toggleNode = useCallback(async (path: number[]) => {
        const newTree = JSON.parse(JSON.stringify(schemaTree)) as SchemaNode[]
        let node: SchemaNode = newTree[path[0]]
        for (let i = 1; i < path.length; i++) {
            node = node.children![path[i]]
        }

        if (node.expanded) {
            node.expanded = false
            setSchemaTree(newTree)
            return
        }

        node.expanded = true
        node.loading = true
        setSchemaTree(newTree)

        try {
            if (node.type === 'database') {
                const res = await fetch('/api/connectors/snowflake/schemas', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...creds, action: 'schemas', targetDatabase: node.name }),
                })
                const data = await res.json()
                if (data.success) {
                    node.children = data.data.map((s: any) => ({
                        name: s.name, type: 'schema' as const, expanded: false, children: [],
                    }))
                }
            } else if (node.type === 'schema') {
                const dbName = newTree[path[0]].name
                const res = await fetch('/api/connectors/snowflake/schemas', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...creds, action: 'tables', targetDatabase: dbName, targetSchema: node.name }),
                })
                const data = await res.json()
                if (data.success) {
                    node.children = data.data.map((t: any) => ({
                        name: t.name, type: t.kind === 'VIEW' ? 'view' : 'table',
                        rows: t.rows, bytes: t.bytes,
                    }))
                }
            } else if (node.type === 'table' || node.type === 'view') {
                const dbName = newTree[path[0]].name
                const schemaName = newTree[path[0]].children![path[1]].name
                const res = await fetch('/api/connectors/snowflake/schemas', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...creds, action: 'describe', targetDatabase: dbName, targetSchema: schemaName, targetTable: node.name }),
                })
                const data = await res.json()
                if (data.success) {
                    node.columns = data.data
                }
            }
        } catch { /* ignore */ }

        node.loading = false
        setSchemaTree([...newTree])
    }, [schemaTree, creds])

    const runQuery = useCallback(async () => {
        setQuerying(true)
        setQueryResult(null)
        setQueryError(null)
        try {
            const res = await fetch('/api/connectors/snowflake/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...creds, sql, maxRows: 100 }),
            })
            const data = await res.json()
            if (data.success) setQueryResult(data.data)
            else setQueryError(data.message)
        } catch {
            setQueryError('Network error.')
        }
        setQuerying(false)
    }, [creds, sql])

    // Auto-trigger on step enter
    React.useEffect(() => {
        if (step === 1 && !testResult && !testing) handleTest()
        if (step === 2 && schemaTree.length === 0 && !loadingSchemas) loadDatabases()
    }, [step]) // eslint-disable-line react-hooks/exhaustive-deps

    // =========================================================================
    // Render
    // =========================================================================

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 p-6 lg:p-10">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto mb-8"
            >
                <Link
                    href="/marketplace"
                    className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-4"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to Marketplace
                </Link>
                <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-200">
                        <Snowflake className="h-7 w-7 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-heading font-bold text-slate-900">Snowflake Data Connector</h1>
                        <p className="text-sm text-slate-500">Connect your Snowflake Data Cloud to Helix OS</p>
                    </div>
                </div>
            </motion.div>

            {/* Step Indicators */}
            <div className="max-w-4xl mx-auto mb-8">
                <div className="flex items-center gap-1">
                    {STEPS.map((s, i) => {
                        const Icon = s.icon
                        const isActive = i === step
                        const isDone = i < step
                        return (
                            <React.Fragment key={i}>
                                <button
                                    onClick={() => { if (i <= step) setStep(i as WizardStep) }}
                                    disabled={i > step}
                                    className={cn(
                                        "flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all",
                                        isActive
                                            ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                                            : isDone
                                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                : "bg-white text-slate-400 border border-slate-200"
                                    )}
                                >
                                    {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                                    <span className="hidden sm:inline">{s.label}</span>
                                </button>
                                {i < STEPS.length - 1 && (
                                    <div className={cn("h-px flex-1 max-w-8", isDone ? "bg-emerald-300" : "bg-slate-200")} />
                                )}
                            </React.Fragment>
                        )
                    })}
                </div>
            </div>

            {/* Step Content */}
            <div className="max-w-4xl mx-auto">
                <AnimatePresence mode="wait">
                    {/* ========== Step 0: Credentials ========== */}
                    {step === 0 && (
                        <motion.div
                            key="creds"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="rounded-2xl bg-white/80 backdrop-blur-xl border border-slate-200/60 shadow-xl p-8"
                        >
                            <h2 className="text-lg font-bold text-slate-900 mb-1">Connection Credentials</h2>
                            <p className="text-sm text-slate-500 mb-6">Enter your Snowflake account details to establish a connection.</p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <FieldInput icon={Globe} label="Account Identifier" placeholder="xy12345.us-east-1" value={creds.account} onChange={(v) => setCreds(p => ({ ...p, account: v }))} required />
                                <FieldInput icon={User} label="Username" placeholder="HELIX_SERVICE_USER" value={creds.username} onChange={(v) => setCreds(p => ({ ...p, username: v }))} required />
                                <FieldInput icon={Key} label="Password" placeholder="••••••••" value={creds.password} onChange={(v) => setCreds(p => ({ ...p, password: v }))} type={showPassword ? 'text' : 'password'} required
                                    suffix={
                                        <button onClick={() => setShowPassword(!showPassword)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    }
                                />
                                <FieldInput icon={Warehouse} label="Warehouse" placeholder="COMPUTE_WH" value={creds.warehouse} onChange={(v) => setCreds(p => ({ ...p, warehouse: v }))} />
                                <FieldInput icon={Shield} label="Role" placeholder="SYSADMIN" value={creds.role} onChange={(v) => setCreds(p => ({ ...p, role: v }))} />
                                <FieldInput icon={Database} label="Default Database" placeholder="ANALYTICS_DB" value={creds.database} onChange={(v) => setCreds(p => ({ ...p, database: v }))} />
                            </div>

                            <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200/50 flex items-start gap-2">
                                <Shield className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                                <p className="text-[11px] text-amber-700 leading-relaxed">Credentials are used for this session only and are never stored. For production, configure service account key-pair authentication.</p>
                            </div>
                        </motion.div>
                    )}

                    {/* ========== Step 1: Test Connection ========== */}
                    {step === 1 && (
                        <motion.div
                            key="test"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="rounded-2xl bg-white/80 backdrop-blur-xl border border-slate-200/60 shadow-xl p-8"
                        >
                            <h2 className="text-lg font-bold text-slate-900 mb-1">Connection Test</h2>
                            <p className="text-sm text-slate-500 mb-6">Validating your Snowflake connection…</p>

                            <div className="flex flex-col items-center justify-center py-10 gap-6">
                                {testing && (
                                    <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-3">
                                        <div className="h-20 w-20 rounded-full bg-blue-50 flex items-center justify-center">
                                            <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
                                        </div>
                                        <p className="text-sm font-medium text-slate-600">Testing connection to <span className="font-mono text-blue-600">{creds.account}</span>…</p>
                                    </motion.div>
                                )}
                                {testResult && !testing && (
                                    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center gap-4 w-full max-w-md">
                                        <div className={cn("h-20 w-20 rounded-full flex items-center justify-center", testResult.success ? "bg-emerald-50" : "bg-red-50")}>
                                            {testResult.success
                                                ? <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                                                : <XCircle className="h-10 w-10 text-red-500" />
                                            }
                                        </div>
                                        <p className={cn("text-sm font-semibold", testResult.success ? "text-emerald-700" : "text-red-700")}>
                                            {testResult.message}
                                        </p>
                                        {testResult.success && testResult.version && (
                                            <div className="w-full rounded-xl bg-slate-50 border border-slate-200 p-4 grid grid-cols-2 gap-3">
                                                <MetaItem label="Version" value={testResult.version} />
                                                <MetaItem label="Region" value={testResult.region || '—'} />
                                                <MetaItem label="Warehouse" value={testResult.warehouse || '—'} />
                                                <MetaItem label="Role" value={testResult.currentRole || '—'} />
                                            </div>
                                        )}
                                        {!testResult.success && (
                                            <Button variant="outline" size="sm" onClick={handleTest} className="gap-1.5">
                                                <RefreshCw className="h-3.5 w-3.5" /> Retry
                                            </Button>
                                        )}
                                    </motion.div>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {/* ========== Step 2: Schema Browser ========== */}
                    {step === 2 && (
                        <motion.div
                            key="schemas"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="rounded-2xl bg-white/80 backdrop-blur-xl border border-slate-200/60 shadow-xl p-8"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900 mb-1">Schema Browser</h2>
                                    <p className="text-sm text-slate-500">Explore your Snowflake databases, schemas, and tables.</p>
                                </div>
                                <Button variant="outline" size="sm" onClick={loadDatabases} disabled={loadingSchemas} className="gap-1.5">
                                    <RefreshCw className={cn("h-3.5 w-3.5", loadingSchemas && "animate-spin")} /> Refresh
                                </Button>
                            </div>

                            {loadingSchemas && schemaTree.length === 0 ? (
                                <div className="flex items-center justify-center py-16">
                                    <Loader2 className="h-6 w-6 text-blue-500 animate-spin" />
                                    <span className="ml-2 text-sm text-slate-500">Loading databases…</span>
                                </div>
                            ) : (
                                <div role="tree" aria-label="Snowflake Schema Browser" className="border border-slate-200 rounded-xl overflow-hidden max-h-[500px] overflow-y-auto bg-white">
                                    {schemaTree.map((db, di) => (
                                        <TreeNode key={db.name} node={db} path={[di]} depth={0} onToggle={toggleNode} onSelect={(table, path) => {
                                            const dbName = schemaTree[path[0]].name
                                            const schemaName = schemaTree[path[0]].children?.[path[1]]?.name
                                            if (dbName && schemaName) {
                                                setSql(`SELECT * FROM "${dbName}"."${schemaName}"."${table}" LIMIT 10`)
                                                setStep(3)
                                            }
                                        }} />
                                    ))}
                                    {schemaTree.length === 0 && !loadingSchemas && (
                                        <div className="p-8 text-center text-sm text-slate-400 italic">No databases found. Check your credentials and role permissions.</div>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* ========== Step 3: Query Runner ========== */}
                    {step === 3 && (
                        <motion.div
                            key="query"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="rounded-2xl bg-white/80 backdrop-blur-xl border border-slate-200/60 shadow-xl p-8"
                        >
                            <h2 className="text-lg font-bold text-slate-900 mb-1">Query Runner</h2>
                            <p className="text-sm text-slate-500 mb-6">Execute read-only SQL queries against your Snowflake instance.</p>

                            <div className="space-y-4">
                                <div className="relative">
                                    <textarea
                                        value={sql}
                                        onChange={(e) => setSql(e.target.value)}
                                        placeholder="SELECT * FROM ..."
                                        className="w-full h-32 p-4 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono text-slate-800 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                    />
                                    <Button
                                        size="sm"
                                        onClick={runQuery}
                                        disabled={querying || !sql.trim()}
                                        className="absolute bottom-3 right-3 bg-blue-600 hover:bg-blue-700 text-white gap-1.5 shadow-lg"
                                    >
                                        {querying ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                                        {querying ? 'Running…' : 'Execute'}
                                    </Button>
                                </div>

                                {queryError && (
                                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                                        {queryError}
                                    </div>
                                )}

                                {queryResult && (
                                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                                {queryResult.rowCount} rows · {queryResult.executionTime}ms
                                                {queryResult.truncated && ' · TRUNCATED'}
                                            </span>
                                        </div>
                                        <div className="border border-slate-200 rounded-xl overflow-hidden overflow-x-auto">
                                            <table className="w-full text-xs">
                                                <thead>
                                                    <tr className="bg-slate-50 border-b border-slate-200">
                                                        {queryResult.columns.map((col) => (
                                                            <th key={col} className="text-left px-3 py-2.5 font-semibold text-slate-600 whitespace-nowrap">{col}</th>
                                                        ))}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {queryResult.rows.map((row, ri) => (
                                                        <tr key={ri} className="border-b border-slate-100 hover:bg-blue-50/30 transition-colors">
                                                            {queryResult.columns.map((col) => (
                                                                <td key={col} className="px-3 py-2 font-mono text-slate-700 whitespace-nowrap max-w-xs truncate">
                                                                    {row[col] != null ? String(row[col]) : <span className="text-slate-300 italic">NULL</span>}
                                                                </td>
                                                            ))}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </motion.div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Navigation */}
                <div className="flex items-center justify-between mt-6">
                    <Button
                        variant="outline"
                        onClick={() => setStep((step - 1) as WizardStep)}
                        disabled={step === 0}
                        className="gap-1.5"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" /> Back
                    </Button>
                    {step < 3 && (
                        <Button
                            onClick={() => setStep((step + 1) as WizardStep)}
                            disabled={!canProceed}
                            className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
                        >
                            Next <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                    )}
                </div>
            </div>
        </div>
    )
}

// =============================================================================
// Sub-Components
// =============================================================================

function FieldInput({
    icon: Icon, label, placeholder, value, onChange, type = 'text', required = false, suffix
}: {
    icon: React.ComponentType<{ className?: string }>
    label: string
    placeholder: string
    value: string
    onChange: (v: string) => void
    type?: string
    required?: boolean
    suffix?: React.ReactNode
}) {
    return (
        <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5 block">
                {label} {required && <span className="text-red-400">*</span>}
            </label>
            <div className="relative">
                <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                    type={type}
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
                {suffix && <div className="absolute right-3 top-1/2 -translate-y-1/2">{suffix}</div>}
            </div>
        </div>
    )
}

function MetaItem({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">{label}</span>
            <p className="text-sm font-mono font-semibold text-slate-700 mt-0.5">{value}</p>
        </div>
    )
}

function TreeNode({
    node, path, depth, onToggle, onSelect
}: {
    node: SchemaNode
    path: number[]
    depth: number
    onToggle: (path: number[]) => void
    onSelect: (tableName: string, path: number[]) => void
}) {
    const hasChildren = node.type === 'database' || node.type === 'schema'
    const isExpandable = hasChildren || node.type === 'table' || node.type === 'view'
    const IconMap = {
        database: Database,
        schema: Layers,
        table: Table2,
        view: Columns3,
    }
    const Icon = IconMap[node.type]

    return (
        <div role="none" className="group">
            <div
                role="treeitem"
                aria-expanded={node.expanded}
                aria-selected={false}
                aria-busy={node.loading}
                className={cn(
                    "w-full flex items-center gap-2 px-3 py-2.5 text-xs text-left hover:bg-blue-50/50 transition-colors border-b border-slate-100 cursor-pointer",
                )}
                style={{ paddingLeft: `${depth * 20 + 12}px` }}
                onClick={() => {
                    if (isExpandable) onToggle(path)
                }}
            >
                {isExpandable ? (
                    node.loading
                        ? <Loader2 className="h-3.5 w-3.5 text-blue-500 animate-spin flex-shrink-0" />
                        : node.expanded
                            ? <ChevronDown className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                            : <ChevronRight className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                ) : <div className="w-3.5" />}
                <Icon className={cn("h-3.5 w-3.5 flex-shrink-0",
                    node.type === 'database' ? 'text-blue-500' :
                        node.type === 'schema' ? 'text-indigo-500' :
                            node.type === 'view' ? 'text-purple-500' :
                                'text-emerald-500'
                )} />
                <span className="font-semibold text-slate-700">{node.name}</span>
                {node.type === 'table' && node.rows != null && (
                    <span className="ml-auto text-[10px] text-slate-400 font-tabular-nums mr-2">{node.rows.toLocaleString()} rows</span>
                )}
                {(node.type === 'table' || node.type === 'view') && (
                    <Button
                        variant="secondary"
                        size="xs"
                        className="h-6 px-2 text-[10px] bg-blue-100 text-blue-700 hover:bg-blue-200 border-none font-black"
                        onClick={(e) => { e.stopPropagation(); onSelect(node.name, path) }}
                    >
                        QUERY
                    </Button>
                )}
            </div>
            {/* Children */}
            {node.expanded && node.children && node.children.map((child, ci) => (
                <TreeNode key={child.name} node={child} path={[...path, ci]} depth={depth + 1} onToggle={onToggle} onSelect={onSelect} />
            ))}
            {/* Columns (for table/view) */}
            {node.expanded && node.columns && node.columns.map((col) => (
                <div
                    key={col.name}
                    className="flex items-center gap-2 px-3 py-1.5 text-[11px] border-b border-slate-50"
                    style={{ paddingLeft: `${(depth + 1) * 20 + 12}px` }}
                >
                    <Columns3 className="h-3 w-3 text-slate-300 flex-shrink-0" />
                    <span className="font-mono text-slate-600">{col.name}</span>
                    <span className="ml-auto text-[10px] text-slate-400 font-mono">{col.type}</span>
                    {col.nullable && <span className="text-[9px] text-amber-500 font-bold">NULLABLE</span>}
                </div>
            ))}
        </div>
    )
}

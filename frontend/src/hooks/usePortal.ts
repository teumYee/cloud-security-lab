import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { route, type Page } from '../navigation'
import { labService } from '../labService'
import type { Lab, Run, Scenario, Severity, Template } from '../types'

export function usePortal() {
  const [page, setPage] = useState<Page>(route)
  const [labs, setLabs] = useState<Lab[]>([])
  const [runs, setRuns] = useState<Run[]>([])
  const [scenarios, setScenarios] = useState<Scenario[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [labId, setLabId] = useState('')
  const [runId, setRunId] = useState('')
  const [modal, setModal] = useState<'lab' | 'scenario' | null>(null)
  const [selectedScenario, setScenario] = useState<Scenario>()
  const [name, setName] = useState('')
  const [template, setTemplate] = useState('')
  const [region, setRegion] = useState('ap-northeast-2')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'All' | Severity>('All')
  const [menu, setMenu] = useState(false)
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  const lab = labs.find(l => l.id === labId)
  const run = runs.find(r => r.id === runId)
  const ready = labs.filter(l => l.status === 'Ready')
  const scenario = selectedScenario ?? scenarios[0]
  const reload = useCallback(async () => {
    if (pending.current) return
    setLoading(true); setError('')
    try {
      const data = await labService.bootstrap()
      setLabs(data.labs); setRuns(data.runs); setTemplates(data.templates); setScenarios(data.scenarios)
      setLabId(old => data.labs.some(l => l.id === old) ? old : data.labs[0]?.id ?? '')
      setRunId(old => data.runs.some(r => r.id === old) ? old : data.runs[0]?.id ?? '')
      setTemplate(old => data.templates.some(t => t.name === old) ? old : data.templates[0]?.name ?? '')
    } catch (e) { setError(message(e)) } finally { setLoading(false) }
  }, [])
  useEffect(() => { void reload() }, [reload])
  useEffect(() => {
    const onHash = () => { setPage(route()); setMenu(false) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3800)
    return () => window.clearTimeout(timer)
  }, [notice])
  function closeModal() { if (!pending.current) setModal(null) }
  useEffect(() => {
    if (!modal) return
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape' && !pending.current) setModal(null) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [modal])
  function go(p: Page) { window.location.hash = p; setPage(p); setMenu(false); window.scrollTo({ top: 0 }) }
  function openLab(id: string) { setLabId(id); go('topology') }
  function newLab() { if (!loading && templates.length && !pending.current) { setName(''); setModal('lab') } }
  async function mutate(action: () => Promise<void>) {
    if (pending.current) return
    pending.current = true; setBusy(true); setError('')
    try { await action() } catch (e) { setError(message(e)) }
    finally { pending.current = false; setBusy(false) }
  }
  function createLab(e: FormEvent) {
    e.preventDefault(); if (!name.trim()) return
    void mutate(async () => {
      const created = await labService.create(name.trim(), template, region)
      setLabs(prev => [created, ...prev]); setLabId(created.id); setModal(null)
      go('environments'); setNotice('Mock 실습 환경이 생성되었습니다.')
    })
  }
  function changeStatus(id: string) {
    const current = labs.find(l => l.id === id)
    if (!current) return
    void mutate(async () => {
      const updated = await labService.changeStatus(id, current.status === 'Ready' ? 'Stopped' : 'Ready')
      setLabs(prev => prev.map(l => l.id === id ? updated : l))
      setNotice('Mock 환경 상태가 변경되었습니다.')
    })
  }
  function openScenario(s: Scenario) {
    if (pending.current) return
    setScenario(s); if (lab?.status !== 'Ready') setLabId(ready[0]?.id ?? '')
    setModal('scenario')
  }
  function simulate(e: FormEvent) {
    e.preventDefault(); if (!lab || lab.status !== 'Ready' || !scenario) return
    void mutate(async () => {
      const result = await labService.simulate(lab.id, scenario.id)
      setRuns(prev => [result, ...prev]); setRunId(result.id); setFilter('All')
      setModal(null); go('assessment'); setNotice('예시 진단 결과가 저장되었습니다.')
    })
  }
  function showRun(id: string) { setRunId(id); setFilter('All'); go('assessment') }
  return { page, labs, runs, labId, setLabId, runId, setRunId, modal, scenario, name, setName, template, setTemplate, region, setRegion, search, setSearch, filter, setFilter, menu, setMenu, notice, setNotice, loading, error, reload, busy, lab, run, ready, scenarios, templates, go, openLab, newLab, createLab, changeStatus, openScenario, simulate, showRun, closeModal }
}
function message(error: unknown) {
  return error instanceof Error ? error.message : 'Request failed.'
}
export type PortalState = ReturnType<typeof usePortal>

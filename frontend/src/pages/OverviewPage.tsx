import { ArrowRight, ShieldCheck, Cloud, Network, LockKeyhole, Activity, Target, CircleAlert, ChevronRight, CheckCircle2 } from 'lucide-react'
import { Panel } from '../components/ui/Panel'
import { EnvironmentTable } from '../components/EnvironmentTable'
import { Empty } from '../components/ui/Empty'
import type { PortalState } from '../hooks/usePortal'
export function OverviewPage({ labs, ready, runs, scenarios, go, openScenario, showRun, openLab, changeStatus, busy }: Pick<PortalState, 'labs' | 'ready' | 'runs' | 'scenarios' | 'go' | 'openScenario' | 'showRun' | 'openLab' | 'changeStatus' | 'busy'>) {
 return <>
          <section className="hero"><div><div className="hero-label"><span className="green-dot"/> ISOLATED SECURITY LAB</div><h2>Start a security lab</h2><p>클라우드 환경을 구성하고 모의 진단을 진행하세요.</p><button className="primary" onClick={() => go('scenarios')}>Explore scenarios <ArrowRight size={17}/></button></div><div className="hero-art" aria-hidden="true"><div className="hero-orbit orbit-1"/><div className="hero-orbit orbit-2"/><div className="hero-core"><ShieldCheck size={67} strokeWidth={1.25}/></div><div className="hero-satellite satellite-1"><Cloud size={25}/></div><div className="hero-satellite satellite-2"><Network size={23}/></div><div className="hero-satellite satellite-3"><LockKeyhole size={22}/></div></div></section>
          <div className="metrics">{[
            { label: 'Lab environments', value: labs.length, desc: '등록된 실습 환경', icon: Cloud, tone: 'blue' },
            { label: 'Ready to use', value: ready.length, desc: '사용 가능한 Mock 환경', icon: Activity, tone: 'green' },
            { label: 'Simulation runs', value: runs.length, desc: '누적 모의 진단', icon: Target, tone: 'purple' },
            { label: 'High findings', value: runs.flatMap(r => r.findings).filter(f => f.severity === 'High').length, desc: '예시 고위험 발견 사항', icon: CircleAlert, tone: 'orange' },
          ].map(m => <section className="metric" key={m.label}><div className="metric-top"><span>{m.label}</span><span className={`metric-icon ${m.tone}`}><m.icon size={19}/></span></div><strong>{String(m.value).padStart(2, '0')}</strong><small>{m.desc}</small></section>)}</div>
          <Panel title="Your environments" sub="최근 실습 환경" action={<button className="text-button" onClick={() => go('environments')}>View all <ArrowRight size={15}/></button>}><EnvironmentTable items={labs.slice(0, 3)} {...{openLab, changeStatus, busy}}/></Panel>
          <div className="overview-grid">
            <Panel title="Suggested scenarios" sub="다음 실습을 선택하세요." action={<button className="text-button" onClick={() => go('scenarios')}>All scenarios <ArrowRight size={14}/></button>}><div className="suggestions">{scenarios.slice(0, 3).map(s => <button className="suggestion" onClick={() => openScenario(s)} key={s.id}><span className="resource-icon"><Target size={18}/></span><span><strong>{s.name}</strong><small>{s.category} · {s.level}</small></span><ChevronRight size={17}/></button>)}</div></Panel>
            <Panel title="Recent assessment" sub="최근 예시 진단 결과">{runs[0] ? <div className="recent"><span className="metric-icon green"><CheckCircle2 size={22}/></span><div><h3>{runs[0].scenarioName}</h3><p>{runs[0].labName} · {runs[0].date}</p><div className="recent-count">{runs[0].findings.length} findings <button className="text-button" onClick={() => showRun(runs[0].id)}>View result <ArrowRight size={14}/></button></div></div></div> : <Empty text="진단 이력이 없습니다."/>}</Panel>
          </div>
</>
}

import { Network, LockKeyhole, Layers3, Activity, Clock3, ArrowRight } from 'lucide-react'
import type { PortalState } from '../hooks/usePortal'
export function ScenariosPage({ scenarios, openScenario }: Pick<PortalState, 'scenarios' | 'openScenario'>) {
 return <div className="scenario-grid">{scenarios.map((s, i) => { const Icon = [Network, LockKeyhole, Layers3, Activity][i] ?? Activity; return <article className="scenario-card" key={s.id}><div className="scenario-head"><span className="metric-icon blue"><Icon size={24}/></span><span className="category">{s.category}</span></div><h2>{s.name}</h2><p>{s.description}</p><div className="scenario-meta"><span><Clock3 size={15}/>{s.duration}</span><span>{s.level}</span></div><button className="secondary wide" onClick={() => openScenario(s)}>Open scenario <ArrowRight size={16}/></button></article> })}</div>
}

import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Panel } from '../components/ui/Panel'
import { Topology } from '../components/Topology'
import type { PortalState } from '../hooks/usePortal'
export function TopologyPage({ lab, labs, labId, setLabId, go }: Pick<PortalState, 'lab' | 'labs' | 'labId' | 'setLabId' | 'go'>) {
 return <Panel title={lab?.name ?? 'Environment architecture'} sub="예시 2계층 실습 구조" action={<select aria-label="실습 환경 선택" value={labId} onChange={e => setLabId(e.target.value)}>{labs.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}</select>}><Topology lab={lab}/><div className="panel-footer"><button className="secondary" onClick={() => go('environments')}><ArrowLeft size={16}/> Environments</button><button className="primary" onClick={() => go('scenarios')}>Select scenario <ArrowRight size={16}/></button></div></Panel>
}

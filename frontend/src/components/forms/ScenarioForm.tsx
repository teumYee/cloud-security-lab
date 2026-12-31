import { ListChecks, Play, ShieldCheck } from 'lucide-react'
import type { PortalState } from '../../hooks/usePortal'
import type { Scenario } from '../../types'
type Props = Pick<PortalState, 'simulate' | 'labId' | 'setLabId' | 'ready' | 'lab' | 'closeModal' | 'busy'> & { scenario: Scenario }
export function ScenarioForm({ simulate, scenario, labId, setLabId, ready, lab, closeModal, busy }: Props) {
  return <form className="modal-form" onSubmit={simulate}><p>{scenario.description}</p><label>Target environment<select autoFocus value={labId} onChange={e => setLabId(e.target.value)} required><option value="">환경을 선택하세요</option>{ready.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}</select></label>{!ready.length && <p className="helper">환경 목록에서 Mock 환경을 시작한 뒤 진행하세요.</p>}<div className="check-list">{scenario.checks.map(c => <div key={c}><ListChecks size={16}/>{c}</div>)}</div><div className="callout"><ShieldCheck size={19}/> 샘플 결과만 생성합니다. 실물 스캔이나 공격 명령은 실행하지 않습니다.</div><div className="modal-actions"><button type="button" className="secondary" onClick={closeModal}>Cancel</button><button className="primary" type="submit" disabled={busy || !lab || lab.status !== 'Ready'}><Play size={16}/> Simulate assessment</button></div></form>
}

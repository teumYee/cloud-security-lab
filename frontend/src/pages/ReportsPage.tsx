import { Panel } from '../components/ui/Panel'
import { RunTable } from '../components/RunTable'
import type { PortalState } from '../hooks/usePortal'
export function ReportsPage({ runs, showRun }: Pick<PortalState, 'runs' | 'showRun'>) {
 return <Panel title="Run history" sub="모의 진단 결과의 저장된 이력"><RunTable items={runs} showRun={showRun}/></Panel>
}

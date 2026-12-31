import { Search } from 'lucide-react'
import { Panel } from '../components/ui/Panel'
import { EnvironmentTable } from '../components/EnvironmentTable'
import type { PortalState } from '../hooks/usePortal'
export function EnvironmentsPage({ labs, search, setSearch, openLab, changeStatus, busy }: Pick<PortalState, 'labs' | 'search' | 'setSearch' | 'openLab' | 'changeStatus' | 'busy'>) {
 return <Panel title="All environments" sub={`${labs.length}개 실습 환경 · 모든 상태는 Mock`} action={<label className="search"><Search size={16}/><input aria-label="환경 검색" placeholder="Search environments" value={search} onChange={e => setSearch(e.target.value)}/></label>}><EnvironmentTable items={labs.filter(l => (l.name + ' ' + l.template + ' ' + l.region).toLowerCase().includes(search.toLowerCase()))} {...{openLab, changeStatus, busy}}/></Panel>
}

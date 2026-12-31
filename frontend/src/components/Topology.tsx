import { useState } from 'react'
import { Globe2, Server, Database, Cloud, ArrowRight, LockKeyhole } from 'lucide-react'
import type { Lab } from '../types'
import { Empty } from './ui/Empty'
export function Topology({ lab }: { lab?: Lab }) {
  const [selected, select] = useState('web')
  const nodes = [
    { id: 'gateway', label: 'Internet Gateway', kind: 'Boundary', info: '실습용 인터넷 접근 경계', icon: Globe2 },
    { id: 'web', label: 'Web server', kind: 'Public subnet', info: '예시 웹 계층 및 보안 그룹', icon: Server },
    { id: 'db', label: 'Database', kind: 'Private subnet', info: '예시 격리 데이터베이스 계층', icon: Database },
  ]
  const node = nodes.find(n => n.id === selected)!
  if (!lab) return <Empty text="실습 환경을 먼저 생성하세요." />
  return <div className="topology-wrap">
    <div className="topology">
      <div className="topo-caption"><Cloud size={17} /> AWS VPC · {lab.region}<span>예시 토폴로지</span></div>
      <div className="topo-flow">
        {nodes.map((n, i) => <div className="topo-step" key={n.id}>
          {i > 0 && <div className="connector"><ArrowRight size={20}/></div>}
          <div className={`node-zone zone-${n.id}`}>
            <div className="zone-label">{n.kind}</div>
            <button className={`topo-node ${selected === n.id ? 'selected' : ''}`} onClick={() => select(n.id)} aria-pressed={selected === n.id}>
              <n.icon size={27}/><strong>{n.label}</strong>
            </button>
          </div>
        </div>)}
      </div>
      <div className="topo-note"><LockKeyhole size={14}/> 네트워크 연결과 리소스 구성은 실제 배포 상태가 아닌 예시입니다.</div>
    </div>
    <div className="node-detail"><div className="icon-box"><node.icon size={21}/></div><div><h3>{node.label}</h3><p>{node.info}</p><small>{lab.name} · {node.kind}</small></div></div>
  </div>
}

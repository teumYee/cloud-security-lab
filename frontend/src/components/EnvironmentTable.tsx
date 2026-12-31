import { Cloud, Square, Play, ChevronRight } from 'lucide-react'
import type { Lab } from '../types'
import { Empty } from './ui/Empty'
import { Pill } from './ui/Pill'
export const EnvironmentTable = ({ items, openLab, changeStatus, busy }: { items: Lab[]; openLab: (id: string) => void; changeStatus: (id: string) => void; busy: boolean }) => items.length ? <div className="table-scroll"><table><thead><tr><th>Environment</th><th>Region</th><th>Status</th><th>Resources</th><th>Actions</th></tr></thead><tbody>{items.map(l => <tr key={l.id}>
    <td><button className="table-link" onClick={() => openLab(l.id)}><span className="resource-icon"><Cloud size={18}/></span><span><strong>{l.name}</strong><small>{l.template} · {l.id}</small></span></button></td><td className="mono">{l.region}</td><td><Pill>{l.status}</Pill></td><td>{l.resources}</td>
    <td><div className="row-actions"><button className="icon-button" aria-label={l.status === 'Ready' ? '환경 정지' : '환경 시작'} title={l.status === 'Ready' ? 'Mock 정지' : 'Mock 시작'} disabled={busy} onClick={() => changeStatus(l.id)}>{l.status === 'Ready' ? <Square size={15}/> : <Play size={15}/>}</button><button className="icon-button" aria-label="환경 구조 보기" onClick={() => openLab(l.id)}><ChevronRight size={18}/></button></div></td>
  </tr>)}</tbody></table></div> : <Empty text="표시할 실습 환경이 없습니다." />

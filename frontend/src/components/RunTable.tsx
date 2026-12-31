import { ListChecks, ArrowDownToLine } from 'lucide-react'
import type { Run } from '../types'
import { Empty } from './ui/Empty'
import { exportReport } from '../utils/exportReport'
export const RunTable = ({ items, showRun }: { items: Run[]; showRun: (id: string) => void }) => items.length ? <div className="table-scroll"><table><thead><tr><th>Scenario</th><th>Environment</th><th>Date</th><th>Findings</th><th>Report</th></tr></thead><tbody>{items.map(r => <tr key={r.id}><td><button className="table-link" onClick={() => showRun(r.id)}><span className="resource-icon"><ListChecks size={18}/></span><span><strong>{r.scenarioName}</strong><small>{r.id}</small></span></button></td><td>{r.labName}</td><td className="mono">{r.date}</td><td>{r.findings.length}</td><td><button className="icon-button" onClick={() => exportReport(r)} title="Markdown 보고서" aria-label="보고서 다운로드"><ArrowDownToLine size={17}/></button></td></tr>)}</tbody></table></div> : <Empty text="아직 모의 진단 이력이 없습니다." />

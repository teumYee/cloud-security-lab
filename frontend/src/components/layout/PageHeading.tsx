import { Plus } from 'lucide-react'
import { titles, type Page } from '../../navigation'
export function PageHeading({ page, newLab }: { page: Page; newLab: () => void }) {
 return <div className="page-heading"><div><h1>{titles[page][0]}</h1><p>{titles[page][1]}</p></div>{(page === 'overview' || page === 'environments') && <button className="primary" onClick={newLab}><Plus size={18}/> New environment</button>}</div>
}

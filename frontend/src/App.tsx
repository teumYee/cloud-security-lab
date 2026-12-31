import { CheckCircle2, ShieldCheck, X } from 'lucide-react'
import { Sidebar } from './components/layout/Sidebar'
import { Header } from './components/layout/Header'
import { PageHeading } from './components/layout/PageHeading'
import { PortalModal } from './components/PortalModal'
import { OverviewPage } from './pages/OverviewPage'
import { EnvironmentsPage } from './pages/EnvironmentsPage'
import { TopologyPage } from './pages/TopologyPage'
import { ScenariosPage } from './pages/ScenariosPage'
import { AssessmentPage } from './pages/AssessmentPage'
import { ReportsPage } from './pages/ReportsPage'
import { usePortal } from './hooks/usePortal'

const pages = { overview: OverviewPage, environments: EnvironmentsPage, topology: TopologyPage, scenarios: ScenariosPage, assessment: AssessmentPage, reports: ReportsPage }

export default function App() {
  const state = usePortal()
  const { page, menu, setMenu, newLab, notice, setNotice, loading, error, reload } = state
  const Page = pages[page]
  return <div className="app">
    <Sidebar page={page} menu={menu} close={() => setMenu(false)}/>
    <main className="main">
      <Header page={page} openMenu={() => setMenu(true)}/>
      <div className="content">
        <PageHeading page={page} newLab={newLab}/>
        {error && <div role="alert" className="callout">{error}<button className="secondary" onClick={reload}>Retry</button></div>}
        {loading ? <p role="status">Loading lab data...</p> : <Page {...state}/>}
        <footer className="footer"><ShieldCheck size={15}/> Cloud Security Lab <span>개인 학습용 프로토타입 · 실제 AWS 자원 접근 없음</span></footer>
      </div>
    </main>
    {notice && <div role="status" className="toast"><CheckCircle2 size={20}/>{notice}<button className="icon-button" onClick={() => setNotice('')} aria-label="Close notification"><X size={17}/></button></div>}
    <PortalModal {...state}/>
  </div>
}

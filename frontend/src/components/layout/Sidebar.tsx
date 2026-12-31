import { Shield, FlaskConical, Terminal } from 'lucide-react'
import { navigation, type Page } from '../../navigation'
export function Sidebar({ page, menu, close }: { page: Page; menu: boolean; close: () => void }) {
 return <>
    {menu && <button className="scrim" aria-label="메뉴 닫기" onClick={close}/>}
    <aside className={`sidebar ${menu ? 'open' : ''}`}>
      <a className="brand" href="#overview"><span className="brand-icon"><Shield size={23}/></span><span>Cloud Security<span className="brand-sub">LAB PORTAL</span></span></a>
      <div className="workspace"><div className="workspace-icon"><FlaskConical size={17}/></div><div><strong>Personal workspace</strong><small>Local simulation</small></div></div>
      <nav className="nav" aria-label="주 메뉴"><div className="nav-label">WORKSPACE</div>{navigation.map(n => <a key={n.id} href={`#${n.id}`} className={page === n.id ? 'active' : ''} aria-current={page === n.id ? 'page' : undefined}><n.icon size={18}/><span>{n.label}</span>{page === n.id && <span className="active-mark"/>}</a>)}</nav>
      <div className="side-bottom"><div className="sandbox"><span className="green-dot"/><div><strong>Sandbox mode</strong><small>외부 시스템 연결 없음</small></div></div><div className="version"><Terminal size={14}/> Local lab portal <span>v0.1</span></div></div>
    </aside>
 </>
}

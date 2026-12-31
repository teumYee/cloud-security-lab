import { Menu, ChevronRight } from 'lucide-react'
import { titles, type Page } from '../../navigation'
export function Header({ page, openMenu }: { page: Page; openMenu: () => void }) {
 return <header className="topbar"><div className="breadcrumbs"><button className="icon-button mobile-menu" aria-label="메뉴 열기" onClick={openMenu}><Menu size={22}/></button><span>Workspace</span><ChevronRight size={15}/><strong>{titles[page][0]}</strong></div><div className="top-actions"><span className="demo-tag"><span className="green-dot"/> Demo data</span><span className="avatar">CS</span></div></header>
}

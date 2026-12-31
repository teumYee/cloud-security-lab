import { LayoutDashboard, Cloud, Network, Target, ShieldCheck, FileText } from 'lucide-react'
export const navigation = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'environments', label: 'Lab Environments', icon: Cloud },
  { id: 'topology', label: 'Network Topology', icon: Network },
  { id: 'scenarios', label: 'Scenarios', icon: Target },
  { id: 'assessment', label: 'Assessment', icon: ShieldCheck },
  { id: 'reports', label: 'Reports', icon: FileText },
] as const
export type Page = typeof navigation[number]['id']
export const route = (): Page => {
  const hash = window.location.hash.slice(1)
  return navigation.some(n => n.id === hash) ? hash as Page : 'overview'
}
export const titles: Record<Page, [string, string]> = {
    overview: ['Overview', '실습 환경을 구성하고 보안 점검 과정을 기록하세요.'],
    environments: ['Lab Environments', '격리된 클라우드 실습 환경을 구성하고 관리합니다.'],
    topology: ['Network Topology', 'VPC, 서브넷, 웹과 DB의 관계를 확인합니다.'],
    scenarios: ['Scenarios', '실습 목표에 맞는 모의 보안 진단을 선택하세요.'],
    assessment: ['Assessment', '모의 진단에서 생성된 예시 발견 사항을 검토합니다.'],
    reports: ['Reports', '실습별 결과 이력을 확인하고 Markdown 보고서를 저장합니다.'],
  }

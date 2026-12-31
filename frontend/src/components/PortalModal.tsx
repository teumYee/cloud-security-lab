import { X } from 'lucide-react'
import type { PortalState } from '../hooks/usePortal'
import { CreateLabForm } from './forms/CreateLabForm'
import { ScenarioForm } from './forms/ScenarioForm'

export function PortalModal(state: PortalState) {
  const { modal, scenario, closeModal, error } = state
  if (!modal || !scenario) return null
  return <div className="modal-backdrop" onClick={closeModal}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={e => e.stopPropagation()}>
      <div className="modal-header">
        <div>
          <h2 id="modal-title">{modal === 'lab' ? 'New environment' : scenario.name}</h2>
          <p>{modal === 'lab' ? 'Mock 실습 환경을 로컬에 저장합니다.' : '선택한 환경에서 모의 진단 흐름을 확인합니다.'}</p>
        </div>
        <button className="icon-button" aria-label="창 닫기" onClick={closeModal}><X size={22}/></button>
      </div>
      {error && <p role="alert" className="helper">{error}</p>}
      {modal === 'lab' ? <CreateLabForm {...state}/> : <ScenarioForm {...state} scenario={scenario}/>}
    </section>
  </div>
}

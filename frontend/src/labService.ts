import type { Lab, LabStatus, Run, Scenario, Template } from './types'

type Bootstrap = { labs: Lab[]; runs: Run[]; scenarios: Scenario[]; templates: Template[] }
function csrfToken() {
  return document.cookie.split('; ').find(c => c.startsWith('csrftoken='))?.split('=')[1] ?? ''
}
async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch('/api/' + path, {
    method, credentials: 'same-origin',
    headers: method === 'GET' ? {} : { 'Content-Type': 'application/json', 'X-CSRFToken': csrfToken() },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!response.ok) {
    const data = await response.json().catch(() => null)
    throw new Error(data?.error ?? 'API request failed (' + response.status + '). Check the Django server.')
  }
  return response.json() as Promise<T>
}
export const labService = {
  bootstrap: () => request<Bootstrap>('bootstrap/'),
  create: (name: string, template: string, region: string) =>
    request<Lab>('labs/', 'POST', { name, template, region }),
  changeStatus: (id: string, status: LabStatus) =>
    request<Lab>('labs/' + encodeURIComponent(id) + '/status/', 'PATCH', { status }),
  simulate: (labId: string, scenarioId: string) =>
    request<Run>('runs/', 'POST', { labId, scenarioId }),
}

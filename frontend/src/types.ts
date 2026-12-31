export type LabStatus = 'Ready' | 'Stopped' | 'Draft'
export type Severity = 'High' | 'Medium' | 'Low' | 'Info'
export type Lab = {
  id: string; name: string; template: string; region: string;
  status: LabStatus; resources: number; createdAt: string
}
export type Scenario = {
  id: string; name: string; category: string; description: string;
  level: 'Beginner' | 'Intermediate'; duration: string; checks: string[]
}
export type Finding = {
  id: string; title: string; resource: string; severity: Severity;
  description: string; recommendation: string
}
export type Run = {
  id: string; labId: string; labName: string; scenarioId: string;
  scenarioName: string; date: string; findings: Finding[]
}

export type Template = { name: string; description: string; resources: number }

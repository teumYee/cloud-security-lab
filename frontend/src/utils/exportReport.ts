import type { Run } from '../types'
export function exportReport(run: Run) {
  const content = [
    '# Cloud Security Lab — Mock assessment', '',
    '**Simulated data only. Not an actual security assessment.**', '',
    `Run: ${run.id}`, `Lab: ${run.labName}`, `Scenario: ${run.scenarioName}`, `Date: ${run.date}`, '',
    ...run.findings.flatMap(f => [`## [${f.severity}] ${f.title}`, `Resource: ${f.resource}`, f.description, `Recommendation: ${f.recommendation}`, '']),
  ].join('\n')
  const url = URL.createObjectURL(new Blob([content], { type: 'text/markdown;charset=utf-8' }))
  const a = document.createElement('a'); a.href = url; a.download = `${run.id}-mock-report.md`; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

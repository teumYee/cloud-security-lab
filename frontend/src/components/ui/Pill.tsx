const statusClass = (status: string) => status.toLowerCase()
export function Pill({ children }: { children: string }) {
  return <span className={`pill ${statusClass(children)}`}><span className="dot" />{children}</span>
}

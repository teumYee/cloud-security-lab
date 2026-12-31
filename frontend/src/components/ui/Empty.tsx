import { Box } from 'lucide-react'
export function Empty({ text }: { text: string }) {
  return <div className="empty"><Box size={26} /><p>{text}</p></div>
}

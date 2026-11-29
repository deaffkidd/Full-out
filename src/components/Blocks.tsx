import { blockById } from '../data/craft.ts'
import type { BlockId } from '../types.ts'

export function BlockCube({ id, size = 28 }: { id: BlockId | null; size?: number }) {
  if (!id) return <span className="cube empty" style={{ width: size, height: size }} />
  const block = blockById(id)
  return (
    <span
      className="cube"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(165deg, ${block.top} 0 36%, ${block.color} 36% 100%)`,
        boxShadow: `inset -6px -7px 0 ${block.side}`,
      }}
    />
  )
}

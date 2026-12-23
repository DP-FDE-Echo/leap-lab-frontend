import type { ReactNode } from 'react'

export function Modal({
  title,
  onClose,
  children,
  wide,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  wide?: boolean
}) {
  return (
    <div className="modal-mask" onMouseDown={onClose}>
      <div className={`modal modal-rel ${wide ? 'wide' : ''}`} onMouseDown={(e) => e.stopPropagation()}>
        <button className="modal-x" onClick={onClose} aria-label="关闭">×</button>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  )
}

export function StatusPill({ status }: { status: string }) {
  const tone =
    status === '成功' || status === '已完成' || status === '在线' || status === '启用' || status === '已发布' || status === '可用'
      ? 'green'
      : status === '运行' || status === '运行中' || status === '草稿' || status === '管理员'
        ? 'blue'
        : status === '等待' || status === '等待领搬运' || status === '取消中'
          ? 'orange'
          : 'gray'
  return <span className={`pill ${tone}`}><i className="dot" />{status}</span>
}

import { NavLink, Outlet, useNavigate, useParams } from 'react-router-dom'
import { IconClock, IconCube, IconDrop, IconFlow, IconGear, IconHome, IconPlus, LogoMark } from '../icons'

const items = [
  { to: 'overview', label: '总览', icon: IconHome },
  { to: 'workflows', label: '工作流', icon: IconFlow },
  { to: 'tasks', label: '任务', icon: IconClock },
  { to: 'materials', label: '设备与物料', icon: IconCube },
  { to: 'reagents', label: '试剂', icon: IconDrop },
]

export function StationLayout() {
  const { stationId } = useParams()
  const nav = useNavigate()
  const base = `/console/${stationId}`

  return (
    <div className="shell station-shell">
      <aside className="sidebar">
        <div className="brand">
          <LogoMark />
          <div>
            <strong>Uni-Lab</strong>
          </div>
          <button className="icon-btn" style={{ marginLeft: 'auto' }} onClick={() => nav('/stations')} aria-label="返回实验中心">‹</button>
        </div>
        <div className="new-task">
          <button className="btn primary" onClick={() => nav(`${base}/tasks`)}><IconPlus /> 新建任务</button>
          <button className="btn primary caret">▾</button>
        </div>
        <nav className="nav">
          {items.map((item) => (
            <NavLink key={item.to} to={`${base}/${item.to}`} className={({ isActive }) => (isActive ? 'active' : '')}>
              <item.icon />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <NavLink to={`${base}/settings`} className="nav-item" style={{ display: 'flex', gap: 8, alignItems: 'center', color: '#3c4458' }}>
            <IconGear /> 设置
          </NavLink>
        </div>
      </aside>
      <div style={{ flex: 1, minWidth: 0 }}>
        <Outlet />
      </div>
    </div>
  )
}

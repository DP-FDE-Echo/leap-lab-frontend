import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { IconFlask, IconFlow, IconLogout, IconOverview, IconProject, IconStation, IconUsers, LogoMark } from '../icons'
import { useStore } from '../store'

const items = [
  { to: '/', label: '总览', icon: IconOverview, end: true },
  { to: '/experiments', label: '实验', icon: IconFlask },
  { to: '/stations', label: '工站', icon: IconStation },
  { to: '/workflows', label: '实验流程', icon: IconFlow },
  { to: '/projects', label: '项目', icon: IconProject },
  { to: '/users', label: '用户', icon: IconUsers },
]

export function CenterLayout() {
  const { state, setState } = useStore()
  const nav = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const user = state.users.find((u) => u.username === state.session)

  return (
    <div className="shell">
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="brand">
          <LogoMark />
          {!collapsed && (
            <div>
              <strong>Uni-Lab</strong>
              <span>实验中心</span>
            </div>
          )}
          <button className="icon-btn" style={{ marginLeft: 'auto' }} onClick={() => setCollapsed((v) => !v)} aria-label="折叠导航">‹</button>
        </div>
        {!collapsed && <div className="nav-caption">实验中心</div>}
        <nav className="nav">
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? 'active' : '')}>
              <item.icon />
              {!collapsed && item.label}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <div className="avatar">{(user?.username || '实').slice(0, 1)}</div>
          {!collapsed && (
            <div className="who">
              <b>{user?.username}</b>
              <span>{user?.role}</span>
            </div>
          )}
          <button
            className="icon-btn"
            aria-label="退出登录"
            onClick={() => {
              setState((s) => ({ ...s, session: null }))
              nav('/login')
            }}
          >
            <IconLogout />
          </button>
        </div>
      </aside>
      <div className="main">
        <Outlet />
      </div>
    </div>
  )
}

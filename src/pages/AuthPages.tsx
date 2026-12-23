import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { IconEye, IconEyeOff, LogoMark } from '../icons'
import { useStore } from '../store'

function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <img className="auth-art" src="/lab-hero.svg" alt="" />
      <div className="auth-fade" />
      <div className="auth-brand">
        <LogoMark size={36} />
        <div>
          <strong>Uni-Lab</strong>
          <div className="muted" style={{ fontSize: 12 }}>实验中心</div>
        </div>
      </div>
      {children}
    </div>
  )
}

export function LoginPage() {
  const { state, setState } = useStore()
  const nav = useNavigate()
  const loc = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')

  if (state.session) return <Navigate to="/" replace />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const user = state.users.find((u) => u.username === username.trim())
    if (!user || user.password !== password) {
      setError('用户名或密码不正确')
      return
    }
    if (user.status !== '启用') {
      setError('该账号已停用')
      return
    }
    setState((s) => ({ ...s, session: user.username }))
    const from = (loc.state as { from?: string } | null)?.from || '/'
    nav(from, { replace: true })
  }

  return (
    <AuthShell>
      <form className="auth-card" onSubmit={submit}>
        <h1>登录实验中心</h1>
        <p className="lead">登录后进入实验中心</p>
        <label className="lbl">用户名</label>
        <input className="field" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
        <div style={{ height: 14 }} />
        <label className="lbl">密码</label>
        <div className="pw">
          <input className="field" type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          <button type="button" className="eye" onClick={() => setShow((v) => !v)} aria-label="显示密码">
            {show ? <IconEyeOff /> : <IconEye />}
          </button>
        </div>
        {error && <div className="err">{error}</div>}
        <button className="btn primary" type="submit">登录</button>
        <div className="auth-foot">还没有账号？ <Link to="/register">去注册</Link></div>
        <div className="auth-note">仅限授权人员访问</div>
      </form>
    </AuthShell>
  )
}

const NAME_RE = /^[\u4e00-\u9fa5A-Za-z0-9._-]{1,64}$/

export function RegisterPage() {
  const { state, setState } = useStore()
  const nav = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [show2, setShow2] = useState(false)
  const [error, setError] = useState('')

  if (state.session) return <Navigate to="/" replace />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!NAME_RE.test(username)) {
      setError('用户名需为 1–64 个字符，支持中文、小写字母、数字、. _ -')
      return
    }
    if (password.length < 8) {
      setError('密码至少 8 个字符')
      return
    }
    if (password !== confirm) {
      setError('两次输入的密码不一致')
      return
    }
    if (state.users.some((u) => u.username === username)) {
      setError('该用户名已被注册')
      return
    }
    const role = state.users.length === 0 ? '管理员' : '普通用户'
    setState((s) => ({
      ...s,
      users: [...s.users, { username, password, role, status: '启用' }],
      session: username,
    }))
    nav('/', { replace: true })
  }

  return (
    <AuthShell>
      <form className="auth-card" onSubmit={submit}>
        <h1>注册实验中心</h1>
        <p className="lead">创建账号后直接进入实验中心</p>
        <label className="lbl">用户名</label>
        <input className="field" placeholder="1–64 个字符，支持中文、小写字母、数字、. _ -" value={username} onChange={(e) => setUsername(e.target.value)} />
        <div style={{ height: 14 }} />
        <label className="lbl">密码</label>
        <div className="pw">
          <input className="field" type={show ? 'text' : 'password'} placeholder="至少 8 个字符" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" className="eye" onClick={() => setShow((v) => !v)} aria-label="显示密码">{show ? <IconEyeOff /> : <IconEye />}</button>
        </div>
        <div style={{ height: 14 }} />
        <label className="lbl">确认密码</label>
        <div className="pw">
          <input className="field" type={show2 ? 'text' : 'password'} placeholder="再次输入密码" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <button type="button" className="eye" onClick={() => setShow2((v) => !v)} aria-label="显示确认密码">{show2 ? <IconEyeOff /> : <IconEye />}</button>
        </div>
        {error && <div className="err">{error}</div>}
        <button className="btn primary" type="submit">注册并进入</button>
        <div className="auth-foot">已有账号？ <Link to="/login">去登录</Link></div>
        <div className="auth-note">注册后自动登录并进入实验中心</div>
      </form>
    </AuthShell>
  )
}

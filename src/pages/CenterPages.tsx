import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { IconCopy, IconEye, IconSearch } from '../icons'
import { useStore, uid, nowText } from '../store'
import { Modal, StatusPill } from '../ui'
import type { Experiment } from '../types'

export function OverviewPage() {
  const { state } = useStore()
  const running = state.experiments.filter((e) => e.status === '运行').length
  const waiting = state.experiments.filter((e) => e.status === '等待').length
  const confirm = state.todos.length
  const abnormal = state.experiments.filter((e) => e.status === '失败').length
  const online = state.stations.filter((s) => s.status === '在线').length

  return (
    <div className="page">
      <div className="page-head"><h1>总览</h1></div>
      <div className="stats">
        <div className="stat"><span className="muted">运行中</span><b>{running}</b></div>
        <div className="stat"><span className="muted">等待中</span><b>{waiting}</b></div>
        <div className="stat"><span className="muted">待确认</span><b>{confirm}</b></div>
        <div className="stat"><span className="muted">异常</span><b>{abnormal}</b></div>
      </div>
      <div className="panel" style={{ marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>实验室概况</h3>
        <div className="kv">
          <div><span>已登记工站</span><b>{state.stations.length}</b></div>
          <div><span>在线工站</span><b>{online}</b></div>
        </div>
      </div>
      <div className="panel">
        <h3 style={{ marginTop: 0 }}>待处理事项</h3>
        {state.todos.length === 0 && <p className="muted">当前没有需要处理的事项。</p>}
        {state.todos.map((t) => (
          <div key={t.id} className="detail-line">
            <div>
              <b>{t.kind}</b>
              <div className="muted">{t.experimentName} · {t.taskName} · {t.stationName}</div>
            </div>
            <Link to={`/experiments/${t.experimentId}`}>查看实验</Link>
          </div>
        ))}
      </div>
    </div>
  )
}

export function UsersPage() {
  const { state } = useStore()
  return (
    <div className="page">
      <div className="page-head"><h1>用户</h1></div>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>用户名</th><th>角色</th><th>状态</th></tr></thead>
          <tbody>
            {state.users.map((u) => (
              <tr key={u.username}>
                <td>{u.username}</td>
                <td>{u.role === '管理员' ? <span className="pill blue">管理员</span> : '普通用户'}</td>
                <td><span className="pill green">启用</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function StationsPage() {
  const { state } = useStore()
  return (
    <div className="page">
      <div className="page-head">
        <h1>工站</h1>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span className="muted">共 {state.stations.length} 台工站</span>
          <button className="btn primary">添加工站</button>
        </div>
      </div>
      <div className="cards">
        {state.stations.map((s) => (
          <div className="card" key={s.id}>
            <div className="row-between">
              <div>
                <h3>{s.name}</h3>
                <div className="muted">{s.subtitle}</div>
              </div>
              <StatusPill status={s.status} />
            </div>
            <div className="kv">
              <div><span>操作台</span><b>{s.consoleLinked ? '已接入' : '未接入'}</b></div>
              <div><span>运行中任务</span><b>{s.runningTasks} 个</b></div>
            </div>
            <Link to={`/stations/${s.id}`}>进入操作台 →</Link>
          </div>
        ))}
      </div>
    </div>
  )
}

export function StationDetailPage() {
  const { id } = useParams()
  const { state } = useStore()
  const nav = useNavigate()
  const station = state.stations.find((s) => s.id === id)
  const [tab, setTab] = useState('工站操作')
  if (!station) return <div className="page">未找到工站</div>
  const ops = state.operations.filter((o) => o.stationId === station.id)
  const devices = state.devices.filter((d) => d.stationId === station.id)

  return (
    <div className="page">
      <div className="crumb"><Link to="/stations">工站</Link> / {station.name}</div>
      <div className="page-head">
        <div>
          <h1>{station.name}</h1>
          <div className="sub">{station.subtitle}</div>
        </div>
        <button className="btn primary" onClick={() => nav(`/console/${station.id}/materials`)}>打开工站操作台</button>
      </div>
      <div className="tabs">
        {['工站操作', '任务', '设备', '物料', '试剂'].map((t) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      <div style={{ marginTop: 16 }}>
        {tab === '工站操作' && (
          <div className="table-wrap"><table className="data"><thead><tr><th>工站操作</th><th>编号</th><th>发布状态</th></tr></thead>
            <tbody>{ops.map((o) => <tr key={o.id}><td>{o.name}</td><td>{o.id}</td><td>{o.published ? '已发布' : '未发布'}</td></tr>)}</tbody>
          </table></div>
        )}
        {tab === '任务' && <p className="muted">工站任务的状态、进度和运行概况来自工站，在中心只读。</p>}
        {tab === '设备' && (
          <div className="table-wrap"><table className="data"><thead><tr><th>设备</th><th>动作数</th><th>状态</th><th>当前动作</th></tr></thead>
            <tbody>{devices.map((d) => <tr key={d.id}><td>{d.name}</td><td>{d.actions}</td><td>{d.status}</td><td>{d.currentAction}</td></tr>)}</tbody>
          </table></div>
        )}
        {tab === '物料' && <p className="muted">物料页签只能查看。新增、装载、移动和下料请打开工站操作台。</p>}
        {tab === '试剂' && <p className="muted">试剂页签只能查看。目录、库存和分装请打开工站操作台。</p>}
      </div>
    </div>
  )
}

export function ProjectsPage() {
  const { state, setState } = useStore()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('光刻胶工艺优化')
  const [desc, setDesc] = useState('比较不同配液条件下的样品黏度')

  return (
    <div className="page">
      <div className="page-head">
        <h1>项目</h1>
        <button className="btn primary" onClick={() => setOpen(true)}>新建项目</button>
      </div>
      <div className="cards">
        {state.projects.map((p) => {
          const count = state.experiments.filter((e) => e.projectId === p.id).length
          return (
            <div className="card" key={p.id}>
              <h3>{p.name}</h3>
              <div className="muted">{p.description || '未填写描述'}</div>
              <div className="kv"><div><span>实验数</span><b>{count}</b></div></div>
              <Link to={`/experiments?project=${p.id}`}>查看项目</Link>
            </div>
          )
        })}
      </div>
      {open && (
        <Modal title="新建项目" onClose={() => setOpen(false)}>
          <label className="lbl"><span className="req">*</span>项目名称</label>
          <input className="field" style={{ width: '100%' }} value={name} onChange={(e) => setName(e.target.value)} />
          <div style={{ height: 12 }} />
          <label className="lbl">项目描述</label>
          <textarea className="field" style={{ width: '100%', minHeight: 88 }} value={desc} onChange={(e) => setDesc(e.target.value)} />
          <div className="modal-actions">
            <button className="btn" onClick={() => setOpen(false)}>返回</button>
            <button className="btn primary" onClick={() => {
              if (!name.trim()) return
              setState((s) => ({ ...s, projects: [...s.projects, { id: uid('proj'), name: name.trim(), description: desc.trim() }] }))
              setOpen(false)
            }}>保存</button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export function WorkflowsPage() {
  const { state, setState } = useStore()
  const nav = useNavigate()
  return (
    <div className="page">
      <div className="page-head">
        <h1>实验流程</h1>
        <button className="btn primary" onClick={() => {
          const id = uid('wf')
          setState((s) => ({
            ...s,
            workflows: [...s.workflows, { id, name: '未命名实验流程', status: '草稿', updatedAt: nowText(), steps: [], edges: [], handoff: null }],
          }))
          nav(`/workflows/${id}`)
        }}>新建实验流程</button>
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>实验流程</th><th>步骤</th><th>状态</th><th>最近更新</th><th>操作</th></tr></thead>
          <tbody>
            {state.workflows.map((w) => (
              <tr key={w.id}>
                <td>{w.name}</td>
                <td>{w.steps.length}</td>
                <td><StatusPill status={w.status} /></td>
                <td>{w.updatedAt}</td>
                <td><Link to={`/workflows/${w.id}`}>编辑</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function ExperimentsPage() {
  const { state, setState } = useStore()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [project, setProject] = useState('')
  const [status, setStatus] = useState('')
  const [mine, setMine] = useState(false)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [projectId, setProjectId] = useState(state.projects[0]?.id || '')
  const [purpose, setPurpose] = useState('')

  const rows = useMemo(() => state.experiments.filter((e) => {
    if (q && !e.name.includes(q)) return false
    if (project && e.projectId !== project) return false
    if (status && e.status !== status) return false
    if (mine && e.createdBy !== state.session) return false
    return true
  }), [state, q, project, status, mine])

  const copy = (exp: Experiment) => {
    const id = uid('exp')
    setState((s) => ({
      ...s,
      experiments: [{ ...structuredClone(exp), id, name: `${exp.name} 副本`, status: '草稿', wizardStep: 1, updatedAt: nowText(), runs: [], results: [], notes: [], handoff: null }, ...s.experiments],
    }))
  }

  return (
    <div className="page">
      <div className="page-head">
        <h1>实验</h1>
        <button className="btn primary" onClick={() => { setName(''); setPurpose(''); setOpen(true) }}>新建实验</button>
      </div>
      <div className="toolbar">
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: 8, top: 8, color: '#8b93a7' }}><IconSearch /></span>
          <input className="search" style={{ paddingLeft: 32 }} placeholder="按实验名称搜索" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="field" value={project} onChange={(e) => setProject(e.target.value)}>
          <option value="">所属项目</option>
          {state.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select className="field" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">状态</option>
          {['草稿', '等待', '运行', '成功', '失败', '取消'].map((s) => <option key={s}>{s}</option>)}
        </select>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} /> 我的实验
        </label>
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>实验</th><th>实验流程</th><th>任务数</th><th>状态</th><th>最近更新</th><th>操作</th></tr></thead>
          <tbody>
            {rows.map((e) => {
              const wf = state.workflows.find((w) => w.id === e.workflowId)
              const proj = state.projects.find((p) => p.id === e.projectId)
              return (
                <tr key={e.id}>
                  <td>
                    <div>{e.name}</div>
                    <div className="muted">{proj?.name}</div>
                  </td>
                  <td>{wf?.name || '—'}</td>
                  <td>{e.tasks.length}</td>
                  <td><StatusPill status={e.status} /></td>
                  <td>{e.updatedAt}</td>
                  <td className="ops">
                    <button title="查看" onClick={() => nav(e.status === '草稿' ? `/experiments/${e.id}/wizard` : `/experiments/${e.id}`)}><IconEye /></button>
                    <button title="复制" onClick={() => copy(e)}><IconCopy /></button>
                    {e.status === '草稿' && (
                      <button title="删除" onClick={() => {
                        if (confirm('删除草稿会一并移除输入、运行信息和记录，且不可恢复。确认删除？')) {
                          setState((s) => ({ ...s, experiments: s.experiments.filter((x) => x.id !== e.id) }))
                        }
                      }}>删除</button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {open && (
        <Modal title="新建实验" onClose={() => setOpen(false)}>
          <label className="lbl"><span className="req">*</span>实验名称</label>
          <input className="field" style={{ width: '100%' }} placeholder="光刻胶配液与黏度复测 · 示例批次" value={name} onChange={(e) => setName(e.target.value)} />
          <div style={{ height: 12 }} />
          <label className="lbl"><span className="req">*</span>所属项目</label>
          <select className="field" style={{ width: '100%' }} value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            {state.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <div style={{ height: 12 }} />
          <label className="lbl">实验目的</label>
          <textarea className="field" style={{ width: '100%', minHeight: 80 }} placeholder="验证 23 ℃、搅拌 10 分钟条件下的配液黏度" value={purpose} onChange={(e) => setPurpose(e.target.value)} />
          <div className="modal-actions">
            <button className="btn" onClick={() => setOpen(false)}>返回</button>
            <button className="btn primary" onClick={() => {
              if (!name.trim() || !projectId) return
              const id = uid('exp')
              setState((s) => ({
                ...s,
                experiments: [{
                  id, name: name.trim(), projectId, purpose, workflowId: '', status: '草稿', updatedAt: nowText(),
                  createdBy: s.session || '', tasks: [], wizardStep: 1, preflightAt: '', cancelReason: '', handoff: null, runs: [], notes: [], results: [],
                }, ...s.experiments],
              }))
              setOpen(false)
              nav(`/experiments/${id}/wizard`)
            }}>新建</button>
          </div>
        </Modal>
      )}
    </div>
  )
}

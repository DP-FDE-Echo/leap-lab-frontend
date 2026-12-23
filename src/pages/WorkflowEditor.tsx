import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { mixInputTemplate, viscInputTemplate } from '../seed'
import { nowText, uid, useStore } from '../store'
import { Modal } from '../ui'
import type { InputSource, Workflow, WorkflowStep } from '../types'

export function WorkflowEditorPage() {
  const { id } = useParams()
  const { state, setState } = useStore()
  const wf = state.workflows.find((w) => w.id === id)
  const [selected, setSelected] = useState(wf?.steps[0]?.id || '')
  const [picker, setPicker] = useState(false)
  const [handoffOpen, setHandoffOpen] = useState(false)
  const [stationFilter, setStationFilter] = useState('全部')
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const [zoom, setZoom] = useState(1)

  const step = wf?.steps.find((s) => s.id === selected)

  const save = (next: Workflow) => {
    setState((s) => ({
      ...s,
      workflows: s.workflows.map((w) => (w.id === next.id ? { ...next, updatedAt: nowText() } : w)),
    }))
  }

  const ops = useMemo(() => state.operations.filter((o) => {
    if (!o.published) return false
    if (stationFilter !== '全部' && o.stationId !== stationFilter) return false
    if (query && !o.name.includes(query)) return false
    return true
  }), [state.operations, stationFilter, query])

  if (!wf) return <div className="page">未找到实验流程</div>

  const addStep = (operationId: string) => {
    const op = state.operations.find((o) => o.id === operationId)
    if (!op) return
    const newStep: WorkflowStep = {
      id: uid('step'),
      stationId: op.stationId,
      operationId: op.id,
      name: op.name.replace('黏度检测工站·', ''),
      x: 160 + wf.steps.length * 280,
      y: 220,
      inputs: op.stationId === 'st-mix' ? mixInputTemplate() : viscInputTemplate(),
    }
    const steps = [...wf.steps, newStep]
    const edges = wf.steps.length ? [...wf.edges, { from: wf.steps[wf.steps.length - 1].id, to: newStep.id }] : wf.edges
    save({ ...wf, steps, edges })
    setSelected(newStep.id)
    setPicker(false)
  }

  const check = () => {
    const missing = wf.steps.find((s) => s.inputs.some((i) => i.required && i.source === 'unset' && !i.defaultValue))
    if (missing) {
      setMessage(`不能发布：步骤「${missing.name}」的必填输入没有来源也没有默认值`)
      return false
    }
    setMessage('检查通过，可以发布')
    return true
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="page" style={{ paddingBottom: 8, flex: 'none' }}>
        <div className="crumb"><Link to="/workflows">实验流程</Link> / 编辑实验流程</div>
        <div className="page-head" style={{ marginBottom: 8 }}>
          <input className="field" style={{ fontSize: 22, fontWeight: 700, border: 0, paddingLeft: 0, width: 'min(520px, 60%)' }} value={wf.name} onChange={(e) => save({ ...wf, name: e.target.value })} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" onClick={() => setPicker(true)}>添加步骤</button>
            <button className="btn" onClick={() => { save(wf); setMessage('已保存为草稿') }}>保存</button>
            <button className="btn" onClick={check}>检查</button>
            <button className="btn primary" onClick={() => { if (check()) { save({ ...wf, status: '已发布' }); setMessage('已发布，新建实验时可以选用') } }}>发布</button>
            <button className="btn danger-outline" aria-label="删除" onClick={() => {
              if (confirm('删除后这条实验流程不再出现在列表里，已经用它创建的实验不受影响。确认删除？')) {
                setState((s) => ({ ...s, workflows: s.workflows.filter((w) => w.id !== wf.id) }))
                location.assign('/workflows')
              }
            }}>🗑</button>
          </div>
        </div>
        {message && <div className="hint">{message}</div>}
      </div>
      <div className="editor">
        <div className="canvas">
          <div style={{ position: 'absolute', top: 12, left: 16, color: '#8b93a7' }}>流程图</div>
          <div style={{ position: 'absolute', top: 12, right: 16, color: '#8b93a7', fontSize: 12 }}>
            {wf.steps.length} 步 · {wf.edges.length} 条先后顺序 · {wf.handoff ? 1 : 0} 处交接 · {wf.status === '已发布' ? '已发布' : '草稿'}
          </div>
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            {wf.edges.map((e) => {
              const a = wf.steps.find((s) => s.id === e.from)
              const b = wf.steps.find((s) => s.id === e.to)
              if (!a || !b) return null
              const x1 = (a.x + 250) * zoom
              const y1 = (a.y + 70) * zoom
              const x2 = b.x * zoom
              const y2 = (b.y + 70) * zoom
              return <line key={`${e.from}-${e.to}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#8b93a7" strokeWidth="2" />
            })}
          </svg>
          {wf.steps.map((s) => {
            const station = state.stations.find((st) => st.id === s.stationId)
            return (
              <button
                key={s.id}
                className={`node ${selected === s.id ? 'selected' : ''}`}
                style={{ left: s.x * zoom, top: s.y * zoom, transform: `scale(${zoom})`, transformOrigin: 'top left', textAlign: 'left' }}
                onClick={() => setSelected(s.id)}
              >
                <div className="st">{station?.name}</div>
                <div className="ports">
                  <span className="port"><i className={wf.edges.some((e) => e.to === s.id) ? 'on' : ''} /> 上一步</span>
                  <span className="port">下一步 <i className={wf.edges.some((e) => e.from === s.id) ? 'on' : ''} /></span>
                </div>
                <div className="op">{s.name}</div>
              </button>
            )
          })}
          <div className="zoom">
            <button onClick={() => setZoom((z) => Math.min(1.4, z + 0.1))}>+</button>
            <button onClick={() => setZoom((z) => Math.max(0.7, z - 0.1))}>−</button>
            <button onClick={() => setZoom(1)}>⤢</button>
          </div>
        </div>
        <aside className="side-panel">
          <div className="row-between"><b>步骤详情</b>{step && <button className="btn linkish" onClick={() => {
            const steps = wf.steps.filter((s) => s.id !== step.id)
            save({ ...wf, steps, edges: wf.edges.filter((e) => e.from !== step.id && e.to !== step.id) })
            setSelected(steps[0]?.id || '')
          }}>更换</button>}</div>
          {!step && <p className="muted">选择一个步骤查看输入来源。</p>}
          {step && (
            <>
              <h3 style={{ marginBottom: 0 }}>{step.name}</h3>
              <div className="muted">{state.stations.find((s) => s.id === step.stationId)?.name}</div>
              <h4>输入</h4>
              <p className="hint">选了另一步的输出，会自动带上一步完成。源实物仍只等收货：要等搬运结束，请再用一条先后顺序。</p>
              {step.inputs.map((input) => (
                <div key={input.key} style={{ marginBottom: 12 }}>
                  <label className="lbl">{input.label} {input.type === 'number' ? (input.key.includes('temp') ? '℃' : input.key.includes('stir') ? 'min' : 'g') : ''}</label>
                  <select
                    className="field"
                    style={{ width: '100%' }}
                    value={input.source}
                    onChange={(e) => save({
                      ...wf,
                      steps: wf.steps.map((s) => s.id === step.id ? { ...s, inputs: s.inputs.map((i) => i.key === input.key ? { ...i, source: e.target.value as InputSource } : i) } : s),
                    })}
                  >
                    <option value="unset">不设置</option>
                    <option value="fixed">固定值</option>
                    <option value="experiment">创建实验时填写</option>
                    <option value="previous">使用上一步的输出</option>
                  </select>
                  {input.source === 'experiment' && (
                    <label style={{ display: 'flex', gap: 6, marginTop: 6, fontSize: 12 }}>
                      <input type="checkbox" checked={input.useDefault} onChange={(e) => save({
                        ...wf,
                        steps: wf.steps.map((s) => s.id === step.id ? { ...s, inputs: s.inputs.map((i) => i.key === input.key ? { ...i, useDefault: e.target.checked } : i) } : s),
                      })} />
                      创建实验时没填，就用默认值
                    </label>
                  )}
                  <div className="hint">创建实验时填写 {input.key}{input.defaultValue ? `，默认 ${input.defaultValue}` : ''}。</div>
                </div>
              ))}
              <h4>物料交接</h4>
              {wf.handoff ? (
                <div className="hint">这一步产出需送走的物料：{wf.handoff.material} → {state.stations.find((s) => s.id === wf.handoff?.toStationId)?.name}，{wf.handoff.method}</div>
              ) : <div className="hint">尚未配置交接。</div>}
              <button className="btn" style={{ marginTop: 8 }} onClick={() => setHandoffOpen(true)}>编辑交接</button>
            </>
          )}
        </aside>
      </div>

      {picker && (
        <Modal title="选择工站操作" onClose={() => setPicker(false)} wide>
          <input className="field" style={{ width: '100%' }} placeholder="搜索工站操作名称" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div style={{ display: 'flex', gap: 8, margin: '12px 0' }}>
            {['全部', ...state.stations.map((s) => s.id)].map((sid) => {
              const label = sid === '全部' ? '全部' : state.stations.find((s) => s.id === sid)?.name
              return <button key={sid} className={`btn ${stationFilter === sid ? 'primary' : ''}`} onClick={() => setStationFilter(sid)}>{label}</button>
            })}
          </div>
          {ops.map((op) => (
            <div key={op.id} className="card" style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <b>{state.stations.find((s) => s.id === op.stationId)?.name} · {op.name}</b>
                <div className="muted">定量投料与恒温搅拌</div>
                <div><span className="pill green">已发布</span></div>
              </div>
              <button className="btn" onClick={() => addStep(op.id)}>+</button>
            </div>
          ))}
        </Modal>
      )}

      {handoffOpen && (
        <HandoffModal wf={wf} onClose={() => setHandoffOpen(false)} onSave={(handoff) => { save({ ...wf, handoff }); setHandoffOpen(false) }} />
      )}
    </div>
  )
}

function HandoffModal({ wf, onClose, onSave }: { wf: Workflow; onClose: () => void; onSave: (h: Workflow['handoff']) => void }) {
  const { state } = useStore()
  const [fromStepId, setFromStepId] = useState(wf.handoff?.fromStepId || wf.steps[0]?.id || '')
  const [toStationId, setToStationId] = useState(wf.handoff?.toStationId || 'st-visc')
  const [target, setTarget] = useState(wf.handoff?.targetMaterial || '配液样品瓶')
  const [method, setMethod] = useState(wf.handoff?.method || '人工交接')
  const from = wf.steps.find((s) => s.id === fromStepId)

  return (
    <Modal title="交接设置" onClose={onClose} wide>
      <div className="section-title">来源与去向</div>
      <div className="grid2">
        <div><div className="muted">交接来源</div><b>上一步的产品</b></div>
        <div><div className="muted">来源步骤</div><b>{from?.name}</b></div>
        <div><div className="muted">收货工站</div><b>{state.stations.find((s) => s.id === toStationId)?.name}</b></div>
      </div>
      <p className="hint">交接步骤和收货工站由画布上的物料连线确定。</p>
      <div className="section-title">目标物料对应</div>
      <div className="row-between">
        <span>sample</span>
        <select className="field" value={target} onChange={(e) => setTarget(e.target.value)}>
          <option>配液样品瓶</option>
          <option>空样品瓶</option>
        </select>
      </div>
      <div className="section-title">搬运方式</div>
      <select className="field" style={{ width: '100%' }} value={method} onChange={(e) => setMethod(e.target.value as '人工交接' | '设备搬运')}>
        <option>人工交接</option>
        <option>设备搬运</option>
      </select>
      <p className="hint">流程图里还没有搬运步骤。请先通过「添加步骤」加入搬运操作；每个搬运步骤只能负责一条交接。</p>
      <div className="row-between" style={{ marginTop: 8 }}>
        <select className="field" value={fromStepId} onChange={(e) => setFromStepId(e.target.value)}>
          {wf.steps.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select className="field" value={toStationId} onChange={(e) => setToStationId(e.target.value)}>
          {state.stations.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>取消</button>
        <button className="btn primary" onClick={() => onSave({ fromStepId, toStationId, material: 'sample', targetMaterial: target, method })}>保存交接设置</button>
      </div>
    </Modal>
  )
}

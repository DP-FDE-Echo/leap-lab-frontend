import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore, nowText, uid } from '../store'
import { Modal, StatusPill } from '../ui'
import type { Experiment, ExperimentTask } from '../types'

const INPUT_FIELDS = [
  { key: 'sample_id', label: '样品编号', code: 'sample_id', type: 'string' },
  { key: 'stir_minutes', label: '搅拌时间', code: 'stir_minutes', type: 'number' },
  { key: 'temperature_c', label: '温度', code: 'temperature_c', type: 'number' },
  { key: 'reagent_a_g', label: '试剂 A 投料量', code: 'reagent_a_g', type: 'number' },
  { key: 'reagent_b_g', label: '试剂 B 投料量', code: 'reagent_b_g', type: 'number' },
  { key: 'reagent_c_g', label: '试剂 C 投料量', code: 'reagent_c_g', type: 'number' },
]

function emptyTask(): ExperimentTask {
  return {
    id: uid('task'),
    name: '样品 PR-20261113-01',
    note: '23 ℃，搅拌 10 分钟，黏度重复测量 3 次',
    inputs: { sample_id: 'PR-20261113-01', stir_minutes: '10', temperature_c: '23', reagent_a_g: '8', reagent_b_g: '11.6', reagent_c_g: '0.4' },
  }
}

export function ExperimentWizardPage() {
  const { id } = useParams()
  const { state, setState } = useStore()
  const nav = useNavigate()
  const exp = state.experiments.find((e) => e.id === id)
  const published = state.workflows.filter((w) => w.status === '已发布')
  if (!exp) return <div className="page">未找到实验</div>

  const update = (patch: Partial<Experiment>) => {
    setState((s) => ({
      ...s,
      experiments: s.experiments.map((e) => (e.id === exp.id ? { ...e, ...patch, updatedAt: nowText() } : e)),
    }))
  }

  const step = exp.wizardStep
  const wf = state.workflows.find((w) => w.id === exp.workflowId)

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb"><Link to="/experiments">实验</Link> / 实验详情</div>
          <h1 style={{ fontSize: 24 }}>{exp.name} <StatusPill status={exp.status} /></h1>
          <div className="sub">最近更新 {exp.updatedAt}</div>
        </div>
        <button className="btn" onClick={() => nav('/experiments')}>返回列表</button>
      </div>
      <div className="steps">
        {['实验信息', '实验流程与任务', '运行前检查', '提交'].map((label, i) => {
          const n = i + 1
          return (
            <div key={label} style={{ display: 'flex', alignItems: 'center' }}>
              <div className={`s ${step > n ? 'done' : ''} ${step === n ? 'cur' : ''}`}>
                <span className="n">{step > n ? '✓' : n}</span>
                {label}
              </div>
              {n < 4 && <span className="line" />}
            </div>
          )
        })}
      </div>

      {step === 1 && (
        <div className="panel">
          <label className="lbl"><span className="req">*</span>实验名称</label>
          <input className="field" style={{ width: '100%' }} value={exp.name} onChange={(e) => update({ name: e.target.value })} />
          <div style={{ height: 12 }} />
          <label className="lbl">实验目的</label>
          <textarea className="field" style={{ width: '100%', minHeight: 80 }} value={exp.purpose} onChange={(e) => update({ purpose: e.target.value })} />
          <div className="footer-actions">
            <button className="btn" onClick={() => update({})}>存草稿</button>
            <button className="btn primary" onClick={() => update({ wizardStep: 2 })}>下一步</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="panel">
          <label className="lbl">实验流程</label>
          <select className="field" style={{ width: '100%' }} value={exp.workflowId} onChange={(e) => update({ workflowId: e.target.value, tasks: exp.tasks.length ? exp.tasks : [emptyTask()] })}>
            <option value="">请选择已发布的实验流程</option>
            {published.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
          <div className="row-between" style={{ marginTop: 18 }}>
            <div>
              <b>实验任务</b>
              <div className="muted">输入项由所选实验流程决定。</div>
            </div>
            <button className="btn" onClick={() => update({ tasks: [...exp.tasks, emptyTask()] })}>+ 添加任务</button>
          </div>
          {exp.tasks.map((task, idx) => (
            <div key={task.id} className="panel" style={{ marginTop: 12 }}>
              <b>任务 {idx + 1} {task.name}</b>
              <div className="grid2" style={{ marginTop: 12 }}>
                <div>
                  <label className="lbl">任务名称</label>
                  <input className="field" style={{ width: '100%' }} value={task.name} onChange={(e) => update({ tasks: exp.tasks.map((t) => t.id === task.id ? { ...t, name: e.target.value } : t) })} />
                </div>
                <div>
                  <label className="lbl">运行说明</label>
                  <input className="field" style={{ width: '100%' }} value={task.note} onChange={(e) => update({ tasks: exp.tasks.map((t) => t.id === task.id ? { ...t, note: e.target.value } : t) })} />
                </div>
              </div>
              <div className="row-between" style={{ margin: '14px 0 8px' }}>
                <b>输入</b>
                <button className="btn linkish" onClick={() => update({ tasks: exp.tasks.map((t) => t.id === task.id ? { ...t, inputs: emptyTask().inputs } : t) })}>按实验流程的要求填写</button>
              </div>
              <div className="grid2">
                {INPUT_FIELDS.map((f) => (
                  <div key={f.key}>
                    <label className="lbl">{f.label} <span className="muted">{f.code}</span> <span className="req">*</span></label>
                    <input className="field" style={{ width: '100%' }} value={task.inputs[f.key] || ''} onChange={(e) => update({ tasks: exp.tasks.map((t) => t.id === task.id ? { ...t, inputs: { ...t.inputs, [f.key]: e.target.value } } : t) })} />
                    <div className="hint">类型：{f.type}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="footer-actions">
            <button className="btn" onClick={() => update({ wizardStep: 1 })}>上一步</button>
            <button className="btn" onClick={() => update({})}>存草稿</button>
            <button className="btn primary" disabled={!exp.workflowId || exp.tasks.length === 0} onClick={() => update({ wizardStep: 3, preflightAt: new Date().toLocaleTimeString('zh-CN', { hour12: false }) })}>下一步</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="panel">
          <div className="row-between"><b>运行前检查</b><button className="btn" onClick={() => update({ preflightAt: new Date().toLocaleTimeString('zh-CN', { hour12: false }) })}>重新检查</button></div>
          {['已选实验流程', '已添加任务', '任务输入完整', '运行前检查已通过'].map((item) => (
            <div key={item} style={{ marginTop: 8 }}>🟢 {item}</div>
          ))}
          <div className="hint">已按实验当前状态重新检查（{exp.preflightAt || '刚刚'}）。</div>
          <div className="footer-actions">
            <button className="btn" onClick={() => update({ wizardStep: 2 })}>上一步</button>
            <button className="btn primary" onClick={() => update({ wizardStep: 4 })}>下一步</button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="panel">
          <b>提交确认</b>
          <p>实验流程：{wf?.name}</p>
          <p>任务数：{exp.tasks.length}</p>
          {exp.tasks.map((t) => <div key={t.id} className="muted">{t.name} · {t.note}</div>)}
          <div className="footer-actions">
            <button className="btn" onClick={() => update({ wizardStep: 3 })}>上一步</button>
            <button className="btn primary" onClick={() => {
              const task = exp.tasks[0]
              update({
                status: '运行',
                wizardStep: 4,
                handoff: wf?.handoff ? { from: '配液工站', to: '黏度检测工站', sample: task?.name || '', status: '等待领搬运', received: 0, total: 1 } : null,
                runs: (wf?.steps || []).map((st, i) => ({
                  stepId: st.id,
                  name: st.name,
                  stationId: st.stationId,
                  stationName: state.stations.find((s) => s.id === st.stationId)?.name || '',
                  index: i + 1,
                  status: i === 0 ? '已完成' : '等待',
                  stationTaskId: `local${i + 1}`,
                  duration: i === 0 ? '6 分 12 秒' : '',
                  inputs: [
                    { label: '样品编号', value: task?.inputs.sample_id || '' },
                    { label: '温度 ℃', value: task?.inputs.temperature_c || '' },
                    { label: '重复测量次数', value: '3' },
                  ],
                  outputs: i === 0 ? [
                    { label: '样品编号', value: task?.inputs.sample_id || '' },
                    { label: '配液总量 g', value: '20' },
                    { label: '出站位置', value: '样品暂存架 / A01' },
                  ] : [],
                })),
              })
              if (wf?.handoff) {
                setState((s) => ({
                  ...s,
                  todos: [...s.todos.filter((t) => t.experimentId !== exp.id), {
                    id: uid('todo'), kind: '物料交接', experimentId: exp.id, experimentName: exp.name, taskName: task?.name || '', stationName: '黏度检测工站',
                  }],
                }))
              }
              nav(`/experiments/${exp.id}`)
            }}>提交实验</button>
          </div>
        </div>
      )}
    </div>
  )
}

export function ExperimentDetailPage() {
  const { id } = useParams()
  const { state, setState } = useStore()
  const nav = useNavigate()
  const exp = state.experiments.find((e) => e.id === id)
  const [openStep, setOpenStep] = useState<string | null>(exp?.runs.find((r) => r.status === '等待')?.stepId || null)
  const [note, setNote] = useState('')
  const [linkTask, setLinkTask] = useState('')
  const [cancelOpen, setCancelOpen] = useState(false)
  const [reason, setReason] = useState('')

  const task = exp?.tasks[0]
  const done = exp?.status === '成功'

  const patch = (next: Experiment) => {
    setState((s) => ({ ...s, experiments: s.experiments.map((e) => (e.id === next.id ? next : e)) }))
  }

  const resultBlocks = useMemo(() => exp?.results || [], [exp])

  if (!exp) return <div className="page">未找到实验</div>
  if (exp.status === '草稿') {
    nav(`/experiments/${exp.id}/wizard`, { replace: true })
    return null
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb"><Link to="/experiments">实验</Link> / 实验详情</div>
          <h1 style={{ fontSize: 24 }}>{exp.name} <StatusPill status={exp.status} /></h1>
          <div className="sub">最近更新 {exp.updatedAt}</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" onClick={() => {
              const id = uid('exp')
              setState((s) => ({
                ...s,
                experiments: [{ ...structuredClone(exp), id, name: `${exp.name} 副本`, status: '草稿', wizardStep: 1, updatedAt: nowText(), runs: [], results: [], notes: [], handoff: null }, ...s.experiments],
              }))
              nav(`/experiments/${id}/wizard`)
            }}>复制实验</button>
          {(exp.status === '运行' || exp.status === '等待') && <button className="btn danger-outline" onClick={() => setCancelOpen(true)}>取消实验</button>}
        </div>
      </div>

      <div className="split">
        <div>
          {exp.handoff && exp.handoff.status !== '已签收' && (
            <>
              <b>待处理：物料交接</b>
              <div className="handoff-bar">
                <div>
                  {exp.handoff.from} → {exp.handoff.to}　{exp.handoff.sample}
                  <span className="pill orange" style={{ marginLeft: 8 }}>{exp.handoff.status}</span>
                  <span className="muted"> 已签收 {exp.handoff.received}/{exp.handoff.total} 件</span>
                </div>
                <button className="btn primary" onClick={() => {
                  const runs = exp.runs.map((r) => r.index === 2 ? {
                    ...r,
                    status: '已完成' as const,
                    duration: '4 分 20 秒',
                    outputs: [
                      { label: '样品编号', value: task?.inputs.sample_id || '' },
                      { label: '平均黏度 mPa·s', value: '12.1' },
                      { label: '标准差 mPa·s', value: '0.1' },
                      { label: '存放位置', value: '检测完成架 / B01' },
                    ],
                  } : r)
                  patch({
                    ...exp,
                    status: '成功',
                    updatedAt: nowText(),
                    handoff: { ...exp.handoff!, status: '已签收', received: 1 },
                    runs,
                    results: [{
                      taskId: task?.id || '',
                      steps: runs.map((r) => ({ name: r.name, stationName: r.stationName, outputs: r.outputs })),
                    }],
                  })
                  setState((s) => ({ ...s, todos: s.todos.filter((t) => t.experimentId !== exp.id), experiments: s.experiments.map((e) => e.id === exp.id ? {
                    ...e,
                    status: '成功',
                    updatedAt: nowText(),
                    handoff: e.handoff ? { ...e.handoff, status: '已签收', received: 1 } : null,
                    runs,
                    results: [{ taskId: task?.id || '', steps: runs.map((r) => ({ name: r.name, stationName: r.stationName, outputs: r.outputs })) }],
                  } : e) }))
                }}>开始搬运</button>
              </div>
            </>
          )}

          {done && (
            <>
              <div className="row-between"><h3>实验结果</h3><span className="muted">{exp.tasks.length} 个成功的任务</span></div>
              {resultBlocks.map((block) => {
                const t = exp.tasks.find((x) => x.id === block.taskId)
                return (
                  <div className="panel" key={block.taskId} style={{ marginBottom: 16 }}>
                    <b>{t?.name}</b> <StatusPill status="成功" />
                    {block.steps.map((st) => (
                      <div key={st.name} style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: 8, marginTop: 12 }}>
                        <div><b>{st.name}</b><div className="muted">{st.stationName}</div></div>
                        <div>{st.outputs.map((o) => <div key={o.label} className="detail-line"><span>{o.label}</span><b className="result-val">{o.value}</b></div>)}</div>
                      </div>
                    ))}
                  </div>
                )
              })}
            </>
          )}

          <h3>实验运行情况</h3>
          <div><b>{task?.name}</b> <StatusPill status={exp.status === '成功' ? '成功' : '运行'} /></div>
          <div className="muted">{task?.note}</div>
          {exp.runs.map((r) => (
            <div key={r.stepId} className={`run-step ${openStep === r.stepId ? 'open' : ''}`}>
              <button className="btn linkish" style={{ width: '100%', textAlign: 'left', color: 'inherit' }} onClick={() => setOpenStep(openStep === r.stepId ? null : r.stepId)}>
                <div className="row-between">
                  <div>
                    <b>{r.name}</b>
                    <div className="muted">{r.stationName} · 第 {r.index} 步</div>
                  </div>
                  <StatusPill status={r.status === '已完成' ? '已完成' : r.status} />
                </div>
              </button>
              {openStep === r.stepId && (
                <div style={{ marginTop: 12 }}>
                  <div className="grid2">
                    <div>
                      <b>输入</b>
                      {r.inputs.map((i) => <div key={i.label} className="detail-line"><span>{i.label}</span><b>{i.value}</b></div>)}
                    </div>
                    <div>
                      <b>输出</b>
                      {r.outputs.length === 0 && <div className="muted">尚未产出</div>}
                      {r.outputs.map((i) => <div key={i.label} className="detail-line"><span>{i.label}</span><b>{i.value}</b></div>)}
                    </div>
                  </div>
                  {r.status !== '已完成' && (
                    <div className="empty-run">
                      <div style={{ fontSize: 28 }}>📦</div>
                      已调度，工站还没有回报
                    </div>
                  )}
                  <div className="row-between" style={{ marginTop: 12 }}>
                    <span className="muted">工站任务 {r.stationTaskId}</span>
                    <span>
                      <Link to={`/console/${r.stationId}/tasks`}>查看原始数据</Link>
                      {' · '}
                      <Link to={`/console/${r.stationId}/tasks`}>到工站查看</Link>
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <aside className="panel note-box">
          <div className="row-between"><b>实验记录</b><span className="muted">共 {exp.notes.length} 条</span></div>
          <textarea className="field" style={{ marginTop: 10 }} placeholder="记录观察、判断或过程说明，例如某一步的结果和现象" value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="note-actions">
            <div className="row">
              <button className="btn">附件</button>
              <select className="field" style={{ flex: 1 }} value={linkTask} onChange={(e) => setLinkTask(e.target.value)}>
                <option value="">不关联任务</option>
                {exp.tasks.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <button className="btn primary" onClick={() => {
              if (!note.trim()) return
              patch({
                ...exp,
                notes: [{ id: uid('note'), author: state.session || '', time: nowText().slice(0, 16), content: note.trim(), taskId: linkTask }, ...exp.notes],
              })
              setNote('')
            }}>保存记录</button>
          </div>
          {exp.notes.length === 0 && <p className="muted">还没有实验记录。</p>}
          {exp.notes.map((n) => (
            <div className="note-item" key={n.id}>
              <div className="muted">{n.author}　{n.time}</div>
              <div>{n.content}</div>
            </div>
          ))}
        </aside>
      </div>

      {cancelOpen && (
        <Modal title="取消实验" onClose={() => setCancelOpen(false)}>
          <label className="lbl"><span className="req">*</span>取消原因</label>
          <textarea className="field" style={{ width: '100%', minHeight: 80 }} value={reason} onChange={(e) => setReason(e.target.value)} />
          <div className="hint">已被工站领取的步骤会继续完成，取消只阻止尚未被领取的步骤。</div>
          <div className="modal-actions">
            <button className="btn" onClick={() => setCancelOpen(false)}>返回</button>
            <button className="btn primary" disabled={!reason.trim()} onClick={() => {
              patch({ ...exp, status: '取消', cancelReason: reason.trim(), updatedAt: nowText() })
              setCancelOpen(false)
            }}>确认取消</button>
          </div>
        </Modal>
      )}
    </div>
  )
}

import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { IconCopy, IconEdit, IconEye, IconHistory, IconPlus, IconSearch, IconSplit, IconTrash } from '../icons'
import { nowText, uid, useStore } from '../store'
import { Modal } from '../ui'
import type { Material, Reagent, ReagentStock } from '../types'

export function StationSimplePage({ title, text }: { title: string; text: string }) {
  return (
    <div className="page">
      <div className="page-head"><h1>{title}</h1></div>
      <div className="panel"><p className="muted">{text}</p></div>
    </div>
  )
}

export function MaterialsPage() {
  const { state, setState } = useStore()
  const [view, setView] = useState<'2d' | '3d'>('2d')
  const [selected, setSelected] = useState<{ kind: 'rack' | 'site'; id: string } | null>({ kind: 'rack', id: 'rack-1' })
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const rack = state.stacks[0]
  const occupied = state.materials.filter((m) => m.stackId === rack?.id && m.site)
  const hits = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return [] as Material[]
    return state.materials.filter((m) => m.name.toLowerCase().includes(q) || m.barcode.toLowerCase().includes(q))
  }, [query, state.materials])

  const siteMaterial = (site: string) => state.materials.find((m) => m.stackId === rack.id && m.site === site)

  return (
    <div className="station-main">
      <section className="deck">
        <div className="deck-bar">
          <div className="seg">
            <button className={view === '3d' ? 'on' : ''} onClick={() => setView('3d')}>3D 视图</button>
            <button className={view === '2d' ? 'on' : ''} onClick={() => setView('2d')}>2D 库位图</button>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="icon-btn">+</button>
            <button className="icon-btn">−</button>
            <button className="icon-btn">⤢</button>
          </div>
        </div>
        <div className="legend">
          <span><i style={{ background: '#3f49d5' }} />设备 / 台面分组</span>
          <span><i style={{ background: '#8d96ef' }} />已占用库位</span>
          <span><i style={{ background: '#d5dbe8' }} />空库位</span>
          {hits.length > 0 && <span><i style={{ background: '#3f49d5' }} />搜索匹配</span>}
        </div>
        <div className="canvas-2d" onClick={() => setSelected(null)}>
          {view === '3d' ? <div className="empty-run">3D 视图用于观察台面布局，物料操作请切回 2D 库位图。</div> : rack && (
            <div className={`rack ${hits.some((h) => h.stackId === rack.id) ? 'hit' : ''}`} onClick={(e) => { e.stopPropagation(); setSelected({ kind: 'rack', id: rack.id }) }}>
              <header>
                <b>{rack.name}</b>
                <span className="muted">资源台面 · {occupied.length} 个物料 · {rack.sites.length} 个库位</span>
              </header>
              <div className="sites">
                <div className="row-between"><span>配液样品…</span><span className="muted">{occupied.length}/{rack.sites.length}</span></div>
                <div className="site-grid">
                  {rack.sites.map((site) => {
                    const mat = siteMaterial(site.id)
                    const hit = hits.some((h) => h.site === site.id)
                    return (
                      <button
                        key={site.id}
                        className={`site ${mat ? 'occ' : ''} ${selected?.kind === 'site' && selected.id === site.id ? 'sel' : ''} ${hit ? 'hit' : ''}`}
                        onClick={(e) => { e.stopPropagation(); setSelected({ kind: 'site', id: site.id }) }}
                      >
                        {site.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
          <div className="hint" style={{ position: 'absolute', left: 16, bottom: 12, background: '#fff', padding: '6px 10px', borderRadius: 8 }}>
            拖动画布，双指缩放。点击节点、库位或物料查看详情，点击空白处取消选中
          </div>
        </div>
      </section>
      <aside className="inspector">
        <div className="row-between">
          <div className="muted">{selected?.kind === 'site' ? '设备与物料 / 配液样品暂存架' : '设备与物料'}</div>
          <button className="btn primary" onClick={() => setCreating(true)}>+ 新增物料</button>
        </div>
        <div style={{ margin: '12px 0' }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 8, top: 8, color: '#8b93a7' }}><IconSearch /></span>
            <input className="search" style={{ width: '100%', paddingLeft: 32 }} placeholder="名称或条码" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <button className="btn linkish" style={{ marginTop: 8 }}>出入站记录</button>
        </div>

        {!selected && (
          <div>
            <div className="tabs"><button className="on">物料 {state.materials.length}</button><button>设备 0</button></div>
            <div style={{ marginTop: 12 }}>
              <b>{rack?.name}</b> <span className="pill green">在库</span>
              {state.materials.map((m) => <div key={m.id} className="detail-line"><span>{m.name}</span><span className="muted">在库</span></div>)}
            </div>
          </div>
        )}

        {selected?.kind === 'rack' && rack && (
          <div>
            <h2>{rack.name}</h2>
            <div className="muted">仓库 · {rack.template} · {rack.barcode}</div>
            <div className="detail-line"><span>库存状态</span><b>在库</b></div>
            <div className="detail-line"><span>物料类型</span><b>仓库</b></div>
            <div className="detail-line"><span>资源模板</span><b>{rack.template}</b></div>
            <div className="detail-line"><span>所在容器</span><b>最上层</b></div>
            <div className="detail-line"><span>库位数量</span><b>{rack.sites.length}</b></div>
            <div className="detail-line"><span>条码</span><b>{rack.barcode} <IconCopy /></b></div>
            <h4>库位</h4>
            {rack.sites.map((site) => (
              <button key={site.id} className="detail-line" style={{ width: '100%', border: 0, background: 'transparent' }} onClick={() => setSelected({ kind: 'site', id: site.id })}>
                <span>{site.label}</span>
                <span style={{ color: siteMaterial(site.id) ? '#3f49d5' : '#8b93a7' }}>{siteMaterial(site.id) ? '占用' : '空闲'}</span>
              </button>
            ))}
            <div className="detail-line"><span>中心登记</span><span className="muted">未登记</span></div>
            <button className="btn primary" style={{ marginTop: 12 }}>出站前登记</button>
            <p className="hint">只有要运出本站的容器才需要登记。条码用本站记录，点一下即可。</p>
          </div>
        )}

        {selected?.kind === 'site' && (
          <SiteDetail site={selected.id} material={siteMaterial(selected.id)} onUnload={() => {
            const mat = siteMaterial(selected.id)
            if (!mat) return
            setState((s) => ({ ...s, materials: s.materials.map((m) => m.id === mat.id ? { ...m, site: '', stackId: '' } : m) }))
          }} />
        )}
      </aside>
      {creating && <CreateMaterialModal onClose={() => setCreating(false)} />}
    </div>
  )
}

function SiteDetail({ site, material, onUnload }: { site: string; material?: Material; onUnload: () => void }) {
  return (
    <div>
      <h2>{site}</h2>
      <div className="muted">库位 · site-{site.toLowerCase()}</div>
      <div style={{ margin: '8px 0' }}><span className="pill blue">{material ? '已占用' : '空闲'}</span></div>
      <div className="detail-line"><span>所属节点</span><b style={{ color: '#3f49d5' }}>配液样品暂存架 ›</b></div>
      <div className="detail-line"><span>允许资源</span><b>1 种</b></div>
      <div className="detail-line"><span>当前物料</span><b style={{ color: '#3f49d5' }}>{material ? `${material.name} ›` : '—'}</b></div>
      {material && <button className="btn" style={{ marginTop: 12 }} onClick={onUnload}>下料</button>}
    </div>
  )
}

function CreateMaterialModal({ onClose }: { onClose: () => void }) {
  const { state, setState } = useStore()
  const rack = state.stacks[0]
  const free = rack.sites.filter((s) => !state.materials.some((m) => m.stackId === rack.id && m.site === s.id))
  const [name, setName] = useState('配液样品 03')
  const [barcode, setBarcode] = useState('PR-20261119-03')
  const [type, setType] = useState('20 mL 样品瓶')
  const [site, setSite] = useState(free[0]?.id || '')
  const [reg, setReg] = useState(false)
  const [error, setError] = useState('')

  return (
    <Modal title="新增物料" onClose={onClose}>
      <label className="lbl"><span className="req">*</span>名称</label>
      <input className="field" style={{ width: '100%' }} value={name} onChange={(e) => setName(e.target.value)} />
      <div style={{ height: 10 }} />
      <label className="lbl"><span className="req">*</span>条码</label>
      <div style={{ display: 'flex', gap: 8 }}>
        <input className="field" style={{ flex: 1 }} value={barcode} onChange={(e) => setBarcode(e.target.value)} />
        <button className="btn" onClick={() => setBarcode(`PR-${Date.now().toString().slice(-8)}`)}>重新生成</button>
      </div>
      <div className="hint">已自动生成，也可填写实物标签上的条码。不同容器请使用不同条码。</div>
      <label className="lbl"><span className="req">*</span>类型</label>
      <select className="field" style={{ width: '100%' }} value={type} onChange={(e) => setType(e.target.value)}><option>20 mL 样品瓶</option></select>
      <div style={{ height: 10 }} />
      <label className="lbl"><span className="req">*</span>堆栈</label>
      <select className="field" style={{ width: '100%' }} value={rack.id} disabled><option>{rack.name}</option></select>
      <div style={{ height: 10 }} />
      <label className="lbl"><span className="req">*</span>库位</label>
      <select className="field" style={{ width: '100%' }} value={site} onChange={(e) => setSite(e.target.value)}>
        {free.map((s) => <option key={s.id}>{s.id}</option>)}
      </select>
      <div className="hint">只列出空库位；已被占用或状态未知的库位不会出现。</div>
      <label style={{ display: 'flex', gap: 8, marginTop: 12 }}><input type="checkbox" checked={reg} onChange={(e) => setReg(e.target.checked)} /> 创建后登记到中心</label>
      <div className="hint">只运出本站的样品需要勾选。</div>
      {error && <div className="err">{error}</div>}
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>返回</button>
        <button className="btn primary" onClick={() => {
          if (!name.trim() || !barcode.trim() || !site) { setError('请填写必填项'); return }
          if (state.materials.some((m) => m.stackId === rack.id && m.site === site)) { setError('目标库位已被占用'); return }
          setState((s) => ({ ...s, materials: [...s.materials, { id: uid('mat'), name: name.trim(), barcode: barcode.trim(), type, stackId: rack.id, site, registered: reg }] }))
          onClose()
        }}>新增物料</button>
      </div>
    </Modal>
  )
}

export function ReagentsPage() {
  const { state, setState } = useStore()
  const [tab, setTab] = useState<'stock' | 'catalog'>('stock')
  const [q, setQ] = useState('')
  const [modal, setModal] = useState<'catalog' | 'stock' | 'import' | 'aliquot' | 'history' | null>(null)
  const [activeStock, setActiveStock] = useState<string>('')

  const catalog = state.reagents.filter((r) => !q || r.name.includes(q) || r.cas.includes(q))
  const stocks = state.stocks.filter((s) => !q || s.name.includes(q) || s.container.includes(q) || state.reagents.find((r) => r.id === s.reagentId)?.cas.includes(q))

  return (
    <div className="reagent-page">
      <div className="reagent-card">
        <div className="page-head" style={{ padding: '12px 16px 0' }}>
          <h1>试剂</h1>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" onClick={() => setModal('import')}>批量导入</button>
            <button className="btn" onClick={() => setModal('catalog')}>+ 新增试剂</button>
            <button className="btn primary" onClick={() => setModal('stock')}>录入库存</button>
          </div>
        </div>
        <div className="row-between" style={{ padding: '0 8px' }}>
          <div className="tabs">
            <button className={tab === 'stock' ? 'on' : ''} onClick={() => setTab('stock')}>库存 {state.stocks.length}</button>
            <button className={tab === 'catalog' ? 'on' : ''} onClick={() => setTab('catalog')}>目录 {state.reagents.length}</button>
          </div>
          <input className="search" placeholder={tab === 'stock' ? '搜索库存、容器或 CAS' : '搜索名称或 CAS 号'} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {tab === 'catalog' ? (
          <table className="data">
            <thead><tr><th>试剂名称</th><th>CAS 号</th><th>物态</th><th>分子式</th><th>SMILES</th><th>分子量</th><th>操作</th></tr></thead>
            <tbody>
              {catalog.map((r) => (
                <tr key={r.id}>
                  <td><b>{r.name}</b><div className="muted">{r.englishName} / {r.formula}</div></td>
                  <td>{r.cas}</td>
                  <td><span className="pill blue">{r.state}</span></td>
                  <td>{r.formula}</td>
                  <td>{r.smiles}</td>
                  <td>{r.mw} g/mol</td>
                  <td className="ops">
                    <button title="查看"><IconEye /></button>
                    <button title="录入库存" onClick={() => setModal('stock')}><IconPlus /></button>
                    <button title="编辑"><IconEdit /></button>
                    <button title="删除" onClick={() => {
                      if (state.stocks.some((s) => s.reagentId === r.id)) { alert('仍有库存的目录项不能删除'); return }
                      setState((s) => ({ ...s, reagents: s.reagents.filter((x) => x.id !== r.id) }))
                    }}><IconTrash /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="data">
            <thead><tr><th>库存名称</th><th>化学身份</th><th>余量</th><th>物性</th><th>装料上限</th><th>更新时间</th><th>操作</th></tr></thead>
            <tbody>
              {stocks.map((s) => {
                const r = state.reagents.find((x) => x.id === s.reagentId)
                return (
                  <tr key={s.id}>
                    <td><b>{s.name}</b><div className="muted">{s.container}</div></td>
                    <td>{r?.cas}<div className="muted">{r?.formula}</div></td>
                    <td>{s.amount} {s.unit}<div><span className="pill green">可用</span></div></td>
                    <td>{s.state}<div className="muted">{s.density} g/mL</div></td>
                    <td>{s.capacity} {s.unit}</td>
                    <td>{s.updatedAt}<div className="muted">版本 {s.version} · 物料 {s.materialCount}</div></td>
                    <td className="ops">
                      <button title="历史" onClick={() => { setActiveStock(s.id); setModal('history') }}><IconHistory /></button>
                      <button title="分装" onClick={() => { setActiveStock(s.id); setModal('aliquot') }}><IconSplit /></button>
                      <button title="编辑"><IconEdit /></button>
                      <button title="删除" onClick={() => setState((st) => ({ ...st, stocks: st.stocks.filter((x) => x.id !== s.id) }))}><IconTrash /></button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
        <div className="pager">1-1 / 共 {tab === 'stock' ? stocks.length : catalog.length} 条 <button className="btn">‹</button><button className="btn primary">1</button><button className="btn">›</button></div>
      </div>
      {modal === 'catalog' && <CatalogModal onClose={() => setModal(null)} />}
      {modal === 'stock' && <StockModal onClose={() => setModal(null)} />}
      {modal === 'import' && <ImportModal onClose={() => setModal(null)} />}
      {modal === 'aliquot' && <AliquotModal stockId={activeStock} onClose={() => setModal(null)} />}
      {modal === 'history' && <HistoryModal stock={state.stocks.find((s) => s.id === activeStock)} onClose={() => setModal(null)} />}
    </div>
  )
}

function CatalogModal({ onClose }: { onClose: () => void }) {
  const { setState } = useStore()
  const [cas, setCas] = useState('64-17-5')
  const [form, setForm] = useState<Reagent>({ id: '', name: '乙醇', englishName: 'ethanol', aliases: '', cas: '64-17-5', state: '液体', formula: 'C2H6O', smiles: 'CCO', mw: '46.07', density: '0.789', description: '' })
  const [adv, setAdv] = useState(false)
  const set = (k: keyof Reagent, v: string) => setForm((f) => ({ ...f, [k]: v }))
  return (
    <Modal title="新增试剂目录" onClose={onClose} wide>
      <label className="lbl">CAS 号</label>
      <div style={{ display: 'flex', gap: 8 }}>
        <input className="field" style={{ flex: 1 }} value={cas} onChange={(e) => setCas(e.target.value)} />
        <button className="btn" onClick={() => {
          if (cas.trim() === '64-17-5') setForm((f) => ({ ...f, cas, name: '乙醇', englishName: 'ethanol', formula: 'C2H6O', smiles: 'CCO', mw: '46.07', density: '0.789', state: '液体' }))
        }}>查询并预填</button>
      </div>
      <div className="hint">查到后下面的字段会自动填上，可以再改。</div>
      <div className="grid2">
        <div><label className="lbl"><span className="req">*</span>名称</label><input className="field" style={{ width: '100%' }} value={form.name} onChange={(e) => set('name', e.target.value)} /></div>
        <div><label className="lbl">英文名</label><input className="field" style={{ width: '100%' }} value={form.englishName} onChange={(e) => set('englishName', e.target.value)} /></div>
      </div>
      <label className="lbl">别名</label>
      <input className="field" style={{ width: '100%' }} placeholder="逗号或空格分隔" value={form.aliases} onChange={(e) => set('aliases', e.target.value)} />
      <div className="grid2" style={{ marginTop: 10 }}>
        <div><label className="lbl"><span className="req">*</span>物态</label><select className="field" style={{ width: '100%' }} value={form.state} onChange={(e) => set('state', e.target.value)}><option>液体</option><option>固体</option><option>气体</option></select></div>
        <div><label className="lbl">分子式</label><input className="field" style={{ width: '100%' }} value={form.formula} onChange={(e) => set('formula', e.target.value)} /></div>
        <div><label className="lbl">分子量 (g/mol)</label><input className="field" style={{ width: '100%' }} value={form.mw} onChange={(e) => set('mw', e.target.value)} /></div>
        <div><label className="lbl">密度 (g/mL)</label><input className="field" style={{ width: '100%' }} value={form.density} onChange={(e) => set('density', e.target.value)} /></div>
      </div>
      <button className="btn linkish" style={{ marginTop: 10 }} onClick={() => setAdv((v) => !v)}>▸ 高级（SMILES、InChIKey、描述）</button>
      {adv && <textarea className="field" style={{ width: '100%', marginTop: 8 }} placeholder="SMILES" value={form.smiles} onChange={(e) => set('smiles', e.target.value)} />}
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>返回</button>
        <button className="btn primary" onClick={() => {
          if (!form.name.trim()) return
          setState((s) => ({ ...s, reagents: [...s.reagents, { ...form, id: uid('rg'), cas }] }))
          onClose()
        }}>保存</button>
      </div>
    </Modal>
  )
}

function StockModal({ onClose }: { onClose: () => void }) {
  const { state, setState } = useStore()
  const empty = state.materials.find((m) => m.name.includes('空样品瓶'))
  const [reagentId, setReagentId] = useState(state.reagents[0]?.id || '')
  const [amount, setAmount] = useState('10')
  const [cap, setCap] = useState('20')
  const reagent = state.reagents.find((r) => r.id === reagentId)
  return (
    <Modal title="录入试剂库存" onClose={onClose} wide>
      <label className="lbl"><span className="req">*</span>试剂</label>
      <select className="field" style={{ width: '100%' }} value={reagentId} onChange={(e) => setReagentId(e.target.value)}>
        {state.reagents.map((r) => <option key={r.id} value={r.id}>{r.name} / {r.cas}</option>)}
      </select>
      <div style={{ height: 10 }} />
      <label className="lbl"><span className="req">*</span>装在哪个容器</label>
      <select className="field" style={{ width: '100%' }} defaultValue={empty?.id}>
        {state.materials.filter((m) => m.name.includes('空')).map((m) => <option key={m.id} value={m.id}>{m.name} / {m.barcode}</option>)}
      </select>
      <div className="grid2" style={{ marginTop: 10 }}>
        <div><label className="lbl"><span className="req">*</span>库存量</label><div style={{ display: 'flex', gap: 6 }}><input className="field" value={amount} onChange={(e) => setAmount(e.target.value)} /><span className="field">mL</span></div></div>
        <div><label className="lbl"><span className="req">*</span>容器装料上限</label><div style={{ display: 'flex', gap: 6 }}><input className="field" value={cap} onChange={(e) => setCap(e.target.value)} /><span className="field">mL</span></div></div>
      </div>
      <div className="grid2" style={{ marginTop: 10 }}>
        <div><label className="lbl">浓度</label><input className="field" style={{ width: '100%' }} placeholder="单位" /></div>
        <div><label className="lbl">物态</label><select className="field" style={{ width: '100%' }} defaultValue={reagent?.state}><option>液体</option></select><div className="hint">已按目录里的试剂预填，可改</div></div>
      </div>
      <label className="lbl">密度 (g/mL)</label>
      <input className="field" style={{ width: '100%' }} defaultValue={reagent?.density} />
      <div className="hint">已按目录里的试剂预填，可改</div>
      <div className="hint" style={{ marginTop: 8 }}>▸ 补充信息（来源、观测时间、说明）</div>
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>返回</button>
        <button className="btn primary" onClick={() => {
          if (!reagent) return
          const stock: ReagentStock = {
            id: uid('stock'), reagentId: reagent.id, name: reagent.name, container: empty?.name || '容器', containerBarcode: empty?.barcode || '',
            amount: Number(amount), unit: 'mL', capacity: Number(cap), state: reagent.state, density: reagent.density, available: true,
            updatedAt: nowText(), version: 1, materialCount: 1, history: [{ time: nowText(), text: `录入库存 ${amount} mL` }],
          }
          setState((s) => ({ ...s, stocks: [...s.stocks, stock] }))
          onClose()
        }}>保存</button>
      </div>
    </Modal>
  )
}

function ImportModal({ onClose }: { onClose: () => void }) {
  const [all, setAll] = useState(true)
  const [result, setResult] = useState('')
  return (
    <Modal title="导入试剂目录" onClose={onClose}>
      <label className="btn" style={{ display: 'inline-block' }}>
        选择 JSON / CSV / TSV / XLSX 文件
        <input type="file" hidden onChange={() => setResult('')} />
      </label>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14 }}>
        <button className={`switch ${all ? 'on' : ''}`} onClick={() => setAll((v) => !v)} aria-label="全部成功才导入"><i /></button>
        全部成功才导入
      </div>
      {result && <p className="hint">{result}</p>}
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>关闭</button>
        <button className="btn primary" onClick={() => setResult(all ? '未选择文件，或文件校验未全部通过，整批未写入。' : '已跳过错误行。示例环境未解析到新行。')}>开始导入</button>
      </div>
    </Modal>
  )
}

function AliquotModal({ stockId, onClose }: { stockId: string; onClose: () => void }) {
  const { state, setState } = useStore()
  const stock = state.stocks.find((s) => s.id === stockId)
  const targets = state.materials.filter((m) => m.name.includes('空'))
  const [amount, setAmount] = useState('10')
  const [cap, setCap] = useState('20')
  const [target, setTarget] = useState(targets[0]?.id || '')
  const [reason, setReason] = useState('配液实验备料')
  if (!stock) return null
  return (
    <Modal title={`试剂分装 · ${stock.name}`} onClose={onClose} wide>
      <div className="banner">源瓶余量 {stock.amount} {stock.unit}</div>
      <div className="section-title">分装</div>
      <div className="grid2">
        <div><label className="lbl"><span className="req">*</span>分装单位</label><select className="field" style={{ width: '100%' }}><option>mL</option></select></div>
        <div><label className="lbl">原因</label><input className="field" style={{ width: '100%' }} value={reason} onChange={(e) => setReason(e.target.value)} /></div>
      </div>
      <div className="section-title">目标容器</div>
      <label className="lbl"><span className="req">*</span>装料上限</label>
      <div style={{ display: 'flex', gap: 6, maxWidth: 220 }}><input className="field" value={cap} onChange={(e) => setCap(e.target.value)} /><span className="field">mL</span></div>
      <div className="grid2" style={{ marginTop: 10 }}>
        <div><label className="lbl"><span className="req">*</span>目标容器</label>
          <select className="field" style={{ width: '100%' }} value={target} onChange={(e) => setTarget(e.target.value)}>
            {targets.map((m) => <option key={m.id} value={m.id}>{m.name} / {m.barcode}</option>)}
          </select>
        </div>
        <div><label className="lbl"><span className="req">*</span>分装量</label><div style={{ display: 'flex', gap: 6 }}><input className="field" value={amount} onChange={(e) => setAmount(e.target.value)} /><span className="field">mL</span><button className="btn linkish">移除</button></div></div>
      </div>
      <button className="btn" style={{ marginTop: 10 }}>新增目标容器</button>
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>返回</button>
        <button className="btn primary" onClick={() => {
          const n = Number(amount)
          if (!target || n <= 0 || n > stock.amount) { alert('分装量不合法或超过源瓶余量'); return }
          const mat = state.materials.find((m) => m.id === target)
          setState((s) => ({
            ...s,
            stocks: s.stocks.map((x) => x.id === stock.id ? { ...x, amount: x.amount - n, version: x.version + 1, history: [{ time: nowText(), text: `分装 ${n} mL 至 ${mat?.name}，原因：${reason}` }, ...x.history] } : x).concat([{
              id: uid('stock'), reagentId: stock.reagentId, name: stock.name, container: mat?.name || '', containerBarcode: mat?.barcode || '',
              amount: n, unit: 'mL', capacity: Number(cap), state: stock.state, density: stock.density, available: true, updatedAt: nowText(), version: 1, materialCount: 1,
              history: [{ time: nowText(), text: `由 ${stock.container} 分装得到 ${n} mL` }],
            }]),
          }))
          onClose()
        }}>执行分装</button>
      </div>
    </Modal>
  )
}

function HistoryModal({ stock, onClose }: { stock?: ReagentStock; onClose: () => void }) {
  if (!stock) return null
  return (
    <Modal title={`${stock.name} · 历史`} onClose={onClose}>
      <p>当前余量 {stock.amount} {stock.unit}</p>
      {stock.history.map((h) => <div key={h.time + h.text} className="detail-line"><span>{h.time}</span><b>{h.text}</b></div>)}
      <div className="modal-actions"><button className="btn" onClick={onClose}>关闭</button></div>
    </Modal>
  )
}

export function ConsoleEntry() {
  const { stationId } = useParams()
  return <StationSimplePage title="工站总览" text={`当前工站 ${stationId}。设备、物料、库位和任务在本操作台执行；实验中心只查看任务状态。`} />
}

import type { AppState, StepInput, WorkflowStep } from './types'

const mixInputs = (): StepInput[] => [
  { key: 'reagent_a_g', label: '试剂 A 投料量', type: 'number', required: true, source: 'experiment', fixedValue: '', useDefault: true, defaultValue: '8', previousOutput: '' },
  { key: 'reagent_b_g', label: '试剂 B 投料量', type: 'number', required: true, source: 'experiment', fixedValue: '', useDefault: true, defaultValue: '11.6', previousOutput: '' },
  { key: 'reagent_c_g', label: '试剂 C 投料量', type: 'number', required: true, source: 'experiment', fixedValue: '', useDefault: true, defaultValue: '0.4', previousOutput: '' },
  { key: 'sample_id', label: '样品编号', type: 'string', required: true, source: 'experiment', fixedValue: '', useDefault: false, defaultValue: '', previousOutput: '' },
  { key: 'stir_minutes', label: '搅拌时间', type: 'number', required: true, source: 'experiment', fixedValue: '', useDefault: true, defaultValue: '10', previousOutput: '' },
  { key: 'temperature_c', label: '温度', type: 'number', required: true, source: 'experiment', fixedValue: '', useDefault: true, defaultValue: '23', previousOutput: '' },
]

const viscInputs = (): StepInput[] => [
  { key: 'sample_id', label: '样品编号', type: 'string', required: true, source: 'previous', fixedValue: '', useDefault: false, defaultValue: '', previousOutput: 'sample_id' },
  { key: 'repeat', label: '测量次数', type: 'number', required: true, source: 'fixed', fixedValue: '3', useDefault: false, defaultValue: '3', previousOutput: '' },
]

function step(partial: Omit<WorkflowStep, 'inputs'> & { inputs?: StepInput[] }): WorkflowStep {
  return { inputs: partial.operationId === 'op-mix' ? mixInputs() : viscInputs(), ...partial }
}

export const seed: AppState = {
  users: [
    { username: '实验管理员', password: '12345678', role: '管理员', status: '启用' },
    { username: '研究员李明', password: '12345678', role: '普通用户', status: '启用' },
    { username: '研究员陈佳', password: '12345678', role: '普通用户', status: '启用' },
  ],
  session: null,
  projects: [
    { id: 'proj-1', name: '光刻胶工艺优化', description: '比较不同配液条件下的样品黏度' },
  ],
  stations: [
    { id: 'st-mix', name: '配液工站', status: '在线', subtitle: '在线，有运行中任务', consoleLinked: false, runningTasks: 1 },
    { id: 'st-visc', name: '黏度检测工站', status: '在线', subtitle: '在线，等待任务', consoleLinked: false, runningTasks: 0 },
  ],
  operations: [
    { id: 'op-mix', stationId: 'st-mix', name: '定量投料与恒温搅拌', published: true },
    { id: 'op-visc', stationId: 'st-visc', name: '样品黏度复测', published: true },
    { id: 'op-visc-check', stationId: 'st-visc', name: '黏度检测工站·样品黏度复测', published: true },
  ],
  devices: [
    { id: 'dev-1', stationId: 'st-mix', name: '配液机械臂', actions: 4, status: '运行中', currentAction: '恒温搅拌' },
    { id: 'dev-2', stationId: 'st-mix', name: '电子天平', actions: 2, status: '空闲', currentAction: '—' },
    { id: 'dev-3', stationId: 'st-mix', name: '磁力搅拌器', actions: 2, status: '运行中', currentAction: '搅拌' },
    { id: 'dev-4', stationId: 'st-visc', name: '黏度计', actions: 3, status: '空闲', currentAction: '—' },
  ],
  workflows: [
    {
      id: 'wf-demo',
      name: '光刻胶配液与黏度检测 · 使用示例',
      status: '草稿',
      updatedAt: '2026-11-13 09:10:00',
      edges: [{ from: 'step-1', to: 'step-2' }],
      handoff: {
        fromStepId: 'step-1',
        toStationId: 'st-visc',
        material: 'sample',
        targetMaterial: '配液样品瓶',
        method: '人工交接',
      },
      steps: [
        step({ id: 'step-1', stationId: 'st-mix', operationId: 'op-mix', name: '定量投料与恒温搅拌', x: 120, y: 260 }),
        step({ id: 'step-2', stationId: 'st-visc', operationId: 'op-visc', name: '样品黏度复测', x: 460, y: 260 }),
      ],
    },
    {
      id: 'wf-pub',
      name: '光刻胶配液与黏度检测',
      status: '已发布',
      updatedAt: '2026-11-12 18:20:00',
      edges: [{ from: 'p-step-1', to: 'p-step-2' }],
      handoff: {
        fromStepId: 'p-step-1',
        toStationId: 'st-visc',
        material: 'sample',
        targetMaterial: '配液样品瓶',
        method: '人工交接',
      },
      steps: [
        step({ id: 'p-step-1', stationId: 'st-mix', operationId: 'op-mix', name: '定量投料与恒温搅拌', x: 180, y: 220 }),
        step({ id: 'p-step-2', stationId: 'st-visc', operationId: 'op-visc', name: '样品黏度复测', x: 520, y: 220 }),
      ],
    },
  ],
  experiments: [
    {
      id: 'exp-draft',
      name: '光刻胶配液与黏度复测 · 示例批次',
      projectId: 'proj-1',
      purpose: '验证 23 ℃、搅拌 10 分钟条件下的配液黏度',
      workflowId: 'wf-pub',
      status: '草稿',
      updatedAt: '2026-11-13 09:24:00',
      createdBy: '实验管理员',
      wizardStep: 2,
      preflightAt: '',
      cancelReason: '',
      handoff: null,
      notes: [],
      results: [],
      runs: [],
      tasks: [
        {
          id: 'task-draft-1',
          name: '样品 PR-20261113-01',
          note: '23 ℃，搅拌 10 分钟，黏度重复测量 3 次',
          inputs: {
            sample_id: 'PR-20261113-01',
            stir_minutes: '10',
            temperature_c: '23',
            reagent_a_g: '8',
            reagent_b_g: '11.6',
            reagent_c_g: '0.4',
          },
        },
      ],
    },
    {
      id: 'exp-run',
      name: '光刻胶配液与黏度检测 · 第一批',
      projectId: 'proj-1',
      purpose: '首批样品配液并复测黏度',
      workflowId: 'wf-pub',
      status: '运行',
      updatedAt: '2026-11-13 10:38:00',
      createdBy: '实验管理员',
      wizardStep: 4,
      preflightAt: '15:12:41',
      cancelReason: '',
      handoff: {
        from: '配液工站',
        to: '黏度检测工站',
        sample: '样品 PR-20261113-01',
        status: '等待领搬运',
        received: 0,
        total: 1,
      },
      notes: [
        {
          id: 'note-1',
          author: '实验管理员',
          time: '2026-10-26 08:00',
          content: '配液样品外观均匀，未见明显气泡。记录温度 23 ℃。待黏度复测。',
          taskId: 'task-run-1',
        },
      ],
      results: [],
      tasks: [
        {
          id: 'task-run-1',
          name: '样品 PR-20261113-01',
          note: '23 ℃，搅拌 10 分钟，黏度重复测量 3 次',
          inputs: {
            sample_id: 'PR-20261113-01',
            stir_minutes: '10',
            temperature_c: '23',
            reagent_a_g: '8',
            reagent_b_g: '11.6',
            reagent_c_g: '0.4',
          },
        },
      ],
      runs: [
        {
          stepId: 'p-step-1',
          name: '定量投料与恒温搅拌',
          stationId: 'st-mix',
          stationName: '配液工站',
          index: 1,
          status: '已完成',
          stationTaskId: 'local1',
          duration: '6 分 12 秒',
          inputs: [
            { label: '样品编号', value: 'PR-20261113-01' },
            { label: '温度 ℃', value: '23' },
            { label: '重复测量次数', value: '3' },
          ],
          outputs: [
            { label: '样品编号', value: 'PR-20261113-01' },
            { label: '配液总量 g', value: '20' },
            { label: '出站位置', value: '样品暂存架 / A01' },
          ],
        },
        {
          stepId: 'p-step-2',
          name: '样品黏度复测',
          stationId: 'st-visc',
          stationName: '黏度检测工站',
          index: 2,
          status: '等待',
          stationTaskId: 'local2',
          duration: '',
          inputs: [
            { label: '样品编号', value: 'PR-20261113-01' },
            { label: '温度 ℃', value: '23' },
            { label: '重复测量次数', value: '3' },
          ],
          outputs: [],
        },
      ],
    },
    {
      id: 'exp-done',
      name: '光刻胶配液与黏度检测 · 对照批',
      projectId: 'proj-1',
      purpose: '对照批次完成后查看输出',
      workflowId: 'wf-pub',
      status: '成功',
      updatedAt: '2026-11-13 10:35:00',
      createdBy: '实验管理员',
      wizardStep: 4,
      preflightAt: '15:12:41',
      cancelReason: '',
      handoff: null,
      notes: [
        {
          id: 'note-2',
          author: '实验管理员',
          time: '2026-11-13 10:36',
          content: '对照批黏度结果稳定，标准差 0.1 mPa·s。',
          taskId: 'task-done-1',
        },
      ],
      tasks: [
        {
          id: 'task-done-1',
          name: '样品 PR-20261113-01',
          note: '23 ℃，搅拌 10 分钟，黏度重复测量 3 次',
          inputs: {
            sample_id: 'PR-20261113-01',
            stir_minutes: '10',
            temperature_c: '23',
            reagent_a_g: '8',
            reagent_b_g: '11.6',
            reagent_c_g: '0.4',
          },
        },
      ],
      runs: [
        {
          stepId: 'p-step-1',
          name: '定量投料与恒温搅拌',
          stationId: 'st-mix',
          stationName: '配液工站',
          index: 1,
          status: '已完成',
          stationTaskId: 'local11',
          duration: '6 分 08 秒',
          inputs: [],
          outputs: [
            { label: '样品编号', value: 'PR-20261113-01' },
            { label: '配液总量 g', value: '20' },
            { label: '出站位置', value: '样品暂存架 / A01' },
          ],
        },
        {
          stepId: 'p-step-2',
          name: '样品黏度复测',
          stationId: 'st-visc',
          stationName: '黏度检测工站',
          index: 2,
          status: '已完成',
          stationTaskId: 'local12',
          duration: '4 分 20 秒',
          inputs: [],
          outputs: [
            { label: '样品编号', value: 'PR-20261113-01' },
            { label: '平均黏度 mPa·s', value: '12.1' },
            { label: '标准差 mPa·s', value: '0.1' },
            { label: '存放位置', value: '检测完成架 / B01' },
          ],
        },
      ],
      results: [
        {
          taskId: 'task-done-1',
          steps: [
            {
              name: '定量投料与恒温搅拌',
              stationName: '配液工站',
              outputs: [
                { label: '样品编号', value: 'PR-20261113-01' },
                { label: '配液总量 g', value: '20' },
                { label: '出站位置', value: '样品暂存架 / A01' },
              ],
            },
            {
              name: '样品黏度复测',
              stationName: '黏度检测工站',
              outputs: [
                { label: '样品编号', value: 'PR-20261113-01' },
                { label: '平均黏度 mPa·s', value: '12.1' },
                { label: '标准差 mPa·s', value: '0.1' },
                { label: '存放位置', value: '检测完成架 / B01' },
              ],
            },
          ],
        },
      ],
    },
  ],
  stacks: [
    {
      id: 'rack-1',
      name: '配液样品暂存架',
      template: 'sample_rack',
      barcode: 'RACK-01',
      sites: [
        { id: 'A01', label: 'A01' },
        { id: 'A02', label: 'A02' },
        { id: 'A03', label: 'A03' },
        { id: 'A04', label: 'A04' },
      ],
    },
  ],
  materials: [
    { id: 'mat-1', name: '配液样品 02', barcode: 'PR-20261112-02', type: '20 mL 样品瓶', stackId: 'rack-1', site: 'A01', registered: false },
    { id: 'mat-2', name: '空样品瓶 01', barcode: 'EMPTY-001', type: '20 mL 样品瓶', stackId: 'rack-1', site: 'A02', registered: false },
    { id: 'mat-3', name: '空样品瓶 02', barcode: 'EMPTY-002', type: '20 mL 样品瓶', stackId: 'rack-1', site: 'A03', registered: false },
  ],
  reagents: [
    {
      id: 'rg-1',
      name: '乙醇',
      englishName: 'ethanol',
      aliases: '',
      cas: '64-17-5',
      state: '液体',
      formula: 'C2H6O',
      smiles: 'CCO',
      mw: '46.07',
      density: '0.789',
      description: '',
    },
  ],
  stocks: [
    {
      id: 'stock-1',
      reagentId: 'rg-1',
      name: '乙醇',
      container: '试剂瓶',
      containerBarcode: 'REAGENT-001',
      amount: 500,
      unit: 'mL',
      capacity: 500,
      state: '液体',
      density: '0.789',
      available: true,
      updatedAt: '10月25日 08:00',
      version: 2,
      materialCount: 2,
      history: [
        { time: '10月25日 08:00', text: '录入库存 500 mL' },
        { time: '10月24日 16:20', text: '创建试剂目录 乙醇' },
      ],
    },
  ],
  todos: [
    {
      id: 'todo-1',
      kind: '物料交接',
      experimentId: 'exp-run',
      experimentName: '光刻胶配液与黏度检测 · 第一批',
      taskName: '样品 PR-20261113-01',
      stationName: '黏度检测工站',
    },
  ],
}

export function mixInputTemplate() {
  return mixInputs()
}

export function viscInputTemplate() {
  return viscInputs()
}

export type Role = '管理员' | '普通用户'
export type AccountStatus = '启用' | '停用'

export type User = {
  username: string
  password: string
  role: Role
  status: AccountStatus
}

export type Project = {
  id: string
  name: string
  description: string
}

export type WorkflowStatus = '草稿' | '已发布'

export type InputSource = 'unset' | 'fixed' | 'experiment' | 'previous'

export type StepInput = {
  key: string
  label: string
  type: 'string' | 'number'
  required: boolean
  source: InputSource
  fixedValue: string
  useDefault: boolean
  defaultValue: string
  previousOutput: string
}

export type WorkflowStep = {
  id: string
  stationId: string
  operationId: string
  name: string
  x: number
  y: number
  inputs: StepInput[]
}

export type Handoff = {
  fromStepId: string
  toStationId: string
  material: string
  targetMaterial: string
  method: '人工交接' | '设备搬运'
}

export type Workflow = {
  id: string
  name: string
  status: WorkflowStatus
  updatedAt: string
  steps: WorkflowStep[]
  handoff: Handoff | null
  edges: { from: string; to: string }[]
}

export type Station = {
  id: string
  name: string
  status: '在线' | '离线' | '未接入'
  subtitle: string
  consoleLinked: boolean
  runningTasks: number
}

export type Operation = {
  id: string
  stationId: string
  name: string
  published: boolean
}

export type Device = {
  id: string
  stationId: string
  name: string
  actions: number
  status: string
  currentAction: string
}

export type ExperimentStatus = '草稿' | '等待' | '运行' | '成功' | '失败' | '取消' | '取消中'

export type TaskInput = Record<string, string>

export type ExperimentTask = {
  id: string
  name: string
  note: string
  inputs: TaskInput
}

export type StepRunStatus = '未开始' | '排队中' | '运行中' | '等待' | '已完成' | '失败' | '已跳过'

export type StepRun = {
  stepId: string
  name: string
  stationId: string
  stationName: string
  index: number
  status: StepRunStatus
  stationTaskId: string
  inputs: { label: string; value: string }[]
  outputs: { label: string; value: string }[]
  duration: string
}

export type ExperimentNote = {
  id: string
  author: string
  time: string
  content: string
  taskId: string
}

export type Experiment = {
  id: string
  name: string
  projectId: string
  purpose: string
  workflowId: string
  status: ExperimentStatus
  updatedAt: string
  createdBy: string
  tasks: ExperimentTask[]
  wizardStep: number
  preflightAt: string
  cancelReason: string
  handoff: {
    from: string
    to: string
    sample: string
    status: '等待领搬运' | '搬运中' | '已签收'
    received: number
    total: number
  } | null
  runs: StepRun[]
  notes: ExperimentNote[]
  results: {
    taskId: string
    steps: { name: string; stationName: string; outputs: { label: string; value: string }[] }[]
  }[]
}

export type Material = {
  id: string
  name: string
  barcode: string
  type: string
  stackId: string
  site: string
  registered: boolean
}

export type Site = {
  id: string
  label: string
}

export type Stack = {
  id: string
  name: string
  template: string
  barcode: string
  sites: Site[]
}

export type Reagent = {
  id: string
  name: string
  englishName: string
  aliases: string
  cas: string
  state: string
  formula: string
  smiles: string
  mw: string
  density: string
  description: string
}

export type ReagentStock = {
  id: string
  reagentId: string
  name: string
  container: string
  containerBarcode: string
  amount: number
  unit: string
  capacity: number
  state: string
  density: string
  available: boolean
  updatedAt: string
  version: number
  materialCount: number
  history: { time: string; text: string }[]
}

export type TodoItem = {
  id: string
  kind: string
  experimentId: string
  experimentName: string
  taskName: string
  stationName: string
}

export type AppState = {
  users: User[]
  session: string | null
  projects: Project[]
  workflows: Workflow[]
  stations: Station[]
  operations: Operation[]
  devices: Device[]
  experiments: Experiment[]
  stacks: Stack[]
  materials: Material[]
  reagents: Reagent[]
  stocks: ReagentStock[]
  todos: TodoItem[]
}

import type { ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { CenterLayout } from './layouts/CenterLayout'
import { StationLayout } from './layouts/StationLayout'
import { LoginPage, RegisterPage } from './pages/AuthPages'
import { ExperimentsPage, OverviewPage, ProjectsPage, StationDetailPage, StationsPage, UsersPage, WorkflowsPage } from './pages/CenterPages'
import { ExperimentDetailPage, ExperimentWizardPage } from './pages/ExperimentPages'
import { ConsoleEntry, MaterialsPage, ReagentsPage, StationSimplePage } from './pages/StationPages'
import { WorkflowEditorPage } from './pages/WorkflowEditor'
import { useStore } from './store'

function Guard({ children }: { children: ReactNode }) {
  const { state } = useStore()
  const loc = useLocation()
  if (!state.session) return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<Guard><CenterLayout /></Guard>}>
        <Route path="/" element={<OverviewPage />} />
        <Route path="/experiments" element={<ExperimentsPage />} />
        <Route path="/experiments/:id/wizard" element={<ExperimentWizardPage />} />
        <Route path="/experiments/:id" element={<ExperimentDetailPage />} />
        <Route path="/stations" element={<StationsPage />} />
        <Route path="/stations/:id" element={<StationDetailPage />} />
        <Route path="/workflows" element={<WorkflowsPage />} />
        <Route path="/workflows/:id" element={<WorkflowEditorPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/users" element={<UsersPage />} />
      </Route>
      <Route path="/console/:stationId" element={<Guard><StationLayout /></Guard>}>
        <Route index element={<Navigate to="materials" replace />} />
        <Route path="overview" element={<ConsoleEntry />} />
        <Route path="workflows" element={<StationSimplePage title="工作流" text="工站操作在本页编写和发布。发布后，实验中心才能把它选为实验流程的步骤。" />} />
        <Route path="tasks" element={<StationSimplePage title="任务" text="这里查看工站任务内部的动作、参数和设备反馈。中心下发的任务也会出现在此。" />} />
        <Route path="materials" element={<MaterialsPage />} />
        <Route path="reagents" element={<ReagentsPage />} />
        <Route path="settings" element={<StationSimplePage title="设置" text="工站名称、连接和本地运行参数由开发或运维人员维护。" />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

import { useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import AdminSidebar from '../components/AdminSidebar'
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined'

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  let user = null

  try {
    user = JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    user = null
  }

  const token = localStorage.getItem('token')

  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  const handleCloseSidebar = () => {
    setSidebarOpen(false)
  }

  const pakaiAdminSidebar =
    user.role === 'admin' || user.role === 'super_admin'

  return (
    <div className="flex min-h-screen w-full bg-slate-50 font-sans text-slate-800">
      {pakaiAdminSidebar ? (
        <AdminSidebar
          open={sidebarOpen}
          onClose={handleCloseSidebar}
        />
      ) : (
        <Sidebar
          open={sidebarOpen}
          onClose={handleCloseSidebar}
        />
      )}

      {/* md:pl-64 memberi ruang untuk sidebar selebar w-64 */}
      <div className="flex min-w-0 flex-1 flex-col md:pl-64">
        {/* Topbar hanya tampil di HP */}
        <header className="sticky top-0 z-20 flex min-h-13 items-center gap-3 border-b border-slate-200 bg-white px-4 font-display text-xl font-bold text-blue-950 shadow-sm md:hidden">
          <button
            type="button"
            className="grid cursor-pointer place-items-center rounded-md p-1 text-blue-950 focus-visible:outline-2 focus-visible:outline-sky-400"
            onClick={() => setSidebarOpen(true)}
            aria-label="Buka menu"
          >
            <MenuOutlinedIcon />
          </button>

          <span>V-LabVerse</span>
        </header>

        <main className="w-full min-w-0 flex-1 overflow-x-auto px-4 py-6 md:px-10 md:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
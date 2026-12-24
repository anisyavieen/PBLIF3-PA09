import { NavLink, useNavigate } from 'react-router-dom'
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined'
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined'

const MENU_ADMIN = [
  {
    to: '/dashboard/landingpage',
    label: 'Kelola Konten',
    icon: <HomeOutlinedIcon />,
  },
  {
    to: '/dashboard/modul',
    label: 'Kelola Modul',
    icon: <ScienceOutlinedIcon />,
  },
  {
    to: '/dashboard/riwayat',
    label: 'Hasil Simulasi',
    icon: <HistoryOutlinedIcon />,
  },
]

const MENU_SUPER_ADMIN = [
  {
    to: '/dashboard',
    label: 'Data Akun Admin',
    icon: <PeopleAltOutlinedIcon />,
    end: true,
  },
]

const MENU_PENGGUNA = [
  {
    to: '/pengguna/uji-coba',
    label: 'Uji Coba',
    icon: <ScienceOutlinedIcon />,
  },
  {
    to: '/pengguna/riwayat',
    label: 'Hasil Simulasi',
    icon: <HistoryOutlinedIcon />,
  },
]

// Pengaturan sidebar per role. profil: tujuan saat blok nama & email diklik
const PANEL = {
  super_admin: { judul: 'Panel Super Admin', menu: MENU_SUPER_ADMIN, profil: '/dashboard/profil' },
  admin: { judul: 'Panel Admin', menu: MENU_ADMIN, profil: null },
  pengguna: { judul: 'Panel Pengguna Umum', menu: MENU_PENGGUNA, profil: '/pengguna/profil' },
}

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user')) || {}
  } catch {
    return {}
  }
}

function Sidebar({ open = false, onClose }) {
  const navigate = useNavigate()
  const user = getStoredUser()

  const panel = PANEL[user.role] || PANEL.pengguna

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/', { replace: true })
  }

  const infoUser = (
    <>
      <strong className="block text-sm text-white">
        {user.nama || user.name || 'Pengguna'}
      </strong>
      <span className="block text-xs break-all text-blue-200">{user.email || '-'}</span>
    </>
  )

  return (
    <>
      {/* Latar gelap saat menu dibuka di HP */}
      <div
        className={`fixed inset-0 z-30 bg-black/60 md:hidden ${open ? 'block' : 'hidden'}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-y-auto border-r border-blue-400/20 bg-[#0a1530] text-blue-50 transition-transform md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="border-b border-white/10 p-5">
          <div className="flex items-center gap-2 font-display text-2xl font-bold text-white">
            <ScienceOutlinedIcon className="text-orange-500" />
            <span>V-LabVerse</span>
          </div>
          <p className="mt-1 text-sm text-sky-300">
            {panel.judul}
          </p>
        </div>

        <nav className="flex-1 space-y-2 p-3" aria-label="Menu utama">
          {panel.menu.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive ? 'bg-blue-600 text-white' : 'text-blue-100 hover:bg-white/10'
                }`
              }
              onClick={onClose}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-5">
          {panel.profil ? (
            // Klik blok nama & email untuk membuka halaman profil
            <NavLink
              to={panel.profil}
              title="Ubah profil dan password"
              aria-label="Buka halaman profil"
              onClick={onClose}
              className={({ isActive }) =>
                `-m-2 block cursor-pointer rounded-lg p-2 transition hover:bg-white/10 ${
                  isActive ? 'bg-white/10' : ''
                }`
              }
            >
              {infoUser}
            </NavLink>
          ) : (
            <div>{infoUser}</div>
          )}

          <button
            type="button"
            className="mt-4 flex cursor-pointer items-center gap-3 text-sm font-medium text-red-400 hover:text-red-300"
            onClick={handleLogout}
          >
            <LogoutOutlinedIcon />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
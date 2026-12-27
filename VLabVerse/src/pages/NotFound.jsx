
import { Link } from 'react-router-dom'

import { useBahasa } from '../i18n/BahasaContext.jsx'

function NotFound() {
  const { t } = useBahasa()
  return (
    <main className="not-found">
      <h1>404</h1>
      <h2>{t('Halaman tidak ditemukan')}</h2>
      <p>{t('Halaman yang kamu cari tidak tersedia.')}</p>
      <Link to="/login">{t('Kembali ke halaman login')}</Link>
    </main>
  )
}

export default NotFound

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BahasaProvider } from './i18n/BahasaContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BahasaProvider>
      <App />
    </BahasaProvider>
  </StrictMode>,
)

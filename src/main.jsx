import { createRoot } from 'react-dom/client'
import App from './App'
import { AppProvider } from './AppContext'
import { registerServiceWorker } from './utils/pwa'
import './index.css'

createRoot(document.getElementById('root')).render(<AppProvider><App /></AppProvider>)
registerServiceWorker()

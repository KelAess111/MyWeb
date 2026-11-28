import PasswordRecoveryGate from './components/PasswordRecoveryGate'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { consumeStudioFirstVisitReset } from './utils/studioFirstVisit'

const replayFirstVisit = consumeStudioFirstVisitReset()

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <PasswordRecoveryGate><App replayFirstVisit={replayFirstVisit} /></PasswordRecoveryGate>
  </BrowserRouter>,
)

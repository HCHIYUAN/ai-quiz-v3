import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import PlayerPage from './pages/PlayerPage'
import HostPage   from './pages/HostPage'
import BoardPage  from './pages/BoardPage'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/"      element={<PlayerPage />} />
      <Route path="/host"  element={<HostPage />} />
      <Route path="/board" element={<BoardPage />} />
    </Routes>
  </BrowserRouter>
)

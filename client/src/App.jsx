import { useState, useEffect } from 'react'
import axios from 'axios';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from  './pages/Dashboard'
import Board from './pages/Board'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))

  return (
    <BrowserRouter>
      <Routes>
        <Route path='/login' element={token ? <Navigate to='/' /> : <Login setToken={setToken}/>}/>
        <Route path='/' element={token ? <Dashboard token={token} setToken={setToken}/> : <Navigate to='/login'/>}/>
        <Route path='/board/:boardId' element={token ? <Board token={token}/> : <Navigate to='/login'/>}/>
      </Routes>
    </BrowserRouter>
  )
}
export default App

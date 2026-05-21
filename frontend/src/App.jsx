import React from 'react'
import { Route, Routes } from 'react-router-dom'
import LandingPage from './pages/LandingPage.jsx'
import UserProvider from './context/UserContext'
import Dashboard from './pages/Dashboard'
import EditResume from './components/EditResume.jsx'
import { Toaster } from 'react-hot-toast'

function App() {
  return (
     <UserProvider >
      <Routes>
      <Route path='/' element= {<LandingPage/>} />
      <Route path='/dashboard' element= {<Dashboard/>} />
      <Route path='/resume/:resumeId' element= {<EditResume/>} />

     </Routes>

     <Toaster toastOptions={{
      className:"",
      style: {
        fontSize:"13px",
        borderRadius: "16px",
        border: "1px solid rgba(139, 92, 246, 0.12)",
        boxShadow: "0 18px 45px rgba(88, 28, 135, 0.12)",
      }
     }} >
      
     </Toaster>
     </UserProvider>
  )
}

export default App

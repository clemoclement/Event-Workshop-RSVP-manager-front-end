import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './components/Login'
import Signup from './components/Signup'
import EventList from './components/EventList'
import EventForm from './components/EventForm'
import EventDetail from './components/EventDetail'
import Dashboard from './components/Dashboard'
import MyEvents from './components/MyEvents'
import { AuthProvider } from './components/AuthContext'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path='/' element={<Layout />}>
            <Route index element={<Home />} />
            <Route path='events' element={<EventList />} />
            <Route path='login' element={<Login />} />
            <Route path='signup' element={<Signup />} />
            <Route path='events/new' element={<EventForm />} />
            <Route path='events/:id' element={<EventDetail />} />
            <Route path='dashboard' element={<Dashboard />} />
            <Route path='my-events' element={<MyEvents />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
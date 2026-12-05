import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { RequireAdmin } from './auth/RequireAdmin'
import { Layout } from './components/Layout'
import { AdminLayout } from './pages/admin/AdminLayout'
import { ClassesAdmin } from './pages/admin/ClassesAdmin'
import { EventForm } from './pages/admin/EventForm'
import { EventsAdmin } from './pages/admin/EventsAdmin'
import { Login } from './pages/admin/Login'
import { PostForm } from './pages/admin/PostForm'
import { PostsAdmin } from './pages/admin/PostsAdmin'
import { SettingsForm } from './pages/admin/SettingsForm'
import { ClassesPage } from './pages/ClassesPage'
import { EventsPage } from './pages/EventsPage'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { PostPage } from './pages/PostPage'

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="publicacoes/:slug" element={<PostPage />} />
            <Route path="eventos" element={<EventsPage />} />
            <Route path="aulas" element={<ClassesPage />} />
            <Route path="admin/login" element={<Login />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
            <Route index element={<Navigate to="publicacoes" replace />} />
            <Route path="publicacoes" element={<PostsAdmin />} />
            <Route path="publicacoes/nova" element={<PostForm />} />
            <Route path="publicacoes/:id" element={<PostForm />} />
            <Route path="eventos" element={<EventsAdmin />} />
            <Route path="eventos/novo" element={<EventForm />} />
            <Route path="eventos/:id" element={<EventForm />} />
            <Route path="aulas" element={<ClassesAdmin />} />
            <Route path="informacoes" element={<SettingsForm />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

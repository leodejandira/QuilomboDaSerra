import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { RequireAdmin } from './auth/RequireAdmin'
import { Layout } from './components/Layout'
import { AdminLayout } from './pages/admin/AdminLayout'
import { ClassesAdmin } from './pages/admin/ClassesAdmin'
import { PhotosAdmin } from './pages/admin/PhotosAdmin'
import { SignupsAdmin } from './pages/admin/SignupsAdmin'
import { EventForm } from './pages/admin/EventForm'
import { EventsAdmin } from './pages/admin/EventsAdmin'
import { InstitutionalAdmin } from './pages/admin/InstitutionalAdmin'
import { Login } from './pages/admin/Login'
import { PostForm } from './pages/admin/PostForm'
import { PostsAdmin } from './pages/admin/PostsAdmin'
import { SettingsForm } from './pages/admin/SettingsForm'
import { AboutPage } from './pages/AboutPage'
import { ActivitiesPage } from './pages/ActivitiesPage'
import { EventsPage } from './pages/EventsPage'
import { GalleryPage } from './pages/GalleryPage'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { PostPage } from './pages/PostPage'
import { SignupPage } from './pages/SignupPage'
import { SupportPage } from './pages/SupportPage'

const BackupAdmin = lazy(() => import('./pages/admin/BackupAdmin').then((m) => ({ default: m.BackupAdmin })))

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="publicacoes/:slug" element={<PostPage />} />
            <Route path="eventos" element={<EventsPage />} />
            <Route path="o-espaco" element={<AboutPage />} />
            <Route path="atividades" element={<ActivitiesPage />} />
            <Route path="aulas" element={<Navigate to="/atividades" replace />} />
            <Route path="galeria" element={<GalleryPage />} />
            <Route path="apoie" element={<SupportPage />} />
            <Route path="inscricao" element={<SignupPage />} />
            <Route path="admin/login" element={<Login />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
            <Route index element={<Navigate to="publicacoes" replace />} />
            <Route path="publicacoes" element={<PostsAdmin />} />
            <Route path="publicacoes/nova" element={<PostForm />} />
            <Route path="publicacoes/:id" element={<PostForm />} />
            <Route path="fotos" element={<PhotosAdmin />} />
            <Route path="eventos" element={<EventsAdmin />} />
            <Route path="eventos/novo" element={<EventForm />} />
            <Route path="eventos/:id" element={<EventForm />} />
            <Route path="aulas" element={<ClassesAdmin />} />
            <Route path="inscricoes" element={<SignupsAdmin />} />
            <Route path="institucional" element={<InstitutionalAdmin />} />
            <Route path="backup" element={<Suspense fallback={<p className="muted">Carregando…</p>}><BackupAdmin /></Suspense>} />
            <Route path="informacoes" element={<SettingsForm />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

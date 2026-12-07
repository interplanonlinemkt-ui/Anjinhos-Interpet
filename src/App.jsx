import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './auth'
import { podeProduzir } from './constants'
import Layout from './components/Layout'
import Login from './pages/Login'
import Painel from './pages/Painel'
import NovoPedido from './pages/NovoPedido'
import Pedido from './pages/Pedido'
import Equipe from './pages/Equipe'

export default function App() {
  const { carregando, perfil, erro } = useAuth()

  if (carregando) return <div className="tela-cheia"><span className="spinner" /></div>
  if (!perfil) return <Login erroPerfil={erro} />

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Painel />} />
        <Route path="/novo" element={<NovoPedido />} />
        <Route path="/pedido/:id" element={<Pedido />} />
        {podeProduzir(perfil) && perfil.papel === 'admin' && <Route path="/equipe" element={<Equipe />} />}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

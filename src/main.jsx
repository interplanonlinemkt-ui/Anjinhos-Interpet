import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { configurado, faltando } from './firebase'
import { AuthProvider } from './auth'
import App from './App'
import { asset } from './util'
import './styles.css'

// Tela mostrada quando o .env.local não foi encontrado ou está incompleto.
function ConfigPendente() {
  return (
    <div className="tela-cheia">
      <div className="painel-card config-pendente">
        <img src={asset('logo-interpet.svg')} alt="Interpet" className="login-logo" width="160" height="50" />
        <h1>Falta configurar o Firebase</h1>
        <p className="muted">O sistema não encontrou estas variáveis no arquivo <code>.env.local</code>:</p>
        <ul>{faltando.map((v) => <li key={v}><code>{v}</code></li>)}</ul>
        <ol>
          <li>Crie o <code>.env.local</code> na raiz do projeto, ao lado do <code>package.json</code> (não dentro de <code>src/</code>).</li>
          <li>Confira se o nome não ficou <code>.env.local.txt</code>.</li>
          <li>Use uma linha por variável, no formato <code>CHAVE=valor</code>, sem aspas nem vírgulas.</li>
          <li>Pare o servidor (<code>Ctrl + C</code>) e rode <code>npm run dev</code> de novo.</li>
        </ol>
      </div>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {configurado ? (
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    ) : <ConfigPendente />}
  </React.StrictMode>,
)

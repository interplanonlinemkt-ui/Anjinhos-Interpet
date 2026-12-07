import { useState } from 'react'
import { asset } from '../util'
import { entrar, redefinirSenha } from '../data'

const MENSAGENS = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/invalid-email': 'Esse e-mail não parece válido.',
  'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos e tente de novo.',
  'auth/network-request-failed': 'Sem conexão com a internet.',
}

export default function Login({ erroPerfil }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [msg, setMsg] = useState(erroPerfil ? { tipo: 'erro', texto: erroPerfil } : null)
  const [enviando, setEnviando] = useState(false)

  async function aoEnviar(e) {
    e.preventDefault()
    setEnviando(true)
    setMsg(null)
    try {
      await entrar(email, senha)
    } catch (err) {
      setMsg({ tipo: 'erro', texto: MENSAGENS[err.code] || 'Não foi possível entrar. Tente de novo.' })
      setEnviando(false)
    }
  }

  async function esqueci() {
    if (!email) return setMsg({ tipo: 'erro', texto: 'Digite seu e-mail acima para receber o link.' })
    try {
      await redefinirSenha(email)
      setMsg({ tipo: 'ok', texto: 'Enviamos um link para criar uma nova senha no seu e-mail.' })
    } catch (err) {
      setMsg({ tipo: 'erro', texto: MENSAGENS[err.code] || 'Não foi possível enviar o link.' })
    }
  }

  return (
    <div className="login">
      <div className="login-arte" aria-hidden="true">
        <div className="login-polaroid">
          <div className="login-foto"><img src={asset('simbolo-interpet.png')} alt="" /></div>
          <span>Para sempre no coração</span>
        </div>
      </div>
      <form className="login-card" onSubmit={aoEnviar}>
        <img src={asset('logo-interpet.svg')} alt="Interpet" className="login-logo" width="160" height="50" />
        <h1>Pedidos do Anjinho</h1>
        <p className="muted">Entre com o e-mail e a senha que você recebeu da Interpet.</p>
        <label className="campo">
          <span>E-mail</span>
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="campo">
          <span>Senha</span>
          <input type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
        </label>
        {msg && <p className={`alerta ${msg.tipo}`}>{msg.texto}</p>}
        <button className="btn btn-primary btn-block" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
        <button type="button" className="link" onClick={esqueci}>Esqueci minha senha</button>
      </form>
    </div>
  )
}

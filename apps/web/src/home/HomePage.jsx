import { useEffect, useRef, useState } from 'react';
import { Menu, ShoppingBag, UserRound, ArrowUpRight, Crosshair, ShieldCheck, Package, Wrench, MapPin } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3333/api';

async function authRequest(path, body) {
  const response = await fetch(`${API}${path}`, {
    method: body ? 'POST' : 'GET',
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = response.status === 204 ? {} : await response.json();
  if (!response.ok) throw new Error(data.error || 'Não foi possível concluir a solicitação.');
  return data;
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [apiStatus, setApiStatus] = useState('Verificando conexão');
  const [introVisible, setIntroVisible] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authMessage, setAuthMessage] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [resetToken, setResetToken] = useState('');
  const emailInput = useRef(null);

  useEffect(() => {
    if (!introVisible) return undefined;
    const timer = window.setTimeout(() => setIntroVisible(false), 2500);
    return () => window.clearTimeout(timer);
  }, [introVisible]);

  useEffect(() => {
    fetch(`${API}/health`)
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then(() => setApiStatus('Sistema conectado'))
      .catch(() => setApiStatus('API ainda não conectada'));

    authRequest('/auth/me')
      .then(({ user }) => setCurrentUser(user))
      .catch(() => setCurrentUser(null));

    const params = new URLSearchParams(window.location.search);
    const verificationToken = params.get('verify');
    const passwordToken = params.get('reset');
    if (verificationToken) {
      setAuthOpen(true);
      setAuthMessage('Confirmando seu endereço de e-mail...');
      authRequest('/auth/verify-email', { token: verificationToken })
        .then(({ message }) => setAuthMessage(message))
        .catch((error) => setAuthError(error.message));
      window.history.replaceState({}, '', window.location.pathname);
    } else if (passwordToken) {
      setAuthOpen(true);
      setAuthMode('reset');
      setResetToken(passwordToken);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthError('');
    setAuthMessage('');
    setAuthLoading(true);
    const form = new FormData(event.currentTarget);
    const email = form.get('email');
    const password = form.get('password');

    try {
      if ((authMode === 'register' || authMode === 'reset')
        && password !== form.get('passwordConfirmation')) {
        throw new Error('As senhas não coincidem.');
      }

      if (authMode === 'login') {
        const { user } = await authRequest('/auth/login', { email, password });
        setCurrentUser(user);
        setAuthOpen(false);
      } else if (authMode === 'register') {
        const { message } = await authRequest('/auth/register', {
          name: form.get('name'),
          email,
          password
        });
        setAuthMode('login');
        setAuthMessage(message);
      } else if (authMode === 'forgot') {
        const { message } = await authRequest('/auth/password/forgot', { email });
        setAuthMessage(message);
      } else {
        const { message } = await authRequest('/auth/password/reset', { token: resetToken, password });
        setAuthMode('login');
        setResetToken('');
        setAuthMessage(message);
      }
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await authRequest('/auth/logout', {});
      setCurrentUser(null);
      setAuthOpen(false);
      setAuthMessage('Você saiu da sua conta.');
    } catch (error) {
      setAuthError(error.message);
    }
  }

  async function handleVerificationResend() {
    setAuthError('');
    setAuthMessage('');
    const email = emailInput.current?.value.trim();
    if (!email) {
      setAuthError('Informe seu e-mail para reenviar a confirmação.');
      return;
    }

    try {
      const { message } = await authRequest('/auth/verification/resend', { email });
      setAuthMessage(message);
    } catch (error) {
      setAuthError(error.message);
    }
  }

  function changeAuthMode(mode) {
    setAuthMode(mode);
    setAuthError('');
    setAuthMessage('');
  }

  const links = [
    ['Início', '#inicio'],
    ['O Coliseu', '#coliseu'],
    ['Equipamentos', '#equipamentos'],
    ['Loja', '/loja'],
    ['Contato', '#contato']
  ];

  return (
    <>
      {introVisible && (
        <div className="intro-screen" aria-hidden="true">
          <div className="intro-screen-brand">
            <span>AIRSOFT</span>
            <em>COLISEU</em>
          </div>
        </div>
      )}
      <header className="header">
        <a className="brand" href="#inicio" aria-label="Airsoft Coliseu início">
          <img className="brand-mark" src="/favicon.png?v=3" alt="Airsoft Coliseu" />
          <span>AIRSOFT<small>COLISEU</small></span>
        </a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Abrir menu">
          <Menu />
        </button>
        <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
          {links.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <a href="/loja" aria-label="Abrir loja"><ShoppingBag size={19} /></a>
          <button type="button" className="account-toggle" onClick={() => {
            setAuthOpen(!authOpen);
            setAuthError('');
            setAuthMessage('');
          }} aria-label={currentUser ? 'Minha conta' : 'Entrar ou criar conta'}><UserRound size={19} /></button>
          <a className="header-cta" href="#contato">FALE CONOSCO <ArrowUpRight size={15} /></a>
        </div>
      </header>

      <main>
        {authOpen ? (
          <section className="auth-section">
            <div className="auth-card">
              <p className="eyebrow">AIRSOFT COLISEU / ÁREA DO CLIENTE</p>
              {currentUser ? (
                <>
                  <h1>OLÁ, <em>{currentUser.name.split(' ')[0]}.</em></h1>
                  <p className="auth-description">Sua conta Airsoft Coliseu está conectada.</p>
                  <div className="account-summary">
                    <span>EMAIL</span><b>{currentUser.email}</b>
                    <span>PERFIL</span><b>{currentUser.role === 'CUSTOMER' ? 'CLIENTE' : currentUser.role}</b>
                  </div>
                  {authError && <p className="auth-feedback auth-error" role="alert">{authError}</p>}
                  <button className="button button-outline" type="button" onClick={handleLogout}>SAIR DA CONTA</button>
                </>
              ) : (
                <>
                  <h1>{authMode === 'register' ? <>CRIAR <em>CONTA.</em></> : authMode === 'forgot' ? <>RECUPERAR <em>SENHA.</em></> : authMode === 'reset' ? <>NOVA <em>SENHA.</em></> : <>BEM-VINDO <em>DE VOLTA.</em></>}</h1>
                  <p className="auth-description">
                    {authMode === 'register' ? 'Crie seu acesso para acompanhar sua experiência no Coliseu.' :
                      authMode === 'forgot' ? 'Informe seu e-mail e enviaremos instruções para redefinir sua senha.' :
                        authMode === 'reset' ? 'Defina uma nova senha segura para sua conta.' :
                          'Entre para acessar sua área de cliente.'}
                  </p>
                  <form className="auth-form" onSubmit={handleAuthSubmit}>
                    {authMode !== 'reset' && (
                      <label>E-MAIL
                        <input ref={emailInput} name="email" type="email" autoComplete="email" required maxLength={254} />
                      </label>
                    )}
                    {authMode === 'register' && (
                      <label>NOME COMPLETO
                        <input name="name" type="text" autoComplete="name" required minLength={2} maxLength={100} />
                      </label>
                    )}
                    {(authMode === 'login' || authMode === 'register' || authMode === 'reset') && (
                      <label>{authMode === 'reset' ? 'NOVA SENHA' : 'SENHA'}
                        <input name="password" type="password" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} required minLength={authMode === 'login' ? 1 : 12} maxLength={128} />
                      </label>
                    )}
                    {(authMode === 'register' || authMode === 'reset') && (
                      <label>CONFIRMAR SENHA
                        <input name="passwordConfirmation" type="password" autoComplete="new-password" required minLength={12} maxLength={128} />
                      </label>
                    )}
                    {authError && <p className="auth-feedback auth-error" role="alert">{authError}</p>}
                    {authMessage && <p className="auth-feedback" role="status">{authMessage}</p>}
                    <button className="button button-red" type="submit" disabled={authLoading}>
                      {authLoading ? 'AGUARDE...' : authMode === 'register' ? 'CRIAR CONTA' : authMode === 'forgot' ? 'ENVIAR INSTRUÇÕES' : authMode === 'reset' ? 'ATUALIZAR SENHA' : 'ENTRAR'}
                      {!authLoading && <ArrowUpRight size={16} />}
                    </button>
                  </form>
                  <div className="auth-links">
                    {authMode === 'login' && <>
                      <button type="button" onClick={() => changeAuthMode('register')}>CRIAR CONTA</button>
                      <button type="button" onClick={() => changeAuthMode('forgot')}>ESQUECI MINHA SENHA</button>
                      <button type="button" onClick={handleVerificationResend}>REENVIAR CONFIRMAÇÃO DE E-MAIL</button>
                    </>}
                    {authMode !== 'login' && authMode !== 'reset' && (
                      <button type="button" onClick={() => changeAuthMode('login')}>VOLTAR PARA ENTRAR</button>
                    )}
                    {authMode === 'reset' && (
                      <button type="button" onClick={() => changeAuthMode('forgot')}>SOLICITAR OUTRO LINK</button>
                    )}
                  </div>
                </>
              )}
            </div>
          </section>
        ) : (
          <>
        <section className="hero" id="inicio">
          <div className="hero-shade" />
          <div className="hero-content">
            <p className="eyebrow"><span /> ARENA • EXPERIÊNCIA • EQUIPAMENTO</p>
            <h1>O CAMPO É SEU.<br /><em>A MISSÃO É SUA.</em></h1>
            <p className="hero-copy">Estratégia, adrenalina e trabalho em equipe. Conheça o universo Airsoft Coliseu.</p>
            <div className="hero-buttons">
              <a className="button button-red" href="#coliseu">CONHEÇA O COLISEU <ArrowUpRight size={17} /></a>
              <a className="button button-outline" href="/loja">EXPLORAR LOJA</a>
            </div>
            <div className="hero-index"><b>01</b><span /> EXPERIÊNCIA COLOCA VOCÊ NO JOGO</div>
          </div>
          <div className="hero-side">AIRSOFT COLISEU — ARCOVERDE / PE</div>
        </section>

        <section className="intro section" id="coliseu">
          <div><p className="eyebrow">01 / O COLISEU</p><h2>MAIS QUE UM JOGO.<br /><em>UMA EXPERIÊNCIA.</em></h2></div>
          <div className="intro-copy">
            <p>Um espaço para reunir pessoas, desenvolver estratégia e viver a experiência do Airsoft. Conheça o Coliseu e descubra como participar.</p>
            <a className="text-link" href="#contato">SAIBA MAIS <ArrowUpRight size={16} /></a>
          </div>
        </section>

        <section className="shop section" id="loja">
          <div className="section-heading">
            <div><p className="eyebrow">02 / ARSENAL AIRSOFT COLISEU</p><h2>LOJA <em>AIRSOFT COLISEU.</em></h2></div>
            <span>CATÁLOGO EM PREPARAÇÃO</span>
          </div>
          <p className="shop-lead">Equipamentos, proteção, vestuário e acessórios para sua experiência no Airsoft.</p>
          <div className="category-grid">
            <a href="/loja/artigos-airsoft" className="category"><Crosshair /><b>ARTIGOS DE AIRSOFT</b><span>Consultar catálogo <ArrowUpRight size={15} /></span></a>
            <a href="/loja/bbs-consumiveis" className="category"><Package /><b>BBs E CONSUMÍVEIS</b><span>Consultar catálogo <ArrowUpRight size={15} /></span></a>
            <a href="/loja/protecao" className="category"><ShieldCheck /><b>PROTEÇÃO</b><span>Consultar catálogo <ArrowUpRight size={15} /></span></a>
            <a href="/loja/vestimentas" className="category"><Package /><b>VESTIMENTAS</b><span>Consultar catálogo <ArrowUpRight size={15} /></span></a>
            <a href="/loja/manutencao" className="category"><Wrench /><b>MANUTENÇÃO</b><span>Falar com a equipe <ArrowUpRight size={15} /></span></a>
          </div>
          <p className="legal-note">A disponibilidade dependerá da verificação dos requisitos legais aplicáveis. Nenhuma compra ou pagamento está habilitado nesta etapa.</p>
        </section>

        <section className="feature section" id="equipamentos">
          <div>
            <p className="eyebrow">03 / PREPARAÇÃO</p>
            <h2>PREPARE-SE<br /><em>PARA O JOGO.</em></h2>
            <p>Consulte informações sobre equipamentos e opções de locação diretamente com a equipe do Coliseu.</p>
            <a className="text-link" href="#contato">CONSULTAR DISPONIBILIDADE <ArrowUpRight size={16} /></a>
          </div>
          <div className="feature-panel"><span>AIRSOFT COLISEU / FIELD NOTES</span><b>ESTRATÉGIA<br />COMEÇA<br /><em>NA PREPARAÇÃO.</em></b><small>ARCOVERDE — PERNAMBUCO</small></div>
        </section>

        <section className="closing section" id="contato">
          <p className="eyebrow">04 / SUA PRÓXIMA MISSÃO</p>
          <h2>O JOGO<br />COMEÇA <em>AQUI.</em></h2>
          <p>Entre em contato com a Airsoft Coliseu e consulte as próximas experiências.</p>
          <a className="button button-red" href="https://wa.me/5587998110243" target="_blank" rel="noreferrer">FALAR COM AIRSOFT COLISEU <ArrowUpRight size={17} /></a>
          <div className="location"><MapPin size={16} /> ARCOVERDE — PE <span>•</span> @AIRSOFT_COLISEU</div>
        </section>
          </>
        )}
      </main>

      <footer>
        <a className="brand" href="#inicio"><img className="brand-mark" src="/favicon.png?v=3" alt="Airsoft Coliseu" /><span>AIRSOFT<small>COLISEU</small></span></a>
        <span>O CAMPO É SEU. A MISSÃO É SUA.</span>
        <small>© {new Date().getFullYear()} AIRSOFT COLISEU</small>
      </footer>
      <div className="system-status">{apiStatus}</div>
    </>
  );
}

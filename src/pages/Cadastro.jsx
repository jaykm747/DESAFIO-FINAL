import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

function Cadastro() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '',
    userName: '',
    phone: '',
    mail: '',
    password: '',
    profileLink: '',
    bio: '',
  });
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleNext(e) {
    e.preventDefault();
    setErro('');
    setStep(2);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setLoading(true);
    try {
      await api.post('/auth/signup', form);
      setSucesso('Conta criada com sucesso! Redirecionando...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setErro(err.response?.data || 'Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-split-page">
      <div className="auth-split-left">
        {step === 1 ? (
          <>
            <div className="auth-brand">
              <div className="auth-brand-icon">∞</div>
              <span className="auth-brand-name">Teachgram</span>
            </div>

            <h2 className="auth-title">Crie sua conta</h2>

            {erro && <div className="error-msg">{erro}</div>}
            {sucesso && <div className="success-msg">{sucesso}</div>}

            <form onSubmit={handleNext}>
              <div className="form-group">
                <label>Nome</label>
                <input
                  className="input-field"
                  type="text"
                  name="name"
                  placeholder="Digite seu nome"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>E-mail</label>
                <input
                  className="input-field"
                  type="email"
                  name="mail"
                  placeholder="Digite seu E-mail"
                  value={form.mail}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Username</label>
                <div className="input-prefix-wrap">
                  <span>@</span>
                  <input
                    className="input-field"
                    type="text"
                    name="userName"
                    placeholder="seu_username"
                    value={form.userName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Descrição</label>
                <input
                  className="input-field"
                  type="text"
                  name="bio"
                  placeholder="Faça uma descrição"
                  value={form.bio}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Celular</label>
                <input
                  className="input-field"
                  type="text"
                  name="phone"
                  placeholder="Digite se número de celular"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Senha</label>
                <input
                  className="input-field"
                  type="password"
                  name="password"
                  placeholder="Digite sua senha"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <button className="btn-primary" type="submit">
                Próximo
              </button>
            </form>

            <div className="auth-footer">
              Já possui conta?{' '}
              <a onClick={() => navigate('/login')}>Entrar</a>
            </div>
          </>
        ) : (
          <>
            <button
              type="button"
              className="auth-back-btn"
              onClick={() => { setErro(''); setStep(1); }}
            >
              ←
            </button>

            <div className="auth-brand" style={{ marginTop: '12px' }}>
              <div className="auth-brand-icon">∞</div>
              <span className="auth-brand-name">Teachgram</span>
            </div>

            <div className="auth-step2-body">
              <h2 className="auth-step2-title">Insira o link da sua foto de perfil</h2>

              {erro && <div className="error-msg">{erro}</div>}
              {sucesso && <div className="success-msg">{sucesso}</div>}

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Link</label>
                  <input
                    className="input-field"
                    type="text"
                    name="profileLink"
                    placeholder="Insira seu link"
                    value={form.profileLink}
                    onChange={handleChange}
                  />
                </div>

                <button className="btn-primary" type="submit" disabled={loading}>
                  {loading ? 'Salvando...' : 'Salvar'}
                </button>
              </form>
            </div>
          </>
        )}
      </div>

      <div className="auth-split-right">
        <div className="auth-split-photo" />
      </div>
    </div>
  );
}

export default Cadastro;

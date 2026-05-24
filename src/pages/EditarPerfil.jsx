import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';

function DecorArcs() {
  return (
    <div className="settings-decor" aria-hidden="true">
      {[1, 2, 3, 4, 5, 6, 7].map(i => (
        <div key={i} className="settings-decor-arc" />
      ))}
    </div>
  );
}

function EditarPerfil() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const view = searchParams.get('v') || 'menu';
  const userId = localStorage.getItem('userId');

  const [form, setForm] = useState({
    name: '', userName: '', phone: '', mail: '',
    password: '', profileLink: '', bio: '',
  });
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    async function carregar() {
      try {
        const response = await api.get(`/usuarios/${userId}`);
        const u = response.data;
        setForm({
          name: u.name || '',
          userName: u.userName || '',
          phone: u.phone || '',
          mail: u.mail || '',
          password: '',
          profileLink: u.profileLink || '',
          bio: u.bio || '',
        });
      } catch (err) {
        console.error('Erro ao carregar dados', err);
      }
    }
    carregar();
  }, [userId]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSalvar(e) {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setLoading(true);
    try {
      const response = await api.put(`/usuarios/${userId}`, form);
      setSucesso('Atualizado com sucesso!');
      localStorage.setItem('name', response.data.name);
      localStorage.setItem('userName', response.data.userName);
      localStorage.setItem('profileLink', response.data.profileLink || '');
      setTimeout(() => setSucesso(''), 3000);
    } catch (err) {
      setErro(err.response?.data || 'Erro ao atualizar');
    } finally {
      setLoading(false);
    }
  }

  async function handleDeletarConta() {
    try {
      await api.delete(`/usuarios/${userId}`);
      localStorage.clear();
      navigate('/login');
    } catch (err) {
      setErro(err.response?.data || 'Erro ao deletar conta');
      setShowDeleteModal(false);
    }
  }

  function getInitial() {
    return form.name ? form.name.charAt(0).toUpperCase() : '?';
  }

  /* ── View: Configurações da conta ── */
  if (view === 'conta') {
    return (
      <div className="settings-page">
        <button className="auth-back-btn" style={{ marginBottom: '16px' }} onClick={() => navigate('/editar-perfil')}>←</button>
        <div className="settings-card">
          <h2 className="settings-title">Configurações da conta</h2>
          {erro && <div className="error-msg" style={{ marginBottom: '16px' }}>{erro}</div>}
          {sucesso && <div className="success-msg" style={{ marginBottom: '16px' }}>{sucesso}</div>}
          <form onSubmit={handleSalvar}>
            <div className="settings-field">
              <span className="settings-field-label">Nome</span>
              <input className="settings-input" type="text" name="name" value={form.name} onChange={handleChange} />
            </div>
            <div className="settings-field">
              <span className="settings-field-label">Email</span>
              <input className="settings-input" type="email" name="mail" value={form.mail} onChange={handleChange} />
            </div>
            <div className="settings-field">
              <span className="settings-field-label">Celular</span>
              <input className="settings-input" type="text" name="phone" value={form.phone} onChange={handleChange} />
            </div>
            <div className="settings-field">
              <span className="settings-field-label">Senha</span>
              <input className="settings-input" type="password" name="password" placeholder="••••••••••••••" value={form.password} onChange={handleChange} />
            </div>
            <button className="btn-sm btn-sm-primary" type="submit" disabled={loading} style={{ marginTop: '8px' }}>
              {loading ? 'Salvando...' : 'Salvar'}
            </button>
          </form>
          <DecorArcs />
        </div>
      </div>
    );
  }

  /* ── View: Editar Perfil ── */
  if (view === 'perfil') {
    return (
      <div className="settings-page">
        <button className="auth-back-btn" style={{ marginBottom: '16px' }} onClick={() => navigate('/editar-perfil')}>←</button>
        <div className="settings-card">
          <h2 className="settings-title">Editar Perfil</h2>
          <div className="settings-profile-photo">
            {form.profileLink
              ? <img src={form.profileLink} alt="perfil" onError={e => { e.target.style.display = 'none'; }} />
              : getInitial()
            }
          </div>
          {erro && <div className="error-msg" style={{ marginBottom: '16px' }}>{erro}</div>}
          {sucesso && <div className="success-msg" style={{ marginBottom: '16px' }}>{sucesso}</div>}
          <form onSubmit={handleSalvar}>
            <div className="settings-field">
              <span className="settings-field-label">Foto de perfil</span>
              <input className="settings-input settings-input-link" type="text" name="profileLink" placeholder="https://exemplo.com/foto.jpg" value={form.profileLink} onChange={handleChange} />
            </div>
            <div className="settings-field">
              <span className="settings-field-label">Nome</span>
              <input className="settings-input" type="text" name="name" value={form.name} onChange={handleChange} />
            </div>
            <div className="settings-field">
              <span className="settings-field-label">Nome do usuário</span>
              <input className="settings-input" type="text" name="userName" value={form.userName} onChange={handleChange} />
            </div>
            <div className="settings-field">
              <span className="settings-field-label">Bio</span>
              <input className="settings-input" type="text" name="bio" value={form.bio} onChange={handleChange} />
            </div>
            <div className="settings-actions">
              <button type="button" className="btn-sm btn-sm-outline" onClick={() => navigate('/editar-perfil')}>Cancelar</button>
              <button type="submit" className="btn-sm btn-sm-primary" disabled={loading}>
                {loading ? 'Salvando...' : 'Atualizar'}
              </button>
            </div>
          </form>
          <DecorArcs />
        </div>
      </div>
    );
  }

  /* ── View: Menu principal ── */
  return (
    <div className="settings-page">
      <button className="auth-back-btn" style={{ marginBottom: '16px' }} onClick={() => navigate(-1)}>←</button>
      <div className="settings-card">
        <button className="settings-menu-item" onClick={() => navigate('/editar-perfil?v=conta')}>
          <span>Configurações da conta</span>
          <span className="settings-menu-arrow">›</span>
        </button>
        <button className="settings-menu-item" onClick={() => navigate('/editar-perfil?v=perfil')}>
          <span>Editar perfil</span>
          <span className="settings-menu-arrow">›</span>
        </button>
        <button className="settings-menu-item settings-menu-danger" onClick={() => setShowDeleteModal(true)}>
          Excluir conta
        </button>
        <DecorArcs />
      </div>

      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">Excluir conta</h3>
            <p className="modal-text">Todos os seus dados serão excluídos.</p>
            <div className="modal-actions">
              <button className="btn-sm btn-sm-outline" onClick={() => setShowDeleteModal(false)}>Cancelar</button>
              <button className="btn-sm btn-sm-primary" onClick={handleDeletarConta}>Confirmar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EditarPerfil;

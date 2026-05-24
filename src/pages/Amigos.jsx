import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const POR_PAGINA = 4;

function Amigos() {
  const navigate = useNavigate();
  const [amigos, setAmigos] = useState([]);
  const [pagina, setPagina] = useState(1);
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    async function carregar() {
      try {
        const response = await api.get(`/usuarios/${userId}/amigos`);
        setAmigos(response.data);
      } catch (err) {
        console.error('Erro ao carregar amigos', err);
      }
    }
    carregar();
  }, [userId]);

  function getInitial(name) {
    return name ? name.charAt(0).toUpperCase() : '?';
  }

  const totalPaginas = Math.max(1, Math.ceil(amigos.length / POR_PAGINA));
  const inicio = (pagina - 1) * POR_PAGINA;
  const amigosPagina = amigos.slice(inicio, inicio + POR_PAGINA);

  const pageNumbers = Array.from({ length: totalPaginas }, (_, i) => i + 1);

  return (
    <div className="amigos-page">
      <div className="amigos-modal">
        <div className="amigos-modal-header">
          <h3 className="amigos-modal-title">Amigos</h3>
          <button className="amigos-close-btn" onClick={() => navigate(-1)}>×</button>
        </div>
        <div className="amigos-divider" />

        {amigos.length === 0 ? (
          <div className="empty-state" style={{ padding: '24px 0' }}>
            <p>Você ainda não tem amigos.</p>
          </div>
        ) : (
          <div className="amigos-list">
            {amigosPagina.map(amigo => (
              <div key={amigo.id} className="amigos-list-item">
                <div className="amigos-list-avatar">
                  {amigo.profileLink
                    ? <img src={amigo.profileLink} alt="avatar" onError={e => { e.target.style.display = 'none'; }} />
                    : getInitial(amigo.name)
                  }
                </div>
                <div className="amigos-list-info">
                  <div className="amigos-list-username">{amigo.userName}</div>
                  <div className="amigos-list-name">{amigo.name}</div>
                </div>
                <button
                  className="btn-sm btn-sm-primary amigos-ver-btn"
                  onClick={() => navigate(`/perfil/${amigo.id}`)}
                >
                  Ver perfil
                </button>
              </div>
            ))}
          </div>
        )}

        {totalPaginas > 1 && (
          <div className="amigos-pagination">
            <button
              className="amigos-page-arrow"
              disabled={pagina === 1}
              onClick={() => setPagina(p => p - 1)}
            >
              ‹
            </button>
            {pageNumbers.map(n => (
              <button
                key={n}
                className={`amigos-page-num ${pagina === n ? 'active' : ''}`}
                onClick={() => setPagina(n)}
              >
                {n}
              </button>
            ))}
            <button
              className="amigos-page-arrow"
              disabled={pagina === totalPaginas}
              onClick={() => setPagina(p => p + 1)}
            >
              ›
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Amigos;

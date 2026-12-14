
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Server, Activity, CircleCheck, AlertTriangle, Plus, Pencil, Trash2 } from 'lucide-react';

const API = 'http://localhost:5000/api/servers';

function App() {
  const [servers, setServers] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    status: 'Running'
  });
  const [error, setError] = useState('');

  const loadServers = async () => {
    try {
      const response = await axios.get(API);
      setServers(response.data);
      setError('');
    } catch {
      setError('Gagal mengambil data server. Periksa backend.');
    }
  };

  useEffect(() => {
    loadServers();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: '',
      description: '',
      status: 'Running'
    });
    setModal(true);
  };

  const openEdit = (server) => {
    setEditing(server);
    setForm({
      name: server.name,
      description: server.description || '',
      status: server.status
    });
    setModal(true);
  };

  const saveServer = async (e) => {
    e.preventDefault();

    try {
      if (editing) {
        await axios.put(`${API}/${editing.id}`, form);
      } else {
        await axios.post(API, form);
      }

      setModal(false);
      loadServers();
    } catch {
      alert('Gagal menyimpan data server.');
    }
  };

  const deleteServer = async (id) => {
    if (!confirm('Yakin ingin menghapus server ini?')) return;

    try {
      await axios.delete(`${API}/${id}`);
      loadServers();
    } catch {
      alert('Gagal menghapus server.');
    }
  };

  const running = servers.filter(s => s.status === 'Running').length;
  const stopped = servers.filter(s => s.status === 'Stopped').length;
  const maintenance = servers.filter(s => s.status === 'Maintenance').length;

  return (
    <>
      <aside className="sidebar">
        <div className="logo">
          <Server size={23} /> SERVER MONITOR
        </div>
        <div className="nav-item active">▦ Dashboard</div>
        <div className="nav-item">▤ Server Management</div>
        <div className="nav-item">◷ Monitoring</div>
      </aside>

      <main className="main">
        <header className="header">
          <div>
            <h1>Server Dashboard</h1>
            <p className="muted">Monitoring dan manajemen server</p>
          </div>
          <span className="status Running">● System Online</span>
        </header>

        {error && <p style={{ color: 'red' }}>{error}</p>}

        <section className="cards">
          <div className="card">
            <Server color="#2563eb" />
            <p className="muted">Total Server</p>
            <h2>{servers.length}</h2>
          </div>

          <div className="card">
            <CircleCheck color="#16a34a" />
            <p className="muted">Running</p>
            <h2>{running}</h2>
          </div>

          <div className="card">
            <AlertTriangle color="#dc2626" />
            <p className="muted">Stopped</p>
            <h2>{stopped}</h2>
          </div>

          <div className="card">
            <Activity color="#d97706" />
            <p className="muted">Maintenance</p>
            <h2>{maintenance}</h2>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h3>Server Management</h3>
              <p className="muted">Daftar seluruh server terdaftar</p>
            </div>

            <button className="btn" onClick={openAdd}>
              <Plus size={16} /> Tambah Server
            </button>
          </div>

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nama Server</th>
                <th>Deskripsi</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {servers.map(server => (
                <tr key={server.id}>
                  <td>#{server.id}</td>
                  <td><strong>{server.name}</strong></td>
                  <td>{server.description || '-'}</td>
                  <td>
                    <span className={`status ${server.status}`}>
                      {server.status}
                    </span>
                  </td>
                  <td>
                    <div className="actions">
                      <button className="btn-edit"
                        onClick={() => openEdit(server)}>
                        <Pencil size={14} />
                      </button>

                      <button className="btn-delete"
                        onClick={() => deleteServer(server.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {servers.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center' }}>
                    Belum ada data server.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        {modal && (
          <div className="modal">
            <form className="modal-content" onSubmit={saveServer}>
              <h3>{editing ? 'Edit Server' : 'Tambah Server'}</h3>

              <label>Nama Server</label>
              <input
                required
                value={form.name}
                onChange={e => setForm({
                  ...form, name: e.target.value
                })}
                placeholder="Masukkan nama server"
              />

              <label>Deskripsi</label>
              <textarea
                value={form.description}
                onChange={e => setForm({
                  ...form, description: e.target.value
                })}
                placeholder="Deskripsi server"
              />

              <label>Status</label>
              <select
                value={form.status}
                onChange={e => setForm({
                  ...form, status: e.target.value
                })}
              >
                <option>Running</option>
                <option>Stopped</option>
                <option>Maintenance</option>
              </select>

              <button className="btn" type="submit">
                Simpan
              </button>

              <button
                type="button"
                onClick={() => setModal(false)}
                style={{ marginLeft: 10 }}
              >
                Batal
              </button>
            </form>
          </div>
        )}
      </main>
    </>
  );
}

export default App;

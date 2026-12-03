import { useState } from 'react';
export default function Admin() {
  const [key, setKey] = useState(sessionStorage.getItem('k') || '');
  const [orders, setOrders] = useState(null);
  const [products, setProducts] = useState([]);
  const [p, setP] = useState({ name: '', description: '', durations: '1 mois:1000' });
  const H = { 'Content-Type': 'application/json', 'x-admin-key': key };
  async function load() {
    const o = await fetch('/api/orders', { headers: H });
    if (!o.ok) return alert('Clé invalide');
    sessionStorage.setItem('k', key);
    setOrders(await o.json());
    setProducts(await (await fetch('/api/products', { headers: H })).json());
  }
  async function add(e) {
    e.preventDefault();
    const durations = p.durations.split(',').map((s) => { const [label, price] = s.split(':'); return { label: label.trim(), price: Number(price) }; });
    await fetch('/api/products', { method: 'POST', headers: H, body: JSON.stringify({ ...p, durations }) });
    setP({ name: '', description: '', durations: '1 mois:1000' }); load();
  }
  const del = async (id) => { await fetch(`/api/products?id=${id}`, { method: 'DELETE', headers: H }); load(); };
  const status = async (id, s) => { await fetch(`/api/orders?id=${id}`, { method: 'PATCH', headers: H, body: JSON.stringify({ status: s }) }); load(); };
  if (!orders) return (
    <div className="wrap"><h2>Admin NX STORE</h2>
      <input type="password" placeholder="Clé admin" value={key} onChange={(e) => setKey(e.target.value)} />
      <button className="btn" onClick={load}>Entrer</button></div>
  );
  return (
    <div className="wrap">
      <h2>Produits</h2>
      <form className="card" onSubmit={add}>
        <input required placeholder="Nom" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
        <input placeholder="Description" value={p.description} onChange={(e) => setP({ ...p, description: e.target.value })} />
        <input placeholder="Durées: 1 mois:1000, 3 mois:2500" value={p.durations} onChange={(e) => setP({ ...p, durations: e.target.value })} />
        <button className="btn">Ajouter</button>
      </form>
      {products.map((x) => <div className="row" key={x._id}><span>{x.name}</span><button className="btn sm" onClick={() => del(x._id)}>Supprimer</button></div>)}
      <h2>Commandes ({orders.length})</h2>
      {orders.map((o) => (
        <div className="row" key={o._id}>
          <span><b>{o.name}</b> · {o.phone}<br /><small>{o.product} / {o.duration} / {o.price} DA / {o.payment}</small></span>
          <select value={o.status} onChange={(e) => status(o._id, e.target.value)}>
            {['new', 'paid', 'delivered', 'cancelled'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
}

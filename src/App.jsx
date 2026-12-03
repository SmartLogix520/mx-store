import { useEffect, useState } from 'react';
const WA = import.meta.env.VITE_WHATSAPP || '';
const PAYMENTS = ['BaridiMob', 'CCP', 'Edahabia', 'CIB', 'Flexy'];

export default function App() {
  const [products, setProducts] = useState(null);
  const [sel, setSel] = useState(null);
  useEffect(() => {
    fetch('/api/products').then((r) => r.json()).then((d) => setProducts(Array.isArray(d) ? d : [])).catch(() => setProducts([]));
  }, []);
  return (
    <>
      <header className="nav">
        <a href="/" className="brand"><img src="/logo.png" alt="NX" /><b>NX STORE</b></a>
        <a className="btn sm" href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">WhatsApp</a>
      </header>
      <section className="hero">
        <img src="/logo.png" alt="Logo NX STORE" className="hero-logo" />
        <h1>Vos services numériques en quelques minutes</h1>
        <p className="muted">Activation rapide, support réactif et paiement local.</p>
        <a className="btn" href="#offers">Voir les offres</a>
      </section>
      <section id="offers" className="wrap">
        <h2>Nos offres</h2>
        {products === null && <p className="muted">Chargement…</p>}
        {products?.length === 0 && <p className="muted">Aucune offre pour le moment.</p>}
        <div className="grid">
          {products?.map((p) => (
            <article className="card" key={p._id}>
              <h3>{p.name}</h3>
              <p className="muted">{p.description}</p>
              <ul>{p.durations.map((d) => <li key={d.label}><span>{d.label}</span><b>{d.price} DA</b></li>)}</ul>
              <button className="btn" onClick={() => setSel(p)}>Commander</button>
            </article>
          ))}
        </div>
      </section>
      <section className="wrap">
        <h2>3 étapes</h2>
        <div className="grid">
          <div className="card"><b>1.</b> Choisissez votre offre</div>
          <div className="card"><b>2.</b> Remplissez la commande et payez</div>
          <div className="card"><b>3.</b> Recevez votre service sur WhatsApp</div>
        </div>
        <p className="muted">Paiement : {PAYMENTS.join(' · ')}</p>
      </section>
      <footer>© {new Date().getFullYear()} NX STORE — Tous droits réservés.</footer>
      {sel && <OrderModal product={sel} onClose={() => setSel(null)} />}
    </>
  );
}

function OrderModal({ product, onClose }) {
  const [f, setF] = useState({ name: '', phone: '', email: '', note: '', duration: product.durations[0]?.label, payment: PAYMENTS[0] });
  const [state, setState] = useState({ busy: false, err: '', done: null });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setState({ busy: true, err: '', done: null });
    try {
      const r = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, productId: product._id }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setState({ busy: false, err: '', done: data });
    } catch (er) { setState({ busy: false, err: er.message, done: null }); }
  }
  const d = state.done;
  const msg = d && encodeURIComponent(`Bonjour NX STORE, commande #${d.id}\n${d.product} - ${d.duration} - ${d.price} DA\nNom: ${f.name}\nPaiement: ${f.payment}`);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="x" onClick={onClose}>×</button>
        {d ? (
          <>
            <h3>Commande enregistrée ✅</h3>
            <p>Envoyez-nous la confirmation sur WhatsApp pour finaliser le paiement.</p>
            <a className="btn" href={`https://wa.me/${WA}?text=${msg}`} target="_blank" rel="noreferrer">Continuer sur WhatsApp</a>
          </>
        ) : (
          <form onSubmit={submit}>
            <h3>{product.name}</h3>
            <select value={f.duration} onChange={set('duration')}>
              {product.durations.map((x) => <option key={x.label} value={x.label}>{x.label} — {x.price} DA</option>)}
            </select>
            <input required placeholder="Nom complet" value={f.name} onChange={set('name')} />
            <input required placeholder="Téléphone WhatsApp" value={f.phone} onChange={set('phone')} />
            <input type="email" placeholder="Email (optionnel)" value={f.email} onChange={set('email')} />
            <select value={f.payment} onChange={set('payment')}>{PAYMENTS.map((p) => <option key={p}>{p}</option>)}</select>
            <textarea placeholder="Note (optionnel)" value={f.note} onChange={set('note')} />
            {state.err && <p className="err">{state.err}</p>}
            <button className="btn" disabled={state.busy}>{state.busy ? 'Envoi…' : 'Confirmer la commande'}</button>
          </form>
        )}
      </div>
    </div>
  );
}

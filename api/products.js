import { db, isAdmin } from './_lib/db.js';
import { Product } from './_lib/models.js';
export default async function handler(req, res) {
  try {
    await db();
    if (req.method === 'GET') {
      const filter = isAdmin(req) ? {} : { active: true };
      return res.json(await Product.find(filter).sort({ createdAt: -1 }));
    }
    if (!isAdmin(req)) return res.status(401).json({ error: 'Non autorisé' });
    if (req.method === 'POST') {
      const { name, description, durations } = req.body || {};
      return res.status(201).json(await Product.create({ name, description, durations }));
    }
    if (req.method === 'DELETE') {
      await Product.findByIdAndDelete(req.query.id);
      return res.json({ ok: true });
    }
    res.status(405).json({ error: 'Méthode non permise' });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

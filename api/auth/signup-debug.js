// Legacy diagnostic route is deliberately unavailable in production.
export default function handler(req, res) {
  return res.status(410).json({ error: 'This diagnostic endpoint is no longer available.' });
}

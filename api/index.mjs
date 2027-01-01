// Eingang für Vercel: Alle Aufrufe auf /api/… landen hier (siehe vercel.json)
import app from '../server/app.js';
export default {fetch:request=>app.fetch(request)};

// Cloudflare giriş noktası. Workers ana dosyada yalnızca handler dışa aktarılmasına izin verir;
// tüm mantık src/sunucu.ts içinde (testler oradan içe aktarır).
import { Env, isle } from './sunucu';

export default { fetch: (req: Request, env: Env) => isle(req, env) };

// Comunicação em tempo real via Firebase Realtime Database.
// Estrutura: jogos/{CODIGO}/sorteadas      -> [5, 22, 41, ...]
//            jogos/{CODIGO}/jogadores/{ID}  -> { nome, entrou }
//            jogos/{CODIGO}/premios/{CHAVE} -> { id, nome, tipo, qual, bola, ordem, ts }
const Sync = (() => {
  const ativo = !!(window.FIREBASE_CONFIG && window.firebase);
  let db = null;
  if (ativo) {
    firebase.initializeApp(window.FIREBASE_CONFIG);
    db = firebase.database();
  }
  const ref = (codigo, caminho) => db.ref(`jogos/${codigo}` + (caminho ? '/' + caminho : ''));
  const lista = v => Array.isArray(v) ? v.filter(n => typeof n === 'number')
    : v && typeof v === 'object' ? Object.values(v).filter(n => typeof n === 'number') : [];

  function aoConectar(cb) {
    if (!ativo) return;
    db.ref('.info/connected').on('value', s => cb(!!s.val()));
  }

  return { ativo, ref, lista, aoConectar };
})();

// Núcleo do bingo: geração determinística de cartelas (mesmo código + número = mesma cartela)
const Bingo = (() => {
  const LETRAS = ['B', 'I', 'N', 'G', 'O'];
  const MAX = 75;

  // Hash de string -> semente de 32 bits (xmur3)
  function hashSeed(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  }

  // Gerador pseudo-aleatório com semente (mulberry32)
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function normalizarCodigo(codigo) {
    return String(codigo || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  }

  // Retorna matriz [coluna][linha]; centro (N, linha 2) = 0 (espaço livre)
  // idCartela: código aleatório da cartela (ex.: "K7P2X")
  function gerarCartela(codigo, idCartela) {
    const rand = rng(hashSeed(normalizarCodigo(codigo) + '#' + normalizarCodigo(idCartela)));
    const colunas = [];
    for (let c = 0; c < 5; c++) {
      const pool = [];
      for (let n = c * 15 + 1; n <= c * 15 + 15; n++) pool.push(n);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      colunas.push(pool.slice(0, 5).sort((a, b) => a - b));
    }
    colunas[2][2] = 0;
    return colunas;
  }

  function letraDe(n) {
    return LETRAS[Math.floor((n - 1) / 15)];
  }

  // Sem letras/números ambíguos (0/O, 1/I) para facilitar ditar o código
  function codigoAleatorio(tamanho) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    const arr = new Uint32Array(tamanho);
    crypto.getRandomValues(arr);
    for (const v of arr) s += chars[v % chars.length];
    return s;
  }
  const gerarCodigoJogo = () => codigoAleatorio(6);
  const gerarIdCartela = () => codigoAleatorio(5);

  // URL base da pasta do site (funciona em usuario.github.io/repositorio/)
  function baseUrl() {
    return location.href.replace(/[^/]*([?#].*)?$/, '');
  }

  // Link único do jogo: é o que vai no QR code
  function linkEntrada(codigo) {
    return `${baseUrl()}cartela.html?j=${normalizarCodigo(codigo)}`;
  }

  // Confere uma cartela contra as bolas sorteadas
  function conferir(cartela, sorteadas) {
    const set = new Set(sorteadas);
    const marcado = (c, l) => cartela[c][l] === 0 || set.has(cartela[c][l]);
    const linhas = [], colunas = [], diagonais = [];
    for (let l = 0; l < 5; l++) if ([0, 1, 2, 3, 4].every(c => marcado(c, l))) linhas.push(l + 1);
    for (let c = 0; c < 5; c++) if ([0, 1, 2, 3, 4].every(l => marcado(c, l))) colunas.push(LETRAS[c]);
    if ([0, 1, 2, 3, 4].every(i => marcado(i, i))) diagonais.push('principal');
    if ([0, 1, 2, 3, 4].every(i => marcado(i, 4 - i))) diagonais.push('secundária');
    let total = 0;
    for (let c = 0; c < 5; c++) for (let l = 0; l < 5; l++) if (marcado(c, l)) total++;
    return { linhas, colunas, diagonais, cheia: total === 25, total, marcado };
  }

  // Regras: vale cada linha, cada coluna e a cartela cheia (sem diagonais)
  function premios(cartela, sorteadas) {
    const r = conferir(cartela, sorteadas);
    const lista = [];
    r.linhas.forEach(l => lista.push({ tipo: 'linha', qual: String(l) }));
    r.colunas.forEach(c => lista.push({ tipo: 'coluna', qual: c }));
    if (r.cheia) lista.push({ tipo: 'cheia', qual: 'X' });
    return lista;
  }

  function rotuloPremio(p) {
    if (p.tipo === 'linha') return 'Linha ' + p.qual;
    if (p.tipo === 'coluna') return 'Coluna ' + p.qual;
    return 'Cartela cheia';
  }

  const chavePremio = (idCartela, p) => `${idCartela}_${p.tipo}_${p.qual}`;

  return { LETRAS, MAX, gerarCartela, letraDe, gerarCodigoJogo, gerarIdCartela, linkEntrada, normalizarCodigo,
    conferir, premios, rotuloPremio, chavePremio };
})();

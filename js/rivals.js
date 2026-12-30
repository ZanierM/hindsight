// Who you're not allowed to lose to, who's in the other dugout, and who he used to be.
import { fresh } from './paper.js';
import { S, C, F, name, last, age, clamp, hash, isMe, chance, pick, by, quals, T0, POS } from './core.js';
import { trait } from './mind.js';

/* the real ones. Everybody who lives there could write this list out in the dark */
const L_ = {
  gb: "Arsenal-Spurs|Liverpool-Everton|Man Utd-Man City|Man Utd-Liverpool|Man Utd-Leeds|Newcastle-Sunderland|Boro-Sunderland|Aston Villa-Birmingham|West Brom-Wolves|West Brom-Aston Villa|Chelsea-Fulham|Chelsea-Spurs|QPR-Fulham|Brentford-Fulham|Crystal Palace-Brighton|West Ham-Millwall|West Ham-Spurs|Derby-Nott'm Forest|Leicester-Nott'm Forest|Leicester-Coventry|Leicester-Derby|Ipswich-Norwich|Southampton-Portsmouth|Bournemouth-Southampton|Blackburn-Burnley|Preston-Blackpool|Bolton-Wigan|Sheff Utd-Sheff Wed|Leeds-Huddersfield|Leeds-Bradford|Bristol City-Bristol Rov|Cardiff-Swansea|Cardiff-Bristol City|Wrexham-Chesterfield|Wrexham-Shrewsbury|Stoke-Port Vale|Watford-Luton|Charlton-Millwall|Charlton-Crystal Palace|Wimbledon-MK Dons|Oxford-Swindon|Oxford-Reading|Barnsley-Sheff Wed|Doncaster-Rotherham|Hull-Grimsby|Lincoln-Grimsby|Scunthorpe-Grimsby|Notts County-Mansfield|Mansfield-Chesterfield|Plymouth-Exeter|Cambridge-Peterborough|Northampton-Peterborough|Colchester-Southend|Colchester-Ipswich|Orient-Southend|Gillingham-Millwall|Wycombe-Colchester|Stockport-Oldham|Oldham-Rochdale|Accrington-Burnley|Crewe-Port Vale|Walsall-Shrewsbury|Fleetwood-Blackpool|Tranmere-Wigan|Newport-Cardiff|Cheltenham-Forest Green|Crawley-Stevenage|Barnet-Wealdstone|York-Harrogate|Carlisle-Barrow|Hartlepool-Gateshead|Aldershot-Woking|Yeovil-Exeter|Halifax-Bradford|Altrincham-Stockport|Worthing-Crawley|Boston-Lincoln|Salford-Oldham",
  sc: "Celtic-Rangers|Hearts-Hibs|Dundee-Dundee Utd|Aberdeen-Rangers|St Mirren-Morton|Dunfermline-Falkirk|Raith-Dunfermline|Kilmarnock-Ayr|Partick-Queen's Park",
  es: 'Real Madrid-Barcelona|Real Madrid-Atlético|Barcelona-Espanyol|Sevilla-Betis|Athletic-Sociedad|Celta-Deportivo|Valencia-Levante|Valencia-Villarreal|Rayo-Getafe|Getafe-Leganés|Oviedo-Sporting|Las Palmas-Tenerife|Alavés-Athletic|Osasuna-Athletic|Málaga-Granada|Racing-Oviedo|Girona-Espanyol|Elche-Levante',
  it: 'Inter-Milan|Juve-Torino|Juve-Inter|Roma-Lazio|Genoa-Sampdoria|Napoli-Roma|Napoli-Juve|Bologna-Modena|Bologna-Fiorentina|Fiorentina-Juve|Hellas Verona-Vicenza|Parma-Modena|Padova-Vicenza|Pisa-Empoli|Atalanta-Milan|Venezia-Padova|Cesena-Bologna|Benevento-Avellino|Monza-Como',
  de: 'Dortmund-Schalke|Bayern-Dortmund|Bayern-Stuttgart|Köln-Gladbach|Köln-Leverkusen|Hamburg-Werder|Hamburg-St. Pauli|Union Berlin-Hertha BSC|Frankfurt-Mainz|Frankfurt-Darmstadt 98|Nürnberg-Greuther Fürth|Bayern-Nürnberg|Hannover 96-Eintracht Braunschweig|Stuttgart-Karlsruher|Bochum-Dortmund|Magdeburg-Dynamo Dresden|Kaiserslautern-Karlsruher|Freiburg-Stuttgart|Arminia Bielefeld-Paderborn',
  fr: 'PSG-Marseille|Lyon-Saint-Étienne|Lille-Lens|Nice-Monaco|Rennes-Nantes|PSG-Paris FC|Metz-Nancy|Le Havre-Rennes|Brest-Rennes|Lorient-Brest|Strasbourg-Metz|Lyon-Marseille|Red Star-Paris FC|Boulogne-USL Dunkerque|EA Guingamp-Brest',
  nl: 'Ajax-Feyenoord|Ajax-PSV|Feyenoord-Sparta|Twente-Heracles|PSV-Eindhoven|Groningen-Heerenveen|ADO-Feyenoord|Utrecht-Ajax|Vitesse-NEC|NAC Breda-Willem II|Roda-MVV Maastricht|Zwolle-GA Eagles|Heerenveen-Cambuur|AZ-Ajax|Emmen-Groningen',
  pt: 'Benfica-Sporting|Benfica-Porto|Porto-Sporting|Braga-Vitória SC|Nacional-Marítimo',
  be: 'Brugge-Cercle Brugge|Brugge-Anderlecht|Anderlecht-Standard|Anderlecht-Union SG|Standard-Charleroi|Genk-Sint-Truiden|Gent-Brugge|Antwerp-Anderlecht',
  tr: 'Galatasaray-Fenerbahçe|Beşiktaş-Galatasaray|Beşiktaş-Fenerbahçe|Trabzonspor-Fenerbahçe|Trabzonspor-Rizespor',
  gr: 'Olympiacos-Panathinaikos|AEK-Olympiacos|AEK-Panathinaikos|PAOK-Aris|PAOK-Olympiacos',
  at: 'Rapid Wien-Austria Wien|Sturm Graz-Grazer AK|Salzburg-Rapid Wien|Altach-Austria Lustenau',
  ch: 'Zürich-Grasshoppers|Basel-Zürich|Young Boys-Thun|Servette-Lausanne-Sport|Basel-Young Boys',
  dk: 'Brøndby-Copenhagen|AGF-Randers|Lyngby-Nordsjælland|Midtjylland-Viborg',
  hr: 'Dinamo Zagreb-Hajduk|Hajduk-HNK Rijeka|Dinamo Zagreb-Lokomotiva',
  no: 'Rosenborg-Brann|Lillestrøm-Valerenga|Bodø/Glimt-Tromsø|Molde-Rosenborg|Viking-Brann|Strømsgodset-Lillestrøm',
  se: 'AIK-Djurgården|AIK-Hammarby|Djurgården-Hammarby|Göteborg-Örgryte|Göteborg-Häcken|Göteborg-GAIS|Malmö-Göteborg',
  sa: 'Al Hilal-Al Nassr|Al Ittihad-Al Ahli|Al Hilal-Al Ittihad',
  us: 'LA Galaxy-LAFC|NYCFC-NY Red Bulls|Portland-Seattle|Seattle-Vancouver|Dallas-Houston|Toronto-Montréal|Columbus-Cincinnati|Philadelphia-NY Red Bulls|Kansas City-St. Louis|Miami-Orlando City|D.C.-NY Red Bulls|San Jose-LA Galaxy|Atlanta-Orlando City|Austin-Houston',
  mx: 'América-Chivas|América-Cruz Azul|América-Pumas|Chivas-Atlas|Monterrey-Tigres|Cruz Azul-Pumas|Toluca-América',
  br: 'Flamengo-Fluminense|Flamengo-Vasco|Fluminense-Botafogo|Corinthians-Palmeiras|São Paulo-Corinthians|Palmeiras-São Paulo|Santos-Corinthians|Grêmio-Internacional|Cruzeiro-Atlético-MG|Bahia-Vitória|Athletico-PR-Coritiba|Ceará-Fortaleza|Goiás-Vila Nova|Náutico-Sport Recife',
  ar: "River-Boca|Racing-Independiente|San Lorenzo-Huracán|Central-Newell's|Estudiantes-Gimnasia La Plata|Banfield-Lanús|Belgrano-Talleres|Instituto-Talleres|Platense-Tigre",
  co: 'Millonarios-Santa Fe|Atletico Nacional-Independiente Medellin|America de Cali-Deportivo Cali|Millonarios-Atletico Nacional',
  cl: 'Colo-Colo-Universidad de Chile|Colo-Colo-Universidad Catolica|Universidad de Chile-Universidad Catolica',
  jp: 'Gamba Osaka-Cerezo Osaka|Urawa Reds-Kashima Antlers|Tokyo-Tokyo Verdy|Tokyo-Kawasaki Frontale|Yokohama F. Marinos-Kawasaki Frontale',
  au: 'Melbourne Victory-Melbourne City|Sydney-Western Sydney Wanderers|Sydney-Melbourne Victory|Wellington Phoenix-Auckland'
};
let M = null,
  of = null;
const key = (a, b) => (a < b ? a + '_' + b : b + '_' + a);
/* names have hyphens in them, so find the split that leaves two clubs */
function map() {
  if (M && of === S.G) return M;
  of = S.G;
  M = new Map();
  const N = {};
  for (const c of S.G.clubs) if (c.lg !== 'EUR') (N[c.cc] ||= {})[c.s] ??= c.id;
  for (const cc in L_)
    for (const p of L_[cc].split('|')) {
      const w = p.split('-');
      for (let k = 1; k < w.length; k++) {
        const a = N[cc]?.[w.slice(0, k).join('-')],
          b = N[cc]?.[w.slice(k).join('-')];
        if (a != null && b != null) {
          M.set(key(a, b), 1);
          break;
        }
      }
    }
  return M;
}
export const pairs = () => map().size;
/* 1 if it's always been one, 2 if it's become one because of you */
export const derby = (a, b) => (map().get(key(a, b)) ? 1 : (S.G.feud?.[key(a, b)] || 0) >= 5 ? 2 : 0);
export const foes = c => {
  const o = [];
  for (const k of map().keys()) {
    const [a, b] = k.split('_').map(Number);
    if (a === c) o.push(b);
    else if (b === c) o.push(a);
  }
  for (const k in S.G.feud || {}) {
    const [a, b] = k.split('_').map(Number);
    if (S.G.feud[k] >= 5 && !map().get(k) && (a === c || b === c)) o.push(a === c ? b : a);
  }
  return o;
};
/* things that make people remember an afternoon */
export function heat(a, b, v) {
  const f = (S.G.feud ||= {}),
    k = key(a, b),
    was = f[k] || 0;
  f[k] = Math.round((was + v) * 10) / 10;
  return was < 5 && f[k] >= 5 && !map().get(k);
}
/* once a year everybody forgets a bit */
export function cool() {
  const f = S.G.feud || {};
  for (const k in f) {
    f[k] = Math.round(f[k] * 7) / 10;
    if (f[k] < 0.5) delete f[k];
  }
}

// ---------- you've played. a and b are goals, ours first
export function after(op, a, b, x) {
  const G = S.G,
    out = [],
    d = derby(G.me, op),
    X = C(op),
    m = X.mgr,
    w = a > b ? 'w' : a < b ? 'l' : 'd';
  if (m && !m.care) {
    const v = ((G.my.vs ||= {})[m.n] ||= { p: 0, w: 0, d: 0, l: 0 });
    v.p++;
    v[w]++;
    v.c = op;
    v.g = [a, b];
    v.t = G.day;
    /* he takes a view */
    if (v.p >= 4 && v.w - v.l >= 3 && !v.said) {
      v.said = 1;
      out.push({
        from: m.n,
        t: 'Well played, again',
        b: fresh([
          `That's ${v.w} times out of ${v.p} now. I've stopped telling my wife who we've got. You know what I'm going to do before I do, and I'd like to know how, because some weeks I'd like to know myself.`,
          `${v.w} out of ${v.p}. My chairman has asked if there's something personal. I said no, it's tactical, and he said that was worse.`,
          `I had a plan for you this time. I had it laminated. That's ${v.w} out of ${v.p}, and I've got a laminated plan.`,
          `We drew up the fixtures at home and my son put a frowning face next to yours. ${v.w} times out of ${v.p}. He's six. He's not wrong.`,
          `${v.w} from ${v.p}. If you're ever stuck for work, come and tell me what I'm doing.`
        ])
      });
    } else if (v.p >= 4 && v.l - v.w >= 3 && !v.said) {
      v.said = 1;
      out.push({
        from: m.n,
        t: 'See you next season',
        b: fresh([
          `${v.l} out of ${v.p}. I do look forward to playing you. I shouldn't write it down, but my secretary says it's true, and she does the fixtures in green.`,
          `That's ${v.l} in ${v.p}. I don't want you to change anything. I've told everybody you're a very difficult opponent, so that it counts.`,
          `${v.l} from ${v.p} now. My players ask when we've got you again. I tell them it's rude to ask.`,
          `Another one. ${v.l} out of ${v.p}. If it helps, I've no idea what we're doing right either.`
        ])
      });
    }
  }
  /* a feud needs a reason: a cup tie, a late one, a card, a big one */
  const h = (x.ko ? 1.2 : 0) + (x.late ? 1 : 0) + (x.red || 0) * 0.8 + (Math.abs(a - b) > 3 ? 1 : 0) + (x.big > 0.5 ? 1 : 0);
  if (h > 0.9 && heat(G.me, op, h))
    out.push({
      from: 'pike',
      t: `${X.s}, again`,
      b: `I'm calling it a rivalry. You've had cards, you've had a cup tie, you've had a winner after everybody had gone for the bus. There's nothing on a map to say why you and ${X.s} should hate each other. There is now.`
    });
  if (d) {
    G.fan = clamp(G.fan + (w === 'w' ? 7 : w === 'l' ? -9 : -1), 2, 99);
    G.bd = clamp(G.bd + (w === 'w' ? 2 : w === 'l' ? -2 : 0), 0, 100);
    G.my.der ||= [0, 0, 0];
    G.my.der[w === 'w' ? 0 : w === 'd' ? 1 : 2]++;
  }
  return out;
}
export const met = n => S.G.my.vs?.[n];

// ---------- men with ideas. They take them with them
export const IDEAS = {
  press: { n: 'Hunt it down', t: 'chases it', st: { press: 1, line: 1, tempo: 1, direct: 0, width: 0, ment: 0 } },
  keep: { n: 'Keep the ball', t: 'keeps the ball', st: { press: 0, line: 1, tempo: -1, direct: -1, width: 1, ment: 0 } },
  wait: { n: 'Wait, then go', t: 'waits and then goes', st: { press: -1, line: -1, tempo: 1, direct: 1, width: 0, ment: 0 } },
  long: { n: 'Get it forward', t: 'gets it forward', st: { press: 0, line: 0, tempo: 1, direct: 1, width: 1, ment: 0 } },
  wide: { n: 'Down the sides', t: 'goes down the sides', st: { press: 0, line: 0, tempo: 0, direct: 0, width: 1, ment: 1 } },
  shut: { n: 'Shut the door', t: 'shuts the door', st: { press: -1, line: -1, tempo: -1, direct: 0, width: -1, ment: -1 } }
};
/* which one he's nearest to, for the ones who were here before anybody asked */
export function idea(m) {
  if (!m?.st) return null;
  if (m.id) return IDEAS[m.id];
  let b = null,
    bv = 99;
  for (const k in IDEAS) {
    let v = 0;
    for (const q in IDEAS[k].st) v += Math.abs((m.st[q] || 0) - IDEAS[k].st[q]);
    if (v < bv) {
      bv = v;
      b = k;
    }
  }
  return bv < 3 ? IDEAS[b] : null;
}
export const think = () => pick(['press', 'press', 'keep', 'keep', 'wait', 'wait', 'long', 'wide', 'wide', 'shut']);
/* who he likes to buy: -1 the ones with it all to do, 1 the ones who've done it */
const code = s => {
  let h = 5;
  for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) % 65521;
  return h;
};
export const taste = m => {
  if (!m || m.care) return 0;
  const h = hash(code(m.n), 77);
  return h < 0.3 ? -1 : h > 0.78 ? 1 : 0;
};

/* what a manager's idea makes him look for: up to about a point and a half either way, on top of whether the man's any good */
const LOOK = {
  press: [1, 13, 4],
  keep: [6, 8, 7],
  wait: [0, 5, 14],
  long: [3, 2, 10],
  wide: [0, 9, 1],
  shut: [5, 4, 3]
};
export const wants = m => {
  const l = LOOK[m?.id];
  if (!l || m.care) return () => 0;
  return i => {
    const q = quals(i),
      a = S.G.P.ab[i] / 10,
      t = T0[POS[S.G.P.p1[i]]];
    let v = 0;
    for (const k of l) v += q[k] - a - t[k];
    return clamp(v * 0.07, -1.5, 1.5);
  };
};

// ---------- the ones who couldn't stay away
/* he's stopped playing. Some of them were always going to end up with a whistle */
export function hung(i) {
  const G = S.G,
    P = G.P,
    c = P.club[i],
    was = P.capps[i] > 15 && (G.mem[i] || []).some(m => m[2] === G.me);
  if (age(i) < 31 || trait(i, 'lea') < (was ? 10 : 13) || P.ab[i] < 560) return;
  const l = (G.ex ||= []);
  l.push({
    n: name(i),
    nat: P.nat[i],
    b: P.born[i],
    d: G.day,
    rep: Math.round(clamp(P.ab[i] / 10 - 16 + (trait(i, 'lea') - 12), 42, 68)),
    tag:
      trait(i, 'tem') < 7
        ? 'a shouter'
        : trait(i, 'pro') > 15
          ? 'a disciplinarian'
          : trait(i, 'lea') > 16
            ? 'a motivator'
            : trait(i, 'pre') < 7
              ? 'a tinkerer'
              : pick(['a thinker', 'a talker', 'a pragmatist', 'a charmer', 'a gambler']),
    /* they coach the way they were coached */
    id: c >= 0 && !isMe(c) ? C(c).mgr?.id : null,
    my: was && G.me >= 0 ? 1 : 0,
    /* what he'd remember about you, if anybody asked him */
    ...(was && G.me >= 0
      ? {
          i,
          ty: G.dn?.[i]?.slice(0, 2) || [0, 0],
          kp: (G.dy?.[i] || []).some(e => e[1] === 'kept') ? 1 : 0,
          bk: (G.dy?.[i] || []).some(e => e[1] === 'broke') ? 1 : 0
        }
      : {})
  });
  if (l.length > 90) l.splice(0, l.length - 90);
}
/* somebody young, cheap and famous round here. About one appointment in five */
export function oldBoy(c) {
  const G = S.G,
    l = G.ex || [];
  if (!l.length || !chance(0.3)) return null;
  const ok = l.filter(x => G.day - x.d > 200 && Math.abs(x.rep - c.rep) < 8);
  if (!ok.length) return null;
  const x = ok.sort((a, b) => (b.my || 0) - (a.my || 0))[0];
  l.splice(l.indexOf(x), 1);
  return {
    n: x.n,
    nat: x.nat,
    age: Math.max(33, Math.round((G.day + 16983 - x.b) / 365.25)),
    rep: x.rep,
    tag: x.tag,
    id: x.id || think(),
    won: 0,
    old: 1,
    my: x.my,
    ...(x.ty ? { i: x.i, ty: x.ty, kp: x.kp, bk: x.bk } : {})
  };
}

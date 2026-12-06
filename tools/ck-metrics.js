'use strict';

// Расчёт метрик Чидамбера–Кемерера (WMC, DIT, NOC, CBO, RFC, LCOM) по исходным текстам src/.
// Запуск: node tools/ck-metrics.js   (вывод — JSON)
const fs = require('fs');
const path = require('path');
const acorn = require('acorn');
const walk = require('acorn-walk');

const SRC = path.join(__dirname, '..', 'src');
// Зависимости, внедряемые через конструктор (по диаграмме проектных классов): поле -> класс
const INJECTED = {
  CheckInService: ['BookingProvider', 'Flight', 'CheckInPolicy', 'SeatLockManager', 'BoardingPassService'],
  SeatLockManager: ['InMemoryStore'],
  SmsObserver: [],
  PushObserver: [],
  GdsAdapter: ['AmadeusClient'],
};

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith('.js') && e.name !== 'index.js' ? [path.join(dir, e.name)] : []);
}

const classes = {};
for (const f of files(SRC)) {
  const ast = acorn.parse(fs.readFileSync(f, 'utf8'), { ecmaVersion: 2022, sourceType: 'script' });
  walk.simple(ast, {
    ClassDeclaration(node) {
      classes[node.id.name] = { name: node.id.name, node, file: path.relative(SRC, f), sup: node.superClass ? node.superClass.name : null };
    },
  });
}
const names = Object.keys(classes);

function complexity(fn) {
  let c = 1;
  walk.full(fn, (n) => {
    if (['IfStatement', 'ForStatement', 'ForOfStatement', 'ForInStatement', 'WhileStatement', 'DoWhileStatement',
      'CatchClause', 'ConditionalExpression'].includes(n.type)) c += 1;
    if (n.type === 'SwitchCase' && n.test) c += 1;
    if (n.type === 'LogicalExpression') c += 1;
  });
  return c;
}

function src(node, text) {
  return text.slice(node.start, node.end);
}

const out = [];
for (const cls of Object.values(classes)) {
  const text = fs.readFileSync(path.join(SRC, cls.file), 'utf8');
  const methods = cls.node.body.body.filter((m) => m.type === 'MethodDefinition');
  const own = methods.filter((m) => m.kind !== 'constructor').map((m) => m.key.name);
  let wmc = 0;
  const attrsByMethod = {};
  const called = new Set();
  const refs = new Set();
  for (const m of methods) {
    wmc += complexity(m.value);
    const attrs = new Set();
    walk.full(m.value, (n) => {
      if (n.type === 'MemberExpression' && n.object.type === 'ThisExpression' && !n.computed) attrs.add(n.property.name);
      if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && !n.computed) {
        if (n.callee.object.type !== 'ThisExpression') called.add(`${src(n.callee.object, text)}.${n.callee.property.name}`);
      }
      if (n.type === 'NewExpression' && n.callee.type === 'Identifier' && names.includes(n.callee.name)) refs.add(n.callee.name);
      if (n.type === 'Identifier' && names.includes(n.name) && n.name !== cls.name) refs.add(n.name);
    });
    if (m.kind !== 'constructor') attrsByMethod[m.key.name] = attrs;
  }
  // методы, вызываемые через this (собственные), в RFC не дублируются
  for (const n of INJECTED[cls.name] || []) refs.add(n);
  if (cls.sup && names.includes(cls.sup)) refs.add(cls.sup);
  // DIT и NOC
  let dit = 0;
  for (let c = cls.sup; c && classes[c]; c = classes[c].sup) dit += 1;
  const noc = Object.values(classes).filter((x) => x.sup === cls.name).length;
  // LCOM по Чидамберу–Кемереру
  const ms = Object.keys(attrsByMethod);
  let p = 0;
  let q = 0;
  for (let i = 0; i < ms.length; i += 1) {
    for (let j = i + 1; j < ms.length; j += 1) {
      const shared = [...attrsByMethod[ms[i]]].some((a) => attrsByMethod[ms[j]].has(a));
      if (shared) q += 1; else p += 1;
    }
  }
  out.push({
    name: cls.name, file: cls.file, methods: own.length, wmc, dit, noc, cbo: refs.size,
    cboList: [...refs].sort(), rfc: own.length + called.size, lcom: Math.max(p - q, 0), p, q,
  });
}
console.log(JSON.stringify(out.sort((a, b) => a.name.localeCompare(b.name)), null, 2));

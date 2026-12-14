// Regressão da v0.10.0 (Actions #12 + deep-link "inativo" no site):
// 1) a varredura UTF-8 incluía .git/index no CI — corrigida em
//    integracao.test.mjs excluindo .git/node_modules;
// 2) o navegador serviu index/catalogo novos com src/app.js antigo
//    em cache, então hash não era lido nem escrito. Correção:
//    cache-busting versionado no script do index.html, cobrado aqui
//    contra a versão do package.json;
// 3) nenhum teste executava o boot real do app.js com hash. Este
//    smoke roda app.js num processo filho com DOM mínimo e cobra
//    cena/passo/toast resultantes — teria pego import quebrado,
//    arquivo faltando e router não ligado.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const STUB = `
const hash = process.argv[1];
const els = {};
function mk(id){return {id,children:[],style:{},classList:{toggle(){}},
  setAttribute(){},append(...a){this.children.push(...a)},
  appendChild(c){this.children.push(c);return c},addEventListener(){},
  getContext:()=>new Proxy({canvas:{width:800,height:500}},
    {get:(t,p)=>p in t?t[p]:(()=>{})}),
  width:800,height:500,clientWidth:800,clientHeight:500,
  parentElement:{clientWidth:800},
  getBoundingClientRect:()=>({width:800,height:500})};}
globalThis.window={location:{hash},matchMedia:()=>({matches:true}),
  addEventListener(){},devicePixelRatio:1};
globalThis.history={pushState:(s,t,u)=>{window.location.hash=u},
  replaceState:(s,t,u)=>{window.location.hash=u}};
globalThis.document={title:"",body:{classList:{toggle(){}}},
  getElementById:id=>els[id]??=mk(id),createElement:()=>mk("x"),
  querySelectorAll:()=>[]};
globalThis.requestAnimationFrame=()=>{};
await import(process.argv[2]);
console.log(JSON.stringify({title:document.title,
  hash:window.location.hash,step:els.stepCount?.textContent,
  kicker:els.sceneKicker?.textContent,
  toast:els.toast?.textContent??null,
  toastHidden:els.toast?.hidden??null}));
`;

function boot(hash) {
  const out = execFileSync(process.execPath,
    ["--input-type=module", "-e", STUB, hash,
     join(root, "src/app.js")],
    { cwd: root, encoding: "utf8" });
  return JSON.parse(out.trim().split("\n").at(-1));
}

test("boot com hash: cena e passo do deep-link são exibidos", () => {
  const doppler = boot("#fisica-efeito-doppler?passo=4");
  assert.match(doppler.title, /Efeito Doppler/);
  assert.equal(doppler.step, "4 / 4");
  assert.equal(doppler.hash, "#fisica-efeito-doppler?passo=4");
  const fracoes = boot("#matematica-fracoes?passo=3");
  assert.match(fracoes.title, /Frações/);
  assert.equal(fracoes.step, "3 / 4");
});

test("boot com hash: clamp, inválido com toast e normalização", () => {
  assert.equal(boot("#matematica-fracoes?passo=99").step, "4 / 4");
  const invalido = boot("#inexistente");
  assert.equal(invalido.hash, "#matematica-fracoes");
  assert.equal(invalido.toast,
    "Cena não encontrada; exibindo cena inicial.");
  assert.equal(invalido.toastHidden, false);
});

test("index.html: script com cache-busting da versão atual", () => {
  const { version } = JSON.parse(
    readFileSync(join(root, "package.json"), "utf8"));
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(html.includes(`src="src/app.js?v=${version}"`),
    "index.html deve carregar app.js?v=<versão do package.json>");
  assert.ok(html.includes(`IsoLab v${version}`),
    "rodapé deve mostrar a versão do package.json");
});

test("imports de src/: todo import relativo resolve p/ arquivo presente", () => {
  const files = [];
  const walk = dir => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".js")) files.push(p);
    }
  };
  walk(join(root, "src"));
  assert.ok(files.length > 60);
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/from\s+"(\.[^"]+)"/g)) {
      const target = resolve(dirname(file), m[1]);
      assert.ok(existsSync(target),
        `${file.slice(root.length + 1)} importa ${m[1]} inexistente`);
    }
  }
});

test("index.html: importmap versiona o grafo inteiro de módulos", () => {
  // Regressão v0.12.0: site em branco no navegador real sem nenhum
  // JS de runtime ter mudado — só app.js tinha ?v= e os submódulos
  // por URL limpa ficaram sujeitos a cache velho/falho do deploy.
  const { version } = JSON.parse(
    readFileSync(join(root, "package.json"), "utf8"));
  const html = readFileSync(join(root, "index.html"), "utf8");
  const m = html.match(/<script type="importmap">\s*([\s\S]*?)\s*<\/script>/);
  assert.ok(m, "index.html deve ter importmap antes do módulo");
  assert.ok(html.indexOf('type="importmap"') <
    html.indexOf('type="module"'),
    "importmap deve vir antes do script module");
  const { imports } = JSON.parse(m[1]);
  const files = [];
  const walk = dir => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".js")) files.push(p);
    }
  };
  walk(join(root, "src"));
  assert.ok(files.length > 60);
  for (const file of files) {
    const rel = "./" + file.slice(root.length + 1);
    assert.equal(imports[rel], `${rel}?v=${version}`,
      `${rel} deve estar no importmap com ?v=${version}`);
  }
  for (const [key, value] of Object.entries(imports))
    assert.ok(existsSync(join(root, key.slice(2))),
      `importmap aponta p/ arquivo inexistente: ${key} -> ${value}`);
  assert.ok(html.includes(`assets/css/app.css?v=${version}`),
    "CSS também versionado");
  assert.ok(html.includes("__isolabBootTimer"),
    "vigia de boot presente: falha de carga avisa, não fica em branco");
});

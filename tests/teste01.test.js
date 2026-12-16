'use strict';

var assert = require('assert');
var fs = require('fs');
var path = require('path');

var Utils = require('../js/utils.js');
var Catalog = require('../js/catalog.js');
var Engine = require('../js/engine.js');
var Exporter = require('../js/exporter.js');
var SampleData = require('../js/sample-data.js');

var catalog = Catalog.getDefaultCatalog();
var project = SampleData.createRealTest01Project();
var calc = Engine.calculateProject(project, catalog);

var passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('✓ ' + name);
  } catch (err) {
    console.error('✗ ' + name);
    console.error(err);
    process.exitCode = 1;
  }
}

test('T01-1. Nomenclatura padrão e metadados Midea V8', function () {
  assert.strictEqual(
    calc.identificacao.nomePadrao,
    'Lev - VRF - Residência Sra. Michelle e Sr. Geraldo - Rev00'
  );
  assert.strictEqual(calc.identificacao.marca, 'Midea');
  assert.strictEqual(calc.identificacao.numeroOrcamento, 'HVAC-RES-MG-REV03');
  assert.strictEqual(project.fragmentos.length, 3);
});

test('T01-2. Catálogo contém 1.1/4", 1.1/2" e marca Midea (com upgrade de v1.0)', function () {
  assert.ok(Catalog.findBitola(catalog, '1.1/4"'));
  assert.ok(Catalog.findBitola(catalog, '1.1/2"'));
  var midea = Catalog.findMarca(catalog, 'Midea');
  assert.strictEqual(midea.id, 'Midea');
  assert.strictEqual(midea.evaporadoras.length, 5);
  assert.strictEqual(midea.branchs.length, 5);

  // Simular upgrade não-destrutivo de catálogo v1.0 antigo
  var oldCat = {
    versao: '1.0',
    bitolas: catalog.bitolas.filter(function (b) { return b.pol !== '1.1/4"' && b.pol !== '1.1/2"'; }),
    paresBitolas: catalog.paresBitolas.slice(0, 3),
    isolamentos: catalog.isolamentos,
    insumosGerais: catalog.insumosGerais,
    marcas: catalog.marcas.filter(function (m) { return m.id !== 'Midea'; })
  };
  var upgraded = Catalog.validateCatalog(oldCat);
  assert.strictEqual(upgraded.versao, '1.1');
  assert.ok(Catalog.findBitola(upgraded, '1.1/4"'));
  assert.ok(Catalog.findBitola(upgraded, '1.1/2"'));
  assert.strictEqual(Catalog.findMarca(upgraded, 'Midea').id, 'Midea');
});

test('T01-3. Equipamentos, Branchs e Válvulas GBC (13 evap, 1 cond, 12 branchs, 26 GBC)', function () {
  assert.strictEqual(calc.equipamentos.totalEvaporadoras, 13);
  assert.strictEqual(calc.equipamentos.totalCondensadoras, 1);
  assert.strictEqual(calc.equipamentos.totalCondHp, 36);
  assert.strictEqual(calc.branchs.totalGeral, 12);

  var byBr = {};
  calc.branchs.lista.forEach(function (b) { byBr[b.codigo] = b.quantidade; });
  assert.strictEqual(byBr['FQZHN-04D'], 4);
  assert.strictEqual(byBr['FQZHN-03D'], 2);
  assert.strictEqual(byBr['FQZHN-02D'], 6);

  assert.strictEqual(calc.valvulasGBC.totalGeral, 26);
  var byGbc = {};
  calc.valvulasGBC.porBitola.forEach(function (g) { byGbc[g.bitola] = g.total; });
  assert.strictEqual(byGbc['1/4"'], 7);
  assert.strictEqual(byGbc['3/8"'], 3);
  assert.strictEqual(byGbc['1/2"'], 10);
  assert.strictEqual(byGbc['5/8"'], 3);
  assert.strictEqual(byGbc['7/8"'], 3);
});

test('T01-4. Solda Foscopper (16), Calços Neoprene (4) e Sifões Duplos (0)', function () {
  assert.strictEqual(calc.acessorios.soldaFoscopper.porEvaporadoras, 13);
  assert.strictEqual(calc.acessorios.soldaFoscopper.porCondensadoras, 3);
  assert.strictEqual(calc.acessorios.soldaFoscopper.total, 16);
  assert.strictEqual(calc.acessorios.calcosNeoprene.total, 4);
  assert.strictEqual(calc.acessorios.sifoesDuplos.total, 0);
  assert.strictEqual(calc.acessorios.sifoesDuplos.detalhesPrumadas.length, 3);
  assert.strictEqual(calc.acessorios.prumadasSemPlantaCorte.length, 0);
});

test('T01-5. Tubulações (folga +5% teto 5m), Luvas (> 3/4") e Curvas (B→B ×2 vs Manuais ×1)', function () {
  var rigMap = {};
  calc.tubulacoes.rigida.forEach(function (r) { rigMap[r.bitola] = r; });

  assert.ok(rigMap['1.1/4"']);
  assert.ok(rigMap['1.1/2"']);
  assert.strictEqual(rigMap['3/4"'].luvas, 0); // <= 3/4" -> 0 luvas
  assert.ok(rigMap['7/8"'].luvas > 0);
  assert.ok(rigMap['1"'].luvas > 0);
  assert.ok(rigMap['1.1/4"'].luvas > 0);
  assert.ok(rigMap['1.1/2"'].luvas > 0);

  // Curvas: UC->B1 tem 4 manuais (3/4" e 1.1/2"); B->B tem 11 curvas 90° => 22 calculadas por linha
  var crvMap = {};
  calc.curvas.porBitola.forEach(function (c) { crvMap[c.bitola] = c; });
  // 1.1/2": 4 B->B (t01_cob_2:2 + t01_n_10:1 + t01_n_12:1) * 2 = 8 + 4 manuais (t01_cob_1) = 12
  assert.strictEqual(crvMap['1.1/2"'].bb90Base, 4);
  assert.strictEqual(crvMap['1.1/2"'].bb90Calc, 8);
  assert.strictEqual(crvMap['1.1/2"'].man90, 4);
  assert.strictEqual(crvMap['1.1/2"'].total90, 12);
  // 1/4" e 3/8" aparecem apenas em trechos flexíveis => zero curvas!
  assert.strictEqual(crvMap['1/4"'], undefined);
  assert.strictEqual(crvMap['3/8"'], undefined);
});

test('T01-6. Gases estimados por linhas de líquido (Base vs +10%)', function () {
  assert.strictEqual(calc.gases.modoCalculo, 'estimado');
  assert.ok(calc.gases.cenarioBase.r410a > 0);
  assert.strictEqual(calc.gases.cenarioBase.r141b, Utils.round(calc.gases.cenarioBase.r410a * 0.5, 2));
  assert.strictEqual(calc.gases.cenarioBase.nitrogenio, calc.gases.cenarioBase.r410a);
  assert.strictEqual(calc.gases.cenarioMais10.r410a, Utils.round(calc.gases.cenarioBase.r410a * 1.1, 2));
  assert.strictEqual(calc.gases.cenarioAtivo.key, 'com_10');
});

test('T01-7. Exportar JSON, XLSX (7 abas) e CSV em /home/antigravity/lev-vrf/exemplos/', function () {
  var exemplosDir = path.join(__dirname, '..', 'exemplos');
  fs.mkdirSync(exemplosDir, { recursive: true });
  var baseName = Utils.sanitizeFilename(calc.identificacao.nomePadrao);

  var jsonPath = path.join(exemplosDir, baseName + '.json');
  fs.writeFileSync(jsonPath, JSON.stringify(project, null, 2), 'utf8');

  var xlsxBytes = Exporter.exportProjectXlsxBytes(project, calc, catalog);
  var xlsxPath = path.join(exemplosDir, baseName + '.xlsx');
  fs.writeFileSync(xlsxPath, Buffer.from(xlsxBytes));

  var items = Exporter.buildConsolidatedItemsTable(project, calc, catalog);
  var headers = ['Grupo', 'Codigo_Insumo', 'Descricao', 'Especificacao_Bitola', 'Unidade', 'Qtd_Medida', 'Qtd_Final', 'Observacao'];
  var rows = items.map(function (it) {
    return [it.grupo, it.codigo, it.descricao, it.especificacao, it.unidade, Utils.fmtNum(it.qtdMedida, 2), Utils.fmtNum(it.qtdFinal, 2), it.observacao];
  });
  var csvText = Utils.toCsv(headers, rows, ';');
  var csvPath = path.join(exemplosDir, baseName + '.csv');
  fs.writeFileSync(csvPath, csvText, 'utf8');

  assert.ok(fs.statSync(jsonPath).size > 2000);
  assert.ok(fs.statSync(xlsxPath).size > 4000);
  assert.ok(fs.statSync(csvPath).size > 1000);
});

console.log('\n=== RESUMO CONSOLIDADO — TESTE 01 (' + passed + ' testes OK) ===');
console.log('Identificação:', calc.identificacao.nomePadrao);
console.log('Tubulação Flexível -> Medido:', calc.tubulacoes.totais.flexivelMedidoM, 'm | Final:', calc.tubulacoes.totais.flexivelFinalM, 'm');
calc.tubulacoes.flexivel.forEach(function (t) {
  console.log('  [FX]', t.bitola, 'Med:', t.medidoM, 'm | +5%:', t.comFolgaM, 'm | Final:', t.finalM, 'm');
});
console.log('Tubulação Rígida -> Medido:', calc.tubulacoes.totais.rigidaMedidoM, 'm | Final:', calc.tubulacoes.totais.rigidaFinalM, 'm | Luvas:', calc.tubulacoes.totais.totalLuvas, 'un');
calc.tubulacoes.rigida.forEach(function (t) {
  console.log('  [RG]', t.bitola, 'Med:', t.medidoM, 'm | +5%:', t.comFolgaM, 'm | Final:', t.finalM, 'm | Luvas:', t.luvas);
});
console.log('Curvas Rígidas -> Total Geral:', calc.curvas.totais.totalGeral, 'un (B->B Base:', calc.curvas.totais.bb90Base, '×2 =', calc.curvas.totais.bb90Calc, '| Manuais:', calc.curvas.totais.man90, ')');
calc.curvas.porBitola.forEach(function (c) {
  console.log('  [CRV]', c.bitola, 'B->B:', c.bb90Base, '->', c.bb90Calc, '| Man:', c.man90, '| Total 90°:', c.total90);
});
console.log('Isolamentos -> Medido:', calc.isolamentos.totalMedidoM, 'm | Final:', calc.isolamentos.totalFinalM, 'm');
calc.isolamentos.lista.forEach(function (i) {
  console.log('  [ISO]', i.padrao, i.bitola, 'Med:', i.medidoM, 'm | Final:', i.finalM, 'm | Tubos 2m:', i.tubos2m);
});
console.log('Válvulas GBC -> Total:', calc.valvulasGBC.totalGeral, 'un');
calc.valvulasGBC.porBitola.forEach(function (g) {
  console.log('  [GBC]', g.bitola, 'Líq:', g.qtdLiquido, '| Suc:', g.qtdSuccao, '| Total:', g.total);
});
console.log('Branchs -> Total:', calc.branchs.totalGeral, 'un');
calc.branchs.lista.forEach(function (b) {
  console.log('  [BR]', b.codigo, b.quantidade, 'un');
});
console.log('Equipamentos -> Evap:', calc.equipamentos.totalEvaporadoras, 'un (', calc.equipamentos.totalEvapTr, 'TR ) | Cond:', calc.equipamentos.totalCondensadoras, 'un (', calc.equipamentos.totalCondHp, 'HP )');
console.log('Acessórios -> Soldas:', calc.acessorios.soldaFoscopper.total, '| Calços:', calc.acessorios.calcosNeoprene.total, '| Sifões:', calc.acessorios.sifoesDuplos.total);
console.log('Gases Base -> R-410A:', calc.gases.cenarioBase.r410a, 'kg | R141B:', calc.gases.cenarioBase.r141b, 'kg | N2:', calc.gases.cenarioBase.nitrogenio, 'kg');
console.log('Gases +10% -> R-410A:', calc.gases.cenarioMais10.r410a, 'kg | R141B:', calc.gases.cenarioMais10.r141b, 'kg | N2:', calc.gases.cenarioMais10.nitrogenio, 'kg');
console.log('Gases Δ kg -> R-410A:', calc.gases.delta.r410a, '| R141B:', calc.gases.delta.r141b, '| N2:', calc.gases.delta.nitrogenio);

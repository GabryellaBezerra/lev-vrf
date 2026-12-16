'use strict';

var assert = require('assert');
var fs = require('fs');
var path = require('path');

var Utils = require('../js/utils.js');
var Catalog = require('../js/catalog.js');
var Engine = require('../js/engine.js');
var Diff = require('../js/diff.js');
var Exporter = require('../js/exporter.js');
var SampleData = require('../js/sample-data.js');

var catalog = Catalog.getDefaultCatalog();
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

test('1. Nomenclatura automática padrão Lev - VRF - Obra - Revisão', function () {
  var name = Engine.buildProjectName({ nome: 'Torre Alpha', revisao: 'Rev02' });
  assert.strictEqual(name, 'Lev - VRF - Torre Alpha - Rev02');
});

test('2. Folga +5% e arredondamento teto múltiplo de 5 m (casos de borda)', function () {
  assert.deepStrictEqual(Engine.applyAllowanceAndRound(0, 5, 5), { medido: 0, comFolga: 0, final: 0 });
  // 100 * 1.05 = 105 (múltiplo exato de 5, não pode virar 110 por erro float)
  assert.deepStrictEqual(Engine.applyAllowanceAndRound(100, 5, 5), { medido: 100, comFolga: 105, final: 105 });
  // 101 * 1.05 = 106.05 -> teto múltiplo 5 = 110
  assert.deepStrictEqual(Engine.applyAllowanceAndRound(101, 5, 5), { medido: 101, comFolga: 106.05, final: 110 });
  // 12 * 1.05 = 12.6 -> teto múltiplo 5 = 15
  assert.deepStrictEqual(Engine.applyAllowanceAndRound(12, 5, 5), { medido: 12, comFolga: 12.6, final: 15 });
});

test('3. Rede Flexível nunca contabiliza curvas nem luvas (mesmo > 3/4")', function () {
  var proj = SampleData.createBlankProject();
  proj.fragmentos[0].trechos.push({
    id: 't_fx',
    descricao: 'Ramal flexível com valores residuais',
    tipoRede: 'flexivel',
    modoBitola: 'par',
    bitolaLiquido: '1/2"',
    bitolaSuccao: '7/8"',
    comprimentoM: 20,
    curvasBB90: 4,
    curvasBB45: 2,
    curvasManuais90: 3,
    curvasManuais45: 1
  });
  var calc = Engine.calculateProject(proj, catalog);
  assert.strictEqual(calc.curvas.totais.totalGeral, 0);
  assert.strictEqual(calc.tubulacoes.totais.totalLuvas, 0);
  assert.strictEqual(calc.tubulacoes.flexivel.length, 2);
  // 20 * 1.05 = 21 -> teto 5 = 25 m
  assert.strictEqual(calc.tubulacoes.flexivel[0].finalM, 25);
});

test('4. Rede Rígida aplica multiplicador configurável apenas em Branch->Branch e nunca em manuais', function () {
  var proj = SampleData.createBlankProject();
  proj.fragmentos[0].trechos.push({
    id: 't_rg',
    descricao: 'Tronco rígido',
    tipoRede: 'rigida',
    modoBitola: 'par',
    bitolaLiquido: '1/2"',
    bitolaSuccao: '7/8"',
    comprimentoM: 10,
    curvasBB90: 3,
    curvasBB45: 1,
    curvasManuais90: 2,
    curvasManuais45: 1
  });
  // Fator padrão = 2:
  // B->B 90°: 3 * 2 = 6; Manuais 90°: 2 -> total 90° por linha = 8
  // B->B 45°: 1 * 2 = 2; Manuais 45°: 1 -> total 45° por linha = 3
  // Como é par (1/2" e 7/8"), cada bitola recebe 8 de 90° e 3 de 45° (total geral = 22)
  var calc2 = Engine.calculateProject(proj, catalog);
  assert.strictEqual(calc2.curvas.porBitola.length, 2);
  assert.strictEqual(calc2.curvas.porBitola[0].bb90Calc, 6);
  assert.strictEqual(calc2.curvas.porBitola[0].man90, 2);
  assert.strictEqual(calc2.curvas.porBitola[0].total90, 8);
  assert.strictEqual(calc2.curvas.porBitola[0].total45, 3);
  assert.strictEqual(calc2.curvas.totais.totalGeral, 22);

  // Alterando fator para 3:
  proj.parametros.fatorCurvaBranchBranch = 3;
  var calc3 = Engine.calculateProject(proj, catalog);
  assert.strictEqual(calc3.curvas.porBitola[0].bb90Calc, 9);
  assert.strictEqual(calc3.curvas.porBitola[0].man90, 2);
  assert.strictEqual(calc3.curvas.porBitola[0].total90, 11);
});

test('5. Luvas de cobre a cada 5 m apenas em tubulações rígidas > 3/4"', function () {
  var proj = SampleData.createBlankProject();
  proj.fragmentos[0].trechos.push(
    {
      id: 't1',
      tipoRede: 'rigida',
      modoBitola: 'isolada',
      bitolaIsolada: '3/4"',
      papelIsolada: 'succao',
      comprimentoM: 22 // 22 * 1.05 = 23.1 -> 25 m, mas <= 3/4" => 0 luvas
    },
    {
      id: 't2',
      tipoRede: 'rigida',
      modoBitola: 'isolada',
      bitolaIsolada: '7/8"',
      papelIsolada: 'succao',
      comprimentoM: 22 // 25 m finais > 3/4" => 25 / 5 = 5 luvas
    },
    {
      id: 't3',
      tipoRede: 'rigida',
      modoBitola: 'isolada',
      bitolaIsolada: '1.1/8"',
      papelIsolada: 'succao',
      comprimentoM: 12 // 12 * 1.05 = 12.6 -> 15 m => 15 / 5 = 3 luvas
    }
  );
  var calc = Engine.calculateProject(proj, catalog);
  var b34 = calc.tubulacoes.rigida.find(function (x) { return x.bitola === '3/4"'; });
  var b78 = calc.tubulacoes.rigida.find(function (x) { return x.bitola === '7/8"'; });
  var b118 = calc.tubulacoes.rigida.find(function (x) { return x.bitola === '1.1/8"'; });
  assert.strictEqual(b34.luvas, 0);
  assert.strictEqual(b78.luvas, 5);
  assert.strictEqual(b118.luvas, 3);
  assert.strictEqual(calc.tubulacoes.totais.totalLuvas, 8);
});

test('6. Válvulas GBC (2 por evaporadora: 1 líquido + 1 sucção)', function () {
  var proj = SampleData.createBlankProject();
  proj.fragmentos[0].evaporadoras.push({
    id: 'ev1',
    codigo: 'ARNU18GTQA4',
    modelo: 'Cassete 18k',
    bitolaLiquido: '1/4"',
    bitolaSuccao: '1/2"',
    qtd: 4,
    gerarGBC: true,
    contabilizarFechamento: true
  });
  var calc = Engine.calculateProject(proj, catalog);
  assert.strictEqual(calc.valvulasGBC.totalGeral, 8);
  assert.strictEqual(calc.valvulasGBC.porBitola[0].bitola, '1/4"');
  assert.strictEqual(calc.valvulasGBC.porBitola[0].total, 4);
  assert.strictEqual(calc.valvulasGBC.porBitola[1].bitola, '1/2"');
  assert.strictEqual(calc.valvulasGBC.porBitola[1].total, 4);
});

test('7. Solda Foscopper, Calços Neoprene e Sifão Duplo (> 3 m cada 3 m)', function () {
  var proj = SampleData.createBlankProject();
  proj.fragmentos[0].evaporadoras.push({ id: 'e1', modelo: 'Evap', bitolaLiquido: '1/4"', bitolaSuccao: '1/2"', qtd: 5, gerarGBC: true, contabilizarFechamento: true });
  proj.fragmentos[0].condensadoras.push({ id: 'c1', modelo: 'Cond', capacidadeHp: 14, qtd: 2, contabilizarFechamento: true });
  proj.acessorios.soldasExtras = 3;

  // Sifões: desnível = 3 m (não é > 3 m -> 0); 3.5 m (> 3 -> 1); 10.5 m (> 3 -> 3); cond abaixo -> 0
  assert.strictEqual(Engine.calcPrumadaSifoes({ desnivelM: 3, condensadoraAcima: true, qtdPrumadas: 1 }, proj.parametros).total, 0);
  assert.strictEqual(Engine.calcPrumadaSifoes({ desnivelM: 3.5, condensadoraAcima: true, qtdPrumadas: 1 }, proj.parametros).total, 1);
  assert.strictEqual(Engine.calcPrumadaSifoes({ desnivelM: 10.5, condensadoraAcima: true, qtdPrumadas: 1 }, proj.parametros).total, 3);
  assert.strictEqual(Engine.calcPrumadaSifoes({ desnivelM: 12, condensadoraAcima: false, qtdPrumadas: 1 }, proj.parametros).total, 0);

  proj.fragmentos[0].prumadas.push({
    id: 'p1',
    descricao: 'Prumada Principal',
    desnivelM: 10.5,
    condensadoraAcima: true,
    qtdPrumadas: 1,
    possuiPlantaCorte: false
  });

  var calc = Engine.calculateProject(proj, catalog);
  // Soldas: 5*1 + 2*3 + 3 = 14
  assert.strictEqual(calc.acessorios.soldaFoscopper.total, 14);
  // Calços: 2*4 = 8
  assert.strictEqual(calc.acessorios.calcosNeoprene.total, 8);
  // Sifões: 3
  assert.strictEqual(calc.acessorios.sifoesDuplos.total, 3);
  assert.strictEqual(calc.acessorios.prumadasSemPlantaCorte.length, 1);
});

test('8. Simulador Comparativo de Gases (Base vs +10%, R141B=50%, N2=100%, Δ kg e modo estimado)', function () {
  var proj = SampleData.createBlankProject();
  proj.gases.modoCalculo = 'manual';
  proj.gases.r410aManualKg = 20;
  proj.gases.percentualEventualidade = 10;
  proj.gases.cenarioSelecionado = 'com_10';

  var calc = Engine.calculateProject(proj, catalog);
  assert.strictEqual(calc.gases.cenarioBase.r410a, 20);
  assert.strictEqual(calc.gases.cenarioBase.r141b, 10);
  assert.strictEqual(calc.gases.cenarioBase.nitrogenio, 20);

  assert.strictEqual(calc.gases.cenarioMais10.r410a, 22);
  assert.strictEqual(calc.gases.cenarioMais10.r141b, 11);
  assert.strictEqual(calc.gases.cenarioMais10.nitrogenio, 22);

  assert.strictEqual(calc.gases.delta.r410a, 2);
  assert.strictEqual(calc.gases.delta.r141b, 1);
  assert.strictEqual(calc.gases.delta.nitrogenio, 2);
  assert.strictEqual(calc.gases.cenarioAtivo.r410a, 22);

  // Testar modo estimado por linha de líquido: 100 m de 1/2" (0.11 kg/m) + 2 kg adicional = 13 kg
  proj.fragmentos[0].trechos.push({
    id: 'tr_gas',
    tipoRede: 'rigida',
    modoBitola: 'par',
    bitolaLiquido: '1/2"',
    bitolaSuccao: '1.1/8"',
    comprimentoM: 100
  });
  proj.gases.modoCalculo = 'estimado';
  proj.gases.cargaComplementarCondKg = 2;
  var calcEst = Engine.calculateProject(proj, catalog);
  assert.strictEqual(calcEst.gases.cenarioBase.r410a, 13);
  assert.strictEqual(calcEst.gases.cenarioMais10.r410a, 14.3);
});

test('9. Comparação automática de revisões (Rev00 -> Rev01) e geração de Considerações', function () {
  var sample = SampleData.createSampleProject();
  var rev00 = sample.revisoes[0].snapshot;
  var diff = Diff.compareRevisions(rev00, sample, catalog);

  assert.strictEqual(diff.revDe, 'Rev00');
  assert.strictEqual(diff.revPara, 'Rev01');
  assert.strictEqual(diff.hasChanges, true);
  assert.ok(diff.totalAlteracoes >= 5);

  var text = Diff.formatDiffAsConsiderationText(diff, '16/12/2026');
  assert.ok(text.indexOf('Rev00 → Rev01') !== -1);
  assert.ok(text.indexOf('Tubulações de Cobre') !== -1);
  assert.ok(text.indexOf('Válvulas GBC') !== -1);
});

test('10. Round-trip CSV da Base de Dados (Bitolas e Equipamentos)', function () {
  var csvBit = Catalog.exportCatalogSectionCsv(catalog, 'bitolas');
  var catReimp = Catalog.importCatalogSectionCsv(catalog, 'bitolas', csvBit);
  assert.strictEqual(catReimp.bitolas.length, catalog.bitolas.length);
  assert.strictEqual(catReimp.bitolas[4].pol, '3/4"');
  assert.strictEqual(catReimp.bitolas[5].exigeLuvaPadrao, true);

  var csvEq = Catalog.exportCatalogSectionCsv(catalog, 'equipamentos');
  var catEqReimp = Catalog.importCatalogSectionCsv(catalog, 'equipamentos', csvEq);
  assert.strictEqual(catEqReimp.marcas[0].evaporadoras.length, catalog.marcas[0].evaporadoras.length);
});

test('11. Geração de bytes .xlsx (7 abas) válida para validação OOXML/ZIP', function () {
  var sample = SampleData.createSampleProject();
  var calc = Engine.calculateProject(sample, catalog);
  var bytes = Exporter.exportProjectXlsxBytes(sample, calc, catalog);
  assert.ok(bytes instanceof Uint8Array);
  assert.ok(bytes.length > 3000);
  // Assinatura ZIP PK\x03\x04
  assert.strictEqual(bytes[0], 0x50);
  assert.strictEqual(bytes[1], 0x4b);
  assert.strictEqual(bytes[2], 0x03);
  assert.strictEqual(bytes[3], 0x04);

  var scratchDir = '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/7827b325-393d-41ad-8e98-ebc2e24a2aba/scratch';
  fs.mkdirSync(scratchDir, { recursive: true });
  fs.writeFileSync(path.join(scratchDir, 'test_lev_vrf.xlsx'), Buffer.from(bytes));
});

console.log('\nResumo: ' + passed + ' testes concluídos.');

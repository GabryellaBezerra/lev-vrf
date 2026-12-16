(function (root, factory) {
  var Utils =
    typeof module === 'object' && module.exports
      ? require('./utils.js')
      : root.VRFApp && root.VRFApp.Utils;
  var Engine =
    typeof module === 'object' && module.exports
      ? require('./engine.js')
      : root.VRFApp && root.VRFApp.Engine;
  var mod = factory(Utils, Engine);
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
  root.VRFApp = root.VRFApp || {};
  root.VRFApp.Diff = mod;
})(typeof window !== 'undefined' ? window : globalThis, function (Utils, Engine) {
  'use strict';

  function diffNumericMaps(oldMap, newMap, unit, decimals) {
    var dec = decimals === undefined ? 0 : decimals;
    var keys = {};
    Object.keys(oldMap).forEach(function (k) { keys[k] = true; });
    Object.keys(newMap).forEach(function (k) { keys[k] = true; });

    var items = [];
    Object.keys(keys).forEach(function (k) {
      var prev = Utils.round(oldMap[k] || 0, dec);
      var curr = Utils.round(newMap[k] || 0, dec);
      var delta = Utils.round(curr - prev, dec);
      if (Math.abs(delta) < 1e-9) return;
      var status = prev === 0 ? 'added' : curr === 0 ? 'removed' : 'changed';
      items.push({
        label: k,
        anterior: prev,
        atual: curr,
        delta: delta,
        unidade: unit,
        decimals: dec,
        status: status
      });
    });
    return items;
  }

  function compareRevisions(prevProject, currProject, catalog) {
    var prevCalc = Engine.calculateProject(prevProject, catalog);
    var currCalc = Engine.calculateProject(currProject, catalog);

    var revDe = (prevProject && prevProject.obra && prevProject.obra.revisao) || 'RevAnterior';
    var revPara = (currProject && currProject.obra && currProject.obra.revisao) || 'RevAtual';

    var secoes = [];

    // 1. Metadados
    var metaItems = [];
    var checks = [
      ['Marca / Sistema', prevCalc.identificacao.marca, currCalc.identificacao.marca],
      ['Modelo Sistema', prevCalc.identificacao.sistemaModelo || '-', currCalc.identificacao.sistemaModelo || '-'],
      ['Isolamento Padrão', prevCalc.identificacao.isolamentoPadrao, currCalc.identificacao.isolamentoPadrao],
      ['Ambiente Predominante', prevCalc.identificacao.isolamentoAmbiente, currCalc.identificacao.isolamentoAmbiente],
      ['Faturamento', prevCalc.identificacao.faturamentoModalidade, currCalc.identificacao.faturamentoModalidade],
      [
        'Gases Inclusos no Fechamento',
        prevCalc.identificacao.gasesInclusosFechamento ? 'Sim' : 'Não',
        currCalc.identificacao.gasesInclusosFechamento ? 'Sim' : 'Não'
      ],
      [
        'Cenário de Gás Ativo',
        prevCalc.gases.cenarioAtivo.label,
        currCalc.gases.cenarioAtivo.label
      ]
    ];
    checks.forEach(function (c) {
      if (c[1] !== c[2]) {
        metaItems.push({
          label: c[0],
          anterior: c[1],
          atual: c[2],
          delta: null,
          unidade: '',
          isText: true,
          status: 'changed'
        });
      }
    });
    if (metaItems.length) {
      secoes.push({ id: 'metadados', titulo: 'Parâmetros & Premissas da Obra', items: metaItems });
    }

    // 2. Tubulações (comparando comprimento final por Tipo e Bitola)
    var oldTub = {};
    var newTub = {};
    prevCalc.tubulacoes.flexivel.forEach(function (t) { oldTub['Flexível ' + t.bitola] = t.finalM; });
    currCalc.tubulacoes.flexivel.forEach(function (t) { newTub['Flexível ' + t.bitola] = t.finalM; });
    prevCalc.tubulacoes.rigida.forEach(function (t) { oldTub['Rígida ' + t.bitola] = t.finalM; });
    currCalc.tubulacoes.rigida.forEach(function (t) { newTub['Rígida ' + t.bitola] = t.finalM; });
    var tubItems = diffNumericMaps(oldTub, newTub, 'm', 2);
    if (tubItems.length) {
      secoes.push({ id: 'tubulacoes', titulo: 'Tubulações de Cobre (Qtd Final c/ Folga)', items: tubItems });
    }

    // 3. Luvas de Cobre (> 3/4")
    var oldLuvas = {};
    var newLuvas = {};
    prevCalc.tubulacoes.rigida.forEach(function (t) { if (t.luvas > 0) oldLuvas['Luva Rígida ' + t.bitola] = t.luvas; });
    currCalc.tubulacoes.rigida.forEach(function (t) { if (t.luvas > 0) newLuvas['Luva Rígida ' + t.bitola] = t.luvas; });
    var luvasItems = diffNumericMaps(oldLuvas, newLuvas, 'un', 0);
    if (luvasItems.length) {
      secoes.push({ id: 'luvas', titulo: 'Luvas de Cobre (> 3/4")', items: luvasItems });
    }

    // 4. Curvas (Redes Rígidas)
    var oldCurvas = {};
    var newCurvas = {};
    prevCalc.curvas.porBitola.forEach(function (c) {
      if (c.total90 > 0) oldCurvas['Curva 90° ' + c.bitola] = c.total90;
      if (c.total45 > 0) oldCurvas['Curva 45° ' + c.bitola] = c.total45;
    });
    currCalc.curvas.porBitola.forEach(function (c) {
      if (c.total90 > 0) newCurvas['Curva 90° ' + c.bitola] = c.total90;
      if (c.total45 > 0) newCurvas['Curva 45° ' + c.bitola] = c.total45;
    });
    var curvasItems = diffNumericMaps(oldCurvas, newCurvas, 'un', 0);
    if (curvasItems.length) {
      secoes.push({ id: 'curvas', titulo: 'Curvas de Cobre (Rede Rígida)', items: curvasItems });
    }

    // 5. Isolamento Térmico
    var oldIso = {};
    var newIso = {};
    prevCalc.isolamentos.lista.forEach(function (i) { oldIso[i.padrao + ' (' + i.bitola + ')'] = i.finalM; });
    currCalc.isolamentos.lista.forEach(function (i) { newIso[i.padrao + ' (' + i.bitola + ')'] = i.finalM; });
    var isoItems = diffNumericMaps(oldIso, newIso, 'm', 2);
    if (isoItems.length) {
      secoes.push({ id: 'isolamentos', titulo: 'Isolamento Térmico (Qtd Final)', items: isoItems });
    }

    // 6. Branchs / Derivadores
    var oldBr = {};
    var newBr = {};
    prevCalc.branchs.lista.forEach(function (b) { oldBr[b.codigo + ' — ' + b.modelo] = b.quantidade; });
    currCalc.branchs.lista.forEach(function (b) { newBr[b.codigo + ' — ' + b.modelo] = b.quantidade; });
    var brItems = diffNumericMaps(oldBr, newBr, 'un', 0);
    if (brItems.length) {
      secoes.push({ id: 'branchs', titulo: 'Branchs / Derivadores', items: brItems });
    }

    // 7. Válvulas GBC
    var oldGbc = {};
    var newGbc = {};
    prevCalc.valvulasGBC.porBitola.forEach(function (g) { oldGbc['Válvula GBC ' + g.bitola] = g.total; });
    currCalc.valvulasGBC.porBitola.forEach(function (g) { newGbc['Válvula GBC ' + g.bitola] = g.total; });
    var gbcItems = diffNumericMaps(oldGbc, newGbc, 'un', 0);
    if (gbcItems.length) {
      secoes.push({ id: 'gbc', titulo: 'Válvulas GBC', items: gbcItems });
    }

    // 8. Equipamentos
    var oldEq = {};
    var newEq = {};
    prevCalc.equipamentos.evaporadoras.forEach(function (e) {
      oldEq['Evap: ' + e.modelo + ' (' + e.codigo + ')'] = e.quantidade;
    });
    currCalc.equipamentos.evaporadoras.forEach(function (e) {
      newEq['Evap: ' + e.modelo + ' (' + e.codigo + ')'] = e.quantidade;
    });
    prevCalc.equipamentos.condensadoras.forEach(function (c) {
      oldEq['Cond: ' + c.modelo + ' (' + c.codigo + ')'] = c.quantidade;
    });
    currCalc.equipamentos.condensadoras.forEach(function (c) {
      newEq['Cond: ' + c.modelo + ' (' + c.codigo + ')'] = c.quantidade;
    });
    var eqItems = diffNumericMaps(oldEq, newEq, 'un', 0);
    if (eqItems.length) {
      secoes.push({ id: 'equipamentos', titulo: 'Equipamentos (Evaporadoras e Condensadoras)', items: eqItems });
    }

    // 9. Acessórios
    var oldAc = {
      'Solda Foscopper': prevCalc.acessorios.soldaFoscopper.total,
      'Calços de Neoprene': prevCalc.acessorios.calcosNeoprene.total,
      'Sifões Duplos': prevCalc.acessorios.sifoesDuplos.total
    };
    var newAc = {
      'Solda Foscopper': currCalc.acessorios.soldaFoscopper.total,
      'Calços de Neoprene': currCalc.acessorios.calcosNeoprene.total,
      'Sifões Duplos': currCalc.acessorios.sifoesDuplos.total
    };
    var acItems = diffNumericMaps(oldAc, newAc, 'un', 0);
    if (acItems.length) {
      secoes.push({ id: 'acessorios', titulo: 'Acessórios & Insumos de Montagem', items: acItems });
    }

    // 10. Gases (Cenário Ativo)
    var oldGas = {
      'Gás R-410A': prevCalc.gases.cenarioAtivo.r410a,
      'Gás R141B': prevCalc.gases.cenarioAtivo.r141b,
      'Gás Nitrogênio': prevCalc.gases.cenarioAtivo.nitrogenio
    };
    var newGas = {
      'Gás R-410A': currCalc.gases.cenarioAtivo.r410a,
      'Gás R141B': currCalc.gases.cenarioAtivo.r141b,
      'Gás Nitrogênio': currCalc.gases.cenarioAtivo.nitrogenio
    };
    var gasItems = diffNumericMaps(oldGas, newGas, 'kg', 2);
    if (gasItems.length) {
      secoes.push({ id: 'gases', titulo: 'Gases (' + currCalc.gases.cenarioAtivo.label + ')', items: gasItems });
    }

    var totalAlteracoes = secoes.reduce(function (acc, s) {
      return acc + s.items.length;
    }, 0);

    return {
      revDe: revDe,
      revPara: revPara,
      nomeObra: currCalc.identificacao.nomeObra,
      totalAlteracoes: totalAlteracoes,
      hasChanges: totalAlteracoes > 0,
      secoes: secoes,
      resumoTotais: {
        tubosFinalDeltaM: Utils.round(currCalc.tubulacoes.totais.geralFinalM - prevCalc.tubulacoes.totais.geralFinalM, 2),
        curvasDelta: Utils.round(currCalc.curvas.totais.totalGeral - prevCalc.curvas.totais.totalGeral, 0),
        gbcDelta: currCalc.valvulasGBC.totalGeral - prevCalc.valvulasGBC.totalGeral,
        branchsDelta: currCalc.branchs.totalGeral - prevCalc.branchs.totalGeral,
        evapDelta: currCalc.equipamentos.totalEvaporadoras - prevCalc.equipamentos.totalEvaporadoras,
        condDelta: currCalc.equipamentos.totalCondensadoras - prevCalc.equipamentos.totalCondensadoras,
        r410aDeltaKg: Utils.round(currCalc.gases.cenarioAtivo.r410a - prevCalc.gases.cenarioAtivo.r410a, 2)
      }
    };
  }

  function formatDiffAsConsiderationText(diffResult, dateStr) {
    if (!diffResult) return '';
    var d = dateStr || Utils.fmtDateBR(Utils.todayISO());
    var lines = [];
    lines.push('=== ALTERAÇÕES DE REVISÃO (' + diffResult.revDe + ' → ' + diffResult.revPara + ') em ' + d + ' ===');

    if (!diffResult.hasChanges) {
      lines.push('• Nenhuma alteração de quantitativos ou parâmetros detectada entre ' + diffResult.revDe + ' e ' + diffResult.revPara + '.');
      return lines.join('\n');
    }

    diffResult.secoes.forEach(function (sec) {
      lines.push('');
      lines.push('[' + sec.titulo + ']');
      sec.items.forEach(function (it) {
        if (it.isText) {
          lines.push('• ' + it.label + ': "' + it.anterior + '" → "' + it.atual + '"');
        } else {
          var dec = it.decimals || 0;
          var antTxt = Utils.fmtNum(it.anterior, dec) + ' ' + it.unidade;
          var atuTxt = Utils.fmtNum(it.atual, dec) + ' ' + it.unidade;
          var delTxt = Utils.fmtDelta(it.delta, dec, it.unidade);
          var tag = it.status === 'added' ? '[INCLUÍDO] ' : it.status === 'removed' ? '[REMOVIDO] ' : '';
          lines.push('• ' + tag + it.label + ': ' + antTxt + ' → ' + atuTxt + ' (' + delTxt + ')');
        }
      });
    });

    return lines.join('\n');
  }

  function generateAutomaticConsiderations(project, calc) {
    var id = calc.identificacao;
    var params = calc.parametros;
    var lines = [];

    lines.push('1. Identificação do levantamento: ' + id.nomePadrao + ' (Orçamento nº ' + (id.numeroOrcamento || 'N/I') + ').');
    lines.push(
      '2. Sistema e isolamento: Marca ' +
        (id.marca || 'N/I') +
        (id.sistemaModelo ? ' (' + id.sistemaModelo + ')' : '') +
        ', padrão de isolamento predominante "' +
        id.isolamentoPadrao +
        '" para ambiente "' +
        id.isolamentoAmbiente +
        '".'
    );
    lines.push(
      '3. Critério de tubulação: Rede de Branch para Evaporadora classificada como Flexível (sem contabilização de curvas); rede de Branch para Branch e ramais principais classificada como Rígida. Aplicada folga de +' +
        params.folgaPercentual +
        '% sobre os totais medidos com arredondamento teto em múltiplos de ' +
        params.multiploArredondamentoM +
        ' m.'
    );
    lines.push(
      '4. Luvas e curvas: Consideradas luvas de cobre a cada ' +
        params.espacamentoLuvaM +
        ' m apenas para tubulações rígidas com diâmetro superior a 3/4" (total: ' +
        calc.tubulacoes.totais.totalLuvas +
        ' un). Curvas contabilizadas exclusivamente em redes rígidas, aplicando fator multiplicador ×' +
        params.fatorCurvaBranchBranch +
        ' somente nas curvas Branch→Branch; curvas lançadas manualmente não recebem multiplicador.'
    );
    lines.push(
      '5. Válvulas GBC e fechamentos: Previstas 2 válvulas GBC por evaporadora/ramal flexível (1 líquido + 1 sucção, total: ' +
        calc.valvulasGBC.totalGeral +
        ' un). Solda foscopper calculada à razão de ' +
        params.soldaPorEvaporadora +
        ' un/evaporadora e ' +
        params.soldaPorCondensadora +
        ' un/condensadora (total: ' +
        calc.acessorios.soldaFoscopper.total +
        ' un) e ' +
        params.calcosPorCondensadora +
        ' calços de neoprene por condensadora (total: ' +
        calc.acessorios.calcosNeoprene.total +
        ' un).'
    );
    lines.push(
      '6. Modalidade de faturamento: ' +
        id.faturamentoModalidade +
        '. ' +
        (id.gasesInclusosFechamento
          ? 'Gases INCLUSOS nas composições de fechamento (atenção para não duplicar no fechamento de preços).'
          : 'Gases orçados em separado das composições de fechamento.')
    );

    var g = calc.gases;
    lines.push(
      '7. Gases refrigerante e limpeza (' +
        g.cenarioAtivo.label +
        ', fonte: ' +
        (g.modoCalculo === 'manual' ? 'informado no projeto/manual' : 'estimado pelo comprimento das linhas de líquido') +
        '): R-410A = ' +
        Utils.fmtNum(g.cenarioAtivo.r410a, 2) +
        ' kg | R141B (50%) = ' +
        Utils.fmtNum(g.cenarioAtivo.r141b, 2) +
        ' kg | Nitrogênio (100%) = ' +
        Utils.fmtNum(g.cenarioAtivo.nitrogenio, 2) +
        ' kg.'
    );

    if (calc.acessorios.sifoesDuplos.detalhesPrumadas.length > 0) {
      var semCorte = calc.acessorios.prumadasSemPlantaCorte;
      lines.push(
        '8. Prumadas e sifões duplos: Registrada(s) ' +
          calc.acessorios.sifoesDuplos.detalhesPrumadas.length +
          ' prumada(s), totalizando ' +
          calc.acessorios.sifoesDuplos.total +
          ' conjunto(s) de sifão duplo (regra: condensadora > ' +
          params.alturaMinSifaoDuploM +
          ' m acima da evaporadora → 1 a cada ' +
          params.passoSifaoDuploM +
          ' m).' +
          (semCorte.length > 0
            ? ' ATENÇÃO: ' +
              semCorte.length +
              ' prumada(s) levantada(s) SEM planta de corte, utilizando croqui/estimativa (' +
              semCorte.map(function (p) { return p.descricao + (p.croquiNome ? ' [' + p.croquiNome + ']' : ''); }).join('; ') +
              ').'
            : '')
      );
    }

    return lines;
  }

  return {
    compareRevisions: compareRevisions,
    formatDiffAsConsiderationText: formatDiffAsConsiderationText,
    generateAutomaticConsiderations: generateAutomaticConsiderations
  };
});

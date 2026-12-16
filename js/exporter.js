(function (root, factory) {
  var Utils =
    typeof module === 'object' && module.exports
      ? require('./utils.js')
      : root.VRFApp && root.VRFApp.Utils;
  var Engine =
    typeof module === 'object' && module.exports
      ? require('./engine.js')
      : root.VRFApp && root.VRFApp.Engine;
  var Diff =
    typeof module === 'object' && module.exports
      ? require('./diff.js')
      : root.VRFApp && root.VRFApp.Diff;
  var Xlsx =
    typeof module === 'object' && module.exports
      ? require('./xlsx.js')
      : root.VRFApp && root.VRFApp.Xlsx;
  var mod = factory(Utils, Engine, Diff, Xlsx);
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
  root.VRFApp = root.VRFApp || {};
  root.VRFApp.Exporter = mod;
})(typeof window !== 'undefined' ? window : globalThis, function (Utils, Engine, Diff, Xlsx) {
  'use strict';

  function buildConsolidatedItemsTable(project, calcInput, catalog) {
    var calc = calcInput || Engine.calculateProject(project, catalog);
    var items = [];

    // 1. Tubulação Flexível
    calc.tubulacoes.flexivel.forEach(function (t) {
      items.push({
        grupo: 'Tubulação Flexível',
        codigo: t.codigo,
        descricao: 'Tubo de cobre flexível (Branch → Evaporadora)',
        especificacao: t.bitola,
        unidade: 'm',
        qtdMedida: t.medidoM,
        qtdFinal: t.finalM,
        observacao: 'Folga +' + calc.parametros.folgaPercentual + '%, teto múltiplo ' + calc.parametros.multiploArredondamentoM + ' m; sem curvas'
      });
    });

    // 2. Tubulação Rígida + Luvas
    calc.tubulacoes.rigida.forEach(function (t) {
      items.push({
        grupo: 'Tubulação Rígida',
        codigo: t.codigo,
        descricao: 'Tubo de cobre rígido (Branch → Branch / Principal)',
        especificacao: t.bitola,
        unidade: 'm',
        qtdMedida: t.medidoM,
        qtdFinal: t.finalM,
        observacao: 'Folga +' + calc.parametros.folgaPercentual + '%, teto múltiplo ' + calc.parametros.multiploArredondamentoM + ' m'
      });
      if (t.luvas > 0) {
        items.push({
          grupo: 'Conexões / Luvas',
          codigo: t.codLuva,
          descricao: 'Luva de cobre p/ tubulação rígida (> 3/4")',
          especificacao: t.bitola,
          unidade: 'un',
          qtdMedida: t.luvas,
          qtdFinal: t.luvas,
          observacao: '1 luva a cada ' + calc.parametros.espacamentoLuvaM + ' m sobre ' + Utils.fmtNum(t.finalM, 2) + ' m'
        });
      }
    });

    // 3. Curvas (apenas rede rígida)
    calc.curvas.porBitola.forEach(function (c) {
      if (c.total90 > 0) {
        items.push({
          grupo: 'Curvas (Rede Rígida)',
          codigo: c.codCurva90,
          descricao: 'Curva de cobre 90°',
          especificacao: c.bitola,
          unidade: 'un',
          qtdMedida: Utils.round(c.bb90Base + c.man90, 2),
          qtdFinal: c.total90,
          observacao: 'B→B: ' + c.bb90Base + ' × ' + calc.parametros.fatorCurvaBranchBranch + ' = ' + c.bb90Calc + ' | Manuais: ' + c.man90
        });
      }
      if (c.total45 > 0) {
        items.push({
          grupo: 'Curvas (Rede Rígida)',
          codigo: c.codCurva45,
          descricao: 'Curva de cobre 45°',
          especificacao: c.bitola,
          unidade: 'un',
          qtdMedida: Utils.round(c.bb45Base + c.man45, 2),
          qtdFinal: c.total45,
          observacao: 'B→B: ' + c.bb45Base + ' × ' + calc.parametros.fatorCurvaBranchBranch + ' = ' + c.bb45Calc + ' | Manuais: ' + c.man45
        });
      }
    });

    // 4. Isolamento Térmico
    calc.isolamentos.lista.forEach(function (iso) {
      items.push({
        grupo: 'Isolamento Térmico',
        codigo: iso.codigo,
        descricao: 'Isolamento térmico elastomérico ' + iso.padrao,
        especificacao: iso.bitola,
        unidade: 'm',
        qtdMedida: iso.medidoM,
        qtdFinal: iso.finalM,
        observacao: 'Equiv. aprox. ' + iso.tubos2m + ' tubo(s) de 2 m'
      });
    });

    // 5. Válvulas GBC
    calc.valvulasGBC.porBitola.forEach(function (g) {
      items.push({
        grupo: 'Válvulas GBC',
        codigo: g.codigo,
        descricao: 'Válvula esférica frigorígena GBC',
        especificacao: g.bitola,
        unidade: 'un',
        qtdMedida: g.total,
        qtdFinal: g.total,
        observacao: 'Líquido: ' + g.qtdLiquido + ' un | Sucção: ' + g.qtdSuccao + ' un'
      });
    });

    // 6. Branchs
    calc.branchs.lista.forEach(function (b) {
      items.push({
        grupo: 'Branchs / Derivadores',
        codigo: b.codigo,
        descricao: b.modelo,
        especificacao: b.tipo,
        unidade: 'un',
        qtdMedida: b.quantidade,
        qtdFinal: b.quantidade,
        observacao: ''
      });
    });

    // 7. Equipamentos
    calc.equipamentos.evaporadoras.forEach(function (ev) {
      items.push({
        grupo: 'Equipamentos (Evaporadoras)',
        codigo: ev.codigo,
        descricao: ev.modelo,
        especificacao: ev.bitolaLiquido + ' × ' + ev.bitolaSuccao,
        unidade: 'un',
        qtdMedida: ev.quantidade,
        qtdFinal: ev.quantidade,
        observacao: Utils.fmtInt(ev.capacidadeBtu) + ' BTU/h'
      });
    });
    calc.equipamentos.condensadoras.forEach(function (cd) {
      items.push({
        grupo: 'Equipamentos (Condensadoras)',
        codigo: cd.codigo,
        descricao: cd.modelo,
        especificacao: cd.capacidadeHp ? cd.capacidadeHp + ' HP' : '-',
        unidade: 'un',
        qtdMedida: cd.quantidade,
        qtdFinal: cd.quantidade,
        observacao: cd.preCargaKg ? 'Pré-carga fábrica: ' + Utils.fmtNum(cd.preCargaKg, 1) + ' kg/un' : ''
      });
    });

    // 8. Acessórios de montagem
    if (calc.acessorios.soldaFoscopper.total > 0) {
      items.push({
        grupo: 'Insumos de Montagem',
        codigo: calc.acessorios.soldaFoscopper.codigo,
        descricao: 'Solda Foscopper (fechamento evap/cond + extras)',
        especificacao: '-',
        unidade: 'un',
        qtdMedida: calc.acessorios.soldaFoscopper.total,
        qtdFinal: calc.acessorios.soldaFoscopper.total,
        observacao:
          'Evap: ' +
          calc.acessorios.soldaFoscopper.porEvaporadoras +
          ' | Cond: ' +
          calc.acessorios.soldaFoscopper.porCondensadoras +
          ' | Extras: ' +
          calc.acessorios.soldaFoscopper.extras
      });
    }
    if (calc.acessorios.calcosNeoprene.total > 0) {
      items.push({
        grupo: 'Insumos de Montagem',
        codigo: calc.acessorios.calcosNeoprene.codigo,
        descricao: 'Calço de neoprene p/ condensadora',
        especificacao: '-',
        unidade: 'un',
        qtdMedida: calc.acessorios.calcosNeoprene.total,
        qtdFinal: calc.acessorios.calcosNeoprene.total,
        observacao: calc.parametros.calcosPorCondensadora + ' un/condensadora'
      });
    }
    if (calc.acessorios.sifoesDuplos.total > 0) {
      items.push({
        grupo: 'Insumos de Montagem',
        codigo: calc.acessorios.sifoesDuplos.codigo,
        descricao: 'Sifão duplo de óleo em prumada',
        especificacao: 'Desnível > ' + calc.parametros.alturaMinSifaoDuploM + ' m',
        unidade: 'cj',
        qtdMedida: calc.acessorios.sifoesDuplos.total,
        qtdFinal: calc.acessorios.sifoesDuplos.total,
        observacao: '1 cj a cada ' + calc.parametros.passoSifaoDuploM + ' m quando condensadora acima'
      });
    }

    // 9. Gases (cenário ativo)
    var g = calc.gases;
    var gasNote = g.cenarioAtivo.label + (g.gasesInclusosFechamento ? ' [INCLUSO NO FECHAMENTO]' : '');
    if (g.cenarioAtivo.r410a > 0 || g.cenarioBase.r410a > 0) {
      items.push({
        grupo: 'Gases',
        codigo: g.codigos.r410a,
        descricao: 'Gás Refrigerante R-410A',
        especificacao: g.cenarioAtivo.label,
        unidade: 'kg',
        qtdMedida: g.cenarioBase.r410a,
        qtdFinal: g.cenarioAtivo.r410a,
        observacao: gasNote
      });
      items.push({
        grupo: 'Gases',
        codigo: g.codigos.r141b,
        descricao: 'Gás de Limpeza R141B (50% do R-410A)',
        especificacao: g.cenarioAtivo.label,
        unidade: 'kg',
        qtdMedida: g.cenarioBase.r141b,
        qtdFinal: g.cenarioAtivo.r141b,
        observacao: gasNote
      });
      items.push({
        grupo: 'Gases',
        codigo: g.codigos.nitrogenio,
        descricao: 'Gás Nitrogênio Seco (100% do R-410A)',
        especificacao: g.cenarioAtivo.label,
        unidade: 'kg',
        qtdMedida: g.cenarioBase.nitrogenio,
        qtdFinal: g.cenarioAtivo.nitrogenio,
        observacao: gasNote
      });
    }

    return items;
  }

  function buildXlsxSheets(project, calcInput, catalog) {
    var calc = calcInput || Engine.calculateProject(project, catalog);
    var items = buildConsolidatedItemsTable(project, calc, catalog);
    var id = calc.identificacao;

    // 1. Resumo_Obra
    var sheetResumo = {
      name: 'Resumo_Obra',
      columns: [
        { header: 'Campo / Indicador', width: 38, type: 'text' },
        { header: 'Valor', width: 46, type: 'text' }
      ],
      rows: [
        { kind: 'section', cells: ['IDENTIFICAÇÃO DO LEVANTAMENTO', ''] },
        ['Nomenclatura Padrão', id.nomePadrao],
        ['Nome da Obra', id.nomeObra],
        ['Revisão', id.revisao],
        ['Nº do Orçamento', id.numeroOrcamento],
        ['Orçamentista', id.orcamentista],
        ['Data', Utils.fmtDateBR(id.data)],
        ['Marca / Sistema', id.marca + (id.sistemaModelo ? ' — ' + id.sistemaModelo : '')],
        ['Padrão de Isolamento', id.isolamentoPadrao + ' (' + id.isolamentoAmbiente + ')'],
        ['Modalidade de Faturamento', id.faturamentoModalidade],
        ['Gases Inclusos no Fechamento', id.gasesInclusosFechamento ? 'Sim' : 'Não'],
        { kind: 'section', cells: ['TOTAIS CONSOLIDADOS', ''] },
        ['Tubulação Flexível Final (m)', calc.tubulacoes.totais.flexivelFinalM],
        ['Tubulação Rígida Final (m)', calc.tubulacoes.totais.rigidaFinalM],
        ['Tubulação Total Final (m)', calc.tubulacoes.totais.geralFinalM],
        ['Luvas de Cobre > 3/4" (un)', calc.tubulacoes.totais.totalLuvas],
        ['Curvas Rígidas Totais (un)', calc.curvas.totais.totalGeral],
        ['Válvulas GBC Totais (un)', calc.valvulasGBC.totalGeral],
        ['Branchs / Derivadores (un)', calc.branchs.totalGeral],
        ['Evaporadoras (un)', calc.equipamentos.totalEvaporadoras],
        ['Condensadoras (un)', calc.equipamentos.totalCondensadoras],
        ['Solda Foscopper (un)', calc.acessorios.soldaFoscopper.total],
        ['Calços de Neoprene (un)', calc.acessorios.calcosNeoprene.total],
        ['Sifões Duplos (cj)', calc.acessorios.sifoesDuplos.total],
        ['Cenário de Gás Selecionado', calc.gases.cenarioAtivo.label],
        ['R-410A Selecionado (kg)', calc.gases.cenarioAtivo.r410a],
        ['R141B Selecionado (kg)', calc.gases.cenarioAtivo.r141b],
        ['Nitrogênio Selecionado (kg)', calc.gases.cenarioAtivo.nitrogenio]
      ]
    };

    // 2. Quantitativos_Geral
    var sheetGeral = {
      name: 'Quantitativos_Geral',
      columns: [
        { header: 'Grupo', width: 24, type: 'text' },
        { header: 'Código Insumo', width: 18, type: 'text' },
        { header: 'Descrição', width: 44, type: 'text' },
        { header: 'Bitola / Espec.', width: 22, type: 'text' },
        { header: 'Unid.', width: 8, type: 'text' },
        { header: 'Qtd Medida', width: 14, type: 'decimal' },
        { header: 'Qtd Final', width: 14, type: 'decimal' },
        { header: 'Observação', width: 44, type: 'text' }
      ],
      rows: items.map(function (it) {
        return [it.grupo, it.codigo, it.descricao, it.especificacao, it.unidade, it.qtdMedida, it.qtdFinal, it.observacao];
      })
    };

    // 3. Tubulacoes_Curvas
    var tubRows = [];
    tubRows.push({ kind: 'section', cells: ['REDE FLEXÍVEL (Branch → Evaporadora | Sem Curvas)', '', '', '', '', '', ''] });
    calc.tubulacoes.flexivel.forEach(function (t) {
      tubRows.push(['Flexível', t.codigo, t.bitola, t.medidoM, t.comFolgaM, t.finalM, 0]);
    });
    tubRows.push({ kind: 'total', cells: ['Subtotal Flexível', '-', '-', calc.tubulacoes.totais.flexivelMedidoM, '', calc.tubulacoes.totais.flexivelFinalM, 0] });

    tubRows.push({ kind: 'section', cells: ['REDE RÍGIDA (Branch → Branch / Principal | Luvas > 3/4")', '', '', '', '', '', ''] });
    calc.tubulacoes.rigida.forEach(function (t) {
      tubRows.push(['Rígida', t.codigo, t.bitola, t.medidoM, t.comFolgaM, t.finalM, t.luvas]);
    });
    tubRows.push({ kind: 'total', cells: ['Subtotal Rígida', '-', '-', calc.tubulacoes.totais.rigidaMedidoM, '', calc.tubulacoes.totais.rigidaFinalM, calc.tubulacoes.totais.totalLuvas] });

    var sheetTub = {
      name: 'Tubulacoes_Curvas',
      columns: [
        { header: 'Tipo / Categoria', width: 20, type: 'text' },
        { header: 'Código', width: 18, type: 'text' },
        { header: 'Bitola', width: 14, type: 'text' },
        { header: 'Medido (m) / B→B Base', width: 20, type: 'decimal' },
        { header: 'c/ Folga (m) / B→B×Fator', width: 22, type: 'decimal' },
        { header: 'Final (m) / Manuais', width: 20, type: 'decimal' },
        { header: 'Luvas (un) / Total Curvas', width: 22, type: 'int' }
      ],
      rows: tubRows.concat(
        [{ kind: 'section', cells: ['CURVAS EM REDE RÍGIDA (Fator B→B = ×' + calc.parametros.fatorCurvaBranchBranch + ')', '', '', '', '', '', ''] }],
        calc.curvas.porBitola.map(function (c) {
          return ['Curva 90° + 45°', c.codCurva90 + ' / ' + c.codCurva45, c.bitola, c.bb90Base + c.bb45Base, c.bb90Calc + c.bb45Calc, c.man90 + c.man45, c.totalGeral];
        }),
        [{ kind: 'total', cells: ['Total Curvas Rígidas', '-', '-', calc.curvas.totais.bb90Base + calc.curvas.totais.bb45Base, calc.curvas.totais.bb90Calc + calc.curvas.totais.bb45Calc, calc.curvas.totais.man90 + calc.curvas.totais.man45, calc.curvas.totais.totalGeral] }]
      )
    };

    // 4. Equip_Branchs_GBC
    var eqRows = [];
    eqRows.push({ kind: 'section', cells: ['EVAPORADORAS', '', '', '', ''] });
    calc.equipamentos.evaporadoras.forEach(function (ev) {
      eqRows.push([ev.codigo, ev.modelo, ev.bitolaLiquido + ' × ' + ev.bitolaSuccao, ev.quantidade, Utils.fmtInt(ev.capacidadeBtu) + ' BTU/h']);
    });
    eqRows.push({ kind: 'section', cells: ['CONDENSADORAS', '', '', '', ''] });
    calc.equipamentos.condensadoras.forEach(function (cd) {
      eqRows.push([cd.codigo, cd.modelo, cd.capacidadeHp + ' HP', cd.quantidade, 'Calços: ' + cd.calcosTotal + ' un']);
    });
    eqRows.push({ kind: 'section', cells: ['BRANCHS / DERIVADORES', '', '', '', ''] });
    calc.branchs.lista.forEach(function (b) {
      eqRows.push([b.codigo, b.modelo, b.tipo, b.quantidade, '']);
    });
    eqRows.push({ kind: 'section', cells: ['VÁLVULAS GBC POR BITOLA', '', '', '', ''] });
    calc.valvulasGBC.porBitola.forEach(function (g) {
      eqRows.push([g.codigo, 'Válvula GBC', g.bitola, g.total, 'Líq: ' + g.qtdLiquido + ' | Suc: ' + g.qtdSuccao]);
    });

    var sheetEquip = {
      name: 'Equip_Branchs_GBC',
      columns: [
        { header: 'Código', width: 18, type: 'text' },
        { header: 'Modelo / Descrição', width: 38, type: 'text' },
        { header: 'Especificação', width: 20, type: 'text' },
        { header: 'Quantidade', width: 14, type: 'int' },
        { header: 'Detalhes', width: 28, type: 'text' }
      ],
      rows: eqRows
    };

    // 5. Gases_Comparativo
    var g = calc.gases;
    var gasRows = [
      ['Gás R-410A', g.codigos.r410a, g.cenarioBase.r410a, g.cenarioMais10.r410a, g.delta.r410a, g.cenarioAtivo.r410a],
      ['Gás R141B (50% do R-410A)', g.codigos.r141b, g.cenarioBase.r141b, g.cenarioMais10.r141b, g.delta.r141b, g.cenarioAtivo.r141b],
      ['Gás Nitrogênio (100% do R-410A)', g.codigos.nitrogenio, g.cenarioBase.nitrogenio, g.cenarioMais10.nitrogenio, g.delta.nitrogenio, g.cenarioAtivo.nitrogenio],
      { kind: 'total', cells: ['Total Gases (kg)', '-', g.cenarioBase.totalKg, g.cenarioMais10.totalKg, g.delta.totalKg, g.cenarioAtivo.totalKg] },
      { kind: 'section', cells: ['ESTIMATIVA POR TUBULAÇÃO DE LÍQUIDO', '', '', '', '', ''] }
    ];
    g.estimativaDetalhada.linhas.forEach(function (l) {
      gasRows.push(['Linha Líquido ' + l.bitola, l.medidoM + ' m', l.fatorKgM, l.kg, '', '']);
    });

    var sheetGases = {
      name: 'Gases_Comparativo',
      columns: [
        { header: 'Insumo / Linha', width: 32, type: 'text' },
        { header: 'Código / Metragem', width: 18, type: 'text' },
        { header: 'Cenário Base (kg) / Fator', width: 22, type: 'decimal' },
        { header: 'Cenário +' + g.percentualEventualidade + '% (kg) / Subtotal', width: 24, type: 'decimal' },
        { header: 'Diferença Δ (kg)', width: 18, type: 'decimal' },
        { header: 'Selecionado (' + g.cenarioSelecionadoKey + ')', width: 22, type: 'decimal' }
      ],
      rows: gasRows
    };

    // 6. Por_Pavimento
    var fragRows = calc.porFragmento.map(function (f) {
      return [
        f.nome,
        f.isolamentoPadrao + ' (' + f.ambientePadrao + ')',
        f.metrosFlexivelMedido,
        f.metrosRigidaMedido,
        f.curvasTotal,
        f.evaporadoras,
        f.condensadoras,
        f.branchs,
        f.gbc,
        f.sifoes
      ];
    });
    if (calc.acessorios.sifoesDuplos.detalhesPrumadas.length > 0) {
      fragRows.push({ kind: 'section', cells: ['PRUMADAS E DESNÍVEIS', '', '', '', '', '', '', '', '', ''] });
      calc.acessorios.sifoesDuplos.detalhesPrumadas.forEach(function (p) {
        fragRows.push([
          p.fragmentoNome + ' — ' + p.descricao,
          p.origemDestino,
          p.desnivelM,
          p.condensadoraAcima ? 1 : 0,
          p.qtdPrumadas,
          p.sifoesPorPrumada,
          p.sifoesTotal,
          p.possuiPlantaCorte ? 1 : 0,
          0,
          0
        ]);
      });
    }

    var sheetPav = {
      name: 'Por_Pavimento',
      columns: [
        { header: 'Pavimento / Subsistema', width: 30, type: 'text' },
        { header: 'Isolamento / Origem-Destino', width: 24, type: 'text' },
        { header: 'Flex. Med. (m) / Desnível', width: 18, type: 'decimal' },
        { header: 'Ríg. Med. (m) / Cond. Acima', width: 18, type: 'decimal' },
        { header: 'Curvas / Prumadas', width: 14, type: 'int' },
        { header: 'Evap. / Sifão/Prum', width: 14, type: 'int' },
        { header: 'Cond. / Sifões Tot.', width: 14, type: 'int' },
        { header: 'Branchs / Planta Corte', width: 16, type: 'int' },
        { header: 'GBC (un)', width: 10, type: 'int' },
        { header: 'Sifões (cj)', width: 10, type: 'int' }
      ],
      rows: fragRows
    };

    // 7. Consideracoes
    var autoCons = Diff.generateAutomaticConsiderations(project, calc);
    var consRows = [];
    consRows.push({ kind: 'section', cells: ['CONSIDERAÇÕES TÉCNICAS AUTOMÁTICAS'] });
    autoCons.forEach(function (line) {
      consRows.push([line]);
    });
    consRows.push({ kind: 'section', cells: ['CONSIDERAÇÕES EDITADAS E HISTÓRICO DE REVISÕES'] });
    String((project && project.consideracoesTexto) || '')
      .split(/\r?\n/)
      .forEach(function (line) {
        if (line.trim() !== '') consRows.push([line]);
      });

    var sheetCons = {
      name: 'Consideracoes',
      columns: [{ header: 'Considerações de Levantamento', width: 100, type: 'text' }],
      rows: consRows
    };

    return [sheetResumo, sheetGeral, sheetTub, sheetEquip, sheetGases, sheetPav, sheetCons];
  }

  function exportProjectXlsxBytes(project, calcInput, catalog) {
    var sheets = buildXlsxSheets(project, calcInput, catalog);
    return Xlsx.buildWorkbookBytes(sheets);
  }

  function exportProjectXlsx(project, calcInput, catalog) {
    var calc = calcInput || Engine.calculateProject(project, catalog);
    var sheets = buildXlsxSheets(project, calc, catalog);
    var blob = Xlsx.buildWorkbookBlob(sheets);
    var filename = Utils.sanitizeFilename(calc.identificacao.nomePadrao) + '.xlsx';
    Utils.downloadBlob(blob, filename);
    return filename;
  }

  function exportProjectCsv(project, calcInput, catalog) {
    var calc = calcInput || Engine.calculateProject(project, catalog);
    var items = buildConsolidatedItemsTable(project, calc, catalog);
    var headers = ['Grupo', 'Codigo_Insumo', 'Descricao', 'Especificacao_Bitola', 'Unidade', 'Qtd_Medida', 'Qtd_Final', 'Observacao'];
    var rows = items.map(function (it) {
      return [
        it.grupo,
        it.codigo,
        it.descricao,
        it.especificacao,
        it.unidade,
        Utils.fmtNum(it.qtdMedida, 2),
        Utils.fmtNum(it.qtdFinal, 2),
        it.observacao
      ];
    });
    var csv = Utils.toCsv(headers, rows, ';');
    var filename = Utils.sanitizeFilename(calc.identificacao.nomePadrao) + '.csv';
    Utils.downloadText(csv, filename, 'text/csv;charset=utf-8');
    return filename;
  }

  function exportProjectJson(project) {
    var nome = Engine.buildProjectName(project && project.obra);
    var filename = Utils.sanitizeFilename(nome) + '.json';
    var json = JSON.stringify(project, null, 2);
    Utils.downloadText(json, filename, 'application/json;charset=utf-8');
    return filename;
  }

  return {
    buildConsolidatedItemsTable: buildConsolidatedItemsTable,
    buildXlsxSheets: buildXlsxSheets,
    exportProjectXlsxBytes: exportProjectXlsxBytes,
    exportProjectXlsx: exportProjectXlsx,
    exportProjectCsv: exportProjectCsv,
    exportProjectJson: exportProjectJson
  };
});

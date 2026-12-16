(function (root, factory) {
  var Utils =
    typeof module === 'object' && module.exports
      ? require('./utils.js')
      : root.VRFApp && root.VRFApp.Utils;
  var Catalog =
    typeof module === 'object' && module.exports
      ? require('./catalog.js')
      : root.VRFApp && root.VRFApp.Catalog;
  var mod = factory(Utils, Catalog);
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
  root.VRFApp = root.VRFApp || {};
  root.VRFApp.Engine = mod;
})(typeof window !== 'undefined' ? window : globalThis, function (Utils, Catalog) {
  'use strict';

  function getDefaultParameters() {
    return {
      folgaPercentual: 5,
      multiploArredondamentoM: 5,
      diametroMinLuvaPol: 0.75,
      espacamentoLuvaM: 5,
      fatorCurvaBranchBranch: 2,
      soldaPorEvaporadora: 1,
      soldaPorCondensadora: 3,
      calcosPorCondensadora: 4,
      alturaMinSifaoDuploM: 3,
      passoSifaoDuploM: 3,
      percentualEventualidadeGas: 10
    };
  }

  function mergeParameters(params) {
    return Object.assign(getDefaultParameters(), params || {});
  }

  function buildProjectName(obra) {
    var nome = obra && obra.nome ? String(obra.nome).trim() : '';
    var rev = obra && obra.revisao ? String(obra.revisao).trim() : '';
    return 'Lev - VRF - ' + (nome || 'Sem Nome') + ' - ' + (rev || 'Rev00');
  }

  function applyAllowanceAndRound(meters, folgaPct, multiplo) {
    if (folgaPct === undefined) folgaPct = 5;
    if (multiplo === undefined) multiplo = 5;
    var medido = Utils.round6(Math.max(0, Utils.toNumber(meters, 0)));
    if (medido <= 0) {
      return { medido: 0, comFolga: 0, final: 0 };
    }
    var comFolga = Utils.round6(medido * (1 + Utils.toNumber(folgaPct, 0) / 100));
    var step = Math.max(0.1, Utils.toNumber(multiplo, 5));
    var ratio = Utils.round6(comFolga / step);
    var final = Utils.round(Math.ceil(ratio) * step, 2);
    return {
      medido: Utils.round(medido, 2),
      comFolga: Utils.round(comFolga, 2),
      final: final
    };
  }

  function getBitolaDecimal(catalog, pol) {
    var item = Catalog.findBitola(catalog, pol);
    if (item && typeof item.decimal === 'number') return item.decimal;
    // Parse fraction strings like 1.1/8" or 3/4"
    var clean = String(pol || '').replace(/"/g, '').trim();
    if (!clean) return 999;
    var parts = clean.split('.');
    var total = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].trim();
      if (p.indexOf('/') !== -1) {
        var fr = p.split('/');
        var num = Number(fr[0]);
        var den = Number(fr[1]);
        if (den) total += num / den;
      } else {
        total += Number(p) || 0;
      }
    }
    return total || 999;
  }

  function sortByBitolaList(list, catalog, keyName) {
    var k = keyName || 'bitola';
    return list.slice().sort(function (a, b) {
      return getBitolaDecimal(catalog, a[k]) - getBitolaDecimal(catalog, b[k]);
    });
  }

  function calcTrechoBreakdown(trecho, fragmento, obra, parametros) {
    var params = mergeParameters(parametros);
    var isoPadrao =
      (trecho && trecho.isolamentoOverride) ||
      (fragmento && fragmento.isolamentoPadrao) ||
      (obra && obra.isolamento && obra.isolamento.padrao) ||
      'C1 - 13MM';
    var ambiente =
      (trecho && trecho.ambienteOverride) ||
      (fragmento && fragmento.ambientePadrao) ||
      (obra && obra.isolamento && obra.isolamento.ambiente) ||
      'forro';

    var comprimentoM = Math.max(0, Utils.toNumber(trecho && trecho.comprimentoM, 0));
    var tipoRede = trecho && trecho.tipoRede === 'flexivel' ? 'flexivel' : 'rigida';

    var linhas = [];
    if (trecho && trecho.modoBitola === 'isolada') {
      if (trecho.bitolaIsolada) {
        linhas.push({
          papel: trecho.papelIsolada || 'isolada',
          bitola: trecho.bitolaIsolada
        });
      }
    } else {
      if (trecho && trecho.bitolaLiquido) {
        linhas.push({ papel: 'liquido', bitola: trecho.bitolaLiquido });
      }
      if (trecho && trecho.bitolaSuccao) {
        linhas.push({ papel: 'succao', bitola: trecho.bitolaSuccao });
      }
    }

    var fator = Math.max(0, Utils.toNumber(params.fatorCurvaBranchBranch, 2));
    var bb90Base = 0;
    var bb45Base = 0;
    var bb90Calc = 0;
    var bb45Calc = 0;
    var man90 = 0;
    var man45 = 0;

    if (tipoRede === 'rigida') {
      bb90Base = Math.max(0, Utils.toNumber(trecho && trecho.curvasBB90, 0));
      bb45Base = Math.max(0, Utils.toNumber(trecho && trecho.curvasBB45, 0));
      bb90Calc = Utils.round(bb90Base * fator, 2);
      bb45Calc = Utils.round(bb45Base * fator, 2);
      man90 = Math.max(0, Utils.toNumber(trecho && trecho.curvasManuais90, 0));
      man45 = Math.max(0, Utils.toNumber(trecho && trecho.curvasManuais45, 0));
    }

    var total90PorLinha = Utils.round(bb90Calc + man90, 2);
    var total45PorLinha = Utils.round(bb45Calc + man45, 2);

    return {
      tipoRede: tipoRede,
      comprimentoM: comprimentoM,
      isolamentoPadrao: isoPadrao,
      ambiente: ambiente,
      linhas: linhas,
      fatorCurvaAplicado: tipoRede === 'rigida' ? fator : 0,
      curvasBB90Base: bb90Base,
      curvasBB45Base: bb45Base,
      curvasBB90Calc: bb90Calc,
      curvasBB45Calc: bb45Calc,
      curvasManuais90: man90,
      curvasManuais45: man45,
      total90PorLinha: total90PorLinha,
      total45PorLinha: total45PorLinha
    };
  }

  function calcPrumadaSifoes(prumada, parametros) {
    var params = mergeParameters(parametros);
    var minH = Utils.toNumber(params.alturaMinSifaoDuploM, 3);
    var passo = Math.max(0.5, Utils.toNumber(params.passoSifaoDuploM, 3));
    var qtd = Math.max(1, Math.round(Utils.toNumber(prumada && prumada.qtdPrumadas, 1)));
    var desnivel = Math.max(0, Utils.toNumber(prumada && prumada.desnivelM, 0));
    var condAcima = Boolean(prumada && prumada.condensadoraAcima);

    if (condAcima && desnivel > minH) {
      var porPrumada = Math.floor(Utils.round6(desnivel / passo));
      return {
        exigeSifao: porPrumada > 0,
        porPrumada: porPrumada,
        total: porPrumada * qtd,
        desnivelM: desnivel,
        qtdPrumadas: qtd
      };
    }

    return {
      exigeSifao: false,
      porPrumada: 0,
      total: 0,
      desnivelM: desnivel,
      qtdPrumadas: qtd
    };
  }

  function calculateGases(project, catalog, liquidMeasuredByBitola, totalPreCargaCondKg) {
    var params = mergeParameters(project && project.parametros);
    var gasesCfg = (project && project.gases) || {};
    var faturamento = (project && project.obra && project.obra.faturamento) || {};
    var insumos = (catalog && catalog.insumosGerais) || {};

    var estimativaLinhas = [];
    var totalTubulacaoKg = 0;

    Object.keys(liquidMeasuredByBitola).forEach(function (bitolaPol) {
      var medidoM = Utils.round(liquidMeasuredByBitola[bitolaPol], 2);
      if (medidoM <= 0) return;
      var bitObj = Catalog.findBitola(catalog, bitolaPol);
      var fator = bitObj ? Utils.toNumber(bitObj.fatorCargaLiquidoKgM, 0) : 0;
      var kg = Utils.round(medidoM * fator, 3);
      totalTubulacaoKg += kg;
      estimativaLinhas.push({
        bitola: bitolaPol,
        medidoM: medidoM,
        fatorKgM: fator,
        kg: Utils.round(kg, 2)
      });
    });

    estimativaLinhas = sortByBitolaList(estimativaLinhas, catalog, 'bitola');
    totalTubulacaoKg = Utils.round(totalTubulacaoKg, 2);

    var cargaComplementarCondKg = Math.max(0, Utils.toNumber(gasesCfg.cargaComplementarCondKg, 0));
    var totalEstimadoKg = Utils.round(totalTubulacaoKg + cargaComplementarCondKg, 2);

    var modoCalculo = gasesCfg.modoCalculo === 'estimado' ? 'estimado' : 'manual';
    var manualKg = Math.max(0, Utils.toNumber(gasesCfg.r410aManualKg, 0));
    var baseR410aUsadoKg = modoCalculo === 'manual' ? manualKg : totalEstimadoKg;

    var pctEv = Utils.toNumber(
      gasesCfg.percentualEventualidade !== undefined
        ? gasesCfg.percentualEventualidade
        : params.percentualEventualidadeGas,
      10
    );

    var baseR410a = Utils.round(baseR410aUsadoKg, 2);
    var baseR141b = Utils.round(baseR410a * 0.5, 2);
    var baseN2 = Utils.round(baseR410a, 2);

    var mais10R410a = Utils.round(baseR410aUsadoKg * (1 + pctEv / 100), 2);
    var mais10R141b = Utils.round(mais10R410a * 0.5, 2);
    var mais10N2 = Utils.round(mais10R410a, 2);

    var cenarioBase = {
      key: 'base',
      label: 'Cenário Base (sem +' + pctEv + '%)',
      r410a: baseR410a,
      r141b: baseR141b,
      nitrogenio: baseN2,
      totalKg: Utils.round(baseR410a + baseR141b + baseN2, 2)
    };

    var cenarioMais10 = {
      key: 'com_10',
      label: 'Cenário +' + pctEv + '% (Eventualidades)',
      r410a: mais10R410a,
      r141b: mais10R141b,
      nitrogenio: mais10N2,
      totalKg: Utils.round(mais10R410a + mais10R141b + mais10N2, 2)
    };

    var delta = {
      r410a: Utils.round(cenarioMais10.r410a - cenarioBase.r410a, 2),
      r141b: Utils.round(cenarioMais10.r141b - cenarioBase.r141b, 2),
      nitrogenio: Utils.round(cenarioMais10.nitrogenio - cenarioBase.nitrogenio, 2),
      totalKg: Utils.round(cenarioMais10.totalKg - cenarioBase.totalKg, 2)
    };

    var cenarioSelecionadoKey = gasesCfg.cenarioSelecionado === 'com_10' ? 'com_10' : 'base';
    var cenarioAtivo = cenarioSelecionadoKey === 'com_10' ? cenarioMais10 : cenarioBase;

    return {
      modoCalculo: modoCalculo,
      indicadoNoProjeto: Boolean(gasesCfg.indicadoNoProjeto),
      r410aManualKg: manualKg,
      cargaComplementarCondKg: cargaComplementarCondKg,
      totalPreCargaFabricaRefKg: Utils.round(totalPreCargaCondKg, 2),
      estimativaDetalhada: {
        linhas: estimativaLinhas,
        totalTubulacaoKg: totalTubulacaoKg,
        cargaComplementarCondKg: cargaComplementarCondKg,
        totalEstimadoKg: totalEstimadoKg
      },
      baseR410aUsadoKg: baseR410a,
      percentualEventualidade: pctEv,
      cenarioBase: cenarioBase,
      cenarioMais10: cenarioMais10,
      delta: delta,
      cenarioSelecionadoKey: cenarioSelecionadoKey,
      cenarioAtivo: cenarioAtivo,
      gasesInclusosFechamento: Boolean(faturamento.gasesInclusosFechamento),
      codigos: {
        r410a: (insumos.r410a && insumos.r410a.codigo) || 'GAS-R410A',
        r141b: (insumos.r141b && insumos.r141b.codigo) || 'GAS-R141B',
        nitrogenio: (insumos.nitrogenio && insumos.nitrogenio.codigo) || 'GAS-N2'
      }
    };
  }

  function calculateProject(project, catalogInput) {
    var catalog = catalogInput || Catalog.getDefaultCatalog();
    var obra = (project && project.obra) || {};
    var params = mergeParameters(project && project.parametros);
    var fragmentos = Array.isArray(project && project.fragmentos) ? project.fragmentos : [];
    var insumos = (catalog && catalog.insumosGerais) || {};

    var flexMap = {}; // bitola -> medidoM
    var rigMap = {}; // bitola -> medidoM
    var curvasMap = {}; // bitola -> { bb90Base, bb90Calc, man90, bb45Base, bb45Calc, man45 }
    var isoMap = {}; // "padrao||bitola" -> { padrao, bitola, medidoM }
    var liquidMeasuredMap = {}; // bitola -> medidoM (para estimativa de gás)
    var gbcMap = {}; // bitola -> { qtdLiquido, qtdSuccao }
    var branchsMap = {}; // key -> { codigo, modelo, tipo, quantidade }
    var evapMap = {}; // key -> { codigo, modelo, tipo, capacidadeBtu, bitolaLiquido, bitolaSuccao, quantidade, qtdComFechamento }
    var condMap = {}; // key -> { codigo, modelo, capacidadeHp, preCargaKg, quantidade, qtdComFechamento, calcosTotal }

    var soldaPorEvap = 0;
    var soldaPorCond = 0;
    var totalEvaporadoras = 0;
    var totalEvapBtu = 0;
    var totalCondensadoras = 0;
    var totalCondHp = 0;
    var totalPreCargaFabricaKg = 0;
    var totalCalcosNeoprene = 0;
    var totalSifoesDuplos = 0;
    var detalhesPrumadas = [];
    var prumadasSemPlantaCorte = [];
    var totalRamaisFlexiveisComGbcManual = 0;
    var totalTrechosFlexiveis = 0;

    var incompatibilidadesIsolamento = [];
    var porFragmento = [];

    fragmentos.forEach(function (frag) {
      var fragSummary = {
        id: frag.id,
        nome: frag.nome || 'Sem Nome',
        ambientePadrao: frag.ambientePadrao || (obra.isolamento && obra.isolamento.ambiente) || 'forro',
        isolamentoPadrao: frag.isolamentoPadrao || (obra.isolamento && obra.isolamento.padrao) || 'C1 - 13MM',
        metrosFlexivelMedido: 0,
        metrosRigidaMedido: 0,
        curvasTotal: 0,
        evaporadoras: 0,
        condensadoras: 0,
        branchs: 0,
        gbc: 0,
        sifoes: 0,
        prumadasCount: 0
      };

      // 1. Trechos
      (frag.trechos || []).forEach(function (tr) {
        var bd = calcTrechoBreakdown(tr, frag, obra, params);
        if (bd.tipoRede === 'flexivel') {
          totalTrechosFlexiveis++;
          fragSummary.metrosFlexivelMedido += bd.comprimentoM * bd.linhas.length;
        } else {
          fragSummary.metrosRigidaMedido += bd.comprimentoM * bd.linhas.length;
        }

        // Check insulation vs environment suitability
        var isoSpec = Catalog.findIsolamentoPadrao(catalog, bd.isolamentoPadrao);
        if (isoSpec && Array.isArray(isoSpec.ambientesRecomendados) && isoSpec.ambientesRecomendados.indexOf(bd.ambiente) === -1) {
          incompatibilidadesIsolamento.push({
            fragmento: fragSummary.nome,
            trecho: tr.descricao || tr.id,
            padrao: bd.isolamentoPadrao,
            ambiente: bd.ambiente
          });
        }

        bd.linhas.forEach(function (linha) {
          var bit = linha.bitola;
          if (!bit) return;

          if (bd.comprimentoM > 0) {
            if (bd.tipoRede === 'flexivel') {
              flexMap[bit] = (flexMap[bit] || 0) + bd.comprimentoM;
            } else {
              rigMap[bit] = (rigMap[bit] || 0) + bd.comprimentoM;
            }

            var isoKey = bd.isolamentoPadrao + '||' + bit;
            if (!isoMap[isoKey]) {
              isoMap[isoKey] = { padrao: bd.isolamentoPadrao, bitola: bit, medidoM: 0 };
            }
            isoMap[isoKey].medidoM += bd.comprimentoM;

            if (linha.papel === 'liquido') {
              liquidMeasuredMap[bit] = (liquidMeasuredMap[bit] || 0) + bd.comprimentoM;
            }
          }

          if (bd.tipoRede === 'rigida') {
            var hasCurves =
              bd.curvasBB90Base > 0 ||
              bd.curvasBB45Base > 0 ||
              bd.curvasManuais90 > 0 ||
              bd.curvasManuais45 > 0;
            if (hasCurves) {
              if (!curvasMap[bit]) {
                curvasMap[bit] = {
                  bb90Base: 0,
                  bb90Calc: 0,
                  man90: 0,
                  bb45Base: 0,
                  bb45Calc: 0,
                  man45: 0
                };
              }
              curvasMap[bit].bb90Base += bd.curvasBB90Base;
              curvasMap[bit].bb90Calc += bd.curvasBB90Calc;
              curvasMap[bit].man90 += bd.curvasManuais90;
              curvasMap[bit].bb45Base += bd.curvasBB45Base;
              curvasMap[bit].bb45Calc += bd.curvasBB45Calc;
              curvasMap[bit].man45 += bd.curvasManuais45;
              fragSummary.curvasTotal += bd.total90PorLinha + bd.total45PorLinha;
            }
          }
        });

        // GBC from flex branch if explicitly enabled
        if (bd.tipoRede === 'flexivel' && tr.gerarGBCNesteRamal) {
          var qtdRamais = Math.max(1, Math.round(Utils.toNumber(tr.qtdRamaisGBC, 1)));
          totalRamaisFlexiveisComGbcManual += qtdRamais;
          if (tr.bitolaLiquido) {
            gbcMap[tr.bitolaLiquido] = gbcMap[tr.bitolaLiquido] || { qtdLiquido: 0, qtdSuccao: 0 };
            gbcMap[tr.bitolaLiquido].qtdLiquido += qtdRamais;
            fragSummary.gbc += qtdRamais;
          }
          if (tr.bitolaSuccao) {
            gbcMap[tr.bitolaSuccao] = gbcMap[tr.bitolaSuccao] || { qtdLiquido: 0, qtdSuccao: 0 };
            gbcMap[tr.bitolaSuccao].qtdSuccao += qtdRamais;
            fragSummary.gbc += qtdRamais;
          }
        }
      });

      // 2. Evaporadoras
      (frag.evaporadoras || []).forEach(function (ev) {
        var qtd = Math.max(0, Math.round(Utils.toNumber(ev.qtd, 0)));
        if (qtd <= 0) return;
        totalEvaporadoras += qtd;
        fragSummary.evaporadoras += qtd;

        var capBtu = Math.max(0, Utils.toNumber(ev.capacidadeBtu, 0));
        totalEvapBtu += capBtu * qtd;

        var fechar = ev.contabilizarFechamento !== false;
        if (fechar) {
          soldaPorEvap += qtd * Utils.toNumber(params.soldaPorEvaporadora, 1);
        }

        var key = (ev.codigo || ev.modelo || 'Evap') + '||' + (ev.bitolaLiquido || '') + '||' + (ev.bitolaSuccao || '');
        if (!evapMap[key]) {
          evapMap[key] = {
            codigo: ev.codigo || '-',
            modelo: ev.modelo || ev.codigo || 'Evaporadora',
            tipo: ev.tipo || '',
            capacidadeBtu: capBtu,
            bitolaLiquido: ev.bitolaLiquido || '',
            bitolaSuccao: ev.bitolaSuccao || '',
            quantidade: 0,
            qtdComFechamento: 0
          };
        }
        evapMap[key].quantidade += qtd;
        if (fechar) evapMap[key].qtdComFechamento += qtd;

        if (ev.gerarGBC !== false) {
          if (ev.bitolaLiquido) {
            gbcMap[ev.bitolaLiquido] = gbcMap[ev.bitolaLiquido] || { qtdLiquido: 0, qtdSuccao: 0 };
            gbcMap[ev.bitolaLiquido].qtdLiquido += qtd;
            fragSummary.gbc += qtd;
          }
          if (ev.bitolaSuccao) {
            gbcMap[ev.bitolaSuccao] = gbcMap[ev.bitolaSuccao] || { qtdLiquido: 0, qtdSuccao: 0 };
            gbcMap[ev.bitolaSuccao].qtdSuccao += qtd;
            fragSummary.gbc += qtd;
          }
        }
      });

      // 3. Condensadoras
      (frag.condensadoras || []).forEach(function (cd) {
        var qtd = Math.max(0, Math.round(Utils.toNumber(cd.qtd, 0)));
        if (qtd <= 0) return;
        totalCondensadoras += qtd;
        fragSummary.condensadoras += qtd;

        var hp = Math.max(0, Utils.toNumber(cd.capacidadeHp, 0));
        var preCarga = Math.max(0, Utils.toNumber(cd.preCargaKg, 0));
        totalCondHp += hp * qtd;
        totalPreCargaFabricaKg += preCarga * qtd;

        var fechar = cd.contabilizarFechamento !== false;
        if (fechar) {
          soldaPorCond += qtd * Utils.toNumber(params.soldaPorCondensadora, 3);
        }

        var calcosUn =
          cd.calcosPorUnidade !== undefined && cd.calcosPorUnidade !== ''
            ? Math.max(0, Utils.toNumber(cd.calcosPorUnidade, params.calcosPorCondensadora))
            : Utils.toNumber(params.calcosPorCondensadora, 4);
        var calcosThis = qtd * calcosUn;
        totalCalcosNeoprene += calcosThis;

        var key = cd.codigo || cd.modelo || 'Cond';
        if (!condMap[key]) {
          condMap[key] = {
            codigo: cd.codigo || '-',
            modelo: cd.modelo || cd.codigo || 'Condensadora',
            capacidadeHp: hp,
            preCargaKg: preCarga,
            quantidade: 0,
            qtdComFechamento: 0,
            calcosTotal: 0
          };
        }
        condMap[key].quantidade += qtd;
        if (fechar) condMap[key].qtdComFechamento += qtd;
        condMap[key].calcosTotal += calcosThis;
      });

      // 4. Branchs
      (frag.branchs || []).forEach(function (br) {
        var qtd = Math.max(0, Math.round(Utils.toNumber(br.qtd, 0)));
        if (qtd <= 0) return;
        fragSummary.branchs += qtd;
        var codClean = String(br.codigo || '').trim();
        var modClean = String(br.modelo || '').trim();
        var key = (codClean && codClean !== '-') ? codClean : ('MODELO||' + (modClean || 'Branch'));
        if (!branchsMap[key]) {
          var catMarca = Catalog.findMarca(catalog, obra.marca);
          var catBr = catMarca && Array.isArray(catMarca.branchs)
            ? catMarca.branchs.find(function (cb) { return cb.codigo === codClean; })
            : null;
          branchsMap[key] = {
            codigo: codClean || '-',
            modelo: (catBr && catBr.modelo) || modClean || codClean || 'Branch',
            tipo: br.tipo || (catBr && catBr.tipo) || 'Y-Branch',
            quantidade: 0
          };
        }
        branchsMap[key].quantidade += qtd;
      });

      // 5. Prumadas / Desníveis
      (frag.prumadas || []).forEach(function (pr) {
        fragSummary.prumadasCount += 1;
        var sif = calcPrumadaSifoes(pr, params);
        totalSifoesDuplos += sif.total;
        fragSummary.sifoes += sif.total;

        var detalhe = {
          id: pr.id,
          fragmentoNome: fragSummary.nome,
          descricao: pr.descricao || 'Prumada',
          origemDestino: pr.origemDestino || '-',
          desnivelM: sif.desnivelM,
          condensadoraAcima: Boolean(pr.condensadoraAcima),
          bitolaSuccao: pr.bitolaSuccao || '',
          qtdPrumadas: sif.qtdPrumadas,
          sifoesPorPrumada: sif.porPrumada,
          sifoesTotal: sif.total,
          possuiPlantaCorte: pr.possuiPlantaCorte !== false,
          croquiNome: pr.croquiNome || '',
          croquiDataUrl: pr.croquiDataUrl || '',
          observacao: pr.observacao || ''
        };
        detalhesPrumadas.push(detalhe);
        if (!detalhe.possuiPlantaCorte) {
          prumadasSemPlantaCorte.push(detalhe);
        }
      });

      fragSummary.metrosFlexivelMedido = Utils.round(fragSummary.metrosFlexivelMedido, 2);
      fragSummary.metrosRigidaMedido = Utils.round(fragSummary.metrosRigidaMedido, 2);
      fragSummary.curvasTotal = Utils.round(fragSummary.curvasTotal, 2);
      porFragmento.push(fragSummary);
    });

    // Build tubulacoes Flexivel
    var flexList = Object.keys(flexMap).map(function (bit) {
      var bitObj = Catalog.findBitola(catalog, bit);
      var calc = applyAllowanceAndRound(flexMap[bit], params.folgaPercentual, params.multiploArredondamentoM);
      return {
        bitola: bit,
        codigo: (bitObj && bitObj.codTuboFlexivel) || ('TUB-FX-' + bit),
        medidoM: calc.medido,
        comFolgaM: calc.comFolga,
        finalM: calc.final,
        luvas: 0
      };
    });
    flexList = sortByBitolaList(flexList, catalog, 'bitola');

    // Build tubulacoes Rigida + Luvas (> 3/4")
    var rigList = Object.keys(rigMap).map(function (bit) {
      var bitObj = Catalog.findBitola(catalog, bit);
      var calc = applyAllowanceAndRound(rigMap[bit], params.folgaPercentual, params.multiploArredondamentoM);
      var dec = getBitolaDecimal(catalog, bit);
      var exigeLuva = dec > Utils.toNumber(params.diametroMinLuvaPol, 0.75);
      var passoLuva = Math.max(1, Utils.toNumber(params.espacamentoLuvaM, 5));
      var luvas = exigeLuva ? Math.floor(Utils.round6(calc.final / passoLuva)) : 0;
      return {
        bitola: bit,
        codigo: (bitObj && bitObj.codTuboRigido) || ('TUB-RG-' + bit),
        medidoM: calc.medido,
        comFolgaM: calc.comFolga,
        finalM: calc.final,
        exigeLuva: exigeLuva,
        luvas: luvas,
        codLuva: exigeLuva ? ((bitObj && bitObj.codLuva) || ('LUV-CU-' + bit)) : ''
      };
    });
    rigList = sortByBitolaList(rigList, catalog, 'bitola');

    var tubTotais = {
      flexivelMedidoM: 0,
      flexivelFinalM: 0,
      rigidaMedidoM: 0,
      rigidaFinalM: 0,
      geralMedidoM: 0,
      geralFinalM: 0,
      totalLuvas: 0
    };
    flexList.forEach(function (x) {
      tubTotais.flexivelMedidoM += x.medidoM;
      tubTotais.flexivelFinalM += x.finalM;
    });
    rigList.forEach(function (x) {
      tubTotais.rigidaMedidoM += x.medidoM;
      tubTotais.rigidaFinalM += x.finalM;
      tubTotais.totalLuvas += x.luvas;
    });
    tubTotais.flexivelMedidoM = Utils.round(tubTotais.flexivelMedidoM, 2);
    tubTotais.flexivelFinalM = Utils.round(tubTotais.flexivelFinalM, 2);
    tubTotais.rigidaMedidoM = Utils.round(tubTotais.rigidaMedidoM, 2);
    tubTotais.rigidaFinalM = Utils.round(tubTotais.rigidaFinalM, 2);
    tubTotais.geralMedidoM = Utils.round(tubTotais.flexivelMedidoM + tubTotais.rigidaMedidoM, 2);
    tubTotais.geralFinalM = Utils.round(tubTotais.flexivelFinalM + tubTotais.rigidaFinalM, 2);

    // Build Curvas (somente rede rígida)
    var curvasList = Object.keys(curvasMap).map(function (bit) {
      var bitObj = Catalog.findBitola(catalog, bit);
      var c = curvasMap[bit];
      var total90 = Utils.round(c.bb90Calc + c.man90, 2);
      var total45 = Utils.round(c.bb45Calc + c.man45, 2);
      return {
        bitola: bit,
        codCurva90: (bitObj && bitObj.codCurva90) || ('CRV-90-' + bit),
        codCurva45: (bitObj && bitObj.codCurva45) || ('CRV-45-' + bit),
        bb90Base: Utils.round(c.bb90Base, 2),
        bb90Calc: Utils.round(c.bb90Calc, 2),
        man90: Utils.round(c.man90, 2),
        total90: total90,
        bb45Base: Utils.round(c.bb45Base, 2),
        bb45Calc: Utils.round(c.bb45Calc, 2),
        man45: Utils.round(c.man45, 2),
        total45: total45,
        totalGeral: Utils.round(total90 + total45, 2)
      };
    });
    curvasList = sortByBitolaList(curvasList, catalog, 'bitola');

    var curvasTotais = {
      bb90Base: 0,
      bb90Calc: 0,
      man90: 0,
      total90: 0,
      bb45Base: 0,
      bb45Calc: 0,
      man45: 0,
      total45: 0,
      totalGeral: 0
    };
    curvasList.forEach(function (c) {
      curvasTotais.bb90Base += c.bb90Base;
      curvasTotais.bb90Calc += c.bb90Calc;
      curvasTotais.man90 += c.man90;
      curvasTotais.total90 += c.total90;
      curvasTotais.bb45Base += c.bb45Base;
      curvasTotais.bb45Calc += c.bb45Calc;
      curvasTotais.man45 += c.man45;
      curvasTotais.total45 += c.total45;
      curvasTotais.totalGeral += c.totalGeral;
    });

    // Build Isolamentos
    var isoList = Object.keys(isoMap)
      .map(function (k) {
        var item = isoMap[k];
        var calc = applyAllowanceAndRound(item.medidoM, params.folgaPercentual, params.multiploArredondamentoM);
        return {
          padrao: item.padrao,
          bitola: item.bitola,
          codigo: Catalog.getIsolamentoCode(catalog, item.padrao, item.bitola),
          medidoM: calc.medido,
          comFolgaM: calc.comFolga,
          finalM: calc.final,
          tubos2m: Math.ceil(calc.final / 2)
        };
      })
      .sort(function (a, b) {
        if (a.padrao !== b.padrao) return a.padrao.localeCompare(b.padrao);
        return getBitolaDecimal(catalog, a.bitola) - getBitolaDecimal(catalog, b.bitola);
      });

    var isoTotalMedidoM = Utils.round(
      isoList.reduce(function (acc, x) { return acc + x.medidoM; }, 0),
      2
    );
    var isoTotalFinalM = Utils.round(
      isoList.reduce(function (acc, x) { return acc + x.finalM; }, 0),
      2
    );

    // Build GBC
    var gbcList = Object.keys(gbcMap).map(function (bit) {
      var bitObj = Catalog.findBitola(catalog, bit);
      var g = gbcMap[bit];
      return {
        bitola: bit,
        codigo: (bitObj && bitObj.codGBC) || ('VLV-GBC-' + bit),
        qtdLiquido: g.qtdLiquido,
        qtdSuccao: g.qtdSuccao,
        total: g.qtdLiquido + g.qtdSuccao
      };
    });
    gbcList = sortByBitolaList(gbcList, catalog, 'bitola');
    var gbcTotalGeral = gbcList.reduce(function (acc, x) { return acc + x.total; }, 0);

    // Build Branchs
    var branchsList = Object.keys(branchsMap)
      .map(function (k) { return branchsMap[k]; })
      .sort(function (a, b) { return a.codigo.localeCompare(b.codigo); });
    var branchsTotalGeral = branchsList.reduce(function (acc, x) { return acc + x.quantidade; }, 0);

    // Build Equipamentos
    var evapList = Object.keys(evapMap).map(function (k) { return evapMap[k]; });
    var condList = Object.keys(condMap).map(function (k) { return condMap[k]; });

    // Solda Foscopper
    var soldasExtras = Math.max(0, Utils.toNumber(project && project.acessorios && project.acessorios.soldasExtras, 0));
    var soldaTotal = Utils.round(soldaPorEvap + soldaPorCond + soldasExtras, 2);

    // Gases
    var gasesCalc = calculateGases(project, catalog, liquidMeasuredMap, totalPreCargaFabricaKg);

    // Alertas técnicos
    var alertasTecnicos = [];

    // Check global obra insulation vs environment
    var obraIso = (obra.isolamento && obra.isolamento.padrao) || 'C1 - 13MM';
    var obraAmb = (obra.isolamento && obra.isolamento.ambiente) || 'forro';
    var obraIsoSpec = Catalog.findIsolamentoPadrao(catalog, obraIso);
    if (obraIsoSpec && obraIsoSpec.ambientesRecomendados.indexOf(obraAmb) === -1) {
      alertasTecnicos.push({
        nivel: 'warning',
        titulo: 'Isolamento vs. Ambiente da Obra',
        mensagem:
          'O padrão "' +
          obraIso +
          '" (' +
          obraIsoSpec.espessuraMm +
          ' mm) normalmente não é recomendado para ambiente "' +
          obraAmb +
          '". Avalie usar C1 - 19MM, H ou R.'
      });
    }

    if (incompatibilidadesIsolamento.length > 0) {
      alertasTecnicos.push({
        nivel: 'warning',
        titulo: 'Trechos com Isolamento Atípico para o Ambiente',
        mensagem:
          incompatibilidadesIsolamento.length +
          ' trecho(s) usam isolamento fora da recomendação padrão do ambiente (ex.: ' +
          incompatibilidadesIsolamento[0].fragmento +
          ' / ' +
          incompatibilidadesIsolamento[0].trecho +
          ').'
      });
    }

    if (prumadasSemPlantaCorte.length > 0) {
      alertasTecnicos.push({
        nivel: 'warning',
        titulo: 'Prumadas sem Planta de Corte',
        mensagem:
          prumadasSemPlantaCorte.length +
          ' prumada(s) registradas sem planta de corte — conferir croquis anexados e desníveis em obra.'
      });
    }

    if (gasesCalc.gasesInclusosFechamento) {
      alertasTecnicos.push({
        nivel: 'info',
        titulo: 'Gases Inclusos nas Composições de Fechamento',
        mensagem:
          'A flag "Gases inclusos nas composições de fechamento" está ativa. Verifique no orçamento para não duplicar R-410A, R141B e Nitrogênio.'
      });
    }

    if (gasesCalc.modoCalculo === 'manual' && gasesCalc.r410aManualKg === 0 && tubTotais.geralMedidoM > 0) {
      alertasTecnicos.push({
        nivel: 'warning',
        titulo: 'Carga de Gás R-410A Zerada',
        mensagem:
          'O simulador de gases está em modo Manual com 0,00 kg. Informe o valor do projeto ou alterne para "Estimado por Tubulação".'
      });
    }

    if (totalRamaisFlexiveisComGbcManual > 0 && totalEvaporadoras > 0) {
      alertasTecnicos.push({
        nivel: 'info',
        titulo: 'GBC Gerado por Evaporadoras e Ramais Flexíveis',
        mensagem:
          'Há GBC contabilizadas tanto por evaporadoras quanto por ' +
          totalRamaisFlexiveisComGbcManual +
          ' ramal(is) flexível(is) marcado(s) manualmente. Confira para evitar duplicidade.'
      });
    }

    if (totalTrechosFlexiveis === 0 && totalEvaporadoras > 0) {
      alertasTecnicos.push({
        nivel: 'info',
        titulo: 'Sem Trechos de Rede Flexível Lançados',
        mensagem:
          'Existem ' +
          totalEvaporadoras +
          ' evaporadora(s), mas nenhum trecho de rede flexível (Branch → Evaporadora) foi lançado.'
      });
    }

    return {
      identificacao: {
        nomePadrao: buildProjectName(obra),
        nomeObra: obra.nome || '',
        revisao: obra.revisao || 'Rev00',
        numeroOrcamento: obra.numeroOrcamento || '',
        orcamentista: obra.orcamentista || '',
        data: obra.data || '',
        marca: obra.marca || '',
        sistemaModelo: obra.sistemaModelo || '',
        faturamentoModalidade:
          obra.faturamento && obra.faturamento.modalidade === 'refaturado' ? 'Refaturado' : 'Faturado Direto',
        gasesInclusosFechamento: Boolean(obra.faturamento && obra.faturamento.gasesInclusosFechamento),
        isolamentoPadrao: obraIso,
        isolamentoAmbiente: obraAmb
      },
      parametros: params,
      tubulacoes: {
        flexivel: flexList,
        rigida: rigList,
        totais: tubTotais
      },
      curvas: {
        porBitola: curvasList,
        totais: curvasTotais
      },
      isolamentos: {
        lista: isoList,
        totalMedidoM: isoTotalMedidoM,
        totalFinalM: isoTotalFinalM
      },
      valvulasGBC: {
        porBitola: gbcList,
        totalGeral: gbcTotalGeral
      },
      branchs: {
        lista: branchsList,
        totalGeral: branchsTotalGeral
      },
      equipamentos: {
        evaporadoras: evapList,
        condensadoras: condList,
        totalEvaporadoras: totalEvaporadoras,
        totalEvapBtu: totalEvapBtu,
        totalEvapTr: Utils.round(totalEvapBtu / 12000, 2),
        totalCondensadoras: totalCondensadoras,
        totalCondHp: Utils.round(totalCondHp, 1),
        totalPreCargaFabricaKg: Utils.round(totalPreCargaFabricaKg, 2)
      },
      acessorios: {
        soldaFoscopper: {
          porEvaporadoras: Utils.round(soldaPorEvap, 2),
          porCondensadoras: Utils.round(soldaPorCond, 2),
          extras: soldasExtras,
          total: soldaTotal,
          codigo: (insumos.soldaFoscopper && insumos.soldaFoscopper.codigo) || 'INS-FOSCOP'
        },
        calcosNeoprene: {
          total: totalCalcosNeoprene,
          codigo: (insumos.calcoNeoprene && insumos.calcoNeoprene.codigo) || 'INS-NEOPRENE'
        },
        sifoesDuplos: {
          total: totalSifoesDuplos,
          codigo: (insumos.sifaoDuplo && insumos.sifaoDuplo.codigo) || 'INS-SIFAO-DP',
          detalhesPrumadas: detalhesPrumadas
        },
        prumadasSemPlantaCorte: prumadasSemPlantaCorte
      },
      gases: gasesCalc,
      porFragmento: porFragmento,
      alertasTecnicos: alertasTecnicos
    };
  }

  return {
    getDefaultParameters: getDefaultParameters,
    mergeParameters: mergeParameters,
    buildProjectName: buildProjectName,
    applyAllowanceAndRound: applyAllowanceAndRound,
    getBitolaDecimal: getBitolaDecimal,
    calcTrechoBreakdown: calcTrechoBreakdown,
    calcPrumadaSifoes: calcPrumadaSifoes,
    calculateProject: calculateProject
  };
});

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
  root.VRFApp.SampleData = mod;
})(typeof window !== 'undefined' ? window : globalThis, function (Utils, Engine) {
  'use strict';

  function buildSampleCroquiDataUrl() {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="290" viewBox="0 0 560 290">' +
      '<rect width="560" height="290" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>' +
      '<text x="18" y="26" font-family="sans-serif" font-size="13" font-weight="bold" fill="#16325c">CROQUI ESQUEMÁTICO — PRUMADA VRF-01 (SEM PLANTA DE CORTE)</text>' +
      '<rect x="355" y="46" width="175" height="44" rx="4" fill="#eaf0f8" stroke="#16325c" stroke-width="1.5"/>' +
      '<text x="442" y="65" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#16325c">2x Cond. LG 14 HP</text>' +
      '<text x="442" y="81" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#475569">Cobertura (+10,50 m)</text>' +
      '<path d="M355 68 L280 68 L280 108 L265 108 L265 122 L280 122 L280 156 L265 156 L265 170 L280 170 L280 204 L265 204 L265 218 L280 218 L280 248 L145 248" fill="none" stroke="#b8531e" stroke-width="2.5"/>' +
      '<circle cx="265" cy="115" r="3" fill="#b8531e"/>' +
      '<circle cx="265" cy="163" r="3" fill="#b8531e"/>' +
      '<circle cx="265" cy="211" r="3" fill="#b8531e"/>' +
      '<text x="255" y="118" text-anchor="end" font-family="sans-serif" font-size="10" fill="#b8531e">Sifão Duplo 1 (3m)</text>' +
      '<text x="255" y="166" text-anchor="end" font-family="sans-serif" font-size="10" fill="#b8531e">Sifão Duplo 2 (6m)</text>' +
      '<text x="255" y="214" text-anchor="end" font-family="sans-serif" font-size="10" fill="#b8531e">Sifão Duplo 3 (9m)</text>' +
      '<line x1="315" y1="68" x2="315" y2="248" stroke="#1d4ed8" stroke-width="1.2" stroke-dasharray="4,3"/>' +
      '<text x="323" y="160" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">ΔH = 10,5 m</text>' +
      '<rect x="18" y="226" width="127" height="42" rx="4" fill="#fffbeb" stroke="#b45309" stroke-width="1.5"/>' +
      '<text x="81" y="244" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b45309">1º Pavimento</text>' +
      '<text x="81" y="259" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#475569">Sucção 1.1/8"</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function createBlankProject() {
    var today = Utils.todayISO();
    return {
      schemaVersion: 1,
      obra: {
        nome: 'Nova Obra VRF',
        revisao: 'Rev00',
        numeroOrcamento: '',
        orcamentista: '',
        data: today,
        marca: 'LG',
        sistemaModelo: '',
        isolamento: {
          padrao: 'C1 - 13MM',
          ambiente: 'forro'
        },
        faturamento: {
          modalidade: 'direto',
          gasesInclusosFechamento: false
        }
      },
      parametros: Engine.getDefaultParameters(),
      fragmentos: [
        {
          id: Utils.uid('frag'),
          nome: 'Pavimento Térreo',
          ambientePadrao: 'forro',
          isolamentoPadrao: 'C1 - 13MM',
          trechos: [],
          evaporadoras: [],
          condensadoras: [],
          branchs: [],
          prumadas: []
        }
      ],
      gases: {
        modoCalculo: 'manual',
        indicadoNoProjeto: true,
        r410aManualKg: 0,
        cargaComplementarCondKg: 0,
        percentualEventualidade: 10,
        cenarioSelecionado: 'base'
      },
      acessorios: {
        soldasExtras: 0
      },
      incluirConsideracoesAuto: true,
      consideracoesTexto: '',
      revisoes: []
    };
  }

  function createSampleProject() {
    var today = Utils.todayISO();
    var frag1Id = 'frag_pav1';
    var frag2Id = 'frag_pav2_cob';

    // Snapshot Rev00 (versão inicial antes da ampliação do 2º pavimento)
    var rev00Snapshot = {
      schemaVersion: 1,
      obra: {
        nome: 'Edifício Horizonte Corporate',
        revisao: 'Rev00',
        numeroOrcamento: 'ORC-2026-0418',
        orcamentista: 'Eng. Carlos Mendes',
        data: today,
        marca: 'LG',
        sistemaModelo: 'Multi V 5 (28 HP)',
        isolamento: {
          padrao: 'C1 - 13MM',
          ambiente: 'forro'
        },
        faturamento: {
          modalidade: 'direto',
          gasesInclusosFechamento: false
        }
      },
      parametros: Engine.getDefaultParameters(),
      fragmentos: [
        {
          id: frag1Id,
          nome: '1º Pavimento - Escritórios (VRF-01)',
          ambientePadrao: 'forro',
          isolamentoPadrao: 'C1 - 13MM',
          trechos: [
            {
              id: 'tr_1',
              descricao: 'Tronco Principal 1º Pav (B→B)',
              tipoRede: 'rigida',
              modoBitola: 'par',
              bitolaLiquido: '1/2"',
              bitolaSuccao: '1.1/8"',
              bitolaIsolada: '',
              papelIsolada: 'liquido',
              comprimentoM: 20,
              curvasBB90: 2,
              curvasBB45: 0,
              curvasManuais90: 1,
              curvasManuais45: 0,
              isolamentoOverride: '',
              ambienteOverride: '',
              gerarGBCNesteRamal: false,
              qtdRamaisGBC: 1
            },
            {
              id: 'tr_2',
              descricao: 'Sub-tronco Ala Norte (B→B)',
              tipoRede: 'rigida',
              modoBitola: 'par',
              bitolaLiquido: '3/8"',
              bitolaSuccao: '7/8"',
              bitolaIsolada: '',
              papelIsolada: 'liquido',
              comprimentoM: 14,
              curvasBB90: 2,
              curvasBB45: 1,
              curvasManuais90: 1,
              curvasManuais45: 0,
              isolamentoOverride: '',
              ambienteOverride: '',
              gerarGBCNesteRamal: false,
              qtdRamaisGBC: 1
            },
            {
              id: 'tr_3',
              descricao: 'Ramais Flexíveis Cassete 18k',
              tipoRede: 'flexivel',
              modoBitola: 'par',
              bitolaLiquido: '1/4"',
              bitolaSuccao: '1/2"',
              bitolaIsolada: '',
              papelIsolada: 'liquido',
              comprimentoM: 22,
              curvasBB90: 0,
              curvasBB45: 0,
              curvasManuais90: 0,
              curvasManuais45: 0,
              isolamentoOverride: '',
              ambienteOverride: '',
              gerarGBCNesteRamal: false,
              qtdRamaisGBC: 1
            }
          ],
          evaporadoras: [
            {
              id: 'ev_1',
              codigo: 'ARNU18GTQA4',
              modelo: 'LG Cassete 4 Vias 18k BTU/h',
              tipo: 'Cassete 4 Vias',
              capacidadeBtu: 18000,
              bitolaLiquido: '1/4"',
              bitolaSuccao: '1/2"',
              qtd: 4,
              gerarGBC: true,
              contabilizarFechamento: true
            }
          ],
          condensadoras: [],
          branchs: [
            { id: 'br_1', codigo: 'ARBLN03321', modelo: 'LG Y-Branch 16 a 33 kW', tipo: 'Y-Branch', qtd: 2 }
          ],
          prumadas: []
        },
        {
          id: frag2Id,
          nome: '2º Pavimento & Cobertura Técnica',
          ambientePadrao: 'areaExposta',
          isolamentoPadrao: 'C1 - 19MM',
          trechos: [
            {
              id: 'tr_4',
              descricao: 'Coletor Cobertura p/ Prumada',
              tipoRede: 'rigida',
              modoBitola: 'par',
              bitolaLiquido: '1/2"',
              bitolaSuccao: '1.1/8"',
              bitolaIsolada: '',
              papelIsolada: 'liquido',
              comprimentoM: 28,
              curvasBB90: 3,
              curvasBB45: 0,
              curvasManuais90: 2,
              curvasManuais45: 0,
              isolamentoOverride: 'C1 - 19MM',
              ambienteOverride: 'areaExposta',
              gerarGBCNesteRamal: false,
              qtdRamaisGBC: 1
            },
            {
              id: 'tr_5',
              descricao: 'Ramais Flexíveis Diretoria',
              tipoRede: 'flexivel',
              modoBitola: 'par',
              bitolaLiquido: '1/4"',
              bitolaSuccao: '1/2"',
              bitolaIsolada: '',
              papelIsolada: 'liquido',
              comprimentoM: 12,
              curvasBB90: 0,
              curvasBB45: 0,
              curvasManuais90: 0,
              curvasManuais45: 0,
              isolamentoOverride: 'C1 - 13MM',
              ambienteOverride: 'forro',
              gerarGBCNesteRamal: false,
              qtdRamaisGBC: 1
            }
          ],
          evaporadoras: [
            {
              id: 'ev_2',
              codigo: 'ARNU12GTRA4',
              modelo: 'LG Cassete 4 Vias 12k BTU/h',
              tipo: 'Cassete 4 Vias',
              capacidadeBtu: 12000,
              bitolaLiquido: '1/4"',
              bitolaSuccao: '1/2"',
              qtd: 2,
              gerarGBC: true,
              contabilizarFechamento: true
            }
          ],
          condensadoras: [
            {
              id: 'cd_1',
              codigo: 'ARUN140LTE5',
              modelo: 'LG Multi V 5 - 14 HP',
              capacidadeHp: 14,
              preCargaKg: 9.5,
              qtd: 2,
              calcosPorUnidade: 4,
              contabilizarFechamento: true
            }
          ],
          branchs: [
            { id: 'br_2', codigo: 'ARBLN01621', modelo: 'LG Y-Branch até 16 kW', tipo: 'Y-Branch', qtd: 1 }
          ],
          prumadas: [
            {
              id: 'pr_1',
              descricao: 'Prumada Principal Shaft VRF-01',
              origemDestino: 'Cobertura → 1º Pavimento',
              desnivelM: 10.5,
              condensadoraAcima: true,
              bitolaSuccao: '1.1/8"',
              qtdPrumadas: 1,
              possuiPlantaCorte: false,
              croquiNome: 'croqui_prumada_vrf01.svg',
              croquiDataUrl: buildSampleCroquiDataUrl(),
              observacao: 'Altura estimada pelo pé-direito de projeto (sem planta de corte).'
            }
          ]
        }
      ],
      gases: {
        modoCalculo: 'manual',
        indicadoNoProjeto: true,
        r410aManualKg: 20,
        cargaComplementarCondKg: 2.5,
        percentualEventualidade: 10,
        cenarioSelecionado: 'base'
      },
      acessorios: {
        soldasExtras: 2
      },
      incluirConsideracoesAuto: true,
      consideracoesTexto: 'Levantamento preliminar Rev00 baseado nas plantas baixas de arquitetura e pré-dimensionamento VRF.'
    };

    // Projeto ativo Rev01 (com ampliação de evaporadoras, sub-tronco e eventualidade de gás +10%)
    var rev01Project = Utils.deepClone(rev00Snapshot);
    rev01Project.obra.revisao = 'Rev01';
    rev01Project.fragmentos[0].trechos[0].comprimentoM = 24;
    rev01Project.fragmentos[0].trechos[1].comprimentoM = 18;
    rev01Project.fragmentos[0].trechos[1].curvasBB90 = 3;
    rev01Project.fragmentos[0].trechos[2].comprimentoM = 28;
    rev01Project.fragmentos[0].trechos.push({
      id: 'tr_6',
      descricao: 'Sub-tronco Ala Sul (B→B)',
      tipoRede: 'rigida',
      modoBitola: 'par',
      bitolaLiquido: '3/8"',
      bitolaSuccao: '3/4"',
      bitolaIsolada: '',
      papelIsolada: 'liquido',
      comprimentoM: 15,
      curvasBB90: 2,
      curvasBB45: 0,
      curvasManuais90: 0,
      curvasManuais45: 0,
      isolamentoOverride: '',
      ambienteOverride: '',
      gerarGBCNesteRamal: false,
      qtdRamaisGBC: 1
    });
    rev01Project.fragmentos[0].trechos.push({
      id: 'tr_7',
      descricao: 'Ramais Flexíveis Sala Reunião',
      tipoRede: 'flexivel',
      modoBitola: 'par',
      bitolaLiquido: '3/8"',
      bitolaSuccao: '5/8"',
      bitolaIsolada: '',
      papelIsolada: 'liquido',
      comprimentoM: 16,
      curvasBB90: 0,
      curvasBB45: 0,
      curvasManuais90: 0,
      curvasManuais45: 0,
      isolamentoOverride: '',
      ambienteOverride: '',
      gerarGBCNesteRamal: false,
      qtdRamaisGBC: 1
    });
    rev01Project.fragmentos[0].evaporadoras.push({
      id: 'ev_3',
      codigo: 'ARNU24GTPA4',
      modelo: 'LG Cassete 4 Vias 24k BTU/h',
      tipo: 'Cassete 4 Vias',
      capacidadeBtu: 24000,
      bitolaLiquido: '3/8"',
      bitolaSuccao: '5/8"',
      qtd: 2,
      gerarGBC: true,
      contabilizarFechamento: true
    });
    rev01Project.fragmentos[0].branchs.push({
      id: 'br_3',
      codigo: 'ARBLN07121',
      modelo: 'LG Y-Branch 33 a 71 kW',
      tipo: 'Y-Branch',
      qtd: 1
    });
    rev01Project.fragmentos[1].trechos[0].comprimentoM = 34;
    rev01Project.fragmentos[1].trechos[0].curvasBB90 = 4;
    rev01Project.fragmentos[1].evaporadoras.push({
      id: 'ev_4',
      codigo: 'ARNU36GTNA4',
      modelo: 'LG Cassete 4 Vias 36k BTU/h',
      tipo: 'Cassete 4 Vias',
      capacidadeBtu: 36000,
      bitolaLiquido: '3/8"',
      bitolaSuccao: '5/8"',
      qtd: 1,
      gerarGBC: true,
      contabilizarFechamento: true
    });
    rev01Project.fragmentos[1].branchs.push({
      id: 'br_4',
      codigo: 'ARBLN03321',
      modelo: 'LG Y-Branch 16 a 33 kW',
      tipo: 'Y-Branch',
      qtd: 1
    });
    rev01Project.gases.r410aManualKg = 24;
    rev01Project.gases.cenarioSelecionado = 'com_10';
    rev01Project.acessorios.soldasExtras = 4;
    rev01Project.consideracoesTexto =
      'Levantamento preliminar Rev00 baseado nas plantas baixas de arquitetura e pré-dimensionamento VRF.\n' +
      'Observação Rev01: Inclui ampliação da Ala Sul (2x Cassete 24k) e sala de diretoria (1x Cassete 36k), adotando cenário de gases com +10% de eventualidade conforme política orçamentária.';

    rev01Project.revisoes = [
      {
        id: 'rev_00_init',
        revisao: 'Rev00',
        savedAt: new Date(Date.now() - 86400000).toISOString(),
        nota: 'Emissão inicial para orçamento preliminar (sem Ala Sul)',
        snapshot: rev00Snapshot
      }
    ];

    return rev01Project;
  }

  function createRealTest01Project() {
    return {
      schemaVersion: 1,
      obra: {
        nome: 'Residência Sra. Michelle e Sr. Geraldo',
        revisao: 'Rev00',
        numeroOrcamento: 'HVAC-RES-MG-REV03',
        orcamentista: 'Joel / Depto. Orçamentário',
        data: '2026-03-23',
        marca: 'Midea',
        sistemaModelo: 'VRF 01 — MV8-1010WV2GN1M (36 HP / 101 kW | CR 119,8%)',
        isolamento: {
          padrao: 'C1 - 13MM',
          ambiente: 'forro'
        },
        faturamento: {
          modalidade: 'direto',
          gasesInclusosFechamento: false
        }
      },
      parametros: Engine.getDefaultParameters(),
      fragmentos: [
        {
          id: 'frag_t01_cob',
          nome: 'Cobertura / Laje Técnica',
          ambientePadrao: 'areaExposta',
          isolamentoPadrao: 'C1 - 19MM',
          trechos: [
            {
              id: 't01_cob_1',
              descricao: 'UC-VRF-01 → Prumada / Branch 1 (Tronco Principal)',
              tipoRede: 'rigida',
              modoBitola: 'par',
              bitolaLiquido: '3/4"',
              bitolaSuccao: '1.1/2"',
              bitolaIsolada: '',
              papelIsolada: 'liquido',
              comprimentoM: 19.7,
              curvasBB90: 0,
              curvasBB45: 0,
              curvasManuais90: 4,
              curvasManuais45: 0,
              isolamentoOverride: '',
              ambienteOverride: '',
              gerarGBCNesteRamal: false,
              qtdRamaisGBC: 1
            },
            {
              id: 't01_cob_2',
              descricao: 'Branch 7 → Sobe Laje → Branch 8',
              tipoRede: 'rigida',
              modoBitola: 'par',
              bitolaLiquido: '3/4"',
              bitolaSuccao: '1.1/2"',
              bitolaIsolada: '',
              papelIsolada: 'liquido',
              comprimentoM: 2.2,
              curvasBB90: 2,
              curvasBB45: 0,
              curvasManuais90: 0,
              curvasManuais45: 0,
              isolamentoOverride: '',
              ambienteOverride: '',
              gerarGBCNesteRamal: false,
              qtdRamaisGBC: 1
            },
            {
              id: 't01_cob_3',
              descricao: 'Branch 8 → Branch 9',
              tipoRede: 'rigida',
              modoBitola: 'par',
              bitolaLiquido: '3/4"',
              bitolaSuccao: '1.1/4"',
              bitolaIsolada: '',
              papelIsolada: 'liquido',
              comprimentoM: 0.9,
              curvasBB90: 0,
              curvasBB45: 0,
              curvasManuais90: 0,
              curvasManuais45: 0,
              isolamentoOverride: '',
              ambienteOverride: '',
              gerarGBCNesteRamal: false,
              qtdRamaisGBC: 1
            },
            {
              id: 't01_cob_4',
              descricao: 'Branch 8 → UE-03 (Duto 85.3k)',
              tipoRede: 'flexivel',
              modoBitola: 'par',
              bitolaLiquido: '1/2"',
              bitolaSuccao: '7/8"',
              bitolaIsolada: '',
              papelIsolada: 'liquido',
              comprimentoM: 4.2,
              curvasBB90: 0,
              curvasBB45: 0,
              curvasManuais90: 0,
              curvasManuais45: 0,
              isolamentoOverride: '',
              ambienteOverride: '',
              gerarGBCNesteRamal: false,
              qtdRamaisGBC: 1
            },
            {
              id: 't01_cob_5',
              descricao: 'Branch 9 → UE-04 (Duto 85.3k)',
              tipoRede: 'flexivel',
              modoBitola: 'par',
              bitolaLiquido: '1/2"',
              bitolaSuccao: '7/8"',
              bitolaIsolada: '',
              papelIsolada: 'liquido',
              comprimentoM: 2.9,
              curvasBB90: 0,
              curvasBB45: 0,
              curvasManuais90: 0,
              curvasManuais45: 0,
              isolamentoOverride: '',
              ambienteOverride: '',
              gerarGBCNesteRamal: false,
              qtdRamaisGBC: 1
            },
            {
              id: 't01_cob_6',
              descricao: 'Branch 9 → Desce Laje (Trecho Cobertura p/ Ala Sul)',
              tipoRede: 'rigida',
              modoBitola: 'par',
              bitolaLiquido: '5/8"',
              bitolaSuccao: '1.1/4"',
              bitolaIsolada: '',
              papelIsolada: 'liquido',
              comprimentoM: 5.6,
              curvasBB90: 3,
              curvasBB45: 0,
              curvasManuais90: 0,
              curvasManuais45: 0,
              isolamentoOverride: '',
              ambienteOverride: '',
              gerarGBCNesteRamal: false,
              qtdRamaisGBC: 1
            }
          ],
          evaporadoras: [
            {
              id: 't01_ev_cob',
              codigo: 'MI2-250T1DHN1',
              modelo: 'UE-03 / UE-04 — Duto Alta Pressão 85.300 BTU/h (25 kW)',
              tipo: 'Duto',
              capacidadeBtu: 85300,
              bitolaLiquido: '1/2"',
              bitolaSuccao: '7/8"',
              qtd: 2,
              gerarGBC: true,
              contabilizarFechamento: true
            }
          ],
          condensadoras: [
            {
              id: 't01_cd_1',
              codigo: 'MV8-1010WV2GN1M',
              modelo: 'UC-VRF-01 — Midea VRF V8 36 HP (101 kW)',
              capacidadeHp: 36,
              preCargaKg: 11.0,
              qtd: 1,
              calcosPorUnidade: 4,
              contabilizarFechamento: true
            }
          ],
          branchs: [
            { id: 't01_br_8', codigo: 'FQZHN-04D', modelo: 'Branch 8 — Midea Y-Branch 66 a 135 kW', tipo: 'Y-Branch', qtd: 1 },
            { id: 't01_br_9', codigo: 'FQZHN-03D', modelo: 'Branch 9 — Midea Y-Branch 33 a 66 kW', tipo: 'Y-Branch', qtd: 1 }
          ],
          prumadas: [
            {
              id: 't01_pr_1',
              descricao: 'Descida Principal UC-VRF-01 → Branch 1',
              origemDestino: 'Cobertura/Laje (4,77 m) → Forro Térreo (3,40 m)',
              desnivelM: 1.4,
              condensadoraAcima: true,
              bitolaSuccao: '1.1/2"',
              qtdPrumadas: 1,
              possuiPlantaCorte: true,
              croquiNome: '',
              croquiDataUrl: '',
              observacao: 'Cortes AA–EE: nível Térreo 0,00 m, Cobertura 3,67 m, Laje 4,77 m (ΔH ≤ 3 m → sem sifão duplo).'
            },
            {
              id: 't01_pr_2',
              descricao: 'Subida da Laje Branch 7 → Branch 8',
              origemDestino: 'Forro Térreo (3,76 m) → Laje (4,63 m)',
              desnivelM: 0.9,
              condensadoraAcima: true,
              bitolaSuccao: '1.1/2"',
              qtdPrumadas: 1,
              possuiPlantaCorte: true,
              croquiNome: '',
              croquiDataUrl: '',
              observacao: 'Corte BB: elevação de 0,87 m até plenum das evaporadoras dutadas UE-03 e UE-04.'
            },
            {
              id: 't01_pr_3',
              descricao: 'Descida da Laje Branch 9 → Ala Sul',
              origemDestino: 'Laje (4,63 m) → Forro Térreo Sul (3,70 m)',
              desnivelM: 0.9,
              condensadoraAcima: true,
              bitolaSuccao: '1.1/4"',
              qtdPrumadas: 1,
              possuiPlantaCorte: true,
              croquiNome: '',
              croquiDataUrl: '',
              observacao: 'Retorno da laje para o corredor da Ala Sul (ponto "Vem da Laje").'
            }
          ]
        },
        {
          id: 'frag_t01_norte',
          nome: 'Pav. Térreo - Ala Norte',
          ambientePadrao: 'forro',
          isolamentoPadrao: 'C1 - 13MM',
          trechos: [
            { id: 't01_n_1', descricao: 'Branch 1 → Branch 2', tipoRede: 'rigida', modoBitola: 'par', bitolaLiquido: '1/2"', bitolaSuccao: '7/8"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 3.0, curvasBB90: 1, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_n_2', descricao: 'Branch 2 → UE-10 (Cassete 12.3k)', tipoRede: 'flexivel', modoBitola: 'par', bitolaLiquido: '1/4"', bitolaSuccao: '1/2"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 5.4, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_n_3', descricao: 'Branch 2 → Branch 3', tipoRede: 'rigida', modoBitola: 'par', bitolaLiquido: '1/2"', bitolaSuccao: '7/8"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 3.5, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_n_4', descricao: 'Branch 3 → UE-11 (Hi-Wall 7.5k)', tipoRede: 'flexivel', modoBitola: 'par', bitolaLiquido: '1/4"', bitolaSuccao: '1/2"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 1.9, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_n_5', descricao: 'Branch 3 → Branch 4', tipoRede: 'rigida', modoBitola: 'par', bitolaLiquido: '1/2"', bitolaSuccao: '3/4"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 4.6, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_n_6', descricao: 'Branch 4 → UE-12 (Cassete 15.4k)', tipoRede: 'flexivel', modoBitola: 'par', bitolaLiquido: '1/4"', bitolaSuccao: '1/2"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 3.5, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_n_7', descricao: 'Branch 4 → Branch 5', tipoRede: 'rigida', modoBitola: 'par', bitolaLiquido: '1/2"', bitolaSuccao: '3/4"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 0.9, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_n_8', descricao: 'Branch 5 → UE-13 (Cassete 12.3k)', tipoRede: 'flexivel', modoBitola: 'par', bitolaLiquido: '1/4"', bitolaSuccao: '1/2"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 2.7, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_n_9', descricao: 'Branch 5 → UE-14 (Cassete 24.2k)', tipoRede: 'flexivel', modoBitola: 'par', bitolaLiquido: '3/8"', bitolaSuccao: '5/8"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 7.8, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_n_10', descricao: 'Branch 1 → Branch 6', tipoRede: 'rigida', modoBitola: 'par', bitolaLiquido: '3/4"', bitolaSuccao: '1.1/2"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 3.2, curvasBB90: 1, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_n_11', descricao: 'Branch 6 → UE-01 (Cassete 12.3k)', tipoRede: 'flexivel', modoBitola: 'par', bitolaLiquido: '1/4"', bitolaSuccao: '1/2"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 2.9, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_n_12', descricao: 'Branch 6 → Branch 7', tipoRede: 'rigida', modoBitola: 'par', bitolaLiquido: '3/4"', bitolaSuccao: '1.1/2"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 3.7, curvasBB90: 1, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_n_13', descricao: 'Branch 7 → UE-02 (Cassete 24.2k)', tipoRede: 'flexivel', modoBitola: 'par', bitolaLiquido: '3/8"', bitolaSuccao: '5/8"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 3.9, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 }
          ],
          evaporadoras: [
            { id: 't01_ev_n1', codigo: 'MI2-36Q1DHN1', modelo: 'UE-01, UE-10, UE-13 — Cassete 12.300 BTU/h', tipo: 'Cassete', capacidadeBtu: 12300, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"', qtd: 3, gerarGBC: true, contabilizarFechamento: true },
            { id: 't01_ev_n2', codigo: 'MI2-22GDHN1', modelo: 'UE-11 — Hi-Wall 7.500 BTU/h (42VH022H115000106)', tipo: 'Hi-Wall', capacidadeBtu: 7500, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"', qtd: 1, gerarGBC: true, contabilizarFechamento: true },
            { id: 't01_ev_n3', codigo: 'MI2-45Q1DHN1', modelo: 'UE-12 — Cassete 15.400 BTU/h', tipo: 'Cassete', capacidadeBtu: 15400, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"', qtd: 1, gerarGBC: true, contabilizarFechamento: true },
            { id: 't01_ev_n4', codigo: 'MI2-71Q1DHN1', modelo: 'UE-02, UE-14 — Cassete 24.200 BTU/h', tipo: 'Cassete', capacidadeBtu: 24200, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"', qtd: 2, gerarGBC: true, contabilizarFechamento: true }
          ],
          condensadoras: [],
          branchs: [
            { id: 't01_br_n1', codigo: 'FQZHN-04D', modelo: 'Branchs 1, 6 e 7 — Midea Y-Branch 66 a 135 kW', tipo: 'Y-Branch', qtd: 3 },
            { id: 't01_br_n2', codigo: 'FQZHN-02D', modelo: 'Branchs 2, 3, 4 e 5 — Midea Y-Branch 16,6 a 33 kW', tipo: 'Y-Branch', qtd: 4 }
          ],
          prumadas: []
        },
        {
          id: 'frag_t01_sul',
          nome: 'Pav. Térreo - Ala Sul',
          ambientePadrao: 'forro',
          isolamentoPadrao: 'C1 - 13MM',
          trechos: [
            { id: 't01_s_1', descricao: 'Vem da Laje → Branch 10 (Corredor Sul)', tipoRede: 'rigida', modoBitola: 'par', bitolaLiquido: '5/8"', bitolaSuccao: '1.1/4"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 14.8, curvasBB90: 2, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_s_2', descricao: 'Branch 10 → UE-07 (Cassete 24.2k)', tipoRede: 'flexivel', modoBitola: 'par', bitolaLiquido: '3/8"', bitolaSuccao: '5/8"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 7.8, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_s_3', descricao: 'Branch 10 → Branch 11', tipoRede: 'rigida', modoBitola: 'par', bitolaLiquido: '1/2"', bitolaSuccao: '1"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 1.0, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_s_4', descricao: 'Branch 11 → UE-05 (Duto 85.3k)', tipoRede: 'flexivel', modoBitola: 'par', bitolaLiquido: '1/2"', bitolaSuccao: '7/8"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 7.7, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_s_5', descricao: 'Branch 11 → Branch 12', tipoRede: 'rigida', modoBitola: 'par', bitolaLiquido: '1/2"', bitolaSuccao: '3/4"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 1.3, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_s_6', descricao: 'Branch 12 → UE-06 (Cassete 12.3k)', tipoRede: 'flexivel', modoBitola: 'par', bitolaLiquido: '1/4"', bitolaSuccao: '1/2"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 1.9, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 },
            { id: 't01_s_7', descricao: 'Branch 12 → UE-08 (Cassete 12.3k)', tipoRede: 'flexivel', modoBitola: 'par', bitolaLiquido: '1/4"', bitolaSuccao: '1/2"', bitolaIsolada: '', papelIsolada: 'liquido', comprimentoM: 9.3, curvasBB90: 0, curvasBB45: 0, curvasManuais90: 0, curvasManuais45: 0, isolamentoOverride: '', ambienteOverride: '', gerarGBCNesteRamal: false, qtdRamaisGBC: 1 }
          ],
          evaporadoras: [
            { id: 't01_ev_s1', codigo: 'MI2-250T1DHN1', modelo: 'UE-05 — Duto Alta Pressão 85.300 BTU/h (25 kW)', tipo: 'Duto', capacidadeBtu: 85300, bitolaLiquido: '1/2"', bitolaSuccao: '7/8"', qtd: 1, gerarGBC: true, contabilizarFechamento: true },
            { id: 't01_ev_s2', codigo: 'MI2-71Q1DHN1', modelo: 'UE-07 — Cassete 24.200 BTU/h', tipo: 'Cassete', capacidadeBtu: 24200, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"', qtd: 1, gerarGBC: true, contabilizarFechamento: true },
            { id: 't01_ev_s3', codigo: 'MI2-36Q1DHN1', modelo: 'UE-06, UE-08 — Cassete 12.300 BTU/h', tipo: 'Cassete', capacidadeBtu: 12300, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"', qtd: 2, gerarGBC: true, contabilizarFechamento: true }
          ],
          condensadoras: [],
          branchs: [
            { id: 't01_br_s1', codigo: 'FQZHN-03D', modelo: 'Branch 10 — Midea Y-Branch 33 a 66 kW', tipo: 'Y-Branch', qtd: 1 },
            { id: 't01_br_s2', codigo: 'FQZHN-02D', modelo: 'Branchs 11 e 12 — Midea Y-Branch 16,6 a 33 kW', tipo: 'Y-Branch', qtd: 2 }
          ],
          prumadas: []
        }
      ],
      gases: {
        modoCalculo: 'estimado',
        indicadoNoProjeto: false,
        r410aManualKg: 0,
        cargaComplementarCondKg: 0,
        percentualEventualidade: 10,
        cenarioSelecionado: 'com_10'
      },
      acessorios: {
        soldasExtras: 0
      },
      incluirConsideracoesAuto: true,
      consideracoesTexto:
        'Origem do levantamento: Projeto HVAC-RES-MG-REV03 (Residencial Unique — Goiânia/GO), extraído do arquivo DXF e do fluxograma frigorígeno Midea V8 (PR-01).\n' +
        '• Sistemas excluídos deste escopo VRF: 3 conjuntos Split individuais existentes na prancha (UC-01/SP-01 9k, UC-02/SP-02 9k e UC-03 Cassete 1 via 18k/22k).\n' +
        '• Carga adicional de gás R-410A: não informada no fluxograma nem no DXF, portanto calculada automaticamente por estimativa sobre as linhas de líquido (cenário +10% selecionado para reserva orçamentária).\n' +
        '• Alerta técnico de campo/compras: as 3 evaporadoras dutadas MI2-250T1DHN1 (UE-03, UE-04 e UE-05 — 85.300 BTU/h) utilizam linha de sucção 7/8", contabilizadas como ramal flexível (Branch → Evaporadora, sem curvas) conforme padrão do departamento; observar fornecimento comercial de 7/8" em barra rígida.\n' +
        '• Prumadas e cortes (AA–EE): desnível máximo entre forro/cobertura e laje técnica é de ~1,4 m (< 3,0 m), não exigindo sifão duplo de óleo.',
      revisoes: []
    };
  }

  return {
    createBlankProject: createBlankProject,
    createSampleProject: createSampleProject,
    createRealTest01Project: createRealTest01Project
  };
});

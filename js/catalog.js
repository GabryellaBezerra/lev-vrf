(function (root, factory) {
  var Utils =
    typeof module === 'object' && module.exports
      ? require('./utils.js')
      : root.VRFApp && root.VRFApp.Utils;
  var mod = factory(Utils);
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
  root.VRFApp = root.VRFApp || {};
  root.VRFApp.Catalog = mod;
})(typeof window !== 'undefined' ? window : globalThis, function (Utils) {
  'use strict';

  function getDefaultCatalog() {
    return {
      versao: '1.1',
      bitolas: [
        {
          pol: '1/4"',
          decimal: 0.25,
          mm: 6.35,
          fatorCargaLiquidoKgM: 0.022,
          exigeLuvaPadrao: false,
          codTuboFlexivel: 'TUB-FX-014',
          codTuboRigido: 'TUB-RG-014',
          codCurva90: 'CRV-90-014',
          codCurva45: 'CRV-45-014',
          codLuva: '',
          codGBC: 'VLV-GBC-014',
          codIsolamentoSufixo: '014'
        },
        {
          pol: '3/8"',
          decimal: 0.375,
          mm: 9.52,
          fatorCargaLiquidoKgM: 0.054,
          exigeLuvaPadrao: false,
          codTuboFlexivel: 'TUB-FX-038',
          codTuboRigido: 'TUB-RG-038',
          codCurva90: 'CRV-90-038',
          codCurva45: 'CRV-45-038',
          codLuva: '',
          codGBC: 'VLV-GBC-038',
          codIsolamentoSufixo: '038'
        },
        {
          pol: '1/2"',
          decimal: 0.5,
          mm: 12.7,
          fatorCargaLiquidoKgM: 0.11,
          exigeLuvaPadrao: false,
          codTuboFlexivel: 'TUB-FX-012',
          codTuboRigido: 'TUB-RG-012',
          codCurva90: 'CRV-90-012',
          codCurva45: 'CRV-45-012',
          codLuva: '',
          codGBC: 'VLV-GBC-012',
          codIsolamentoSufixo: '012'
        },
        {
          pol: '5/8"',
          decimal: 0.625,
          mm: 15.88,
          fatorCargaLiquidoKgM: 0.17,
          exigeLuvaPadrao: false,
          codTuboFlexivel: 'TUB-FX-058',
          codTuboRigido: 'TUB-RG-058',
          codCurva90: 'CRV-90-058',
          codCurva45: 'CRV-45-058',
          codLuva: '',
          codGBC: 'VLV-GBC-058',
          codIsolamentoSufixo: '058'
        },
        {
          pol: '3/4"',
          decimal: 0.75,
          mm: 19.05,
          fatorCargaLiquidoKgM: 0.26,
          exigeLuvaPadrao: false,
          codTuboFlexivel: 'TUB-FX-034',
          codTuboRigido: 'TUB-RG-034',
          codCurva90: 'CRV-90-034',
          codCurva45: 'CRV-45-034',
          codLuva: '',
          codGBC: 'VLV-GBC-034',
          codIsolamentoSufixo: '034'
        },
        {
          pol: '7/8"',
          decimal: 0.875,
          mm: 22.22,
          fatorCargaLiquidoKgM: 0.36,
          exigeLuvaPadrao: true,
          codTuboFlexivel: 'TUB-FX-078',
          codTuboRigido: 'TUB-RG-078',
          codCurva90: 'CRV-90-078',
          codCurva45: 'CRV-45-078',
          codLuva: 'LUV-CU-078',
          codGBC: 'VLV-GBC-078',
          codIsolamentoSufixo: '078'
        },
        {
          pol: '1"',
          decimal: 1.0,
          mm: 25.4,
          fatorCargaLiquidoKgM: 0.48,
          exigeLuvaPadrao: true,
          codTuboFlexivel: 'TUB-FX-100',
          codTuboRigido: 'TUB-RG-100',
          codCurva90: 'CRV-90-100',
          codCurva45: 'CRV-45-100',
          codLuva: 'LUV-CU-100',
          codGBC: 'VLV-GBC-100',
          codIsolamentoSufixo: '100'
        },
        {
          pol: '1.1/8"',
          decimal: 1.125,
          mm: 28.58,
          fatorCargaLiquidoKgM: 0.52,
          exigeLuvaPadrao: true,
          codTuboFlexivel: 'TUB-FX-118',
          codTuboRigido: 'TUB-RG-118',
          codCurva90: 'CRV-90-118',
          codCurva45: 'CRV-45-118',
          codLuva: 'LUV-CU-118',
          codGBC: 'VLV-GBC-118',
          codIsolamentoSufixo: '118'
        },
        {
          pol: '1.1/4"',
          decimal: 1.25,
          mm: 31.75,
          fatorCargaLiquidoKgM: 0.64,
          exigeLuvaPadrao: true,
          codTuboFlexivel: 'TUB-FX-114',
          codTuboRigido: 'TUB-RG-114',
          codCurva90: 'CRV-90-114',
          codCurva45: 'CRV-45-114',
          codLuva: 'LUV-CU-114',
          codGBC: 'VLV-GBC-114',
          codIsolamentoSufixo: '114'
        },
        {
          pol: '1.3/8"',
          decimal: 1.375,
          mm: 34.92,
          fatorCargaLiquidoKgM: 0.78,
          exigeLuvaPadrao: true,
          codTuboFlexivel: 'TUB-FX-138',
          codTuboRigido: 'TUB-RG-138',
          codCurva90: 'CRV-90-138',
          codCurva45: 'CRV-45-138',
          codLuva: 'LUV-CU-138',
          codGBC: 'VLV-GBC-138',
          codIsolamentoSufixo: '138'
        },
        {
          pol: '1.1/2"',
          decimal: 1.5,
          mm: 38.1,
          fatorCargaLiquidoKgM: 0.92,
          exigeLuvaPadrao: true,
          codTuboFlexivel: 'TUB-FX-112',
          codTuboRigido: 'TUB-RG-112',
          codCurva90: 'CRV-90-112',
          codCurva45: 'CRV-45-112',
          codLuva: 'LUV-CU-112',
          codGBC: 'VLV-GBC-112',
          codIsolamentoSufixo: '112'
        },
        {
          pol: '1.5/8"',
          decimal: 1.625,
          mm: 41.28,
          fatorCargaLiquidoKgM: 1.08,
          exigeLuvaPadrao: true,
          codTuboFlexivel: 'TUB-FX-158',
          codTuboRigido: 'TUB-RG-158',
          codCurva90: 'CRV-90-158',
          codCurva45: 'CRV-45-158',
          codLuva: 'LUV-CU-158',
          codGBC: 'VLV-GBC-158',
          codIsolamentoSufixo: '158'
        },
        {
          pol: '2.1/8"',
          decimal: 2.125,
          mm: 53.98,
          fatorCargaLiquidoKgM: 1.85,
          exigeLuvaPadrao: true,
          codTuboFlexivel: 'TUB-FX-218',
          codTuboRigido: 'TUB-RG-218',
          codCurva90: 'CRV-90-218',
          codCurva45: 'CRV-45-218',
          codLuva: 'LUV-CU-218',
          codGBC: 'VLV-GBC-218',
          codIsolamentoSufixo: '218'
        }
      ],
      paresBitolas: [
        { id: 'par_1', label: '1/4" × 1/2"', liquido: '1/4"', succao: '1/2"', aplicacao: 'Evaporadoras até 18k BTU/h' },
        { id: 'par_2', label: '3/8" × 5/8"', liquido: '3/8"', succao: '5/8"', aplicacao: 'Evaporadoras 24k–48k / Ramais' },
        { id: 'par_3', label: '3/8" × 3/4"', liquido: '3/8"', succao: '3/4"', aplicacao: 'Ramais intermediários / até 8 HP' },
        { id: 'par_3b', label: '1/2" × 3/4"', liquido: '1/2"', succao: '3/4"', aplicacao: 'Ramais intermediários Midea V8' },
        { id: 'par_4', label: '1/2" × 7/8"', liquido: '1/2"', succao: '7/8"', aplicacao: 'Troncos 8–10 HP' },
        { id: 'par_4b', label: '1/2" × 1"', liquido: '1/2"', succao: '1"', aplicacao: 'Troncos 10–14 HP Midea V8' },
        { id: 'par_5', label: '1/2" × 1.1/8"', liquido: '1/2"', succao: '1.1/8"', aplicacao: 'Troncos 12–16 HP' },
        { id: 'par_6', label: '5/8" × 1.1/8"', liquido: '5/8"', succao: '1.1/8"', aplicacao: 'Troncos 16–20 HP' },
        { id: 'par_6b', label: '5/8" × 1.1/4"', liquido: '5/8"', succao: '1.1/4"', aplicacao: 'Troncos 16–24 HP Midea V8' },
        { id: 'par_7', label: '5/8" × 1.3/8"', liquido: '5/8"', succao: '1.3/8"', aplicacao: 'Troncos 22–28 HP' },
        { id: 'par_7b', label: '3/4" × 1.1/4"', liquido: '3/4"', succao: '1.1/4"', aplicacao: 'Troncos 24–30 HP Midea V8' },
        { id: 'par_8', label: '3/4" × 1.3/8"', liquido: '3/4"', succao: '1.3/8"', aplicacao: 'Troncos 30–36 HP' },
        { id: 'par_8b', label: '3/4" × 1.1/2"', liquido: '3/4"', succao: '1.1/2"', aplicacao: 'Troncos 32–40 HP Midea V8' },
        { id: 'par_9', label: '3/4" × 1.5/8"', liquido: '3/4"', succao: '1.5/8"', aplicacao: 'Troncos 38–48 HP' },
        { id: 'par_10', label: '7/8" × 1.5/8"', liquido: '7/8"', succao: '1.5/8"', aplicacao: 'Coletores 50–60 HP' },
        { id: 'par_11', label: '7/8" × 2.1/8"', liquido: '7/8"', succao: '2.1/8"', aplicacao: 'Coletores > 60 HP' }
      ],
      isolamentos: [
        {
          codigo: 'C1 - 9MM',
          nome: 'Elastomérico 9 mm (C1)',
          espessuraMm: 9,
          ambientesRecomendados: ['forro'],
          prefixoInsumo: 'ISO-C1-09',
          descricao: 'Uso restrito a entreforro seco e linhas de pequeno diâmetro.'
        },
        {
          codigo: 'C1 - 13MM',
          nome: 'Elastomérico 13 mm (C1)',
          espessuraMm: 13,
          ambientesRecomendados: ['forro'],
          prefixoInsumo: 'ISO-C1-13',
          descricao: 'Padrão geral para entreforro climatizado ou ventilado.'
        },
        {
          codigo: 'C1 - 19MM',
          nome: 'Elastomérico 19 mm (C1)',
          espessuraMm: 19,
          ambientesRecomendados: ['forro', 'areaExposta', 'umidade'],
          prefixoInsumo: 'ISO-C1-19',
          descricao: 'Indicado para áreas úmidas, trechos expostos e bitolas acima de 1".'
        },
        {
          codigo: 'H',
          nome: 'Padrão H — Alta Umidade',
          espessuraMm: 19,
          ambientesRecomendados: ['umidade', 'forro'],
          prefixoInsumo: 'ISO-H-19',
          descricao: 'Barreira de vapor reforçada para zonas de alta umidade relativa.'
        },
        {
          codigo: 'M',
          nome: 'Padrão M — Proteção Mecânica',
          espessuraMm: 13,
          ambientesRecomendados: ['forro', 'areaExposta'],
          prefixoInsumo: 'ISO-M-13',
          descricao: 'Isolamento com jaqueta mecânica (PVC/alumínio) em áreas técnicas.'
        },
        {
          codigo: 'R',
          nome: 'Padrão R — Área Exposta / UV',
          espessuraMm: 19,
          ambientesRecomendados: ['areaExposta', 'umidade'],
          prefixoInsumo: 'ISO-R-19',
          descricao: 'Revestimento resistente a intempéries, radiação UV e cobertura.'
        },
        {
          codigo: 'T',
          nome: 'Padrão T — Térmico Especial 25 mm',
          espessuraMm: 25,
          ambientesRecomendados: ['areaExposta', 'umidade', 'forro'],
          prefixoInsumo: 'ISO-T-25',
          descricao: 'Espessura especial 25 mm para grandes diferenciais térmicos e shafts.'
        }
      ],
      insumosGerais: {
        r410a: { codigo: 'GAS-R410A', descricao: 'Gás Refrigerante R-410A', unidade: 'kg' },
        r141b: { codigo: 'GAS-R141B', descricao: 'Agente de Limpeza R-141B', unidade: 'kg' },
        nitrogenio: { codigo: 'GAS-N2', descricao: 'Gás Nitrogênio Seco (brasagem/estanqueidade)', unidade: 'kg' },
        soldaFoscopper: { codigo: 'INS-FOSCOP', descricao: 'Vareta Solda Foscopper (prata/cobre)', unidade: 'un' },
        calcoNeoprene: { codigo: 'INS-NEOPRENE', descricao: 'Calço Amortecedor de Neoprene', unidade: 'un' },
        sifaoDuplo: { codigo: 'INS-SIFAO-DP', descricao: 'Conjunto Sifão Duplo de Óleo (prumada)', unidade: 'cj' }
      },
      marcas: [
        {
          id: 'LG',
          nome: 'LG',
          linha: 'Multi V 5 / Multi V i',
          evaporadoras: [
            { codigo: 'ARNU12GTRA4', modelo: 'LG Cassete 4 Vias 12k BTU/h', tipo: 'Cassete 4 Vias', capacidadeBtu: 12000, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"' },
            { codigo: 'ARNU18GTQA4', modelo: 'LG Cassete 4 Vias 18k BTU/h', tipo: 'Cassete 4 Vias', capacidadeBtu: 18000, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"' },
            { codigo: 'ARNU24GTPA4', modelo: 'LG Cassete 4 Vias 24k BTU/h', tipo: 'Cassete 4 Vias', capacidadeBtu: 24000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'ARNU36GTNA4', modelo: 'LG Cassete 4 Vias 36k BTU/h', tipo: 'Cassete 4 Vias', capacidadeBtu: 36000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'ARNU48GTMA4', modelo: 'LG Cassete 4 Vias 48k BTU/h', tipo: 'Cassete 4 Vias', capacidadeBtu: 48000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'ARNU09GSJC4', modelo: 'LG Hi-Wall 9k BTU/h', tipo: 'Hi-Wall', capacidadeBtu: 9000, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"' },
            { codigo: 'ARNU12GSJC4', modelo: 'LG Hi-Wall 12k BTU/h', tipo: 'Hi-Wall', capacidadeBtu: 12000, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"' },
            { codigo: 'ARNU18GSKC4', modelo: 'LG Hi-Wall 18k BTU/h', tipo: 'Hi-Wall', capacidadeBtu: 18000, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"' },
            { codigo: 'ARNU24GM1A4', modelo: 'LG Duto Média Pressão 24k BTU/h', tipo: 'Duto', capacidadeBtu: 24000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'ARNU36GM2A4', modelo: 'LG Duto Média Pressão 36k BTU/h', tipo: 'Duto', capacidadeBtu: 36000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'ARNU48GM3A4', modelo: 'LG Duto Alta Pressão 48k BTU/h', tipo: 'Duto', capacidadeBtu: 48000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'ARNU60GM3A4', modelo: 'LG Duto Alta Pressão 60k BTU/h', tipo: 'Duto', capacidadeBtu: 60000, bitolaLiquido: '3/8"', bitolaSuccao: '3/4"' }
          ],
          condensadoras: [
            { codigo: 'ARUN080LTE5', modelo: 'LG Multi V 5 - 8 HP', capacidadeHp: 8, preCargaKg: 6.5, bitolaLiquido: '3/8"', bitolaSuccao: '3/4"' },
            { codigo: 'ARUN100LTE5', modelo: 'LG Multi V 5 - 10 HP', capacidadeHp: 10, preCargaKg: 7.5, bitolaLiquido: '3/8"', bitolaSuccao: '7/8"' },
            { codigo: 'ARUN120LTE5', modelo: 'LG Multi V 5 - 12 HP', capacidadeHp: 12, preCargaKg: 8.5, bitolaLiquido: '1/2"', bitolaSuccao: '1.1/8"' },
            { codigo: 'ARUN140LTE5', modelo: 'LG Multi V 5 - 14 HP', capacidadeHp: 14, preCargaKg: 9.5, bitolaLiquido: '1/2"', bitolaSuccao: '1.1/8"' },
            { codigo: 'ARUN160LTE5', modelo: 'LG Multi V 5 - 16 HP', capacidadeHp: 16, preCargaKg: 10.5, bitolaLiquido: '5/8"', bitolaSuccao: '1.1/8"' },
            { codigo: 'ARUN180LTE5', modelo: 'LG Multi V 5 - 18 HP', capacidadeHp: 18, preCargaKg: 11.2, bitolaLiquido: '5/8"', bitolaSuccao: '1.1/8"' },
            { codigo: 'ARUN200LTE5', modelo: 'LG Multi V 5 - 20 HP', capacidadeHp: 20, preCargaKg: 11.8, bitolaLiquido: '5/8"', bitolaSuccao: '1.1/8"' }
          ],
          branchs: [
            { codigo: 'ARBLN01621', modelo: 'LG Y-Branch até 16 kW (54k BTU/h)', tipo: 'Y-Branch', faixa: '≤ 16 kW' },
            { codigo: 'ARBLN03321', modelo: 'LG Y-Branch 16 a 33 kW (112k BTU/h)', tipo: 'Y-Branch', faixa: '16–33 kW' },
            { codigo: 'ARBLN07121', modelo: 'LG Y-Branch 33 a 71 kW (242k BTU/h)', tipo: 'Y-Branch', faixa: '33–71 kW' },
            { codigo: 'ARBLN14521', modelo: 'LG Y-Branch 71 a 145 kW', tipo: 'Y-Branch', faixa: '71–145 kW' },
            { codigo: 'ARBLN23220', modelo: 'LG Y-Branch > 145 kW', tipo: 'Y-Branch', faixa: '> 145 kW' },
            { codigo: 'ARBL054', modelo: 'LG Header 4 Saídas', tipo: 'Header', faixa: '4 saídas' },
            { codigo: 'ARBL057', modelo: 'LG Header 7 Saídas', tipo: 'Header', faixa: '7 saídas' }
          ]
        },
        {
          id: 'Daikin',
          nome: 'Daikin',
          linha: 'VRV IV / VRV A',
          evaporadoras: [
            { codigo: 'FXFQ50AVM', modelo: 'Daikin Cassete 4 Vias 18k BTU/h', tipo: 'Cassete 4 Vias', capacidadeBtu: 18000, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"' },
            { codigo: 'FXFQ63AVM', modelo: 'Daikin Cassete 4 Vias 24k BTU/h', tipo: 'Cassete 4 Vias', capacidadeBtu: 24000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'FXFQ100AVM', modelo: 'Daikin Cassete 4 Vias 36k BTU/h', tipo: 'Cassete 4 Vias', capacidadeBtu: 36000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'FXFQ125AVM', modelo: 'Daikin Cassete 4 Vias 48k BTU/h', tipo: 'Cassete 4 Vias', capacidadeBtu: 48000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'FXAQ32PVE', modelo: 'Daikin Hi-Wall 12k BTU/h', tipo: 'Hi-Wall', capacidadeBtu: 12000, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"' },
            { codigo: 'FXAQ50PVE', modelo: 'Daikin Hi-Wall 18k BTU/h', tipo: 'Hi-Wall', capacidadeBtu: 18000, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"' },
            { codigo: 'FXSQ63PAVE', modelo: 'Daikin Duto 24k BTU/h', tipo: 'Duto', capacidadeBtu: 24000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'FXSQ100PAVE', modelo: 'Daikin Duto 36k BTU/h', tipo: 'Duto', capacidadeBtu: 36000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'FXSQ125PAVE', modelo: 'Daikin Duto 48k BTU/h', tipo: 'Duto', capacidadeBtu: 48000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' }
          ],
          condensadoras: [
            { codigo: 'RXYQ8AYM', modelo: 'Daikin VRV A - 8 HP', capacidadeHp: 8, preCargaKg: 5.9, bitolaLiquido: '3/8"', bitolaSuccao: '3/4"' },
            { codigo: 'RXYQ10AYM', modelo: 'Daikin VRV A - 10 HP', capacidadeHp: 10, preCargaKg: 6.4, bitolaLiquido: '3/8"', bitolaSuccao: '7/8"' },
            { codigo: 'RXYQ12AYM', modelo: 'Daikin VRV A - 12 HP', capacidadeHp: 12, preCargaKg: 8.2, bitolaLiquido: '1/2"', bitolaSuccao: '1.1/8"' },
            { codigo: 'RXYQ14AYM', modelo: 'Daikin VRV A - 14 HP', capacidadeHp: 14, preCargaKg: 9.0, bitolaLiquido: '1/2"', bitolaSuccao: '1.1/8"' },
            { codigo: 'RXYQ16AYM', modelo: 'Daikin VRV A - 16 HP', capacidadeHp: 16, preCargaKg: 10.4, bitolaLiquido: '5/8"', bitolaSuccao: '1.1/8"' },
            { codigo: 'RXYQ18AYM', modelo: 'Daikin VRV A - 18 HP', capacidadeHp: 18, preCargaKg: 11.1, bitolaLiquido: '5/8"', bitolaSuccao: '1.1/8"' },
            { codigo: 'RXYQ20AYM', modelo: 'Daikin VRV A - 20 HP', capacidadeHp: 20, preCargaKg: 11.7, bitolaLiquido: '5/8"', bitolaSuccao: '1.1/8"' }
          ],
          branchs: [
            { codigo: 'KHRP26A22T', modelo: 'Daikin Refnet até 200 (22,4 kW)', tipo: 'Refnet', faixa: '≤ 22,4 kW' },
            { codigo: 'KHRP26A33T', modelo: 'Daikin Refnet 200 a 330 (33 kW)', tipo: 'Refnet', faixa: '22,4–33 kW' },
            { codigo: 'KHRP26A72T', modelo: 'Daikin Refnet 330 a 720 (72 kW)', tipo: 'Refnet', faixa: '33–72 kW' },
            { codigo: 'KHRP26A73T', modelo: 'Daikin Refnet > 720 (> 72 kW)', tipo: 'Refnet', faixa: '> 72 kW' },
            { codigo: 'KHRP26M73HU', modelo: 'Daikin Header Refnet 8 Saídas', tipo: 'Header', faixa: '8 saídas' }
          ]
        },
        {
          id: 'Hitachi',
          nome: 'Hitachi',
          linha: 'Set Free Sigma',
          evaporadoras: [
            { codigo: 'RCI-2.0FSN4B', modelo: 'Hitachi Cassete 4 Vias 18k BTU/h', tipo: 'Cassete 4 Vias', capacidadeBtu: 18000, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"' },
            { codigo: 'RCI-2.5FSN4B', modelo: 'Hitachi Cassete 4 Vias 24k BTU/h', tipo: 'Cassete 4 Vias', capacidadeBtu: 24000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'RCI-4.0FSN4B', modelo: 'Hitachi Cassete 4 Vias 36k BTU/h', tipo: 'Cassete 4 Vias', capacidadeBtu: 36000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'RCI-5.0FSN4B', modelo: 'Hitachi Cassete 4 Vias 48k BTU/h', tipo: 'Cassete 4 Vias', capacidadeBtu: 48000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'RPK-1.5FSN4M', modelo: 'Hitachi Hi-Wall 12k BTU/h', tipo: 'Hi-Wall', capacidadeBtu: 12000, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"' },
            { codigo: 'RPK-2.0FSN4M', modelo: 'Hitachi Hi-Wall 18k BTU/h', tipo: 'Hi-Wall', capacidadeBtu: 18000, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"' },
            { codigo: 'RPI-2.5FSN4Q', modelo: 'Hitachi Duto 24k BTU/h', tipo: 'Duto', capacidadeBtu: 24000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'RPI-4.0FSN4Q', modelo: 'Hitachi Duto 36k BTU/h', tipo: 'Duto', capacidadeBtu: 36000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'RPI-5.0FSN4Q', modelo: 'Hitachi Duto 48k BTU/h', tipo: 'Duto', capacidadeBtu: 48000, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' }
          ],
          condensadoras: [
            { codigo: 'RAS-8FSXNSE', modelo: 'Hitachi Set Free Sigma - 8 HP', capacidadeHp: 8, preCargaKg: 6.2, bitolaLiquido: '3/8"', bitolaSuccao: '3/4"' },
            { codigo: 'RAS-10FSXNSE', modelo: 'Hitachi Set Free Sigma - 10 HP', capacidadeHp: 10, preCargaKg: 7.1, bitolaLiquido: '3/8"', bitolaSuccao: '7/8"' },
            { codigo: 'RAS-12FSXNSE', modelo: 'Hitachi Set Free Sigma - 12 HP', capacidadeHp: 12, preCargaKg: 8.6, bitolaLiquido: '1/2"', bitolaSuccao: '1.1/8"' },
            { codigo: 'RAS-14FSXNSE', modelo: 'Hitachi Set Free Sigma - 14 HP', capacidadeHp: 14, preCargaKg: 9.4, bitolaLiquido: '1/2"', bitolaSuccao: '1.1/8"' },
            { codigo: 'RAS-16FSXNSE', modelo: 'Hitachi Set Free Sigma - 16 HP', capacidadeHp: 16, preCargaKg: 10.6, bitolaLiquido: '5/8"', bitolaSuccao: '1.1/8"' },
            { codigo: 'RAS-18FSXNSE', modelo: 'Hitachi Set Free Sigma - 18 HP', capacidadeHp: 18, preCargaKg: 11.4, bitolaLiquido: '5/8"', bitolaSuccao: '1.1/8"' },
            { codigo: 'RAS-20FSXNSE', modelo: 'Hitachi Set Free Sigma - 20 HP', capacidadeHp: 20, preCargaKg: 12.1, bitolaLiquido: '5/8"', bitolaSuccao: '1.1/8"' }
          ],
          branchs: [
            { codigo: 'E-102SN4', modelo: 'Hitachi Multikit até 22,4 kW', tipo: 'Multikit', faixa: '≤ 22,4 kW' },
            { codigo: 'E-162SN4', modelo: 'Hitachi Multikit 22,4 a 45 kW', tipo: 'Multikit', faixa: '22,4–45 kW' },
            { codigo: 'E-242SN4', modelo: 'Hitachi Multikit 45 a 67 kW', tipo: 'Multikit', faixa: '45–67 kW' },
            { codigo: 'E-302SN4', modelo: 'Hitachi Multikit > 67 kW', tipo: 'Multikit', faixa: '> 67 kW' }
          ]
        },
        {
          id: 'Midea',
          nome: 'Midea | Carrier',
          linha: 'VRF V8 (MV8 / MI2)',
          evaporadoras: [
            { codigo: 'MI2-22GDHN1', modelo: 'Midea | Carrier Hi-Wall 7.500 BTU/h (2,2 kW)', tipo: 'Hi-Wall', capacidadeBtu: 7500, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"' },
            { codigo: 'MI2-36Q1DHN1', modelo: 'Midea | Carrier Cassete 12.300 BTU/h (3,6 kW)', tipo: 'Cassete', capacidadeBtu: 12300, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"' },
            { codigo: 'MI2-45Q1DHN1', modelo: 'Midea | Carrier Cassete 15.400 BTU/h (4,5 kW)', tipo: 'Cassete', capacidadeBtu: 15400, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"' },
            { codigo: 'MI2-71Q1DHN1', modelo: 'Midea | Carrier Cassete 24.200 BTU/h (7,1 kW)', tipo: 'Cassete', capacidadeBtu: 24200, bitolaLiquido: '3/8"', bitolaSuccao: '5/8"' },
            { codigo: 'MI2-250T1DHN1', modelo: 'Midea | Carrier Duto Alta Pressão 85.300 BTU/h (25,0 kW)', tipo: 'Duto', capacidadeBtu: 85300, bitolaLiquido: '1/2"', bitolaSuccao: '7/8"' }
          ],
          condensadoras: [
            { codigo: 'MV8-615WV2GN1M', modelo: 'Midea VRF V8 - 22 HP (61,5 kW)', capacidadeHp: 22, preCargaKg: 9.0, bitolaLiquido: '5/8"', bitolaSuccao: '1.1/4"' },
            { codigo: 'MV8-850WV2GN1M', modelo: 'Midea VRF V8 - 30 HP (85,0 kW)', capacidadeHp: 30, preCargaKg: 10.5, bitolaLiquido: '3/4"', bitolaSuccao: '1.1/4"' },
            { codigo: 'MV8-1010WV2GN1M', modelo: 'Midea VRF V8 - 36 HP (101,0 kW / 344.600 BTU/h)', capacidadeHp: 36, preCargaKg: 11.0, bitolaLiquido: '3/4"', bitolaSuccao: '1.1/2"' }
          ],
          branchs: [
            { codigo: 'FQZHN-01D', modelo: 'Midea Y-Branch até 16,6 kW', tipo: 'Y-Branch', faixa: '≤ 16,6 kW' },
            { codigo: 'FQZHN-02D', modelo: 'Midea Y-Branch 16,6 a 33,0 kW', tipo: 'Y-Branch', faixa: '16,6–33,0 kW' },
            { codigo: 'FQZHN-03D', modelo: 'Midea Y-Branch 33,0 a 66,0 kW', tipo: 'Y-Branch', faixa: '33,0–66,0 kW' },
            { codigo: 'FQZHN-04D', modelo: 'Midea Y-Branch 66,0 a 135,0 kW', tipo: 'Y-Branch', faixa: '66,0–135,0 kW' },
            { codigo: 'FQZHN-05D', modelo: 'Midea Y-Branch > 135,0 kW', tipo: 'Y-Branch', faixa: '> 135,0 kW' }
          ]
        }
      ]
    };
  }

  function validateCatalog(data) {
    var def = getDefaultCatalog();
    if (!data || typeof data !== 'object') return def;

    var bitolas = Array.isArray(data.bitolas) && data.bitolas.length ? data.bitolas.slice() : def.bitolas.slice();
    var paresBitolas = Array.isArray(data.paresBitolas) && data.paresBitolas.length ? data.paresBitolas.slice() : def.paresBitolas.slice();
    var isolamentos = Array.isArray(data.isolamentos) && data.isolamentos.length ? data.isolamentos.slice() : def.isolamentos.slice();
    var marcas = Array.isArray(data.marcas) && data.marcas.length ? data.marcas.slice() : def.marcas.slice();

    // Non-destructive upgrade when stored catalog is from an older schema version (e.g. 1.0 -> 1.1)
    if (data.versao !== def.versao) {
      var existingPols = {};
      bitolas.forEach(function (b) { existingPols[b.pol] = true; });
      def.bitolas.forEach(function (b) {
        if (!existingPols[b.pol]) bitolas.push(b);
      });

      var existingPares = {};
      paresBitolas.forEach(function (p) { existingPares[p.liquido + '|' + p.succao] = true; });
      def.paresBitolas.forEach(function (p) {
        if (!existingPares[p.liquido + '|' + p.succao]) paresBitolas.push(p);
      });

      var existingMarcas = {};
      marcas.forEach(function (m) { existingMarcas[m.id] = true; });
      def.marcas.forEach(function (m) {
        if (!existingMarcas[m.id]) marcas.push(m);
      });
    }

    bitolas.sort(function (a, b) {
      return (Number(a.decimal) || 0) - (Number(b.decimal) || 0);
    });

    return {
      versao: def.versao,
      bitolas: bitolas,
      paresBitolas: paresBitolas,
      isolamentos: isolamentos,
      insumosGerais: data.insumosGerais && typeof data.insumosGerais === 'object'
        ? Object.assign({}, def.insumosGerais, data.insumosGerais)
        : def.insumosGerais,
      marcas: marcas
    };
  }

  function findBitola(catalog, pol) {
    var list = (catalog && catalog.bitolas) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].pol === pol) return list[i];
    }
    return null;
  }

  function findIsolamentoPadrao(catalog, codigo) {
    var list = (catalog && catalog.isolamentos) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].codigo === codigo) return list[i];
    }
    return null;
  }

  function findMarca(catalog, marcaId) {
    var list = (catalog && catalog.marcas) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === marcaId || list[i].nome === marcaId) return list[i];
    }
    return list[0] || null;
  }

  function getIsolamentoCode(catalog, padraoCodigo, bitolaPol) {
    var pad = findIsolamentoPadrao(catalog, padraoCodigo);
    var bit = findBitola(catalog, bitolaPol);
    var prefix = (pad && pad.prefixoInsumo) || ('ISO-' + String(padraoCodigo || 'PAD').replace(/\s+/g, ''));
    var sufix = (bit && bit.codIsolamentoSufixo) || String(bitolaPol || '').replace(/[^0-9a-zA-Z]/g, '');
    return prefix + '-' + sufix;
  }

  function exportCatalogSectionCsv(catalog, section) {
    if (section === 'bitolas') {
      var h = ['pol', 'decimal', 'mm', 'fatorCargaLiquidoKgM', 'exigeLuvaPadrao', 'codTuboFlexivel', 'codTuboRigido', 'codCurva90', 'codCurva45', 'codLuva', 'codGBC', 'codIsolamentoSufixo'];
      var r = (catalog.bitolas || []).map(function (b) {
        return [
          b.pol,
          b.decimal,
          b.mm,
          b.fatorCargaLiquidoKgM,
          b.exigeLuvaPadrao ? 'SIM' : 'NAO',
          b.codTuboFlexivel || '',
          b.codTuboRigido || '',
          b.codCurva90 || '',
          b.codCurva45 || '',
          b.codLuva || '',
          b.codGBC || '',
          b.codIsolamentoSufixo || ''
        ];
      });
      return Utils.toCsv(h, r);
    }

    if (section === 'pares') {
      var hp = ['id', 'label', 'liquido', 'succao', 'aplicacao'];
      var rp = (catalog.paresBitolas || []).map(function (p) {
        return [p.id || '', p.label || '', p.liquido || '', p.succao || '', p.aplicacao || ''];
      });
      return Utils.toCsv(hp, rp);
    }

    if (section === 'isolamentos') {
      var hi = ['codigo', 'nome', 'espessuraMm', 'ambientesRecomendados', 'prefixoInsumo', 'descricao'];
      var ri = (catalog.isolamentos || []).map(function (iso) {
        return [
          iso.codigo,
          iso.nome,
          iso.espessuraMm,
          (iso.ambientesRecomendados || []).join('|'),
          iso.prefixoInsumo || '',
          iso.descricao || ''
        ];
      });
      return Utils.toCsv(hi, ri);
    }

    if (section === 'equipamentos') {
      var he = ['marca', 'categoria', 'codigo', 'modelo', 'tipo', 'capacidadeBtu', 'capacidadeHp', 'preCargaKg', 'bitolaLiquido', 'bitolaSuccao'];
      var re = [];
      (catalog.marcas || []).forEach(function (m) {
        (m.evaporadoras || []).forEach(function (ev) {
          re.push([m.id, 'evaporadora', ev.codigo, ev.modelo, ev.tipo || '', ev.capacidadeBtu || 0, '', '', ev.bitolaLiquido || '', ev.bitolaSuccao || '']);
        });
        (m.condensadoras || []).forEach(function (cd) {
          re.push([m.id, 'condensadora', cd.codigo, cd.modelo, 'Condensadora', '', cd.capacidadeHp || 0, cd.preCargaKg || 0, cd.bitolaLiquido || '', cd.bitolaSuccao || '']);
        });
      });
      return Utils.toCsv(he, re);
    }

    if (section === 'branchs') {
      var hb = ['marca', 'codigo', 'modelo', 'tipo', 'faixa'];
      var rb = [];
      (catalog.marcas || []).forEach(function (m) {
        (m.branchs || []).forEach(function (br) {
          rb.push([m.id, br.codigo, br.modelo, br.tipo || '', br.faixa || '']);
        });
      });
      return Utils.toCsv(hb, rb);
    }

    if (section === 'insumos') {
      var hg = ['chave', 'codigo', 'descricao', 'unidade'];
      var rg = Object.keys(catalog.insumosGerais || {}).map(function (k) {
        var ins = catalog.insumosGerais[k];
        return [k, ins.codigo || '', ins.descricao || '', ins.unidade || ''];
      });
      return Utils.toCsv(hg, rg);
    }

    return '';
  }

  function importCatalogSectionCsv(catalog, section, csvText) {
    var rows = Utils.parseCsv(csvText);
    if (rows.length < 2) {
      throw new Error('CSV vazio ou sem linhas de dados.');
    }
    var headers = rows[0].map(function (h) {
      return h.trim();
    });
    var idx = function (name) {
      return headers.indexOf(name);
    };
    var cloned = Utils.deepClone(catalog);

    if (section === 'bitolas') {
      if (idx('pol') === -1) throw new Error('Coluna obrigatória "pol" ausente no CSV de bitolas.');
      var items = [];
      for (var i = 1; i < rows.length; i++) {
        var r = rows[i];
        var pol = (r[idx('pol')] || '').trim();
        if (!pol) continue;
        var dec = Utils.toNumber(r[idx('decimal')], 0.5);
        items.push({
          pol: pol,
          decimal: dec,
          mm: Utils.toNumber(r[idx('mm')], dec * 25.4),
          fatorCargaLiquidoKgM: Utils.toNumber(r[idx('fatorCargaLiquidoKgM')], 0),
          exigeLuvaPadrao: String(r[idx('exigeLuvaPadrao')] || '').toUpperCase() === 'SIM' || dec > 0.75,
          codTuboFlexivel: (r[idx('codTuboFlexivel')] || '').trim(),
          codTuboRigido: (r[idx('codTuboRigido')] || '').trim(),
          codCurva90: (r[idx('codCurva90')] || '').trim(),
          codCurva45: (r[idx('codCurva45')] || '').trim(),
          codLuva: (r[idx('codLuva')] || '').trim(),
          codGBC: (r[idx('codGBC')] || '').trim(),
          codIsolamentoSufixo: (r[idx('codIsolamentoSufixo')] || '').trim()
        });
      }
      if (!items.length) throw new Error('Nenhuma bitola válida encontrada.');
      cloned.bitolas = items;
      return cloned;
    }

    if (section === 'pares') {
      if (idx('liquido') === -1 || idx('succao') === -1) {
        throw new Error('Colunas "liquido" e "succao" obrigatórias no CSV de pares.');
      }
      var pares = [];
      for (var p = 1; p < rows.length; p++) {
        var rp = rows[p];
        var liq = (rp[idx('liquido')] || '').trim();
        var suc = (rp[idx('succao')] || '').trim();
        if (!liq || !suc) continue;
        pares.push({
          id: (idx('id') !== -1 && rp[idx('id')]) || Utils.uid('par'),
          label: (idx('label') !== -1 && rp[idx('label')]) || (liq + ' × ' + suc),
          liquido: liq,
          succao: suc,
          aplicacao: idx('aplicacao') !== -1 ? (rp[idx('aplicacao')] || '').trim() : ''
        });
      }
      if (!pares.length) throw new Error('Nenhum par válido encontrado.');
      cloned.paresBitolas = pares;
      return cloned;
    }

    if (section === 'isolamentos') {
      if (idx('codigo') === -1) throw new Error('Coluna "codigo" obrigatória no CSV de isolamentos.');
      var isos = [];
      for (var k = 1; k < rows.length; k++) {
        var ri = rows[k];
        var cod = (ri[idx('codigo')] || '').trim();
        if (!cod) continue;
        var ambRaw = idx('ambientesRecomendados') !== -1 ? (ri[idx('ambientesRecomendados')] || '') : 'forro';
        isos.push({
          codigo: cod,
          nome: idx('nome') !== -1 ? (ri[idx('nome')] || cod).trim() : cod,
          espessuraMm: idx('espessuraMm') !== -1 ? Utils.toNumber(ri[idx('espessuraMm')], 13) : 13,
          ambientesRecomendados: ambRaw.split('|').map(function (s) { return s.trim(); }).filter(Boolean),
          prefixoInsumo: idx('prefixoInsumo') !== -1 ? (ri[idx('prefixoInsumo')] || '').trim() : '',
          descricao: idx('descricao') !== -1 ? (ri[idx('descricao')] || '').trim() : ''
        });
      }
      if (!isos.length) throw new Error('Nenhum padrão de isolamento válido encontrado.');
      cloned.isolamentos = isos;
      return cloned;
    }

    if (section === 'equipamentos') {
      if (idx('marca') === -1 || idx('categoria') === -1 || idx('codigo') === -1) {
        throw new Error('Colunas "marca", "categoria" e "codigo" obrigatórias no CSV de equipamentos.');
      }
      var ensureMarca = function (id) {
        for (var m = 0; m < cloned.marcas.length; m++) {
          if (cloned.marcas[m].id === id || cloned.marcas[m].nome === id) return cloned.marcas[m];
        }
        var created = { id: id, nome: id, linha: 'Personalizada', evaporadoras: [], condensadoras: [], branchs: [] };
        cloned.marcas.push(created);
        return created;
      };
      // Clear existing equipments for brands present in CSV before importing
      var marcasTouched = {};
      for (var e = 1; e < rows.length; e++) {
        var re = rows[e];
        var marcaNome = (re[idx('marca')] || '').trim();
        if (!marcaNome) continue;
        if (!marcasTouched[marcaNome]) {
          var targetMarca = ensureMarca(marcaNome);
          targetMarca.evaporadoras = [];
          targetMarca.condensadoras = [];
          marcasTouched[marcaNome] = targetMarca;
        }
        var cat = (re[idx('categoria')] || '').trim().toLowerCase();
        var itemCod = (re[idx('codigo')] || '').trim();
        var itemMod = idx('modelo') !== -1 ? (re[idx('modelo')] || itemCod).trim() : itemCod;
        if (!itemCod && !itemMod) continue;
        if (cat === 'condensadora') {
          marcasTouched[marcaNome].condensadoras.push({
            codigo: itemCod,
            modelo: itemMod,
            capacidadeHp: idx('capacidadeHp') !== -1 ? Utils.toNumber(re[idx('capacidadeHp')], 0) : 0,
            preCargaKg: idx('preCargaKg') !== -1 ? Utils.toNumber(re[idx('preCargaKg')], 0) : 0,
            bitolaLiquido: idx('bitolaLiquido') !== -1 ? (re[idx('bitolaLiquido')] || '').trim() : '',
            bitolaSuccao: idx('bitolaSuccao') !== -1 ? (re[idx('bitolaSuccao')] || '').trim() : ''
          });
        } else {
          marcasTouched[marcaNome].evaporadoras.push({
            codigo: itemCod,
            modelo: itemMod,
            tipo: idx('tipo') !== -1 ? (re[idx('tipo')] || 'Evaporadora').trim() : 'Evaporadora',
            capacidadeBtu: idx('capacidadeBtu') !== -1 ? Utils.toNumber(re[idx('capacidadeBtu')], 0) : 0,
            bitolaLiquido: idx('bitolaLiquido') !== -1 ? (re[idx('bitolaLiquido')] || '1/4"').trim() : '1/4"',
            bitolaSuccao: idx('bitolaSuccao') !== -1 ? (re[idx('bitolaSuccao')] || '1/2"').trim() : '1/2"'
          });
        }
      }
      return cloned;
    }

    if (section === 'branchs') {
      if (idx('marca') === -1 || idx('codigo') === -1) {
        throw new Error('Colunas "marca" e "codigo" obrigatórias no CSV de branchs.');
      }
      var brTouched = {};
      for (var b = 1; b < rows.length; b++) {
        var rb = rows[b];
        var mId = (rb[idx('marca')] || '').trim();
        if (!mId) continue;
        var mObj = findMarca(cloned, mId);
        if (!mObj || mObj.id !== mId) {
          mObj = { id: mId, nome: mId, linha: 'Personalizada', evaporadoras: [], condensadoras: [], branchs: [] };
          cloned.marcas.push(mObj);
        }
        if (!brTouched[mId]) {
          mObj.branchs = [];
          brTouched[mId] = mObj;
        }
        var bCod = (rb[idx('codigo')] || '').trim();
        if (!bCod) continue;
        mObj.branchs.push({
          codigo: bCod,
          modelo: idx('modelo') !== -1 ? (rb[idx('modelo')] || bCod).trim() : bCod,
          tipo: idx('tipo') !== -1 ? (rb[idx('tipo')] || 'Y-Branch').trim() : 'Y-Branch',
          faixa: idx('faixa') !== -1 ? (rb[idx('faixa')] || '').trim() : ''
        });
      }
      return cloned;
    }

    if (section === 'insumos') {
      if (idx('chave') === -1 || idx('codigo') === -1) {
        throw new Error('Colunas "chave" e "codigo" obrigatórias no CSV de insumos.');
      }
      for (var g = 1; g < rows.length; g++) {
        var rg = rows[g];
        var key = (rg[idx('chave')] || '').trim();
        if (!key) continue;
        cloned.insumosGerais[key] = {
          codigo: (rg[idx('codigo')] || '').trim(),
          descricao: idx('descricao') !== -1 ? (rg[idx('descricao')] || '').trim() : key,
          unidade: idx('unidade') !== -1 ? (rg[idx('unidade')] || 'un').trim() : 'un'
        };
      }
      return cloned;
    }

    throw new Error('Seção de catálogo desconhecida: ' + section);
  }

  return {
    getDefaultCatalog: getDefaultCatalog,
    validateCatalog: validateCatalog,
    findBitola: findBitola,
    findIsolamentoPadrao: findIsolamentoPadrao,
    findMarca: findMarca,
    getIsolamentoCode: getIsolamentoCode,
    exportCatalogSectionCsv: exportCatalogSectionCsv,
    importCatalogSectionCsv: importCatalogSectionCsv
  };
});

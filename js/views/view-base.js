(function (root) {
  'use strict';

  root.VRFApp = root.VRFApp || {};
  root.VRFApp.Views = root.VRFApp.Views || {};

  function renderBitolasTab(bodyEl, state) {
    var Utils = root.VRFApp.Utils;
    var Store = root.VRFApp.Store;
    var bitolas = state.catalog.bitolas || [];

    var rows = bitolas
      .map(function (b, idx) {
        return (
          '<tr data-idx="' + idx + '">' +
          '<td><input type="text" class="input input-sm mono b-pol" style="width:74px;" value="' + Utils.escapeHtml(b.pol) + '"></td>' +
          '<td class="num"><input type="number" step="0.005" class="input input-sm input-num b-dec" style="width:74px;" value="' + b.decimal + '"></td>' +
          '<td class="num"><input type="number" step="0.01" class="input input-sm input-num b-mm" style="width:74px;" value="' + b.mm + '"></td>' +
          '<td class="num"><input type="number" step="0.001" class="input input-sm input-num b-fator" style="width:82px;" value="' + b.fatorCargaLiquidoKgM + '"></td>' +
          '<td><input type="text" class="input input-sm mono b-fx" style="width:105px;" value="' + Utils.escapeHtml(b.codTuboFlexivel || '') + '"></td>' +
          '<td><input type="text" class="input input-sm mono b-rg" style="width:105px;" value="' + Utils.escapeHtml(b.codTuboRigido || '') + '"></td>' +
          '<td><input type="text" class="input input-sm mono b-c90" style="width:105px;" value="' + Utils.escapeHtml(b.codCurva90 || '') + '"></td>' +
          '<td><input type="text" class="input input-sm mono b-c45" style="width:105px;" value="' + Utils.escapeHtml(b.codCurva45 || '') + '"></td>' +
          '<td><input type="text" class="input input-sm mono b-luv" style="width:105px;" value="' + Utils.escapeHtml(b.codLuva || '') + '"></td>' +
          '<td><input type="text" class="input input-sm mono b-gbc" style="width:105px;" value="' + Utils.escapeHtml(b.codGBC || '') + '"></td>' +
          '<td class="center"><button type="button" class="btn btn-xs btn-danger-ghost b-del">Excluir</button></td>' +
          '</tr>'
        );
      })
      .join('');

    bodyEl.innerHTML =
      '<section class="card">' +
      '  <div class="card-header">' +
      '    <div class="card-title-group"><h3>Bitolas &amp; Códigos de Composição (1/4" até 2.1/8")</h3><p>Edite códigos do ERP/orçamento e fatores de carga de líquido (kg/m)</p></div>' +
      '    <button type="button" class="btn btn-primary btn-sm" id="btn-add-bitola">+ Nova Bitola</button>' +
      '  </div>' +
      '  <div class="card-body">' +
      '    <div class="table-wrap">' +
      '      <table class="data-table">' +
      '        <thead><tr><th>Pol.</th><th class="num">Dec.</th><th class="num">mm</th><th class="num">Carga Líq. kg/m</th><th>Cód. Flexível</th><th>Cód. Rígido</th><th>Cód. Curva 90°</th><th>Cód. Curva 45°</th><th>Cód. Luva</th><th>Cód. GBC</th><th class="center">Ação</th></tr></thead>' +
      '        <tbody>' + rows + '</tbody>' +
      '      </table>' +
      '    </div>' +
      '  </div>' +
      '</section>';

    bodyEl.querySelector('#btn-add-bitola').addEventListener('click', function () {
      Store.updateCatalog(function (cat) {
        cat.bitolas.push({
          pol: 'Nova"',
          decimal: 1.0,
          mm: 25.4,
          fatorCargaLiquidoKgM: 0.4,
          exigeLuvaPadrao: true,
          codTuboFlexivel: 'TUB-FX-NEW',
          codTuboRigido: 'TUB-RG-NEW',
          codCurva90: 'CRV-90-NEW',
          codCurva45: 'CRV-45-NEW',
          codLuva: 'LUV-CU-NEW',
          codGBC: 'VLV-GBC-NEW',
          codIsolamentoSufixo: 'NEW'
        });
      });
    });

    bodyEl.querySelectorAll('tr[data-idx]').forEach(function (row) {
      var idx = parseInt(row.getAttribute('data-idx'), 10);
      function mut(fn, silent) {
        if (silent) {
          var item = state.catalog.bitolas[idx];
          if (item) fn(item);
          localStorage.setItem('lev_vrf_catalog_v1', JSON.stringify(state.catalog));
        } else {
          Store.updateCatalog(function (cat) {
            if (cat.bitolas[idx]) fn(cat.bitolas[idx]);
          });
        }
      }
      row.querySelector('.b-pol').addEventListener('change', function (e) { mut(function (x) { x.pol = e.target.value.trim(); }); });
      row.querySelector('.b-dec').addEventListener('change', function (e) { mut(function (x) { x.decimal = Utils.toNumber(e.target.value, 0); x.exigeLuvaPadrao = x.decimal > 0.75; }); });
      row.querySelector('.b-mm').addEventListener('change', function (e) { mut(function (x) { x.mm = Utils.toNumber(e.target.value, 0); }); });
      row.querySelector('.b-fator').addEventListener('change', function (e) { mut(function (x) { x.fatorCargaLiquidoKgM = Utils.toNumber(e.target.value, 0); }); });
      row.querySelector('.b-fx').addEventListener('change', function (e) { mut(function (x) { x.codTuboFlexivel = e.target.value.trim(); }); });
      row.querySelector('.b-rg').addEventListener('change', function (e) { mut(function (x) { x.codTuboRigido = e.target.value.trim(); }); });
      row.querySelector('.b-c90').addEventListener('change', function (e) { mut(function (x) { x.codCurva90 = e.target.value.trim(); }); });
      row.querySelector('.b-c45').addEventListener('change', function (e) { mut(function (x) { x.codCurva45 = e.target.value.trim(); }); });
      row.querySelector('.b-luv').addEventListener('change', function (e) { mut(function (x) { x.codLuva = e.target.value.trim(); }); });
      row.querySelector('.b-gbc').addEventListener('change', function (e) { mut(function (x) { x.codGBC = e.target.value.trim(); }); });
      row.querySelector('.b-del').addEventListener('click', function () {
        Store.updateCatalog(function (cat) { cat.bitolas.splice(idx, 1); });
      });
    });
  }

  function renderParesTab(bodyEl, state) {
    var Utils = root.VRFApp.Utils;
    var Store = root.VRFApp.Store;
    var pares = state.catalog.paresBitolas || [];

    var rows = pares
      .map(function (p, idx) {
        return (
          '<tr data-idx="' + idx + '">' +
          '<td><input type="text" class="input input-sm p-lbl" value="' + Utils.escapeHtml(p.label) + '"></td>' +
          '<td><input type="text" class="input input-sm mono p-liq" style="width:90px;" value="' + Utils.escapeHtml(p.liquido) + '"></td>' +
          '<td><input type="text" class="input input-sm mono p-suc" style="width:90px;" value="' + Utils.escapeHtml(p.succao) + '"></td>' +
          '<td><input type="text" class="input input-sm p-apl" value="' + Utils.escapeHtml(p.aplicacao || '') + '"></td>' +
          '<td class="center"><button type="button" class="btn btn-xs btn-danger-ghost p-del">Excluir</button></td>' +
          '</tr>'
        );
      })
      .join('');

    bodyEl.innerHTML =
      '<section class="card">' +
      '  <div class="card-header">' +
      '    <div class="card-title-group"><h3>Pares de Bitolas (Líquido × Sucção)</h3><p>Atalhos exibidos ao lançar trechos de tubulação</p></div>' +
      '    <button type="button" class="btn btn-primary btn-sm" id="btn-add-par">+ Novo Par</button>' +
      '  </div>' +
      '  <div class="card-body">' +
      '    <div class="table-wrap"><table class="data-table">' +
      '      <thead><tr><th>Rótulo</th><th>Líquido</th><th>Sucção</th><th>Aplicação Típica</th><th class="center">Ação</th></tr></thead>' +
      '      <tbody>' + rows + '</tbody>' +
      '    </table></div>' +
      '  </div>' +
      '</section>';

    bodyEl.querySelector('#btn-add-par').addEventListener('click', function () {
      Store.updateCatalog(function (cat) {
        cat.paresBitolas.push({ id: Utils.uid('par'), label: '1/4" × 5/8"', liquido: '1/4"', succao: '5/8"', aplicacao: 'Aplicação personalizada' });
      });
    });

    bodyEl.querySelectorAll('tr[data-idx]').forEach(function (row) {
      var idx = parseInt(row.getAttribute('data-idx'), 10);
      row.querySelector('.p-lbl').addEventListener('change', function (e) { Store.updateCatalog(function (c) { c.paresBitolas[idx].label = e.target.value; }); });
      row.querySelector('.p-liq').addEventListener('change', function (e) { Store.updateCatalog(function (c) { c.paresBitolas[idx].liquido = e.target.value; }); });
      row.querySelector('.p-suc').addEventListener('change', function (e) { Store.updateCatalog(function (c) { c.paresBitolas[idx].succao = e.target.value; }); });
      row.querySelector('.p-apl').addEventListener('change', function (e) { Store.updateCatalog(function (c) { c.paresBitolas[idx].aplicacao = e.target.value; }); });
      row.querySelector('.p-del').addEventListener('click', function () { Store.updateCatalog(function (c) { c.paresBitolas.splice(idx, 1); }); });
    });
  }

  function renderIsolamentosTab(bodyEl, state) {
    var Utils = root.VRFApp.Utils;
    var Store = root.VRFApp.Store;
    var isos = state.catalog.isolamentos || [];

    var rows = isos
      .map(function (iso, idx) {
        return (
          '<tr data-idx="' + idx + '">' +
          '<td><input type="text" class="input input-sm mono i-cod" style="width:120px;" value="' + Utils.escapeHtml(iso.codigo) + '"></td>' +
          '<td><input type="text" class="input input-sm i-nome" value="' + Utils.escapeHtml(iso.nome) + '"></td>' +
          '<td class="num"><input type="number" class="input input-sm input-num i-esp" style="width:74px;" value="' + iso.espessuraMm + '"></td>' +
          '<td><input type="text" class="input input-sm mono i-pref" style="width:110px;" value="' + Utils.escapeHtml(iso.prefixoInsumo || '') + '"></td>' +
          '<td><input type="text" class="input input-sm i-amb" style="width:160px;" value="' + Utils.escapeHtml((iso.ambientesRecomendados || []).join(',')) + '" title="forro, areaExposta, umidade"></td>' +
          '<td><input type="text" class="input input-sm i-desc" value="' + Utils.escapeHtml(iso.descricao || '') + '"></td>' +
          '<td class="center"><button type="button" class="btn btn-xs btn-danger-ghost i-del">Excluir</button></td>' +
          '</tr>'
        );
      })
      .join('');

    bodyEl.innerHTML =
      '<section class="card">' +
      '  <div class="card-header">' +
      '    <div class="card-title-group"><h3>Padrões de Isolamento Térmico</h3><p>Ambientes válidos: <code>forro</code>, <code>areaExposta</code>, <code>umidade</code> (separados por vírgula)</p></div>' +
      '    <button type="button" class="btn btn-primary btn-sm" id="btn-add-iso">+ Novo Padrão</button>' +
      '  </div>' +
      '  <div class="card-body">' +
      '    <div class="table-wrap"><table class="data-table">' +
      '      <thead><tr><th>Código Padrão</th><th>Nome</th><th class="num">Esp. (mm)</th><th>Prefixo Insumo</th><th>Ambientes Indicados</th><th>Descrição</th><th class="center">Ação</th></tr></thead>' +
      '      <tbody>' + rows + '</tbody>' +
      '    </table></div>' +
      '  </div>' +
      '</section>';

    bodyEl.querySelector('#btn-add-iso').addEventListener('click', function () {
      Store.updateCatalog(function (cat) {
        cat.isolamentos.push({
          codigo: 'NOVO',
          nome: 'Novo Isolamento',
          espessuraMm: 19,
          ambientesRecomendados: ['forro', 'areaExposta'],
          prefixoInsumo: 'ISO-NOVO',
          descricao: 'Regra personalizada'
        });
      });
    });

    bodyEl.querySelectorAll('tr[data-idx]').forEach(function (row) {
      var idx = parseInt(row.getAttribute('data-idx'), 10);
      row.querySelector('.i-cod').addEventListener('change', function (e) { Store.updateCatalog(function (c) { c.isolamentos[idx].codigo = e.target.value.trim(); }); });
      row.querySelector('.i-nome').addEventListener('change', function (e) { Store.updateCatalog(function (c) { c.isolamentos[idx].nome = e.target.value; }); });
      row.querySelector('.i-esp').addEventListener('change', function (e) { Store.updateCatalog(function (c) { c.isolamentos[idx].espessuraMm = Utils.toNumber(e.target.value, 13); }); });
      row.querySelector('.i-pref').addEventListener('change', function (e) { Store.updateCatalog(function (c) { c.isolamentos[idx].prefixoInsumo = e.target.value.trim(); }); });
      row.querySelector('.i-amb').addEventListener('change', function (e) {
        Store.updateCatalog(function (c) {
          c.isolamentos[idx].ambientesRecomendados = e.target.value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        });
      });
      row.querySelector('.i-desc').addEventListener('change', function (e) { Store.updateCatalog(function (c) { c.isolamentos[idx].descricao = e.target.value; }); });
      row.querySelector('.i-del').addEventListener('click', function () { Store.updateCatalog(function (c) { c.isolamentos.splice(idx, 1); }); });
    });
  }

  function renderEquipamentosTab(bodyEl, state) {
    var Utils = root.VRFApp.Utils;
    var Store = root.VRFApp.Store;
    var marcas = state.catalog.marcas || [];
    var selMarcaId = state._baseMarcaFilter || (marcas[0] && marcas[0].id) || '';
    var marcaObj = marcas.find(function (m) { return m.id === selMarcaId; }) || marcas[0];

    var marcaOpts = marcas
      .map(function (m) {
        return '<option value="' + Utils.escapeHtml(m.id) + '"' + (marcaObj && m.id === marcaObj.id ? ' selected' : '') + '>' + Utils.escapeHtml(m.nome + ' (' + (m.linha || '') + ')') + '</option>';
      })
      .join('');

    var evRows = ((marcaObj && marcaObj.evaporadoras) || [])
      .map(function (ev, idx) {
        return (
          '<tr data-kind="ev" data-idx="' + idx + '">' +
          '<td><input type="text" class="input input-sm mono e-cod" value="' + Utils.escapeHtml(ev.codigo) + '"></td>' +
          '<td><input type="text" class="input input-sm e-mod" value="' + Utils.escapeHtml(ev.modelo) + '"></td>' +
          '<td class="num"><input type="number" step="1000" class="input input-sm input-num e-btu" style="width:90px;" value="' + (ev.capacidadeBtu || 0) + '"></td>' +
          '<td><input type="text" class="input input-sm mono e-liq" style="width:74px;" value="' + Utils.escapeHtml(ev.bitolaLiquido || '') + '"></td>' +
          '<td><input type="text" class="input input-sm mono e-suc" style="width:74px;" value="' + Utils.escapeHtml(ev.bitolaSuccao || '') + '"></td>' +
          '<td class="center"><button type="button" class="btn btn-xs btn-danger-ghost e-del">Excluir</button></td>' +
          '</tr>'
        );
      })
      .join('');

    var cdRows = ((marcaObj && marcaObj.condensadoras) || [])
      .map(function (cd, idx) {
        return (
          '<tr data-kind="cd" data-idx="' + idx + '">' +
          '<td><input type="text" class="input input-sm mono c-cod" value="' + Utils.escapeHtml(cd.codigo) + '"></td>' +
          '<td><input type="text" class="input input-sm c-mod" value="' + Utils.escapeHtml(cd.modelo) + '"></td>' +
          '<td class="num"><input type="number" step="2" class="input input-sm input-num c-hp" style="width:74px;" value="' + (cd.capacidadeHp || 0) + '"></td>' +
          '<td class="num"><input type="number" step="0.1" class="input input-sm input-num c-pre" style="width:80px;" value="' + (cd.preCargaKg || 0) + '"></td>' +
          '<td><input type="text" class="input input-sm mono c-liq" style="width:74px;" value="' + Utils.escapeHtml(cd.bitolaLiquido || '') + '"></td>' +
          '<td><input type="text" class="input input-sm mono c-suc" style="width:74px;" value="' + Utils.escapeHtml(cd.bitolaSuccao || '') + '"></td>' +
          '<td class="center"><button type="button" class="btn btn-xs btn-danger-ghost c-del">Excluir</button></td>' +
          '</tr>'
        );
      })
      .join('');

    bodyEl.innerHTML =
      '<div class="stack-md">' +
      '  <div class="fragment-bar">' +
      '    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
      '      <strong>Marca selecionada:</strong>' +
      '      <select id="base-sel-marca" class="select select-sm" style="width:260px;">' + marcaOpts + '</select>' +
      '    </div>' +
      '    <button type="button" class="btn btn-sm" id="btn-add-marca">+ Cadastrar Nova Marca</button>' +
      '  </div>' +
      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group"><h3>Evaporadoras — ' + Utils.escapeHtml(marcaObj ? marcaObj.nome : '') + '</h3></div>' +
      '      <button type="button" class="btn btn-primary btn-sm" id="btn-base-add-ev">+ Nova Evaporadora</button>' +
      '    </div>' +
      '    <div class="card-body"><div class="table-wrap"><table class="data-table">' +
      '      <thead><tr><th>Código</th><th>Modelo</th><th class="num">BTU/h</th><th>Líquido</th><th>Sucção</th><th class="center">Ação</th></tr></thead>' +
      '      <tbody>' + (evRows || '<tr><td colspan="6" class="table-empty">Nenhuma evaporadora cadastrada nesta marca.</td></tr>') + '</tbody>' +
      '    </table></div></div>' +
      '  </section>' +
      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group"><h3>Condensadoras — ' + Utils.escapeHtml(marcaObj ? marcaObj.nome : '') + '</h3></div>' +
      '      <button type="button" class="btn btn-primary btn-sm" id="btn-base-add-cd">+ Nova Condensadora</button>' +
      '    </div>' +
      '    <div class="card-body"><div class="table-wrap"><table class="data-table">' +
      '      <thead><tr><th>Código</th><th>Modelo</th><th class="num">HP</th><th class="num">Pré-carga (kg)</th><th>Líquido</th><th>Sucção</th><th class="center">Ação</th></tr></thead>' +
      '      <tbody>' + (cdRows || '<tr><td colspan="7" class="table-empty">Nenhuma condensadora cadastrada nesta marca.</td></tr>') + '</tbody>' +
      '    </table></div></div>' +
      '  </section>' +
      '</div>';

    bodyEl.querySelector('#base-sel-marca').addEventListener('change', function (e) {
      state._baseMarcaFilter = e.target.value;
      Store.notify('full');
    });

    bodyEl.querySelector('#btn-add-marca').addEventListener('click', function () {
      var nome = prompt('Nome da nova marca VRF (ex.: Midea, Samsung, Toshiba):');
      if (!nome || !nome.trim()) return;
      var id = nome.trim();
      Store.updateCatalog(function (cat) {
        cat.marcas.push({ id: id, nome: id, linha: 'VRF', evaporadoras: [], condensadoras: [], branchs: [] });
      });
      state._baseMarcaFilter = id;
      Store.notify('full');
    });

    bodyEl.querySelector('#btn-base-add-ev').addEventListener('click', function () {
      if (!marcaObj) return;
      Store.updateCatalog(function (cat) {
        var m = cat.marcas.find(function (x) { return x.id === marcaObj.id; });
        m.evaporadoras.push({ codigo: 'EV-NEW', modelo: m.nome + ' Nova Evaporadora', tipo: 'Cassete', capacidadeBtu: 18000, bitolaLiquido: '1/4"', bitolaSuccao: '1/2"' });
      });
    });

    bodyEl.querySelector('#btn-base-add-cd').addEventListener('click', function () {
      if (!marcaObj) return;
      Store.updateCatalog(function (cat) {
        var m = cat.marcas.find(function (x) { return x.id === marcaObj.id; });
        m.condensadoras.push({ codigo: 'CD-NEW', modelo: m.nome + ' Nova Condensadora', capacidadeHp: 12, preCargaKg: 8.0, bitolaLiquido: '1/2"', bitolaSuccao: '1.1/8"' });
      });
    });

    bodyEl.querySelectorAll('tr[data-kind="ev"]').forEach(function (row) {
      var idx = parseInt(row.getAttribute('data-idx'), 10);
      function mut(fn) {
        Store.updateCatalog(function (cat) {
          var m = cat.marcas.find(function (x) { return x.id === marcaObj.id; });
          if (m && m.evaporadoras[idx]) fn(m.evaporadoras[idx]);
        });
      }
      row.querySelector('.e-cod').addEventListener('change', function (e) { mut(function (x) { x.codigo = e.target.value.trim(); }); });
      row.querySelector('.e-mod').addEventListener('change', function (e) { mut(function (x) { x.modelo = e.target.value; }); });
      row.querySelector('.e-btu').addEventListener('change', function (e) { mut(function (x) { x.capacidadeBtu = Utils.toNumber(e.target.value, 0); }); });
      row.querySelector('.e-liq').addEventListener('change', function (e) { mut(function (x) { x.bitolaLiquido = e.target.value.trim(); }); });
      row.querySelector('.e-suc').addEventListener('change', function (e) { mut(function (x) { x.bitolaSuccao = e.target.value.trim(); }); });
      row.querySelector('.e-del').addEventListener('click', function () {
        Store.updateCatalog(function (cat) {
          var m = cat.marcas.find(function (x) { return x.id === marcaObj.id; });
          if (m) m.evaporadoras.splice(idx, 1);
        });
      });
    });

    bodyEl.querySelectorAll('tr[data-kind="cd"]').forEach(function (row) {
      var idx = parseInt(row.getAttribute('data-idx'), 10);
      function mut(fn) {
        Store.updateCatalog(function (cat) {
          var m = cat.marcas.find(function (x) { return x.id === marcaObj.id; });
          if (m && m.condensadoras[idx]) fn(m.condensadoras[idx]);
        });
      }
      row.querySelector('.c-cod').addEventListener('change', function (e) { mut(function (x) { x.codigo = e.target.value.trim(); }); });
      row.querySelector('.c-mod').addEventListener('change', function (e) { mut(function (x) { x.modelo = e.target.value; }); });
      row.querySelector('.c-hp').addEventListener('change', function (e) { mut(function (x) { x.capacidadeHp = Utils.toNumber(e.target.value, 0); }); });
      row.querySelector('.c-pre').addEventListener('change', function (e) { mut(function (x) { x.preCargaKg = Utils.toNumber(e.target.value, 0); }); });
      row.querySelector('.c-liq').addEventListener('change', function (e) { mut(function (x) { x.bitolaLiquido = e.target.value.trim(); }); });
      row.querySelector('.c-suc').addEventListener('change', function (e) { mut(function (x) { x.bitolaSuccao = e.target.value.trim(); }); });
      row.querySelector('.c-del').addEventListener('click', function () {
        Store.updateCatalog(function (cat) {
          var m = cat.marcas.find(function (x) { return x.id === marcaObj.id; });
          if (m) m.condensadoras.splice(idx, 1);
        });
      });
    });
  }

  function renderBranchsTab(bodyEl, state) {
    var Utils = root.VRFApp.Utils;
    var Store = root.VRFApp.Store;
    var marcas = state.catalog.marcas || [];
    var selMarcaId = state._baseMarcaFilter || (marcas[0] && marcas[0].id) || '';
    var marcaObj = marcas.find(function (m) { return m.id === selMarcaId; }) || marcas[0];

    var marcaOpts = marcas
      .map(function (m) {
        return '<option value="' + Utils.escapeHtml(m.id) + '"' + (marcaObj && m.id === marcaObj.id ? ' selected' : '') + '>' + Utils.escapeHtml(m.nome) + '</option>';
      })
      .join('');

    var rows = ((marcaObj && marcaObj.branchs) || [])
      .map(function (br, idx) {
        return (
          '<tr data-idx="' + idx + '">' +
          '<td><input type="text" class="input input-sm mono br-cod" value="' + Utils.escapeHtml(br.codigo) + '"></td>' +
          '<td><input type="text" class="input input-sm br-mod" value="' + Utils.escapeHtml(br.modelo) + '"></td>' +
          '<td><input type="text" class="input input-sm br-tipo" value="' + Utils.escapeHtml(br.tipo || '') + '"></td>' +
          '<td><input type="text" class="input input-sm br-faixa" value="' + Utils.escapeHtml(br.faixa || '') + '"></td>' +
          '<td class="center"><button type="button" class="btn btn-xs btn-danger-ghost br-del">Excluir</button></td>' +
          '</tr>'
        );
      })
      .join('');

    bodyEl.innerHTML =
      '<section class="card">' +
      '  <div class="card-header">' +
      '    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
      '      <h3 style="margin:0;">Branchs / Derivadores por Marca</h3>' +
      '      <select id="base-br-marca" class="select select-sm" style="width:200px;">' + marcaOpts + '</select>' +
      '    </div>' +
      '    <button type="button" class="btn btn-primary btn-sm" id="btn-base-add-br">+ Novo Branch</button>' +
      '  </div>' +
      '  <div class="card-body"><div class="table-wrap"><table class="data-table">' +
      '    <thead><tr><th>Código</th><th>Modelo</th><th>Tipo</th><th>Faixa Capacidade</th><th class="center">Ação</th></tr></thead>' +
      '    <tbody>' + (rows || '<tr><td colspan="5" class="table-empty">Nenhum branch cadastrado nesta marca.</td></tr>') + '</tbody>' +
      '  </table></div></div>' +
      '</section>';

    bodyEl.querySelector('#base-br-marca').addEventListener('change', function (e) {
      state._baseMarcaFilter = e.target.value;
      Store.notify('full');
    });

    bodyEl.querySelector('#btn-base-add-br').addEventListener('click', function () {
      if (!marcaObj) return;
      Store.updateCatalog(function (cat) {
        var m = cat.marcas.find(function (x) { return x.id === marcaObj.id; });
        m.branchs.push({ codigo: 'BR-NEW', modelo: m.nome + ' Novo Branch', tipo: 'Y-Branch', faixa: '' });
      });
    });

    bodyEl.querySelectorAll('tr[data-idx]').forEach(function (row) {
      var idx = parseInt(row.getAttribute('data-idx'), 10);
      function mut(fn) {
        Store.updateCatalog(function (cat) {
          var m = cat.marcas.find(function (x) { return x.id === marcaObj.id; });
          if (m && m.branchs[idx]) fn(m.branchs[idx]);
        });
      }
      row.querySelector('.br-cod').addEventListener('change', function (e) { mut(function (x) { x.codigo = e.target.value.trim(); }); });
      row.querySelector('.br-mod').addEventListener('change', function (e) { mut(function (x) { x.modelo = e.target.value; }); });
      row.querySelector('.br-tipo').addEventListener('change', function (e) { mut(function (x) { x.tipo = e.target.value; }); });
      row.querySelector('.br-faixa').addEventListener('change', function (e) { mut(function (x) { x.faixa = e.target.value; }); });
      row.querySelector('.br-del').addEventListener('click', function () {
        Store.updateCatalog(function (cat) {
          var m = cat.marcas.find(function (x) { return x.id === marcaObj.id; });
          if (m) m.branchs.splice(idx, 1);
        });
      });
    });
  }

  function renderInsumosTab(bodyEl, state) {
    var Utils = root.VRFApp.Utils;
    var Store = root.VRFApp.Store;
    var insumos = state.catalog.insumosGerais || {};

    var rows = Object.keys(insumos)
      .map(function (k) {
        var ins = insumos[k];
        return (
          '<tr data-key="' + Utils.escapeHtml(k) + '">' +
          '<td class="mono"><strong>' + Utils.escapeHtml(k) + '</strong></td>' +
          '<td><input type="text" class="input input-sm mono ins-cod" value="' + Utils.escapeHtml(ins.codigo || '') + '"></td>' +
          '<td><input type="text" class="input input-sm ins-desc" value="' + Utils.escapeHtml(ins.descricao || '') + '"></td>' +
          '<td><input type="text" class="input input-sm ins-uni" style="width:74px;" value="' + Utils.escapeHtml(ins.unidade || '') + '"></td>' +
          '</tr>'
        );
      })
      .join('');

    bodyEl.innerHTML =
      '<section class="card">' +
      '  <div class="card-header"><div class="card-title-group"><h3>Códigos de Insumos Gerais (Gases, Soldas, Calços e Sifões)</h3></div></div>' +
      '  <div class="card-body"><div class="table-wrap"><table class="data-table">' +
      '    <thead><tr><th>Chave Interna</th><th>Código Insumo / Composição</th><th>Descrição</th><th>Unidade</th></tr></thead>' +
      '    <tbody>' + rows + '</tbody>' +
      '  </table></div></div>' +
      '</section>';

    bodyEl.querySelectorAll('tr[data-key]').forEach(function (row) {
      var key = row.getAttribute('data-key');
      row.querySelector('.ins-cod').addEventListener('change', function (e) { Store.updateCatalog(function (c) { c.insumosGerais[key].codigo = e.target.value.trim(); }); });
      row.querySelector('.ins-desc').addEventListener('change', function (e) { Store.updateCatalog(function (c) { c.insumosGerais[key].descricao = e.target.value; }); });
      row.querySelector('.ins-uni').addEventListener('change', function (e) { Store.updateCatalog(function (c) { c.insumosGerais[key].unidade = e.target.value.trim(); }); });
    });
  }

  function render(container, state) {
    var Utils = root.VRFApp.Utils;
    var Catalog = root.VRFApp.Catalog;
    var Store = root.VRFApp.Store;

    var subtabs = [
      { id: 'bitolas', label: 'Bitolas & Códigos' },
      { id: 'pares', label: 'Pares Líq.×Suc.' },
      { id: 'isolamentos', label: 'Isolamentos' },
      { id: 'equipamentos', label: 'Equipamentos (Marcas)' },
      { id: 'branchs', label: 'Branchs' },
      { id: 'insumos', label: 'Insumos Gerais' }
    ];

    var activeSub = state.activeBaseSubtab || 'bitolas';
    var subHtml = subtabs
      .map(function (st) {
        return '<button type="button" class="subtab-btn' + (activeSub === st.id ? ' active' : '') + '" data-sub="' + st.id + '">' + st.label + '</button>';
      })
      .join('');

    container.innerHTML =
      '<div class="stack-md">' +
      '  <div class="fragment-bar">' +
      '    <div class="subtabs">' + subHtml + '</div>' +
      '    <div class="btn-group">' +
      '      <button type="button" class="btn btn-sm" id="btn-cat-exp-csv">Exportar Aba CSV</button>' +
      '      <label class="btn btn-sm" style="cursor:pointer;">Importar Aba CSV<input type="file" accept=".csv,text/csv" id="inp-cat-imp-csv" style="display:none;"></label>' +
      '      <button type="button" class="btn btn-sm btn-primary" id="btn-cat-exp-json">Exportar Base JSON</button>' +
      '      <label class="btn btn-sm" style="cursor:pointer;">Importar Base JSON<input type="file" accept=".json,application/json" id="inp-cat-imp-json" style="display:none;"></label>' +
      '      <button type="button" class="btn btn-sm btn-danger-ghost" id="btn-cat-reset">Restaurar Padrão</button>' +
      '    </div>' +
      '  </div>' +
      '  <div id="base-subtab-body"></div>' +
      '</div>';

    container.querySelectorAll('.subtab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Store.setUI({ activeBaseSubtab: btn.getAttribute('data-sub') });
      });
    });

    container.querySelector('#btn-cat-exp-csv').addEventListener('click', function () {
      var csv = Catalog.exportCatalogSectionCsv(state.catalog, activeSub);
      Utils.downloadText(csv, 'base-vrf-' + activeSub + '.csv', 'text/csv;charset=utf-8');
      root.VRFApp.toast('Base (' + activeSub + ') exportada em CSV.', 'success');
    });

    container.querySelector('#inp-cat-imp-csv').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          var updated = Catalog.importCatalogSectionCsv(state.catalog, activeSub, ev.target.result);
          Store.updateCatalog(function (cat) {
            Object.assign(cat, updated);
          });
          root.VRFApp.toast('Aba "' + activeSub + '" atualizada via CSV.', 'success');
        } catch (err) {
          root.VRFApp.toast('Erro ao importar CSV: ' + err.message, 'danger');
        }
      };
      reader.readAsText(file);
    });

    container.querySelector('#btn-cat-exp-json').addEventListener('click', function () {
      Utils.downloadText(JSON.stringify(state.catalog, null, 2), 'base-tecnica-vrf.json', 'application/json;charset=utf-8');
      root.VRFApp.toast('Base completa exportada em JSON.', 'success');
    });

    container.querySelector('#inp-cat-imp-json').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          var parsed = JSON.parse(ev.target.result);
          Store.updateCatalog(function (cat) {
            var valid = Catalog.validateCatalog(parsed);
            Object.keys(valid).forEach(function (k) { cat[k] = valid[k]; });
          });
          root.VRFApp.toast('Base completa importada com sucesso.', 'success');
        } catch (err) {
          root.VRFApp.toast('Erro ao importar JSON da base: ' + err.message, 'danger');
        }
      };
      reader.readAsText(file);
    });

    container.querySelector('#btn-cat-reset').addEventListener('click', function () {
      if (confirm('Restaurar toda a base de marcas, bitolas e códigos para o padrão inicial?')) {
        Store.resetCatalogDefault();
        root.VRFApp.toast('Base restaurada para o padrão inicial.', 'info');
      }
    });

    var bodyEl = container.querySelector('#base-subtab-body');
    if (activeSub === 'pares') renderParesTab(bodyEl, state);
    else if (activeSub === 'isolamentos') renderIsolamentosTab(bodyEl, state);
    else if (activeSub === 'equipamentos') renderEquipamentosTab(bodyEl, state);
    else if (activeSub === 'branchs') renderBranchsTab(bodyEl, state);
    else if (activeSub === 'insumos') renderInsumosTab(bodyEl, state);
    else renderBitolasTab(bodyEl, state);
  }

  root.VRFApp.Views.base = { render: render };
})(window);

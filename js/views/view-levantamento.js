(function (root) {
  'use strict';

  root.VRFApp = root.VRFApp || {};
  root.VRFApp.Views = root.VRFApp.Views || {};

  function buildFilteredProject(project, activeFragmentId) {
    if (!activeFragmentId || activeFragmentId === 'all') return project;
    var Utils = root.VRFApp.Utils;
    var filtered = Utils.deepClone(project);
    filtered.fragmentos = (filtered.fragmentos || []).filter(function (f) {
      return f.id === activeFragmentId;
    });
    return filtered;
  }

  function bitolaOptionsHtml(catalog, selectedPol, includeEmpty) {
    var Utils = root.VRFApp.Utils;
    var html = includeEmpty ? '<option value="">-</option>' : '';
    (catalog.bitolas || []).forEach(function (b) {
      var sel = b.pol === selectedPol ? ' selected' : '';
      html += '<option value="' + Utils.escapeHtml(b.pol) + '"' + sel + '>' + Utils.escapeHtml(b.pol) + '</option>';
    });
    return html;
  }

  function renderTubulacoesSubtab(bodyEl, state, scopeProject, scopeCalc) {
    var Utils = root.VRFApp.Utils;
    var Engine = root.VRFApp.Engine;
    var Store = root.VRFApp.Store;
    var project = state.project;
    var catalog = state.catalog;
    var params = scopeCalc.parametros;
    var isAll = state.activeFragmentId === 'all';
    var targetFragId = isAll ? (project.fragmentos[0] && project.fragmentos[0].id) : state.activeFragmentId;

    var parOpts =
      '<option value="">Selecionar par rápido...</option>' +
      (catalog.paresBitolas || [])
        .map(function (p) {
          return '<option value="' + Utils.escapeHtml(p.liquido + '|' + p.succao) + '">' + Utils.escapeHtml(p.label + (p.aplicacao ? ' — ' + p.aplicacao : '')) + '</option>';
        })
        .join('');

    var isoOpts =
      '<option value="">Padrão do Pavimento/Obra</option>' +
      (catalog.isolamentos || [])
        .map(function (i) {
          return '<option value="' + Utils.escapeHtml(i.codigo) + '">' + Utils.escapeHtml(i.codigo) + '</option>';
        })
        .join('');

    var fragSelectOpts = project.fragmentos
      .map(function (f) {
        var sel = f.id === targetFragId ? ' selected' : '';
        return '<option value="' + Utils.escapeHtml(f.id) + '"' + sel + '>' + Utils.escapeHtml(f.nome) + '</option>';
      })
      .join('');

    // Build rows across visible fragments
    var visibleFrags = isAll
      ? project.fragmentos
      : project.fragmentos.filter(function (f) { return f.id === state.activeFragmentId; });

    var trechoRows = [];
    visibleFrags.forEach(function (frag) {
      (frag.trechos || []).forEach(function (tr) {
        var bd = Engine.calcTrechoBreakdown(tr, frag, project.obra, params);
        var isFlex = bd.tipoRede === 'flexivel';
        var isoSelOpts =
          '<option value="">Padrão (' + Utils.escapeHtml(frag.isolamentoPadrao || project.obra.isolamento.padrao) + ')</option>' +
          (catalog.isolamentos || [])
            .map(function (i) {
              var sel = tr.isolamentoOverride === i.codigo ? ' selected' : '';
              return '<option value="' + Utils.escapeHtml(i.codigo) + '"' + sel + '>' + Utils.escapeHtml(i.codigo) + '</option>';
            })
            .join('');

        var bitolaCell = '';
        if (tr.modoBitola === 'isolada') {
          bitolaCell =
            '<div style="display:flex;gap:4px;align-items:center;">' +
            '<select class="select select-sm tr-bit-iso">' + bitolaOptionsHtml(catalog, tr.bitolaIsolada, false) + '</select>' +
            '<select class="select select-sm tr-papel-iso" title="Papel da linha isolada">' +
            '<option value="liquido"' + (tr.papelIsolada === 'liquido' ? ' selected' : '') + '>Líq.</option>' +
            '<option value="succao"' + (tr.papelIsolada === 'succao' ? ' selected' : '') + '>Suc.</option>' +
            '<option value="isolada"' + (!tr.papelIsolada || tr.papelIsolada === 'isolada' ? ' selected' : '') + '>Outro</option>' +
            '</select>' +
            '</div>';
        } else {
          bitolaCell =
            '<div style="display:flex;gap:4px;align-items:center;">' +
            '<select class="select select-sm tr-bit-liq" title="Linha de Líquido">' + bitolaOptionsHtml(catalog, tr.bitolaLiquido, false) + '</select>' +
            '<span class="text-muted">×</span>' +
            '<select class="select select-sm tr-bit-suc" title="Linha de Sucção">' + bitolaOptionsHtml(catalog, tr.bitolaSuccao, false) + '</select>' +
            '</div>';
        }

        trechoRows.push(
          '<tr data-frag-id="' + Utils.escapeHtml(frag.id) + '" data-trecho-id="' + Utils.escapeHtml(tr.id) + '">' +
          (isAll ? '<td><span class="badge badge-neutral">' + Utils.escapeHtml(frag.nome) + '</span></td>' : '') +
          '<td><input type="text" class="input input-sm tr-desc" value="' + Utils.escapeHtml(tr.descricao) + '" placeholder="Trecho..."></td>' +
          '<td>' +
          '<select class="select select-sm tr-tipo">' +
          '<option value="rigida"' + (!isFlex ? ' selected' : '') + '>Rígida (B→B / Princ.)</option>' +
          '<option value="flexivel"' + (isFlex ? ' selected' : '') + '>Flexível (B→Evap)</option>' +
          '</select>' +
          '</td>' +
          '<td>' +
          '<select class="select select-sm tr-modo">' +
          '<option value="par"' + (tr.modoBitola !== 'isolada' ? ' selected' : '') + '>Par (L×S)</option>' +
          '<option value="isolada"' + (tr.modoBitola === 'isolada' ? ' selected' : '') + '>Isolada</option>' +
          '</select>' +
          '</td>' +
          '<td>' + bitolaCell + '</td>' +
          '<td class="num"><input type="number" step="0.5" min="0" class="input input-sm input-num tr-comp" style="width:80px;" value="' + tr.comprimentoM + '"></td>' +
          '<td>' +
          (isFlex
            ? '<span class="inline-disabled-note">Sem curvas (Flexível)</span>'
            : '<div style="display:flex;gap:4px;align-items:center;">' +
              '<input type="number" step="1" min="0" class="input input-sm input-num tr-bb90" style="width:52px;" value="' + (tr.curvasBB90 || 0) + '" title="Curvas B→B 90°">' +
              '<input type="number" step="1" min="0" class="input input-sm input-num tr-bb45" style="width:52px;" value="' + (tr.curvasBB45 || 0) + '" title="Curvas B→B 45°">' +
              '<span class="badge badge-rigid" title="Após multiplicador ×' + params.fatorCurvaBranchBranch + '">=' + Utils.fmtInt(bd.curvasBB90Calc + bd.curvasBB45Calc) + '</span>' +
              '</div>') +
          '</td>' +
          '<td>' +
          (isFlex
            ? '<span class="inline-disabled-note">—</span>'
            : '<div style="display:flex;gap:4px;align-items:center;">' +
              '<input type="number" step="1" min="0" class="input input-sm input-num tr-man90" style="width:52px;" value="' + (tr.curvasManuais90 || 0) + '" title="Manuais 90° (sem fator)">' +
              '<input type="number" step="1" min="0" class="input input-sm input-num tr-man45" style="width:52px;" value="' + (tr.curvasManuais45 || 0) + '" title="Manuais 45° (sem fator)">' +
              '<span class="badge badge-neutral" title="Sem multiplicador">×1</span>' +
              '</div>') +
          '</td>' +
          '<td><select class="select select-sm tr-iso">' + isoSelOpts + '</select></td>' +
          '<td class="center"><button type="button" class="btn btn-xs btn-danger-ghost tr-del-btn">Excluir</button></td>' +
          '</tr>'
        );
      });
    });

    // Consolidated summaries HTML
    var flexRows = scopeCalc.tubulacoes.flexivel
      .map(function (t) {
        return (
          '<tr>' +
          '<td class="mono">' + Utils.escapeHtml(t.codigo) + '</td>' +
          '<td><span class="badge badge-flex">' + Utils.escapeHtml(t.bitola) + '</span></td>' +
          '<td class="num">' + Utils.fmtNum(t.medidoM, 2) + '</td>' +
          '<td class="num">' + Utils.fmtNum(t.comFolgaM, 2) + '</td>' +
          '<td class="num"><strong>' + Utils.fmtNum(t.finalM, 2) + ' m</strong></td>' +
          '</tr>'
        );
      })
      .join('');

    var rigRows = scopeCalc.tubulacoes.rigida
      .map(function (t) {
        return (
          '<tr>' +
          '<td class="mono">' + Utils.escapeHtml(t.codigo) + '</td>' +
          '<td><span class="badge badge-rigid">' + Utils.escapeHtml(t.bitola) + '</span></td>' +
          '<td class="num">' + Utils.fmtNum(t.medidoM, 2) + '</td>' +
          '<td class="num">' + Utils.fmtNum(t.comFolgaM, 2) + '</td>' +
          '<td class="num"><strong>' + Utils.fmtNum(t.finalM, 2) + ' m</strong></td>' +
          '<td class="num">' + (t.exigeLuva ? '<strong>' + Utils.fmtInt(t.luvas) + ' un</strong> <span class="text-xs text-muted mono">(' + Utils.escapeHtml(t.codLuva) + ')</span>' : '<span class="text-muted text-xs">≤ 3/4" (0)</span>') + '</td>' +
          '</tr>'
        );
      })
      .join('');

    var curvasRows = scopeCalc.curvas.porBitola
      .map(function (c) {
        return (
          '<tr>' +
          '<td><span class="badge badge-rigid">' + Utils.escapeHtml(c.bitola) + '</span></td>' +
          '<td class="num">' + Utils.fmtInt(c.bb90Base) + '</td>' +
          '<td class="num"><strong>' + Utils.fmtInt(c.bb90Calc) + '</strong></td>' +
          '<td class="num">' + Utils.fmtInt(c.man90) + '</td>' +
          '<td class="num"><strong>' + Utils.fmtInt(c.total90) + '</strong></td>' +
          '<td class="num">' + Utils.fmtInt(c.bb45Base) + ' → <strong>' + Utils.fmtInt(c.bb45Calc) + '</strong></td>' +
          '<td class="num">' + Utils.fmtInt(c.man45) + '</td>' +
          '<td class="num"><strong>' + Utils.fmtInt(c.total45) + '</strong></td>' +
          '<td class="num"><strong>' + Utils.fmtInt(c.totalGeral) + ' un</strong></td>' +
          '</tr>'
        );
      })
      .join('');

    var isoRows = scopeCalc.isolamentos.lista
      .map(function (iso) {
        return (
          '<tr>' +
          '<td class="mono">' + Utils.escapeHtml(iso.codigo) + '</td>' +
          '<td>' + Utils.escapeHtml(iso.padrao) + '</td>' +
          '<td class="mono">' + Utils.escapeHtml(iso.bitola) + '</td>' +
          '<td class="num">' + Utils.fmtNum(iso.medidoM, 2) + '</td>' +
          '<td class="num"><strong>' + Utils.fmtNum(iso.finalM, 2) + ' m</strong></td>' +
          '<td class="num">' + Utils.fmtInt(iso.tubos2m) + ' un</td>' +
          '</tr>'
        );
      })
      .join('');

    bodyEl.innerHTML =
      '<div class="stack-md">' +
      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group">' +
      '        <h3>Lançar Novo Trecho de Tubulação</h3>' +
      '        <p>Rede Flexível (B→Evap) ignora curvas; Rede Rígida aplica ×' + params.fatorCurvaBranchBranch + ' somente em curvas Branch→Branch</p>' +
      '      </div>' +
      '    </div>' +
      '    <div class="card-body">' +
      '      <form id="form-add-trecho" class="grid-form-compact">' +
      (isAll
        ? '<div class="field"><label for="new-tr-frag">Pavimento</label><select id="new-tr-frag" class="select select-sm">' + fragSelectOpts + '</select></div>'
        : '') +
      '        <div class="field" style="grid-column: span 2;">' +
      '          <label for="new-tr-desc">Descrição do Trecho</label>' +
      '          <input id="new-tr-desc" type="text" class="input input-sm" placeholder="Ex.: Tronco Hall / Ramal Cassete" required>' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="new-tr-tipo">Classificação</label>' +
      '          <select id="new-tr-tipo" class="select select-sm">' +
      '            <option value="rigida">Rígida (B→B / Principal)</option>' +
      '            <option value="flexivel">Flexível (Branch→Evap)</option>' +
      '          </select>' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="new-tr-modo">Modo Bitola</label>' +
      '          <select id="new-tr-modo" class="select select-sm">' +
      '            <option value="par">Par (Líq. × Suc.)</option>' +
      '            <option value="isolada">Bitola Isolada</option>' +
      '          </select>' +
      '        </div>' +
      '        <div class="field" id="wrap-new-tr-par">' +
      '          <label for="new-tr-par-preset">Par Rápido</label>' +
      '          <select id="new-tr-par-preset" class="select select-sm">' + parOpts + '</select>' +
      '        </div>' +
      '        <div class="field" id="wrap-new-tr-liq">' +
      '          <label for="new-tr-liq">Bitola Líquido</label>' +
      '          <select id="new-tr-liq" class="select select-sm">' + bitolaOptionsHtml(catalog, '3/8"', false) + '</select>' +
      '        </div>' +
      '        <div class="field" id="wrap-new-tr-suc">' +
      '          <label for="new-tr-suc">Bitola Sucção</label>' +
      '          <select id="new-tr-suc" class="select select-sm">' + bitolaOptionsHtml(catalog, '3/4"', false) + '</select>' +
      '        </div>' +
      '        <div class="field" id="wrap-new-tr-iso-bit" style="display:none;">' +
      '          <label for="new-tr-iso-bit">Bitola Isolada</label>' +
      '          <select id="new-tr-iso-bit" class="select select-sm">' + bitolaOptionsHtml(catalog, '1/2"', false) + '</select>' +
      '        </div>' +
      '        <div class="field" id="wrap-new-tr-papel" style="display:none;">' +
      '          <label for="new-tr-papel">Tipo Linha</label>' +
      '          <select id="new-tr-papel" class="select select-sm">' +
      '            <option value="liquido">Líquido</option>' +
      '            <option value="succao">Sucção</option>' +
      '            <option value="isolada">Outra</option>' +
      '          </select>' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="new-tr-comp">Comprimento (m)</label>' +
      '          <input id="new-tr-comp" type="number" step="0.5" min="0" value="10" class="input input-sm input-num" required>' +
      '        </div>' +
      '        <div class="field new-tr-curve-field">' +
      '          <label for="new-tr-bb90">Curvas B→B 90° <span class="badge badge-rigid">×' + params.fatorCurvaBranchBranch + '</span></label>' +
      '          <input id="new-tr-bb90" type="number" step="1" min="0" value="0" class="input input-sm input-num">' +
      '        </div>' +
      '        <div class="field new-tr-curve-field">' +
      '          <label for="new-tr-bb45">Curvas B→B 45° <span class="badge badge-rigid">×' + params.fatorCurvaBranchBranch + '</span></label>' +
      '          <input id="new-tr-bb45" type="number" step="1" min="0" value="0" class="input input-sm input-num">' +
      '        </div>' +
      '        <div class="field new-tr-curve-field">' +
      '          <label for="new-tr-man90">Manuais 90° <span class="badge badge-neutral">×1</span></label>' +
      '          <input id="new-tr-man90" type="number" step="1" min="0" value="0" class="input input-sm input-num">' +
      '        </div>' +
      '        <div class="field new-tr-curve-field">' +
      '          <label for="new-tr-man45">Manuais 45° <span class="badge badge-neutral">×1</span></label>' +
      '          <input id="new-tr-man45" type="number" step="1" min="0" value="0" class="input input-sm input-num">' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="new-tr-iso">Override Isolamento</label>' +
      '          <select id="new-tr-iso" class="select select-sm">' + isoOpts + '</select>' +
      '        </div>' +
      '        <div class="field" style="justify-content:flex-end;">' +
      '          <button type="submit" class="btn btn-primary btn-sm">+ Adicionar Trecho</button>' +
      '        </div>' +
      '      </form>' +
      '    </div>' +
      '  </section>' +

      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group">' +
      '        <h3>Trechos Lançados</h3>' +
      '        <p>Edite diretamente na tabela; curvas B→B exibem o total já multiplicado por ×' + params.fatorCurvaBranchBranch + '</p>' +
      '      </div>' +
      '      <span class="badge badge-primary">' + trechoRows.length + ' trecho(s)</span>' +
      '    </div>' +
      '    <div class="card-body">' +
      '      <div class="table-wrap">' +
      '        <table class="data-table">' +
      '          <thead>' +
      '            <tr>' +
      (isAll ? '<th>Pavimento</th>' : '') +
      '              <th>Descrição</th>' +
      '              <th>Classificação</th>' +
      '              <th>Modo</th>' +
      '              <th>Bitola(s)</th>' +
      '              <th class="num">Compr. (m)</th>' +
      '              <th>Curvas B→B (90°/45°)</th>' +
      '              <th>Manuais (90°/45°)</th>' +
      '              <th>Isolamento</th>' +
      '              <th class="center">Ação</th>' +
      '            </tr>' +
      '          </thead>' +
      '          <tbody>' +
      (trechoRows.length ? trechoRows.join('') : '<tr><td colspan="' + (isAll ? 10 : 9) + '" class="table-empty">Nenhum trecho lançado neste escopo. Use o formulário acima para adicionar.</td></tr>') +
      '          </tbody>' +
      '        </table>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +

      '  <div class="grid-2">' +
      '    <section class="card">' +
      '      <div class="card-header">' +
      '        <div class="card-title-group">' +
      '          <h3>Consolidado — Rede Flexível</h3>' +
      '          <p>Branch → Evaporadora | Folga +' + params.folgaPercentual + '% | Teto múltiplo ' + params.multiploArredondamentoM + ' m | Sem curvas</p>' +
      '        </div>' +
      '        <span class="badge badge-flex">' + Utils.fmtNum(scopeCalc.tubulacoes.totais.flexivelFinalM, 2) + ' m finais</span>' +
      '      </div>' +
      '      <div class="card-body">' +
      '        <div class="table-wrap">' +
      '          <table class="data-table">' +
      '            <thead><tr><th>Código</th><th>Bitola</th><th class="num">Medido</th><th class="num">+Folga</th><th class="num">Final</th></tr></thead>' +
      '            <tbody>' + (flexRows || '<tr><td colspan="5" class="table-empty">Sem tubulação flexível.</td></tr>') + '</tbody>' +
      (flexRows ? '<tfoot><tr><td colspan="2">Total Flexível</td><td class="num">' + Utils.fmtNum(scopeCalc.tubulacoes.totais.flexivelMedidoM, 2) + ' m</td><td></td><td class="num">' + Utils.fmtNum(scopeCalc.tubulacoes.totais.flexivelFinalM, 2) + ' m</td></tr></tfoot>' : '') +
      '          </table>' +
      '        </div>' +
      '      </div>' +
      '    </section>' +

      '    <section class="card">' +
      '      <div class="card-header">' +
      '        <div class="card-title-group">' +
      '          <h3>Consolidado — Rede Rígida &amp; Luvas (&gt; 3/4")</h3>' +
      '          <p>Branch → Branch / Principal | Luva a cada ' + params.espacamentoLuvaM + ' m acima de 3/4"</p>' +
      '        </div>' +
      '        <span class="badge badge-rigid">' + Utils.fmtNum(scopeCalc.tubulacoes.totais.rigidaFinalM, 2) + ' m | ' + Utils.fmtInt(scopeCalc.tubulacoes.totais.totalLuvas) + ' luvas</span>' +
      '      </div>' +
      '      <div class="card-body">' +
      '        <div class="table-wrap">' +
      '          <table class="data-table">' +
      '            <thead><tr><th>Código</th><th>Bitola</th><th class="num">Medido</th><th class="num">+Folga</th><th class="num">Final</th><th class="num">Luvas (&gt;3/4")</th></tr></thead>' +
      '            <tbody>' + (rigRows || '<tr><td colspan="6" class="table-empty">Sem tubulação rígida.</td></tr>') + '</tbody>' +
      (rigRows ? '<tfoot><tr><td colspan="2">Total Rígida</td><td class="num">' + Utils.fmtNum(scopeCalc.tubulacoes.totais.rigidaMedidoM, 2) + ' m</td><td></td><td class="num">' + Utils.fmtNum(scopeCalc.tubulacoes.totais.rigidaFinalM, 2) + ' m</td><td class="num">' + Utils.fmtInt(scopeCalc.tubulacoes.totais.totalLuvas) + ' un</td></tr></tfoot>' : '') +
      '          </table>' +
      '        </div>' +
      '      </div>' +
      '    </section>' +
      '  </div>' +

      '  <div class="grid-2">' +
      '    <section class="card">' +
      '      <div class="card-header">' +
      '        <div class="card-title-group">' +
      '          <h3>Consolidado — Curvas (Somente Rede Rígida)</h3>' +
      '          <p>Fator ×' + params.fatorCurvaBranchBranch + ' aplicado apenas em Branch→Branch; manuais sem multiplicador</p>' +
      '        </div>' +
      '        <span class="badge badge-rigid">' + Utils.fmtInt(scopeCalc.curvas.totais.totalGeral) + ' curvas</span>' +
      '      </div>' +
      '      <div class="card-body">' +
      '        <div class="table-wrap">' +
      '          <table class="data-table">' +
      '            <thead><tr><th>Bitola</th><th class="num">B→B 90°</th><th class="num">×' + params.fatorCurvaBranchBranch + '</th><th class="num">Man 90°</th><th class="num">Tot 90°</th><th class="num">B→B 45°</th><th class="num">Man 45°</th><th class="num">Tot 45°</th><th class="num">Total</th></tr></thead>' +
      '            <tbody>' + (curvasRows || '<tr><td colspan="9" class="table-empty">Nenhuma curva contabilizada.</td></tr>') + '</tbody>' +
      (curvasRows ? '<tfoot><tr><td>Total</td><td class="num">' + Utils.fmtInt(scopeCalc.curvas.totais.bb90Base) + '</td><td class="num">' + Utils.fmtInt(scopeCalc.curvas.totais.bb90Calc) + '</td><td class="num">' + Utils.fmtInt(scopeCalc.curvas.totais.man90) + '</td><td class="num">' + Utils.fmtInt(scopeCalc.curvas.totais.total90) + '</td><td class="num">' + Utils.fmtInt(scopeCalc.curvas.totais.bb45Calc) + '</td><td class="num">' + Utils.fmtInt(scopeCalc.curvas.totais.man45) + '</td><td class="num">' + Utils.fmtInt(scopeCalc.curvas.totais.total45) + '</td><td class="num">' + Utils.fmtInt(scopeCalc.curvas.totais.totalGeral) + ' un</td></tr></tfoot>' : '') +
      '          </table>' +
      '        </div>' +
      '      </div>' +
      '    </section>' +

      '    <section class="card">' +
      '      <div class="card-header">' +
      '        <div class="card-title-group">' +
      '          <h3>Consolidado — Isolamento Térmico</h3>' +
      '          <p>Agrupado por padrão e bitola (mesma regra de folga e múltiplo)</p>' +
      '        </div>' +
      '        <span class="badge badge-primary">' + Utils.fmtNum(scopeCalc.isolamentos.totalFinalM, 2) + ' m finais</span>' +
      '      </div>' +
      '      <div class="card-body">' +
      '        <div class="table-wrap">' +
      '          <table class="data-table">' +
      '            <thead><tr><th>Código</th><th>Padrão</th><th>Bitola</th><th class="num">Medido</th><th class="num">Final</th><th class="num">Tubos 2m</th></tr></thead>' +
      '            <tbody>' + (isoRows || '<tr><td colspan="6" class="table-empty">Sem isolamento calculado.</td></tr>') + '</tbody>' +
      '          </table>' +
      '        </div>' +
      '      </div>' +
      '    </section>' +
      '  </div>' +
      '</div>';

    // Bind new-trecho form UX toggles
    var selTipo = bodyEl.querySelector('#new-tr-tipo');
    var selModo = bodyEl.querySelector('#new-tr-modo');
    var selParPreset = bodyEl.querySelector('#new-tr-par-preset');

    function syncFormFields() {
      var isFlex = selTipo && selTipo.value === 'flexivel';
      bodyEl.querySelectorAll('.new-tr-curve-field input').forEach(function (inp) {
        inp.disabled = isFlex;
        if (isFlex) inp.value = 0;
      });
      var isIso = selModo && selModo.value === 'isolada';
      bodyEl.querySelector('#wrap-new-tr-par').style.display = isIso ? 'none' : '';
      bodyEl.querySelector('#wrap-new-tr-liq').style.display = isIso ? 'none' : '';
      bodyEl.querySelector('#wrap-new-tr-suc').style.display = isIso ? 'none' : '';
      bodyEl.querySelector('#wrap-new-tr-iso-bit').style.display = isIso ? '' : 'none';
      bodyEl.querySelector('#wrap-new-tr-papel').style.display = isIso ? '' : 'none';
    }

    if (selTipo) selTipo.addEventListener('change', syncFormFields);
    if (selModo) selModo.addEventListener('change', syncFormFields);
    if (selParPreset) {
      selParPreset.addEventListener('change', function () {
        var parts = selParPreset.value.split('|');
        if (parts.length === 2) {
          bodyEl.querySelector('#new-tr-liq').value = parts[0];
          bodyEl.querySelector('#new-tr-suc').value = parts[1];
        }
      });
    }
    syncFormFields();

    var formAdd = bodyEl.querySelector('#form-add-trecho');
    if (formAdd) {
      formAdd.addEventListener('submit', function (e) {
        e.preventDefault();
        var fragSel = bodyEl.querySelector('#new-tr-frag');
        var fid = fragSel ? fragSel.value : targetFragId;
        var tipo = bodyEl.querySelector('#new-tr-tipo').value;
        var modo = bodyEl.querySelector('#new-tr-modo').value;
        var novo = {
          id: Utils.uid('tr'),
          descricao: bodyEl.querySelector('#new-tr-desc').value.trim() || 'Trecho VRF',
          tipoRede: tipo,
          modoBitola: modo,
          bitolaLiquido: bodyEl.querySelector('#new-tr-liq').value,
          bitolaSuccao: bodyEl.querySelector('#new-tr-suc').value,
          bitolaIsolada: bodyEl.querySelector('#new-tr-iso-bit').value,
          papelIsolada: bodyEl.querySelector('#new-tr-papel').value,
          comprimentoM: Math.max(0, Utils.toNumber(bodyEl.querySelector('#new-tr-comp').value, 0)),
          curvasBB90: tipo === 'rigida' ? Math.max(0, Utils.toNumber(bodyEl.querySelector('#new-tr-bb90').value, 0)) : 0,
          curvasBB45: tipo === 'rigida' ? Math.max(0, Utils.toNumber(bodyEl.querySelector('#new-tr-bb45').value, 0)) : 0,
          curvasManuais90: tipo === 'rigida' ? Math.max(0, Utils.toNumber(bodyEl.querySelector('#new-tr-man90').value, 0)) : 0,
          curvasManuais45: tipo === 'rigida' ? Math.max(0, Utils.toNumber(bodyEl.querySelector('#new-tr-man45').value, 0)) : 0,
          isolamentoOverride: bodyEl.querySelector('#new-tr-iso').value,
          ambienteOverride: '',
          gerarGBCNesteRamal: false,
          qtdRamaisGBC: 1
        };
        Store.updateProject(function (p) {
          var f = p.fragmentos.find(function (x) { return x.id === fid; });
          if (f) f.trechos.push(novo);
        });
        root.VRFApp.toast('Trecho "' + novo.descricao + '" adicionado.', 'success');
      });
    }

    // Bind inline edits for existing rows
    bodyEl.querySelectorAll('tr[data-trecho-id]').forEach(function (row) {
      var fid = row.getAttribute('data-frag-id');
      var tid = row.getAttribute('data-trecho-id');

      function mutateTrecho(fn, silent) {
        Store.updateProject(function (p) {
          var f = p.fragmentos.find(function (x) { return x.id === fid; });
          if (!f) return;
          var t = f.trechos.find(function (y) { return y.id === tid; });
          if (t) fn(t);
        }, { silentRender: Boolean(silent) });
      }

      var descEl = row.querySelector('.tr-desc');
      if (descEl) descEl.addEventListener('input', function (e) { mutateTrecho(function (t) { t.descricao = e.target.value; }, true); });

      var tipoEl = row.querySelector('.tr-tipo');
      if (tipoEl) {
        tipoEl.addEventListener('change', function (e) {
          mutateTrecho(function (t) {
            t.tipoRede = e.target.value;
            if (t.tipoRede === 'flexivel') {
              t.curvasBB90 = 0;
              t.curvasBB45 = 0;
              t.curvasManuais90 = 0;
              t.curvasManuais45 = 0;
            }
          });
        });
      }

      var modoEl = row.querySelector('.tr-modo');
      if (modoEl) {
        modoEl.addEventListener('change', function (e) {
          mutateTrecho(function (t) {
            t.modoBitola = e.target.value;
            if (t.modoBitola === 'isolada' && !t.bitolaIsolada) t.bitolaIsolada = t.bitolaSuccao || '1/2"';
          });
        });
      }

      var mapChanges = [
        ['.tr-bit-liq', 'bitolaLiquido', 'str'],
        ['.tr-bit-suc', 'bitolaSuccao', 'str'],
        ['.tr-bit-iso', 'bitolaIsolada', 'str'],
        ['.tr-papel-iso', 'papelIsolada', 'str'],
        ['.tr-iso', 'isolamentoOverride', 'str'],
        ['.tr-comp', 'comprimentoM', 'num'],
        ['.tr-bb90', 'curvasBB90', 'num'],
        ['.tr-bb45', 'curvasBB45', 'num'],
        ['.tr-man90', 'curvasManuais90', 'num'],
        ['.tr-man45', 'curvasManuais45', 'num']
      ];

      mapChanges.forEach(function (cfg) {
        var el = row.querySelector(cfg[0]);
        if (!el) return;
        el.addEventListener('change', function (e) {
          mutateTrecho(function (t) {
            t[cfg[1]] = cfg[2] === 'num' ? Math.max(0, Utils.toNumber(e.target.value, 0)) : e.target.value;
          });
        });
      });

      var delBtn = row.querySelector('.tr-del-btn');
      if (delBtn) {
        delBtn.addEventListener('click', function () {
          Store.updateProject(function (p) {
            var f = p.fragmentos.find(function (x) { return x.id === fid; });
            if (f) f.trechos = f.trechos.filter(function (y) { return y.id !== tid; });
          });
        });
      }
    });
  }

  function renderEquipamentosSubtab(bodyEl, state, scopeProject, scopeCalc) {
    var Utils = root.VRFApp.Utils;
    var Catalog = root.VRFApp.Catalog;
    var Store = root.VRFApp.Store;
    var project = state.project;
    var catalog = state.catalog;
    var isAll = state.activeFragmentId === 'all';
    var targetFragId = isAll ? (project.fragmentos[0] && project.fragmentos[0].id) : state.activeFragmentId;
    var marcaObj = Catalog.findMarca(catalog, project.obra.marca);
    var evapCatalog = (marcaObj && marcaObj.evaporadoras) || [];
    var condCatalog = (marcaObj && marcaObj.condensadoras) || [];

    var fragSelectOpts = project.fragmentos
      .map(function (f) {
        var sel = f.id === targetFragId ? ' selected' : '';
        return '<option value="' + Utils.escapeHtml(f.id) + '"' + sel + '>' + Utils.escapeHtml(f.nome) + '</option>';
      })
      .join('');

    var evCatOpts =
      '<option value="">Selecionar modelo ' + Utils.escapeHtml(project.obra.marca) + '...</option>' +
      evapCatalog
        .map(function (e, idx) {
          return '<option value="' + idx + '">' + Utils.escapeHtml(e.modelo + ' [' + e.codigo + '] (' + e.bitolaLiquido + ' × ' + e.bitolaSuccao + ')') + '</option>';
        })
        .join('');

    var cdCatOpts =
      '<option value="">Selecionar condensadora ' + Utils.escapeHtml(project.obra.marca) + '...</option>' +
      condCatalog
        .map(function (c, idx) {
          return '<option value="' + idx + '">' + Utils.escapeHtml(c.modelo + ' [' + c.codigo + '] (' + c.capacidadeHp + ' HP)') + '</option>';
        })
        .join('');

    var visibleFrags = isAll
      ? project.fragmentos
      : project.fragmentos.filter(function (f) { return f.id === state.activeFragmentId; });

    var evRows = [];
    var cdRows = [];
    visibleFrags.forEach(function (frag) {
      (frag.evaporadoras || []).forEach(function (ev) {
        evRows.push(
          '<tr data-frag-id="' + Utils.escapeHtml(frag.id) + '" data-ev-id="' + Utils.escapeHtml(ev.id) + '">' +
          (isAll ? '<td><span class="badge badge-neutral">' + Utils.escapeHtml(frag.nome) + '</span></td>' : '') +
          '<td class="mono">' + Utils.escapeHtml(ev.codigo) + '</td>' +
          '<td><input type="text" class="input input-sm ev-modelo" value="' + Utils.escapeHtml(ev.modelo) + '"></td>' +
          '<td>' +
          '<div style="display:flex;gap:4px;align-items:center;">' +
          '<select class="select select-sm ev-liq">' + bitolaOptionsHtml(catalog, ev.bitolaLiquido, false) + '</select>' +
          '<span>×</span>' +
          '<select class="select select-sm ev-suc">' + bitolaOptionsHtml(catalog, ev.bitolaSuccao, false) + '</select>' +
          '</div>' +
          '</td>' +
          '<td class="num"><input type="number" step="1" min="0" class="input input-sm input-num ev-qtd" style="width:68px;" value="' + ev.qtd + '"></td>' +
          '<td class="center"><input type="checkbox" class="ev-gbc"' + (ev.gerarGBC !== false ? ' checked' : '') + ' title="Gerar 1 GBC líquido + 1 GBC sucção por unidade"></td>' +
          '<td class="center"><input type="checkbox" class="ev-solda"' + (ev.contabilizarFechamento !== false ? ' checked' : '') + ' title="Contabilizar solda de fechamento"></td>' +
          '<td class="center"><button type="button" class="btn btn-xs btn-danger-ghost ev-del">Excluir</button></td>' +
          '</tr>'
        );
      });
      (frag.condensadoras || []).forEach(function (cd) {
        cdRows.push(
          '<tr data-frag-id="' + Utils.escapeHtml(frag.id) + '" data-cd-id="' + Utils.escapeHtml(cd.id) + '">' +
          (isAll ? '<td><span class="badge badge-neutral">' + Utils.escapeHtml(frag.nome) + '</span></td>' : '') +
          '<td class="mono">' + Utils.escapeHtml(cd.codigo) + '</td>' +
          '<td><input type="text" class="input input-sm cd-modelo" value="' + Utils.escapeHtml(cd.modelo) + '"></td>' +
          '<td class="num"><input type="number" step="1" min="0" class="input input-sm input-num cd-hp" style="width:68px;" value="' + (cd.capacidadeHp || 0) + '"></td>' +
          '<td class="num"><input type="number" step="1" min="0" class="input input-sm input-num cd-qtd" style="width:68px;" value="' + cd.qtd + '"></td>' +
          '<td class="num"><input type="number" step="1" min="0" class="input input-sm input-num cd-calcos" style="width:64px;" value="' + (cd.calcosPorUnidade !== undefined ? cd.calcosPorUnidade : scopeCalc.parametros.calcosPorCondensadora) + '"></td>' +
          '<td class="center"><input type="checkbox" class="cd-solda"' + (cd.contabilizarFechamento !== false ? ' checked' : '') + '></td>' +
          '<td class="center"><button type="button" class="btn btn-xs btn-danger-ghost cd-del">Excluir</button></td>' +
          '</tr>'
        );
      });
    });

    var gbcRows = scopeCalc.valvulasGBC.porBitola
      .map(function (g) {
        return (
          '<tr>' +
          '<td class="mono">' + Utils.escapeHtml(g.codigo) + '</td>' +
          '<td class="mono"><strong>' + Utils.escapeHtml(g.bitola) + '</strong></td>' +
          '<td class="num">' + Utils.fmtInt(g.qtdLiquido) + '</td>' +
          '<td class="num">' + Utils.fmtInt(g.qtdSuccao) + '</td>' +
          '<td class="num"><strong>' + Utils.fmtInt(g.total) + ' un</strong></td>' +
          '</tr>'
        );
      })
      .join('');

    bodyEl.innerHTML =
      '<div class="stack-md">' +
      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group">' +
      '        <h3>Evaporadoras &amp; Geração Automática de Válvulas GBC</h3>' +
      '        <p>Cada evaporadora gera automaticamente 2 válvulas GBC (1 líquido + 1 sucção) e ' + scopeCalc.parametros.soldaPorEvaporadora + ' solda(s) foscopper</p>' +
      '      </div>' +
      '      <span class="badge badge-primary">' + Utils.fmtInt(scopeCalc.equipamentos.totalEvaporadoras) + ' un | ' + Utils.fmtNum(scopeCalc.equipamentos.totalEvapTr, 1) + ' TR</span>' +
      '    </div>' +
      '    <div class="card-body stack-sm">' +
      '      <form id="form-add-evap" class="grid-form-compact">' +
      (isAll ? '<div class="field"><label for="new-ev-frag">Pavimento</label><select id="new-ev-frag" class="select select-sm">' + fragSelectOpts + '</select></div>' : '') +
      '        <div class="field" style="grid-column: span 2;">' +
      '          <label for="new-ev-preset">Catálogo ' + Utils.escapeHtml(project.obra.marca) + '</label>' +
      '          <select id="new-ev-preset" class="select select-sm">' + evCatOpts + '</select>' +
      '        </div>' +
      '        <div class="field"><label for="new-ev-cod">Código</label><input id="new-ev-cod" type="text" class="input input-sm mono" placeholder="ARNU..."></div>' +
      '        <div class="field"><label for="new-ev-mod">Modelo</label><input id="new-ev-mod" type="text" class="input input-sm" placeholder="Cassete 4 Vias..." required></div>' +
      '        <div class="field"><label for="new-ev-btu">BTU/h</label><input id="new-ev-btu" type="number" step="1000" min="0" value="18000" class="input input-sm input-num"></div>' +
      '        <div class="field"><label for="new-ev-liq">Líquido</label><select id="new-ev-liq" class="select select-sm">' + bitolaOptionsHtml(catalog, '1/4"', false) + '</select></div>' +
      '        <div class="field"><label for="new-ev-suc">Sucção</label><select id="new-ev-suc" class="select select-sm">' + bitolaOptionsHtml(catalog, '1/2"', false) + '</select></div>' +
      '        <div class="field"><label for="new-ev-qtd">Qtd</label><input id="new-ev-qtd" type="number" step="1" min="1" value="1" class="input input-sm input-num"></div>' +
      '        <div class="field" style="justify-content:flex-end;"><button type="submit" class="btn btn-primary btn-sm">+ Adicionar Evap.</button></div>' +
      '      </form>' +
      '      <div class="table-wrap">' +
      '        <table class="data-table">' +
      '          <thead><tr>' + (isAll ? '<th>Pavimento</th>' : '') + '<th>Código</th><th>Modelo</th><th>Bitolas (L×S)</th><th class="num">Qtd</th><th class="center">2× GBC</th><th class="center">Solda</th><th class="center">Ação</th></tr></thead>' +
      '          <tbody>' + (evRows.length ? evRows.join('') : '<tr><td colspan="' + (isAll ? 8 : 7) + '" class="table-empty">Nenhuma evaporadora lançada.</td></tr>') + '</tbody>' +
      '        </table>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +

      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group">' +
      '        <h3>Condensadoras</h3>' +
      '        <p>Gera ' + scopeCalc.parametros.soldaPorCondensadora + ' soldas foscopper e ' + scopeCalc.parametros.calcosPorCondensadora + ' calços de neoprene por condensadora</p>' +
      '      </div>' +
      '      <span class="badge badge-primary">' + Utils.fmtInt(scopeCalc.equipamentos.totalCondensadoras) + ' un | ' + Utils.fmtNum(scopeCalc.equipamentos.totalCondHp, 0) + ' HP</span>' +
      '    </div>' +
      '    <div class="card-body stack-sm">' +
      '      <form id="form-add-cond" class="grid-form-compact">' +
      (isAll ? '<div class="field"><label for="new-cd-frag">Pavimento</label><select id="new-cd-frag" class="select select-sm">' + fragSelectOpts + '</select></div>' : '') +
      '        <div class="field" style="grid-column: span 2;">' +
      '          <label for="new-cd-preset">Catálogo ' + Utils.escapeHtml(project.obra.marca) + '</label>' +
      '          <select id="new-cd-preset" class="select select-sm">' + cdCatOpts + '</select>' +
      '        </div>' +
      '        <div class="field"><label for="new-cd-cod">Código</label><input id="new-cd-cod" type="text" class="input input-sm mono" placeholder="ARUN..."></div>' +
      '        <div class="field"><label for="new-cd-mod">Modelo</label><input id="new-cd-mod" type="text" class="input input-sm" placeholder="Multi V 5 14 HP" required></div>' +
      '        <div class="field"><label for="new-cd-hp">Cap. (HP)</label><input id="new-cd-hp" type="number" step="2" min="0" value="14" class="input input-sm input-num"></div>' +
      '        <div class="field"><label for="new-cd-precarga">Pré-carga (kg)</label><input id="new-cd-precarga" type="number" step="0.1" min="0" value="9.5" class="input input-sm input-num"></div>' +
      '        <div class="field"><label for="new-cd-qtd">Qtd</label><input id="new-cd-qtd" type="number" step="1" min="1" value="1" class="input input-sm input-num"></div>' +
      '        <div class="field" style="justify-content:flex-end;"><button type="submit" class="btn btn-primary btn-sm">+ Adicionar Cond.</button></div>' +
      '      </form>' +
      '      <div class="table-wrap">' +
      '        <table class="data-table">' +
      '          <thead><tr>' + (isAll ? '<th>Pavimento</th>' : '') + '<th>Código</th><th>Modelo</th><th class="num">HP</th><th class="num">Qtd</th><th class="num">Calços/un</th><th class="center">Solda</th><th class="center">Ação</th></tr></thead>' +
      '          <tbody>' + (cdRows.length ? cdRows.join('') : '<tr><td colspan="' + (isAll ? 8 : 7) + '" class="table-empty">Nenhuma condensadora lançada.</td></tr>') + '</tbody>' +
      '        </table>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +

      '  <div class="grid-2">' +
      '    <section class="card">' +
      '      <div class="card-header">' +
      '        <div class="card-title-group"><h3>Consolidado — Válvulas GBC</h3><p>1 na bitola de líquido + 1 na bitola de sucção</p></div>' +
      '        <span class="badge badge-primary">' + Utils.fmtInt(scopeCalc.valvulasGBC.totalGeral) + ' un</span>' +
      '      </div>' +
      '      <div class="card-body">' +
      '        <div class="table-wrap">' +
      '          <table class="data-table">' +
      '            <thead><tr><th>Código</th><th>Bitola</th><th class="num">Líquido</th><th class="num">Sucção</th><th class="num">Total</th></tr></thead>' +
      '            <tbody>' + (gbcRows || '<tr><td colspan="5" class="table-empty">Nenhuma válvula GBC gerada.</td></tr>') + '</tbody>' +
      (gbcRows ? '<tfoot><tr><td colspan="4">Total GBC</td><td class="num">' + Utils.fmtInt(scopeCalc.valvulasGBC.totalGeral) + ' un</td></tr></tfoot>' : '') +
      '          </table>' +
      '        </div>' +
      '      </div>' +
      '    </section>' +

      '    <section class="card">' +
      '      <div class="card-header">' +
      '        <div class="card-title-group"><h3>Solda Foscopper &amp; Calços de Neoprene</h3><p>Consolidado automático pelos fechamentos</p></div>' +
      '      </div>' +
      '      <div class="card-body stack-sm">' +
      '        <div class="gas-metric-row">' +
      '          <div class="gas-metric-label"><strong>Solda Foscopper <span class="mono text-xs text-muted">(' + Utils.escapeHtml(scopeCalc.acessorios.soldaFoscopper.codigo) + ')</span></strong><span>Evap (' + scopeCalc.acessorios.soldaFoscopper.porEvaporadoras + ') + Cond (' + scopeCalc.acessorios.soldaFoscopper.porCondensadoras + ') + Extras</span></div>' +
      '          <span class="gas-metric-val">' + Utils.fmtInt(scopeCalc.acessorios.soldaFoscopper.total) + ' un</span>' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="acess-soldas-extras">Soldas Extras / Emendas Adicionais (un)</label>' +
      '          <input id="acess-soldas-extras" type="number" step="1" min="0" class="input input-sm input-num" value="' + (project.acessorios.soldasExtras || 0) + '">' +
      '        </div>' +
      '        <div class="gas-metric-row">' +
      '          <div class="gas-metric-label"><strong>Calços de Neoprene <span class="mono text-xs text-muted">(' + Utils.escapeHtml(scopeCalc.acessorios.calcosNeoprene.codigo) + ')</span></strong><span>Soma dos apoios de condensadoras</span></div>' +
      '          <span class="gas-metric-val">' + Utils.fmtInt(scopeCalc.acessorios.calcosNeoprene.total) + ' un</span>' +
      '        </div>' +
      '      </div>' +
      '    </section>' +
      '  </div>' +
      '</div>';

    // Preset selects
    var evPreset = bodyEl.querySelector('#new-ev-preset');
    if (evPreset) {
      evPreset.addEventListener('change', function () {
        var idx = parseInt(evPreset.value, 10);
        if (isNaN(idx) || !evapCatalog[idx]) return;
        var item = evapCatalog[idx];
        bodyEl.querySelector('#new-ev-cod').value = item.codigo;
        bodyEl.querySelector('#new-ev-mod').value = item.modelo;
        bodyEl.querySelector('#new-ev-btu').value = item.capacidadeBtu || 0;
        bodyEl.querySelector('#new-ev-liq').value = item.bitolaLiquido;
        bodyEl.querySelector('#new-ev-suc').value = item.bitolaSuccao;
      });
    }

    var cdPreset = bodyEl.querySelector('#new-cd-preset');
    if (cdPreset) {
      cdPreset.addEventListener('change', function () {
        var idx = parseInt(cdPreset.value, 10);
        if (isNaN(idx) || !condCatalog[idx]) return;
        var item = condCatalog[idx];
        bodyEl.querySelector('#new-cd-cod').value = item.codigo;
        bodyEl.querySelector('#new-cd-mod').value = item.modelo;
        bodyEl.querySelector('#new-cd-hp').value = item.capacidadeHp || 0;
        bodyEl.querySelector('#new-cd-precarga').value = item.preCargaKg || 0;
      });
    }

    var formEv = bodyEl.querySelector('#form-add-evap');
    if (formEv) {
      formEv.addEventListener('submit', function (e) {
        e.preventDefault();
        var fragSel = bodyEl.querySelector('#new-ev-frag');
        var fid = fragSel ? fragSel.value : targetFragId;
        var novo = {
          id: Utils.uid('ev'),
          codigo: bodyEl.querySelector('#new-ev-cod').value.trim() || '-',
          modelo: bodyEl.querySelector('#new-ev-mod').value.trim() || 'Evaporadora VRF',
          tipo: '',
          capacidadeBtu: Math.max(0, Utils.toNumber(bodyEl.querySelector('#new-ev-btu').value, 0)),
          bitolaLiquido: bodyEl.querySelector('#new-ev-liq').value,
          bitolaSuccao: bodyEl.querySelector('#new-ev-suc').value,
          qtd: Math.max(1, Math.round(Utils.toNumber(bodyEl.querySelector('#new-ev-qtd').value, 1))),
          gerarGBC: true,
          contabilizarFechamento: true
        };
        Store.updateProject(function (p) {
          var f = p.fragmentos.find(function (x) { return x.id === fid; });
          if (f) f.evaporadoras.push(novo);
        });
        root.VRFApp.toast('Evaporadora adicionada (' + novo.qtd + ' un).', 'success');
      });
    }

    var formCd = bodyEl.querySelector('#form-add-cond');
    if (formCd) {
      formCd.addEventListener('submit', function (e) {
        e.preventDefault();
        var fragSel = bodyEl.querySelector('#new-cd-frag');
        var fid = fragSel ? fragSel.value : targetFragId;
        var novo = {
          id: Utils.uid('cd'),
          codigo: bodyEl.querySelector('#new-cd-cod').value.trim() || '-',
          modelo: bodyEl.querySelector('#new-cd-mod').value.trim() || 'Condensadora VRF',
          capacidadeHp: Math.max(0, Utils.toNumber(bodyEl.querySelector('#new-cd-hp').value, 0)),
          preCargaKg: Math.max(0, Utils.toNumber(bodyEl.querySelector('#new-cd-precarga').value, 0)),
          qtd: Math.max(1, Math.round(Utils.toNumber(bodyEl.querySelector('#new-cd-qtd').value, 1))),
          calcosPorUnidade: project.parametros.calcosPorCondensadora,
          contabilizarFechamento: true
        };
        Store.updateProject(function (p) {
          var f = p.fragmentos.find(function (x) { return x.id === fid; });
          if (f) f.condensadoras.push(novo);
        });
        root.VRFApp.toast('Condensadora adicionada (' + novo.qtd + ' un).', 'success');
      });
    }

    // Inline row handlers (Evap)
    bodyEl.querySelectorAll('tr[data-ev-id]').forEach(function (row) {
      var fid = row.getAttribute('data-frag-id');
      var eid = row.getAttribute('data-ev-id');
      function mut(fn, silent) {
        Store.updateProject(function (p) {
          var f = p.fragmentos.find(function (x) { return x.id === fid; });
          var item = f && f.evaporadoras.find(function (y) { return y.id === eid; });
          if (item) fn(item);
        }, { silentRender: Boolean(silent) });
      }
      row.querySelector('.ev-modelo').addEventListener('input', function (e) { mut(function (x) { x.modelo = e.target.value; }, true); });
      row.querySelector('.ev-liq').addEventListener('change', function (e) { mut(function (x) { x.bitolaLiquido = e.target.value; }); });
      row.querySelector('.ev-suc').addEventListener('change', function (e) { mut(function (x) { x.bitolaSuccao = e.target.value; }); });
      row.querySelector('.ev-qtd').addEventListener('change', function (e) { mut(function (x) { x.qtd = Math.max(0, Math.round(Utils.toNumber(e.target.value, 0))); }); });
      row.querySelector('.ev-gbc').addEventListener('change', function (e) { mut(function (x) { x.gerarGBC = e.target.checked; }); });
      row.querySelector('.ev-solda').addEventListener('change', function (e) { mut(function (x) { x.contabilizarFechamento = e.target.checked; }); });
      row.querySelector('.ev-del').addEventListener('click', function () {
        Store.updateProject(function (p) {
          var f = p.fragmentos.find(function (x) { return x.id === fid; });
          if (f) f.evaporadoras = f.evaporadoras.filter(function (y) { return y.id !== eid; });
        });
      });
    });

    // Inline row handlers (Cond)
    bodyEl.querySelectorAll('tr[data-cd-id]').forEach(function (row) {
      var fid = row.getAttribute('data-frag-id');
      var cid = row.getAttribute('data-cd-id');
      function mut(fn, silent) {
        Store.updateProject(function (p) {
          var f = p.fragmentos.find(function (x) { return x.id === fid; });
          var item = f && f.condensadoras.find(function (y) { return y.id === cid; });
          if (item) fn(item);
        }, { silentRender: Boolean(silent) });
      }
      row.querySelector('.cd-modelo').addEventListener('input', function (e) { mut(function (x) { x.modelo = e.target.value; }, true); });
      row.querySelector('.cd-hp').addEventListener('change', function (e) { mut(function (x) { x.capacidadeHp = Math.max(0, Utils.toNumber(e.target.value, 0)); }); });
      row.querySelector('.cd-qtd').addEventListener('change', function (e) { mut(function (x) { x.qtd = Math.max(0, Math.round(Utils.toNumber(e.target.value, 0))); }); });
      row.querySelector('.cd-calcos').addEventListener('change', function (e) { mut(function (x) { x.calcosPorUnidade = Math.max(0, Math.round(Utils.toNumber(e.target.value, 0))); }); });
      row.querySelector('.cd-solda').addEventListener('change', function (e) { mut(function (x) { x.contabilizarFechamento = e.target.checked; }); });
      row.querySelector('.cd-del').addEventListener('click', function () {
        Store.updateProject(function (p) {
          var f = p.fragmentos.find(function (x) { return x.id === fid; });
          if (f) f.condensadoras = f.condensadoras.filter(function (y) { return y.id !== cid; });
        });
      });
    });

    var soldasExtInput = bodyEl.querySelector('#acess-soldas-extras');
    if (soldasExtInput) {
      soldasExtInput.addEventListener('change', function (e) {
        Store.updateProject(function (p) {
          p.acessorios.soldasExtras = Math.max(0, Utils.toNumber(e.target.value, 0));
        });
      });
    }
  }

  function renderBranchsSubtab(bodyEl, state, scopeProject, scopeCalc) {
    var Utils = root.VRFApp.Utils;
    var Catalog = root.VRFApp.Catalog;
    var Store = root.VRFApp.Store;
    var project = state.project;
    var catalog = state.catalog;
    var isAll = state.activeFragmentId === 'all';
    var targetFragId = isAll ? (project.fragmentos[0] && project.fragmentos[0].id) : state.activeFragmentId;
    var marcaObj = Catalog.findMarca(catalog, project.obra.marca);
    var brCatalog = (marcaObj && marcaObj.branchs) || [];

    var fragSelectOpts = project.fragmentos
      .map(function (f) {
        var sel = f.id === targetFragId ? ' selected' : '';
        return '<option value="' + Utils.escapeHtml(f.id) + '"' + sel + '>' + Utils.escapeHtml(f.nome) + '</option>';
      })
      .join('');

    var brCatOpts =
      '<option value="">Selecionar branch ' + Utils.escapeHtml(project.obra.marca) + '...</option>' +
      brCatalog
        .map(function (b, idx) {
          return '<option value="' + idx + '">' + Utils.escapeHtml(b.codigo + ' — ' + b.modelo) + '</option>';
        })
        .join('');

    var visibleFrags = isAll
      ? project.fragmentos
      : project.fragmentos.filter(function (f) { return f.id === state.activeFragmentId; });

    var brRows = [];
    visibleFrags.forEach(function (frag) {
      (frag.branchs || []).forEach(function (br) {
        brRows.push(
          '<tr data-frag-id="' + Utils.escapeHtml(frag.id) + '" data-br-id="' + Utils.escapeHtml(br.id) + '">' +
          (isAll ? '<td><span class="badge badge-neutral">' + Utils.escapeHtml(frag.nome) + '</span></td>' : '') +
          '<td class="mono"><input type="text" class="input input-sm mono br-cod" value="' + Utils.escapeHtml(br.codigo) + '"></td>' +
          '<td><input type="text" class="input input-sm br-mod" value="' + Utils.escapeHtml(br.modelo) + '"></td>' +
          '<td><input type="text" class="input input-sm br-tipo" value="' + Utils.escapeHtml(br.tipo || 'Y-Branch') + '" style="width:110px;"></td>' +
          '<td class="num"><input type="number" step="1" min="0" class="input input-sm input-num br-qtd" style="width:74px;" value="' + br.qtd + '"></td>' +
          '<td class="center"><button type="button" class="btn btn-xs btn-danger-ghost br-del">Excluir</button></td>' +
          '</tr>'
        );
      });
    });

    var consRows = scopeCalc.branchs.lista
      .map(function (b) {
        return (
          '<tr>' +
          '<td class="mono"><strong>' + Utils.escapeHtml(b.codigo) + '</strong></td>' +
          '<td>' + Utils.escapeHtml(b.modelo) + '</td>' +
          '<td>' + Utils.escapeHtml(b.tipo) + '</td>' +
          '<td class="num"><strong>' + Utils.fmtInt(b.quantidade) + ' un</strong></td>' +
          '</tr>'
        );
      })
      .join('');

    bodyEl.innerHTML =
      '<div class="stack-md">' +
      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group"><h3>Lançar Branchs / Derivadores / Headers</h3><p>Selecione da tabela da marca ou informe código manual</p></div>' +
      '      <span class="badge badge-primary">' + Utils.fmtInt(scopeCalc.branchs.totalGeral) + ' un</span>' +
      '    </div>' +
      '    <div class="card-body stack-sm">' +
      '      <form id="form-add-branch" class="grid-form-compact">' +
      (isAll ? '<div class="field"><label for="new-br-frag">Pavimento</label><select id="new-br-frag" class="select select-sm">' + fragSelectOpts + '</select></div>' : '') +
      '        <div class="field" style="grid-column: span 2;">' +
      '          <label for="new-br-preset">Catálogo ' + Utils.escapeHtml(project.obra.marca) + '</label>' +
      '          <select id="new-br-preset" class="select select-sm">' + brCatOpts + '</select>' +
      '        </div>' +
      '        <div class="field"><label for="new-br-cod">Código</label><input id="new-br-cod" type="text" class="input input-sm mono" required placeholder="ARBLN..."></div>' +
      '        <div class="field"><label for="new-br-mod">Modelo</label><input id="new-br-mod" type="text" class="input input-sm" required placeholder="Y-Branch..."></div>' +
      '        <div class="field"><label for="new-br-tipo">Tipo</label><input id="new-br-tipo" type="text" class="input input-sm" value="Y-Branch"></div>' +
      '        <div class="field"><label for="new-br-qtd">Qtd</label><input id="new-br-qtd" type="number" step="1" min="1" value="1" class="input input-sm input-num"></div>' +
      '        <div class="field" style="justify-content:flex-end;"><button type="submit" class="btn btn-primary btn-sm">+ Adicionar Branch</button></div>' +
      '      </form>' +
      '      <div class="table-wrap">' +
      '        <table class="data-table">' +
      '          <thead><tr>' + (isAll ? '<th>Pavimento</th>' : '') + '<th>Código</th><th>Modelo</th><th>Tipo</th><th class="num">Qtd</th><th class="center">Ação</th></tr></thead>' +
      '          <tbody>' + (brRows.length ? brRows.join('') : '<tr><td colspan="' + (isAll ? 6 : 5) + '" class="table-empty">Nenhum branch lançado.</td></tr>') + '</tbody>' +
      '        </table>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +

      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group"><h3>Consolidado por Modelo / Código</h3></div>' +
      '    </div>' +
      '    <div class="card-body">' +
      '      <div class="table-wrap">' +
      '        <table class="data-table">' +
      '          <thead><tr><th>Código</th><th>Modelo</th><th>Tipo</th><th class="num">Quantidade Total</th></tr></thead>' +
      '          <tbody>' + (consRows || '<tr><td colspan="4" class="table-empty">Nenhum branch consolidado.</td></tr>') + '</tbody>' +
      (consRows ? '<tfoot><tr><td colspan="3">Total de Branchs / Derivadores</td><td class="num">' + Utils.fmtInt(scopeCalc.branchs.totalGeral) + ' un</td></tr></tfoot>' : '') +
      '        </table>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '</div>';

    var brPreset = bodyEl.querySelector('#new-br-preset');
    if (brPreset) {
      brPreset.addEventListener('change', function () {
        var idx = parseInt(brPreset.value, 10);
        if (isNaN(idx) || !brCatalog[idx]) return;
        var b = brCatalog[idx];
        bodyEl.querySelector('#new-br-cod').value = b.codigo;
        bodyEl.querySelector('#new-br-mod').value = b.modelo;
        bodyEl.querySelector('#new-br-tipo').value = b.tipo || 'Y-Branch';
      });
    }

    var formBr = bodyEl.querySelector('#form-add-branch');
    if (formBr) {
      formBr.addEventListener('submit', function (e) {
        e.preventDefault();
        var fragSel = bodyEl.querySelector('#new-br-frag');
        var fid = fragSel ? fragSel.value : targetFragId;
        var novo = {
          id: Utils.uid('br'),
          codigo: bodyEl.querySelector('#new-br-cod').value.trim(),
          modelo: bodyEl.querySelector('#new-br-mod').value.trim(),
          tipo: bodyEl.querySelector('#new-br-tipo').value.trim() || 'Y-Branch',
          qtd: Math.max(1, Math.round(Utils.toNumber(bodyEl.querySelector('#new-br-qtd').value, 1)))
        };
        Store.updateProject(function (p) {
          var f = p.fragmentos.find(function (x) { return x.id === fid; });
          if (f) f.branchs.push(novo);
        });
        root.VRFApp.toast('Branch ' + novo.codigo + ' adicionado.', 'success');
      });
    }

    bodyEl.querySelectorAll('tr[data-br-id]').forEach(function (row) {
      var fid = row.getAttribute('data-frag-id');
      var bid = row.getAttribute('data-br-id');
      function mut(fn, silent) {
        Store.updateProject(function (p) {
          var f = p.fragmentos.find(function (x) { return x.id === fid; });
          var item = f && f.branchs.find(function (y) { return y.id === bid; });
          if (item) fn(item);
        }, { silentRender: Boolean(silent) });
      }
      row.querySelector('.br-cod').addEventListener('input', function (e) { mut(function (x) { x.codigo = e.target.value; }, true); });
      row.querySelector('.br-mod').addEventListener('input', function (e) { mut(function (x) { x.modelo = e.target.value; }, true); });
      row.querySelector('.br-tipo').addEventListener('input', function (e) { mut(function (x) { x.tipo = e.target.value; }, true); });
      row.querySelector('.br-qtd').addEventListener('change', function (e) { mut(function (x) { x.qtd = Math.max(0, Math.round(Utils.toNumber(e.target.value, 0))); }); });
      row.querySelector('.br-del').addEventListener('click', function () {
        Store.updateProject(function (p) {
          var f = p.fragmentos.find(function (x) { return x.id === fid; });
          if (f) f.branchs = f.branchs.filter(function (y) { return y.id !== bid; });
        });
      });
    });
  }

  function renderPrumadasSubtab(bodyEl, state, scopeProject, scopeCalc) {
    var Utils = root.VRFApp.Utils;
    var Engine = root.VRFApp.Engine;
    var Store = root.VRFApp.Store;
    var project = state.project;
    var catalog = state.catalog;
    var params = scopeCalc.parametros;
    var isAll = state.activeFragmentId === 'all';
    var targetFragId = isAll ? (project.fragmentos[0] && project.fragmentos[0].id) : state.activeFragmentId;

    var fragSelectOpts = project.fragmentos
      .map(function (f) {
        var sel = f.id === targetFragId ? ' selected' : '';
        return '<option value="' + Utils.escapeHtml(f.id) + '"' + sel + '>' + Utils.escapeHtml(f.nome) + '</option>';
      })
      .join('');

    var visibleFrags = isAll
      ? project.fragmentos
      : project.fragmentos.filter(function (f) { return f.id === state.activeFragmentId; });

    var prRows = [];
    visibleFrags.forEach(function (frag) {
      (frag.prumadas || []).forEach(function (pr) {
        var sif = Engine.calcPrumadaSifoes(pr, params);
        var croquiHtml = pr.croquiDataUrl
          ? '<img src="' + pr.croquiDataUrl + '" alt="Croqui" class="croqui-thumb pr-view-croqui" title="Clique para ampliar">'
          : '<span class="text-xs text-muted">' + Utils.escapeHtml(pr.croquiNome || 'Sem croqui') + '</span>';

        prRows.push(
          '<tr data-frag-id="' + Utils.escapeHtml(frag.id) + '" data-pr-id="' + Utils.escapeHtml(pr.id) + '">' +
          (isAll ? '<td><span class="badge badge-neutral">' + Utils.escapeHtml(frag.nome) + '</span></td>' : '') +
          '<td style="min-width:210px;">' +
          '<input type="text" class="input input-sm pr-desc" value="' + Utils.escapeHtml(pr.descricao) + '">' +
          '<input type="text" class="input input-sm pr-orig" style="margin-top:4px;" value="' + Utils.escapeHtml(pr.origemDestino || '') + '" placeholder="Origem → Destino">' +
          '</td>' +
          '<td class="num"><input type="number" step="0.5" min="0" class="input input-sm input-num pr-desn" style="width:74px;" value="' + (pr.desnivelM || 0) + '"></td>' +
          '<td class="center"><input type="checkbox" class="pr-acima"' + (pr.condensadoraAcima ? ' checked' : '') + '></td>' +
          '<td class="num"><input type="number" step="1" min="1" class="input input-sm input-num pr-qtd" style="width:62px;" value="' + (pr.qtdPrumadas || 1) + '"></td>' +
          '<td><select class="select select-sm pr-bit" style="min-width:86px;">' + bitolaOptionsHtml(catalog, pr.bitolaSuccao || '1.1/8"', true) + '</select></td>' +
          '<td class="num"><span class="badge ' + (sif.total > 0 ? 'badge-warning' : 'badge-neutral') + '">' + Utils.fmtInt(sif.total) + ' cj</span></td>' +
          '<td class="center">' +
          '<label class="checkbox-row" style="justify-content:center;font-size:11.5px;">' +
          '<input type="checkbox" class="pr-corte"' + (pr.possuiPlantaCorte !== false ? ' checked' : '') + '>' +
          '<span>' + (pr.possuiPlantaCorte !== false ? 'Sim' : '<strong style="color:var(--warning-fg);">Sem Corte</strong>') + '</span>' +
          '</label>' +
          '</td>' +
          '<td>' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
          croquiHtml +
          '<label class="btn btn-xs" style="cursor:pointer;">Anexar<input type="file" accept="image/*" class="pr-upload" style="display:none;"></label>' +
          '</div>' +
          '</td>' +
          '<td class="center"><button type="button" class="btn btn-xs btn-danger-ghost pr-del">Excluir</button></td>' +
          '</tr>'
        );
      });
    });

    bodyEl.innerHTML =
      '<div class="stack-md">' +
      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group">' +
      '        <h3>Registrar Prumada, Desnível &amp; Sifão Duplo</h3>' +
      '        <p>Regra: se condensadora acima da evaporadora e desnível &gt; ' + params.alturaMinSifaoDuploM + ' m → 1 sifão duplo a cada ' + params.passoSifaoDuploM + ' m. Permite registrar croqui quando não há planta de corte.</p>' +
      '      </div>' +
      '      <span class="badge badge-warning">' + Utils.fmtInt(scopeCalc.acessorios.sifoesDuplos.total) + ' sifão(ões) duplo(s)</span>' +
      '    </div>' +
      '    <div class="card-body stack-sm">' +
      '      <form id="form-add-prumada" class="grid-form-compact">' +
      (isAll ? '<div class="field"><label for="new-pr-frag">Pavimento</label><select id="new-pr-frag" class="select select-sm">' + fragSelectOpts + '</select></div>' : '') +
      '        <div class="field" style="grid-column: span 2;"><label for="new-pr-desc">Descrição da Prumada</label><input id="new-pr-desc" type="text" class="input input-sm" required placeholder="Ex.: Prumada Shaft VRF-01"></div>' +
      '        <div class="field"><label for="new-pr-orig">Origem → Destino</label><input id="new-pr-orig" type="text" class="input input-sm" placeholder="Cobertura → Térreo"></div>' +
      '        <div class="field"><label for="new-pr-desn">Desnível (m)</label><input id="new-pr-desn" type="number" step="0.5" min="0" value="9" class="input input-sm input-num"></div>' +
      '        <div class="field"><label for="new-pr-qtd">Nº Prumadas</label><input id="new-pr-qtd" type="number" step="1" min="1" value="1" class="input input-sm input-num"></div>' +
      '        <div class="field"><label for="new-pr-bit">Bitola Sucção</label><select id="new-pr-bit" class="select select-sm">' + bitolaOptionsHtml(catalog, '1.1/8"', true) + '</select></div>' +
      '        <div class="field" style="justify-content:center;"><label class="checkbox-row"><input id="new-pr-acima" type="checkbox" checked><span>Cond. acima da evap.</span></label></div>' +
      '        <div class="field" style="justify-content:center;"><label class="checkbox-row"><input id="new-pr-corte" type="checkbox"><span>Possui planta de corte</span></label></div>' +
      '        <div class="field" style="grid-column: span 2;"><label for="new-pr-croqui">Croqui (Imagem opcional)</label><input id="new-pr-croqui" type="file" accept="image/*" class="input input-sm"></div>' +
      '        <div class="field" style="grid-column: span 2;"><label for="new-pr-obs">Observação</label><input id="new-pr-obs" type="text" class="input input-sm" placeholder="Ex.: Estimado pelo pé-direito, croqui anexo"></div>' +
      '        <div class="field" style="justify-content:flex-end;"><button type="submit" class="btn btn-primary btn-sm">+ Adicionar Prumada</button></div>' +
      '      </form>' +
      '      <div class="table-wrap">' +
      '        <table class="data-table">' +
      '          <thead><tr>' + (isAll ? '<th>Pavimento</th>' : '') + '<th>Descrição / Trecho</th><th class="num">Desnível (m)</th><th class="center">Cond. Acima</th><th class="num">Qtd</th><th>Sucção</th><th class="num">Sifões Duplos</th><th class="center">Planta Corte?</th><th>Croqui</th><th class="center">Ação</th></tr></thead>' +
      '          <tbody>' + (prRows.length ? prRows.join('') : '<tr><td colspan="' + (isAll ? 10 : 9) + '" class="table-empty">Nenhuma prumada registrada.</td></tr>') + '</tbody>' +
      '        </table>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '</div>';

    var formPr = bodyEl.querySelector('#form-add-prumada');
    if (formPr) {
      formPr.addEventListener('submit', function (e) {
        e.preventDefault();
        var fragSel = bodyEl.querySelector('#new-pr-frag');
        var fid = fragSel ? fragSel.value : targetFragId;
        var fileInput = bodyEl.querySelector('#new-pr-croqui');
        var file = fileInput && fileInput.files && fileInput.files[0];

        function finishAdd(croquiNome, croquiDataUrl) {
          var novo = {
            id: Utils.uid('pr'),
            descricao: bodyEl.querySelector('#new-pr-desc').value.trim(),
            origemDestino: bodyEl.querySelector('#new-pr-orig').value.trim(),
            desnivelM: Math.max(0, Utils.toNumber(bodyEl.querySelector('#new-pr-desn').value, 0)),
            condensadoraAcima: bodyEl.querySelector('#new-pr-acima').checked,
            bitolaSuccao: bodyEl.querySelector('#new-pr-bit').value,
            qtdPrumadas: Math.max(1, Math.round(Utils.toNumber(bodyEl.querySelector('#new-pr-qtd').value, 1))),
            possuiPlantaCorte: bodyEl.querySelector('#new-pr-corte').checked,
            croquiNome: croquiNome || '',
            croquiDataUrl: croquiDataUrl || '',
            observacao: bodyEl.querySelector('#new-pr-obs').value.trim()
          };
          Store.updateProject(function (p) {
            var f = p.fragmentos.find(function (x) { return x.id === fid; });
            if (f) f.prumadas.push(novo);
          });
          root.VRFApp.toast('Prumada registrada.', 'success');
        }

        if (file) {
          Utils.compressImageFile(file)
            .then(function (dataUrl) {
              finishAdd(file.name, dataUrl);
            })
            .catch(function () {
              finishAdd(file.name, '');
            });
        } else {
          finishAdd('', '');
        }
      });
    }

    bodyEl.querySelectorAll('tr[data-pr-id]').forEach(function (row) {
      var fid = row.getAttribute('data-frag-id');
      var pid = row.getAttribute('data-pr-id');
      function mut(fn, silent) {
        Store.updateProject(function (p) {
          var f = p.fragmentos.find(function (x) { return x.id === fid; });
          var item = f && f.prumadas.find(function (y) { return y.id === pid; });
          if (item) fn(item);
        }, { silentRender: Boolean(silent) });
      }

      row.querySelector('.pr-desc').addEventListener('input', function (e) { mut(function (x) { x.descricao = e.target.value; }, true); });
      row.querySelector('.pr-orig').addEventListener('input', function (e) { mut(function (x) { x.origemDestino = e.target.value; }, true); });
      row.querySelector('.pr-desn').addEventListener('change', function (e) { mut(function (x) { x.desnivelM = Math.max(0, Utils.toNumber(e.target.value, 0)); }); });
      row.querySelector('.pr-acima').addEventListener('change', function (e) { mut(function (x) { x.condensadoraAcima = e.target.checked; }); });
      row.querySelector('.pr-qtd').addEventListener('change', function (e) { mut(function (x) { x.qtdPrumadas = Math.max(1, Math.round(Utils.toNumber(e.target.value, 1))); }); });
      row.querySelector('.pr-bit').addEventListener('change', function (e) { mut(function (x) { x.bitolaSuccao = e.target.value; }); });
      row.querySelector('.pr-corte').addEventListener('change', function (e) { mut(function (x) { x.possuiPlantaCorte = e.target.checked; }); });

      var uploadInput = row.querySelector('.pr-upload');
      if (uploadInput) {
        uploadInput.addEventListener('change', function (e) {
          var file = e.target.files && e.target.files[0];
          if (!file) return;
          Utils.compressImageFile(file).then(function (dataUrl) {
            mut(function (x) {
              x.croquiNome = file.name;
              x.croquiDataUrl = dataUrl;
            });
            root.VRFApp.toast('Croqui anexado: ' + file.name, 'success');
          });
        });
      }

      var thumb = row.querySelector('.pr-view-croqui');
      if (thumb) {
        thumb.addEventListener('click', function () {
          root.VRFApp.openModal(
            'Croqui da Prumada',
            '<div style="text-align:center;"><img src="' + thumb.src + '" alt="Croqui" style="max-width:100%;max-height:65vh;border:1px solid var(--border-color);border-radius:6px;"></div>'
          );
        });
      }

      row.querySelector('.pr-del').addEventListener('click', function () {
        Store.updateProject(function (p) {
          var f = p.fragmentos.find(function (x) { return x.id === fid; });
          if (f) f.prumadas = f.prumadas.filter(function (y) { return y.id !== pid; });
        });
      });
    });
  }

  function render(container, state, calc) {
    var Utils = root.VRFApp.Utils;
    var Engine = root.VRFApp.Engine;
    var Store = root.VRFApp.Store;
    var project = state.project;

    // Validate activeFragmentId
    var exists = project.fragmentos.some(function (f) { return f.id === state.activeFragmentId; });
    if (state.activeFragmentId !== 'all' && !exists) {
      state.activeFragmentId = 'all';
    }

    var scopeProject = buildFilteredProject(project, state.activeFragmentId);
    var scopeCalc = state.activeFragmentId === 'all' ? calc : Engine.calculateProject(scopeProject, state.catalog);

    var fragPills =
      '<button type="button" class="frag-pill' + (state.activeFragmentId === 'all' ? ' active' : '') + '" data-frag="all">Consolidado Geral (' + project.fragmentos.length + ')</button>' +
      project.fragmentos
        .map(function (f) {
          var active = state.activeFragmentId === f.id ? ' active' : '';
          return '<button type="button" class="frag-pill' + active + '" data-frag="' + Utils.escapeHtml(f.id) + '">' + Utils.escapeHtml(f.nome) + '</button>';
        })
        .join('');

    var subtabs = [
      { id: 'tubulacoes', label: 'Tubulações & Curvas' },
      { id: 'equipamentos', label: 'Equipamentos & GBC' },
      { id: 'branchs', label: 'Branchs / Derivadores' },
      { id: 'prumadas', label: 'Prumadas, Desníveis & Sifões' }
    ];

    var subtabsHtml = subtabs
      .map(function (st) {
        var active = state.activeLevantamentoSubtab === st.id ? ' active' : '';
        return '<button type="button" class="subtab-btn' + active + '" data-subtab="' + st.id + '">' + st.label + '</button>';
      })
      .join('');

    container.innerHTML =
      '<div class="stack-md">' +
      '  <div class="fragment-bar">' +
      '    <div class="fragment-pills">' + fragPills + '</div>' +
      '    <button type="button" class="btn btn-sm" id="btn-lev-add-frag">+ Novo Pavimento</button>' +
      '  </div>' +
      '  <div class="subtabs">' + subtabsHtml + '</div>' +
      '  <div id="lev-subtab-body"></div>' +
      '</div>';

    container.querySelectorAll('.frag-pill').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Store.setUI({ activeFragmentId: btn.getAttribute('data-frag') });
      });
    });

    var btnAddFrag = container.querySelector('#btn-lev-add-frag');
    if (btnAddFrag) {
      btnAddFrag.addEventListener('click', function () {
        var newId = Utils.uid('frag');
        Store.updateProject(function (p) {
          p.fragmentos.push({
            id: newId,
            nome: (p.fragmentos.length + 1) + 'º Pavimento / Subsistema',
            ambientePadrao: p.obra.isolamento.ambiente || 'forro',
            isolamentoPadrao: p.obra.isolamento.padrao || 'C1 - 13MM',
            trechos: [],
            evaporadoras: [],
            condensadoras: [],
            branchs: [],
            prumadas: []
          });
        });
        Store.setUI({ activeFragmentId: newId });
      });
    }

    container.querySelectorAll('.subtab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Store.setUI({ activeLevantamentoSubtab: btn.getAttribute('data-subtab') });
      });
    });

    var bodyEl = container.querySelector('#lev-subtab-body');
    var sub = state.activeLevantamentoSubtab || 'tubulacoes';
    if (sub === 'equipamentos') {
      renderEquipamentosSubtab(bodyEl, state, scopeProject, scopeCalc);
    } else if (sub === 'branchs') {
      renderBranchsSubtab(bodyEl, state, scopeProject, scopeCalc);
    } else if (sub === 'prumadas') {
      renderPrumadasSubtab(bodyEl, state, scopeProject, scopeCalc);
    } else {
      renderTubulacoesSubtab(bodyEl, state, scopeProject, scopeCalc);
    }
  }

  root.VRFApp.Views.levantamento = { render: render };
})(window);

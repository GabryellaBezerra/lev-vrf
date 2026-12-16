(function (root) {
  'use strict';

  root.VRFApp = root.VRFApp || {};
  root.VRFApp.Views = root.VRFApp.Views || {};

  function render(container, state, calc) {
    var Utils = root.VRFApp.Utils;
    var Diff = root.VRFApp.Diff;
    var Exporter = root.VRFApp.Exporter;
    var project = state.project;
    var id = calc.identificacao;
    var items = Exporter.buildConsolidatedItemsTable(project, calc, state.catalog);

    var itemRows = items
      .map(function (it) {
        var isIntUnit = it.unidade === 'un' || it.unidade === 'cj';
        var dec = isIntUnit ? 0 : 2;
        return (
          '<tr>' +
          '<td>' + Utils.escapeHtml(it.grupo) + '</td>' +
          '<td class="mono">' + Utils.escapeHtml(it.codigo) + '</td>' +
          '<td>' + Utils.escapeHtml(it.descricao) + '</td>' +
          '<td class="mono">' + Utils.escapeHtml(it.especificacao) + '</td>' +
          '<td class="center">' + Utils.escapeHtml(it.unidade) + '</td>' +
          '<td class="num">' + Utils.fmtNum(it.qtdMedida, dec) + '</td>' +
          '<td class="num"><strong>' + Utils.fmtNum(it.qtdFinal, dec) + '</strong></td>' +
          '<td class="text-xs text-muted">' + Utils.escapeHtml(it.observacao) + '</td>' +
          '</tr>'
        );
      })
      .join('');

    var fragRows = calc.porFragmento
      .map(function (f) {
        return (
          '<tr>' +
          '<td><strong>' + Utils.escapeHtml(f.nome) + '</strong></td>' +
          '<td>' + Utils.escapeHtml(f.isolamentoPadrao) + ' (' + Utils.escapeHtml(f.ambientePadrao) + ')</td>' +
          '<td class="num">' + Utils.fmtNum(f.metrosFlexivelMedido, 2) + ' m</td>' +
          '<td class="num">' + Utils.fmtNum(f.metrosRigidaMedido, 2) + ' m</td>' +
          '<td class="num">' + Utils.fmtInt(f.curvasTotal) + '</td>' +
          '<td class="num">' + Utils.fmtInt(f.evaporadoras) + '</td>' +
          '<td class="num">' + Utils.fmtInt(f.condensadoras) + '</td>' +
          '<td class="num">' + Utils.fmtInt(f.branchs) + '</td>' +
          '<td class="num">' + Utils.fmtInt(f.gbc) + '</td>' +
          '<td class="num">' + Utils.fmtInt(f.sifoes) + '</td>' +
          '</tr>'
        );
      })
      .join('');

    var prumadaRows = calc.acessorios.sifoesDuplos.detalhesPrumadas
      .map(function (p) {
        return (
          '<tr>' +
          '<td>' + Utils.escapeHtml(p.fragmentoNome + ' — ' + p.descricao) + '</td>' +
          '<td>' + Utils.escapeHtml(p.origemDestino) + '</td>' +
          '<td class="num">' + Utils.fmtNum(p.desnivelM, 2) + ' m</td>' +
          '<td class="center">' + (p.condensadoraAcima ? 'Sim' : 'Não') + '</td>' +
          '<td class="num"><strong>' + Utils.fmtInt(p.sifoesTotal) + ' cj</strong></td>' +
          '<td class="center">' + (p.possuiPlantaCorte ? 'Sim' : 'Sem Planta de Corte') + '</td>' +
          '<td class="text-xs">' + Utils.escapeHtml(p.croquiNome || p.observacao || '-') + '</td>' +
          '</tr>'
        );
      })
      .join('');

    var croquisHtml = calc.acessorios.sifoesDuplos.detalhesPrumadas
      .filter(function (p) { return Boolean(p.croquiDataUrl); })
      .map(function (p) {
        return (
          '<div class="report-croqui-card">' +
          '  <div class="text-xs" style="margin-bottom:6px;"><strong>' + Utils.escapeHtml(p.descricao) + '</strong> (' + Utils.escapeHtml(p.croquiNome || 'Croqui') + ')</div>' +
          '  <img src="' + p.croquiDataUrl + '" alt="Croqui">' +
          '</div>'
        );
      })
      .join('');

    var g = calc.gases;
    var autoCons = project.incluirConsideracoesAuto !== false ? Diff.generateAutomaticConsiderations(project, calc) : [];
    var consParts = [];
    if (autoCons.length) consParts.push(autoCons.join('\n'));
    if (project.consideracoesTexto && project.consideracoesTexto.trim()) consParts.push(project.consideracoesTexto.trim());
    var fullConsiderations = consParts.join('\n\n') || 'Nenhuma consideração registrada.';

    var alertsHtml = calc.alertasTecnicos.length
      ? '<div class="report-section"><h3>Alertas &amp; Premissas Críticas</h3><div class="stack-sm">' +
        calc.alertasTecnicos
          .map(function (a) {
            return '<div class="alert alert-' + (a.nivel === 'warning' ? 'warning' : 'info') + '"><div><strong>' + Utils.escapeHtml(a.titulo) + ':</strong> ' + Utils.escapeHtml(a.mensagem) + '</div></div>';
          })
          .join('') +
        '</div></div>'
      : '';

    container.innerHTML =
      '<div class="stack-md">' +
      '  <div class="fragment-bar no-print">' +
      '    <div><strong>Relatório Consolidado de Levantamento VRF</strong> <span class="text-xs text-muted">Pronto para impressão A4 / PDF ou exportação</span></div>' +
      '    <div class="btn-group">' +
      '      <button type="button" class="btn btn-primary btn-sm" id="btn-rep-print">Imprimir / Salvar PDF</button>' +
      '      <button type="button" class="btn btn-accent btn-sm" id="btn-rep-xlsx">Exportar XLSX (7 abas)</button>' +
      '      <button type="button" class="btn btn-sm" id="btn-rep-csv">Exportar CSV</button>' +
      '      <button type="button" class="btn btn-sm" id="btn-rep-json">Salvar Projeto JSON</button>' +
      '    </div>' +
      '  </div>' +

      '  <article id="report-document" class="report-sheet">' +
      '    <header class="report-header">' +
      '      <div>' +
      '        <h2>RELATÓRIO DE LEVANTAMENTO FRIGORÍGENO — SISTEMA VRF</h2>' +
      '        <div class="report-code">' + Utils.escapeHtml(id.nomePadrao) + '</div>' +
      '      </div>' +
      '      <div style="text-align:right;font-size:12px;">' +
      '        <div><strong>Orçamento:</strong> <span class="mono">' + Utils.escapeHtml(id.numeroOrcamento || '-') + '</span></div>' +
      '        <div><strong>Emissão:</strong> ' + Utils.escapeHtml(Utils.fmtDateBR(id.data) || Utils.fmtDateBR(Utils.todayISO())) + '</div>' +
      '      </div>' +
      '    </header>' +

      '    <div class="report-meta-grid">' +
      '      <div class="report-meta-item"><span>Obra</span><strong>' + Utils.escapeHtml(id.nomeObra || '-') + '</strong></div>' +
      '      <div class="report-meta-item"><span>Revisão</span><strong class="mono">' + Utils.escapeHtml(id.revisao) + '</strong></div>' +
      '      <div class="report-meta-item"><span>Orçamentista</span><strong>' + Utils.escapeHtml(id.orcamentista || '-') + '</strong></div>' +
      '      <div class="report-meta-item"><span>Marca / Sistema</span><strong>' + Utils.escapeHtml(id.marca + (id.sistemaModelo ? ' — ' + id.sistemaModelo : '')) + '</strong></div>' +
      '      <div class="report-meta-item"><span>Isolamento Padrão</span><strong>' + Utils.escapeHtml(id.isolamentoPadrao) + ' (' + Utils.escapeHtml(id.isolamentoAmbiente) + ')</strong></div>' +
      '      <div class="report-meta-item"><span>Faturamento</span><strong>' + Utils.escapeHtml(id.faturamentoModalidade) + '</strong></div>' +
      '      <div class="report-meta-item"><span>Gases no Fechamento</span><strong>' + (id.gasesInclusosFechamento ? 'Sim (Inclusos)' : 'Não (Orçados em separado)') + '</strong></div>' +
      '      <div class="report-meta-item"><span>Cenário de Gás Ativo</span><strong>' + Utils.escapeHtml(g.cenarioAtivo.label) + '</strong></div>' +
      '    </div>' +

      alertsHtml +

      '    <div class="report-section">' +
      '      <h3>Quadro Geral de Quantitativos &amp; Códigos de Composição</h3>' +
      '      <div class="table-wrap">' +
      '        <table class="data-table">' +
      '          <thead><tr><th>Grupo</th><th>Código</th><th>Descrição</th><th>Bitola / Espec.</th><th class="center">Un.</th><th class="num">Qtd Medida</th><th class="num">Qtd Final</th><th>Observação</th></tr></thead>' +
      '          <tbody>' + (itemRows || '<tr><td colspan="8" class="table-empty">Nenhum item quantificado ainda.</td></tr>') + '</tbody>' +
      '        </table>' +
      '      </div>' +
      '    </div>' +

      '    <div class="report-section">' +
      '      <h3>Comparativo Orçamentário de Gases</h3>' +
      '      <div class="table-wrap">' +
      '        <table class="data-table">' +
      '          <thead><tr><th>Gás / Insumo</th><th>Código</th><th class="num">Cenário Base (kg)</th><th class="num">Cenário +' + g.percentualEventualidade + '% (kg)</th><th class="num">Diferença Δ (kg)</th><th class="num">Adotado no Orçamento</th></tr></thead>' +
      '          <tbody>' +
      '            <tr><td>Gás Refrigerante R-410A</td><td class="mono">' + Utils.escapeHtml(g.codigos.r410a) + '</td><td class="num">' + Utils.fmtNum(g.cenarioBase.r410a, 2) + '</td><td class="num">' + Utils.fmtNum(g.cenarioMais10.r410a, 2) + '</td><td class="num">' + Utils.fmtDelta(g.delta.r410a, 2, 'kg') + '</td><td class="num"><strong>' + Utils.fmtNum(g.cenarioAtivo.r410a, 2) + ' kg</strong></td></tr>' +
      '            <tr><td>Gás de Limpeza R141B (50%)</td><td class="mono">' + Utils.escapeHtml(g.codigos.r141b) + '</td><td class="num">' + Utils.fmtNum(g.cenarioBase.r141b, 2) + '</td><td class="num">' + Utils.fmtNum(g.cenarioMais10.r141b, 2) + '</td><td class="num">' + Utils.fmtDelta(g.delta.r141b, 2, 'kg') + '</td><td class="num"><strong>' + Utils.fmtNum(g.cenarioAtivo.r141b, 2) + ' kg</strong></td></tr>' +
      '            <tr><td>Nitrogênio Seco (100%)</td><td class="mono">' + Utils.escapeHtml(g.codigos.nitrogenio) + '</td><td class="num">' + Utils.fmtNum(g.cenarioBase.nitrogenio, 2) + '</td><td class="num">' + Utils.fmtNum(g.cenarioMais10.nitrogenio, 2) + '</td><td class="num">' + Utils.fmtDelta(g.delta.nitrogenio, 2, 'kg') + '</td><td class="num"><strong>' + Utils.fmtNum(g.cenarioAtivo.nitrogenio, 2) + ' kg</strong></td></tr>' +
      '          </tbody>' +
      '        </table>' +
      '      </div>' +
      '    </div>' +

      '    <div class="report-section">' +
      '      <h3>Resumo por Pavimento / Subsistema</h3>' +
      '      <div class="table-wrap">' +
      '        <table class="data-table">' +
      '          <thead><tr><th>Pavimento / Subsistema</th><th>Isolamento</th><th class="num">Flex. Med.</th><th class="num">Ríg. Med.</th><th class="num">Curvas</th><th class="num">Evap.</th><th class="num">Cond.</th><th class="num">Branchs</th><th class="num">GBC</th><th class="num">Sifões</th></tr></thead>' +
      '          <tbody>' + fragRows + '</tbody>' +
      '        </table>' +
      '      </div>' +
      '    </div>' +

      (prumadaRows
        ? '<div class="report-section"><h3>Prumadas, Desníveis &amp; Sifões Duplos</h3><div class="table-wrap"><table class="data-table">' +
          '<thead><tr><th>Prumada</th><th>Origem → Destino</th><th class="num">Desnível</th><th class="center">Cond. Acima</th><th class="num">Sifões Duplos</th><th class="center">Planta Corte?</th><th>Croqui / Obs.</th></tr></thead>' +
          '<tbody>' + prumadaRows + '</tbody></table></div></div>'
        : '') +

      (croquisHtml
        ? '<div class="report-section"><h3>Croquis Anexados</h3><div class="report-croquis-grid">' + croquisHtml + '</div></div>'
        : '') +

      '    <div class="report-section">' +
      '      <h3>Considerações de Levantamento</h3>' +
      '      <div class="report-considerations-box">' + Utils.escapeHtml(fullConsiderations) + '</div>' +
      '    </div>' +
      '  </article>' +
      '</div>';

    container.querySelector('#btn-rep-print').addEventListener('click', function () {
      window.print();
    });
    container.querySelector('#btn-rep-xlsx').addEventListener('click', function () {
      var fname = Exporter.exportProjectXlsx(project, calc, state.catalog);
      root.VRFApp.toast('Planilha gerada: ' + fname, 'success');
    });
    container.querySelector('#btn-rep-csv').addEventListener('click', function () {
      var fname = Exporter.exportProjectCsv(project, calc, state.catalog);
      root.VRFApp.toast('CSV gerado: ' + fname, 'success');
    });
    container.querySelector('#btn-rep-json').addEventListener('click', function () {
      var fname = Exporter.exportProjectJson(project);
      root.VRFApp.toast('Projeto salvo em JSON: ' + fname, 'success');
    });
  }

  root.VRFApp.Views.relatorio = { render: render };
})(window);

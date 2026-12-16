(function (root) {
  'use strict';

  root.VRFApp = root.VRFApp || {};
  root.VRFApp.Views = root.VRFApp.Views || {};

  function render(container, state, calc) {
    var Utils = root.VRFApp.Utils;
    var Store = root.VRFApp.Store;
    var project = state.project;
    var g = calc.gases;
    var gasesCfg = project.gases;

    var pct = g.percentualEventualidade;
    var isBaseSelected = g.cenarioSelecionadoKey === 'base';
    var isMais10Selected = g.cenarioSelecionadoKey === 'com_10';

    var estRows = g.estimativaDetalhada.linhas
      .map(function (l) {
        return (
          '<tr>' +
          '<td class="mono"><strong>' + Utils.escapeHtml(l.bitola) + '</strong></td>' +
          '<td class="num">' + Utils.fmtNum(l.medidoM, 2) + ' m</td>' +
          '<td class="num">' + Utils.fmtNum(l.fatorKgM, 3) + ' kg/m</td>' +
          '<td class="num"><strong>' + Utils.fmtNum(l.kg, 2) + ' kg</strong></td>' +
          '</tr>'
        );
      })
      .join('');

    container.innerHTML =
      '<div class="stack-md">' +
      (g.gasesInclusosFechamento
        ? '<div class="alert alert-warning"><div><strong>Aviso Orçamentário:</strong> A opção <em>"Gases inclusos nas composições de fechamento"</em> está marcada na Aba Obra. O simulador continua exibindo os quantitativos para conferência técnica, mas verifique para não duplicar custos no orçamento final.</div></div>'
        : '') +

      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group">' +
      '        <h2>Parâmetros da Carga de Gás Refrigerante R-410A</h2>' +
      '        <p>Informe o valor indicado no projeto ou utilize a estimativa automática pelo comprimento das linhas de líquido</p>' +
      '      </div>' +
      '      <span class="badge badge-primary">Pré-carga fábrica (cond.): ' + Utils.fmtNum(g.totalPreCargaFabricaRefKg, 1) + ' kg (ref.)</span>' +
      '    </div>' +
      '    <div class="card-body">' +
      '      <div class="grid-form">' +
      '        <div class="field">' +
      '          <label>Fonte do R-410A Base</label>' +
      '          <div class="segmented" id="gas-modo-seg">' +
      '            <button type="button" data-modo="manual" class="' + (g.modoCalculo === 'manual' ? 'active' : '') + '">Informado / Projeto</button>' +
      '            <button type="button" data-modo="estimado" class="' + (g.modoCalculo === 'estimado' ? 'active' : '') + '">Estimado por Tubulação</button>' +
      '          </div>' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="gas-r410-manual">Carga R-410A Base Manual (kg)</label>' +
      '          <input id="gas-r410-manual" type="number" step="0.5" min="0" class="input input-num" value="' + gasesCfg.r410aManualKg + '"' + (g.modoCalculo === 'estimado' ? ' disabled' : '') + '>' +
      '          <span class="field-hint">' + (g.modoCalculo === 'estimado' ? 'Usando estimativa automática: ' + Utils.fmtNum(g.estimativaDetalhada.totalEstimadoKg, 2) + ' kg' : 'Valor adicional conforme projeto VRF') + '</span>' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="gas-comp-cond">Adicional Condensadora / Ajuste Estimativa (kg)</label>' +
      '          <input id="gas-comp-cond" type="number" step="0.5" min="0" class="input input-num" value="' + (gasesCfg.cargaComplementarCondKg || 0) + '">' +
      '          <span class="field-hint">Somado automaticamente no modo Estimado</span>' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="gas-pct-ev">Percentual de Eventualidades (%)</label>' +
      '          <input id="gas-pct-ev" type="number" step="1" min="0" class="input input-num" value="' + pct + '">' +
      '        </div>' +
      '        <div class="field" style="justify-content:center;">' +
      '          <label>Projeto Executivo</label>' +
      '          <label class="checkbox-row">' +
      '            <input type="checkbox" id="gas-indicado-projeto"' + (gasesCfg.indicadoNoProjeto ? ' checked' : '') + '>' +
      '            <span>Carga de gás indicada no projeto</span>' +
      '          </label>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +

      '  <div class="gas-compare-grid">' +
      '    <section class="gas-card' + (isBaseSelected ? ' selected' : '') + '">' +
      '      <div class="gas-card-header">' +
      '        <div>' +
      '          <h3>Cenário Base (sem +' + pct + '%)</h3>' +
      '          <span class="text-xs text-muted">Valor exato informado ou estimado</span>' +
      '        </div>' +
      (isBaseSelected ? '<span class="badge badge-success">Selecionado p/ Relatório</span>' : '<span class="badge badge-neutral">Alternativo</span>') +
      '      </div>' +
      '      <div class="gas-metric-list">' +
      '        <div class="gas-metric-row">' +
      '          <div class="gas-metric-label"><strong>Gás R-410A <span class="mono text-xs text-muted">(' + Utils.escapeHtml(g.codigos.r410a) + ')</span></strong><span>100% da base do cenário</span></div>' +
      '          <span class="gas-metric-val">' + Utils.fmtNum(g.cenarioBase.r410a, 2) + ' kg</span>' +
      '        </div>' +
      '        <div class="gas-metric-row">' +
      '          <div class="gas-metric-label"><strong>Gás R141B <span class="mono text-xs text-muted">(' + Utils.escapeHtml(g.codigos.r141b) + ')</span></strong><span>50% (metade) do R-410A</span></div>' +
      '          <span class="gas-metric-val">' + Utils.fmtNum(g.cenarioBase.r141b, 2) + ' kg</span>' +
      '        </div>' +
      '        <div class="gas-metric-row">' +
      '          <div class="gas-metric-label"><strong>Nitrogênio Seco <span class="mono text-xs text-muted">(' + Utils.escapeHtml(g.codigos.nitrogenio) + ')</span></strong><span>100% do R-410A</span></div>' +
      '          <span class="gas-metric-val">' + Utils.fmtNum(g.cenarioBase.nitrogenio, 2) + ' kg</span>' +
      '        </div>' +
      '      </div>' +
      '      <button type="button" class="btn ' + (isBaseSelected ? 'btn-success' : 'btn-primary') + '" id="btn-sel-gas-base">' + (isBaseSelected ? 'Cenário Base Ativo no Relatório' : 'Selecionar Cenário Base') + '</button>' +
      '    </section>' +

      '    <section class="gas-card' + (isMais10Selected ? ' selected' : '') + '">' +
      '      <div class="gas-card-header">' +
      '        <div>' +
      '          <h3>Cenário +' + pct + '% (Eventualidades)</h3>' +
      '          <span class="text-xs text-muted">Reserva técnica / acréscimo de +' + pct + '%</span>' +
      '        </div>' +
      (isMais10Selected ? '<span class="badge badge-success">Selecionado p/ Relatório</span>' : '<span class="badge badge-warning">+' + pct + '%</span>') +
      '      </div>' +
      '      <div class="gas-metric-list">' +
      '        <div class="gas-metric-row">' +
      '          <div class="gas-metric-label"><strong>Gás R-410A <span class="mono text-xs text-muted">(' + Utils.escapeHtml(g.codigos.r410a) + ')</span></strong><span>Base +' + pct + '%</span></div>' +
      '          <span class="gas-metric-val">' + Utils.fmtNum(g.cenarioMais10.r410a, 2) + ' kg</span>' +
      '        </div>' +
      '        <div class="gas-metric-row">' +
      '          <div class="gas-metric-label"><strong>Gás R141B <span class="mono text-xs text-muted">(' + Utils.escapeHtml(g.codigos.r141b) + ')</span></strong><span>50% do R-410A (+' + pct + '%)</span></div>' +
      '          <span class="gas-metric-val">' + Utils.fmtNum(g.cenarioMais10.r141b, 2) + ' kg</span>' +
      '        </div>' +
      '        <div class="gas-metric-row">' +
      '          <div class="gas-metric-label"><strong>Nitrogênio Seco <span class="mono text-xs text-muted">(' + Utils.escapeHtml(g.codigos.nitrogenio) + ')</span></strong><span>100% do R-410A (+' + pct + '%)</span></div>' +
      '          <span class="gas-metric-val">' + Utils.fmtNum(g.cenarioMais10.nitrogenio, 2) + ' kg</span>' +
      '        </div>' +
      '      </div>' +
      '      <button type="button" class="btn ' + (isMais10Selected ? 'btn-success' : 'btn-primary') + '" id="btn-sel-gas-10">' + (isMais10Selected ? 'Cenário +' + pct + '% Ativo no Relatório' : 'Selecionar Cenário +' + pct + '%') + '</button>' +
      '    </section>' +

      '    <section class="gas-card">' +
      '      <div class="gas-card-header">' +
      '        <div>' +
      '          <h3>Diferença Orçamentária (Δ kg)</h3>' +
      '          <span class="text-xs text-muted">Impacto direto entre Cenário Base e +' + pct + '%</span>' +
      '        </div>' +
      '        <span class="badge badge-primary">Decisão</span>' +
      '      </div>' +
      '      <div class="gas-metric-list">' +
      '        <div class="gas-metric-row">' +
      '          <div class="gas-metric-label"><strong>Δ Gás R-410A</strong><span>Diferença adicional</span></div>' +
      '          <span class="gas-delta-val">' + Utils.fmtDelta(g.delta.r410a, 2, 'kg') + '</span>' +
      '        </div>' +
      '        <div class="gas-metric-row">' +
      '          <div class="gas-metric-label"><strong>Δ Gás R141B</strong><span>50% do Δ R-410A</span></div>' +
      '          <span class="gas-delta-val">' + Utils.fmtDelta(g.delta.r141b, 2, 'kg') + '</span>' +
      '        </div>' +
      '        <div class="gas-metric-row">' +
      '          <div class="gas-metric-label"><strong>Δ Nitrogênio Seco</strong><span>100% do Δ R-410A</span></div>' +
      '          <span class="gas-delta-val">' + Utils.fmtDelta(g.delta.nitrogenio, 2, 'kg') + '</span>' +
      '        </div>' +
      '      </div>' +
      '      <div class="alert alert-info" style="margin-top:auto;">' +
      '        <div>Soma total dos gases no cenário selecionado (<strong>' + Utils.escapeHtml(g.cenarioAtivo.label) + '</strong>): <strong>' + Utils.fmtNum(g.cenarioAtivo.totalKg, 2) + ' kg</strong></div>' +
      '      </div>' +
      '    </section>' +
      '  </div>' +

      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group">' +
      '        <h3>Memória de Cálculo — Estimativa por Tubulação de Líquido</h3>' +
      '        <p>Referência automática baseada no comprimento medido das linhas de líquido e fatores kg/m cadastrados na Base de Dados</p>' +
      '      </div>' +
      '      <span class="badge badge-primary">Estimativa Total: ' + Utils.fmtNum(g.estimativaDetalhada.totalEstimadoKg, 2) + ' kg</span>' +
      '    </div>' +
      '    <div class="card-body">' +
      '      <div class="table-wrap">' +
      '        <table class="data-table">' +
      '          <thead><tr><th>Bitola (Linha Líquido)</th><th class="num">Comprimento Medido</th><th class="num">Fator Carga (kg/m)</th><th class="num">Subtotal R-410A</th></tr></thead>' +
      '          <tbody>' + (estRows || '<tr><td colspan="4" class="table-empty">Nenhuma linha de líquido medida ainda.</td></tr>') + '</tbody>' +
      '          <tfoot>' +
      '            <tr><td colspan="3">Subtotal Tubulação Líquido</td><td class="num">' + Utils.fmtNum(g.estimativaDetalhada.totalTubulacaoKg, 2) + ' kg</td></tr>' +
      '            <tr><td colspan="3">+ Adicional Condensadora / Ajuste</td><td class="num">' + Utils.fmtNum(g.estimativaDetalhada.cargaComplementarCondKg, 2) + ' kg</td></tr>' +
      '            <tr><td colspan="3">Total Estimado R-410A</td><td class="num">' + Utils.fmtNum(g.estimativaDetalhada.totalEstimadoKg, 2) + ' kg</td></tr>' +
      '          </tfoot>' +
      '        </table>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '</div>';

    var segModo = container.querySelector('#gas-modo-seg');
    if (segModo) {
      segModo.querySelectorAll('button').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var modo = btn.getAttribute('data-modo');
          Store.updateProject(function (p) {
            p.gases.modoCalculo = modo;
          });
        });
      });
    }

    var inpManual = container.querySelector('#gas-r410-manual');
    if (inpManual) {
      inpManual.addEventListener('change', function (e) {
        Store.updateProject(function (p) {
          p.gases.r410aManualKg = Math.max(0, Utils.toNumber(e.target.value, 0));
        });
      });
    }

    var inpComp = container.querySelector('#gas-comp-cond');
    if (inpComp) {
      inpComp.addEventListener('change', function (e) {
        Store.updateProject(function (p) {
          p.gases.cargaComplementarCondKg = Math.max(0, Utils.toNumber(e.target.value, 0));
        });
      });
    }

    var inpPct = container.querySelector('#gas-pct-ev');
    if (inpPct) {
      inpPct.addEventListener('change', function (e) {
        Store.updateProject(function (p) {
          var val = Math.max(0, Utils.toNumber(e.target.value, 10));
          p.gases.percentualEventualidade = val;
          p.parametros.percentualEventualidadeGas = val;
        });
      });
    }

    var chkProj = container.querySelector('#gas-indicado-projeto');
    if (chkProj) {
      chkProj.addEventListener('change', function (e) {
        Store.updateProject(function (p) {
          p.gases.indicadoNoProjeto = e.target.checked;
        });
      });
    }

    var btnBase = container.querySelector('#btn-sel-gas-base');
    if (btnBase) {
      btnBase.addEventListener('click', function () {
        Store.updateProject(function (p) { p.gases.cenarioSelecionado = 'base'; });
        root.VRFApp.toast('Cenário Base selecionado para o relatório e exportação.', 'success');
      });
    }

    var btn10 = container.querySelector('#btn-sel-gas-10');
    if (btn10) {
      btn10.addEventListener('click', function () {
        Store.updateProject(function (p) { p.gases.cenarioSelecionado = 'com_10'; });
        root.VRFApp.toast('Cenário +' + pct + '% selecionado para o relatório e exportação.', 'success');
      });
    }
  }

  root.VRFApp.Views.gases = { render: render };
})(window);

(function (root) {
  'use strict';

  root.VRFApp = root.VRFApp || {};
  root.VRFApp.Views = root.VRFApp.Views || {};

  function getStatusBadge(status) {
    if (status === 'added') return '<span class="badge diff-status-added">Incluído</span>';
    if (status === 'removed') return '<span class="badge diff-status-removed">Removido</span>';
    return '<span class="badge diff-status-changed">Alterado</span>';
  }

  function render(container, state, calc) {
    var Utils = root.VRFApp.Utils;
    var Diff = root.VRFApp.Diff;
    var Store = root.VRFApp.Store;
    var project = state.project;
    var revisoes = project.revisoes || [];

    // Resolve comparison baseline (external JSON or saved snapshot)
    var baselineProject = null;
    var baselineLabel = '';
    if (state.externalCompareProject) {
      baselineProject = state.externalCompareProject;
      baselineLabel = 'Arquivo externo (' + ((baselineProject.obra && baselineProject.obra.revisao) || 'Rev') + ')';
    } else if (revisoes.length > 0) {
      var found = revisoes.find(function (r) { return r.id === state.compareRevId; }) || revisoes[revisoes.length - 1];
      if (found && found.snapshot) {
        baselineProject = found.snapshot;
        baselineLabel = found.revisao;
      }
    }

    var diffResult = baselineProject ? Diff.compareRevisions(baselineProject, project, state.catalog) : null;
    state.lastDiff = diffResult;

    var revOpts = revisoes
      .map(function (r) {
        var sel = !state.externalCompareProject && r.id === (state.compareRevId || (revisoes[revisoes.length - 1] && revisoes[revisoes.length - 1].id)) ? ' selected' : '';
        return '<option value="' + Utils.escapeHtml(r.id) + '"' + sel + '>' + Utils.escapeHtml(r.revisao + ' — ' + Utils.fmtDateBR(r.savedAt.slice(0, 10)) + ' (' + (r.nota || 'Sem nota') + ')') + '</option>';
      })
      .join('');

    var revRows = revisoes
      .slice()
      .reverse()
      .map(function (r) {
        return (
          '<tr data-rev-id="' + Utils.escapeHtml(r.id) + '">' +
          '<td class="mono"><strong>' + Utils.escapeHtml(r.revisao) + '</strong></td>' +
          '<td>' + Utils.escapeHtml(Utils.fmtDateBR(r.savedAt.slice(0, 10))) + '</td>' +
          '<td>' + Utils.escapeHtml(r.nota || '-') + '</td>' +
          '<td class="center">' +
          '<div class="btn-group">' +
          '<button type="button" class="btn btn-xs btn-primary rev-compare-btn">Comparar c/ Atual</button>' +
          '<button type="button" class="btn btn-xs rev-restore-btn">Restaurar</button>' +
          '<button type="button" class="btn btn-xs btn-danger-ghost rev-del-btn">Excluir</button>' +
          '</div>' +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    var diffHtml = '';
    if (!diffResult) {
      diffHtml = '<div class="alert alert-info"><div>Nenhuma revisão anterior selecionada. Salve um snapshot ou carregue um arquivo JSON de revisão anterior para comparar automaticamente.</div></div>';
    } else if (!diffResult.hasChanges) {
      diffHtml = '<div class="alert alert-success"><div>Nenhuma diferença de quantitativos ou parâmetros detectada entre <strong>' + Utils.escapeHtml(diffResult.revDe) + '</strong> e <strong>' + Utils.escapeHtml(diffResult.revPara) + '</strong>.</div></div>';
    } else {
      var diffRows = [];
      diffResult.secoes.forEach(function (sec) {
        diffRows.push(
          '<tr style="background:var(--primary-soft);">' +
          '<td colspan="5"><strong style="color:var(--primary);">' + Utils.escapeHtml(sec.titulo) + '</strong></td>' +
          '</tr>'
        );
        sec.items.forEach(function (it) {
          var antTxt = it.isText ? Utils.escapeHtml(it.anterior) : Utils.fmtNum(it.anterior, it.decimals || 0) + ' ' + it.unidade;
          var atuTxt = it.isText ? Utils.escapeHtml(it.atual) : Utils.fmtNum(it.atual, it.decimals || 0) + ' ' + it.unidade;
          var delTxt = it.isText ? '—' : Utils.fmtDelta(it.delta, it.decimals || 0, it.unidade);
          diffRows.push(
            '<tr>' +
            '<td>' + getStatusBadge(it.status) + '</td>' +
            '<td>' + Utils.escapeHtml(it.label) + '</td>' +
            '<td class="num mono">' + antTxt + '</td>' +
            '<td class="num mono"><strong>' + atuTxt + '</strong></td>' +
            '<td class="num mono"><strong>' + delTxt + '</strong></td>' +
            '</tr>'
          );
        });
      });

      var rSum = diffResult.resumoTotais;
      diffHtml =
        '<div class="stack-sm">' +
        '  <div class="alert alert-info">' +
        '    <div>' +
        '      <strong>Comparação: ' + Utils.escapeHtml(diffResult.revDe) + ' → ' + Utils.escapeHtml(diffResult.revPara) + '</strong> (' + diffResult.totalAlteracoes + ' alteração(ões))' +
        '      <div class="text-xs" style="margin-top:4px;">' +
        '        Tubos finais: <strong>' + Utils.fmtDelta(rSum.tubosFinalDeltaM, 2, 'm') + '</strong> | ' +
        '        Curvas: <strong>' + Utils.fmtDelta(rSum.curvasDelta, 0, 'un') + '</strong> | ' +
        '        GBC: <strong>' + Utils.fmtDelta(rSum.gbcDelta, 0, 'un') + '</strong> | ' +
        '        Branchs: <strong>' + Utils.fmtDelta(rSum.branchsDelta, 0, 'un') + '</strong> | ' +
        '        Evap.: <strong>' + Utils.fmtDelta(rSum.evapDelta, 0, 'un') + '</strong> | ' +
        '        R-410A: <strong>' + Utils.fmtDelta(rSum.r410aDeltaKg, 2, 'kg') + '</strong>' +
        '      </div>' +
        '    </div>' +
        '    <button type="button" class="btn btn-accent btn-sm" id="btn-insert-diff-considerations">Inserir Alterações nas Considerações</button>' +
        '  </div>' +
        '  <div class="table-wrap">' +
        '    <table class="data-table">' +
        '      <thead><tr><th>Status</th><th>Item / Parâmetro</th><th class="num">' + Utils.escapeHtml(diffResult.revDe) + '</th><th class="num">' + Utils.escapeHtml(diffResult.revPara) + '</th><th class="num">Diferença (Δ)</th></tr></thead>' +
        '      <tbody>' + diffRows.join('') + '</tbody>' +
        '    </table>' +
        '  </div>' +
        '</div>';
    }

    var autoConsiderations = Diff.generateAutomaticConsiderations(project, calc);

    container.innerHTML =
      '<div class="stack-md">' +
      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group">' +
      '        <h2>Controle de Revisões</h2>' +
      '        <p>Revisão ativa: <strong class="mono">' + Utils.escapeHtml(project.obra.revisao) + '</strong> — Salve snapshots antes de evoluir o projeto</p>' +
      '      </div>' +
      '      <div class="btn-group">' +
      '        <button type="button" class="btn btn-primary btn-sm" id="btn-rev-snapshot">+ Salvar Snapshot &amp; Avançar Revisão</button>' +
      '        <label class="btn btn-sm" style="cursor:pointer;">Comparar com JSON Externo...<input type="file" accept=".json,application/json" id="inp-compare-json" style="display:none;"></label>' +
      '      </div>' +
      '    </div>' +
      '    <div class="card-body">' +
      '      <div class="table-wrap">' +
      '        <table class="data-table">' +
      '          <thead><tr><th>Revisão</th><th>Data</th><th>Nota / Descrição</th><th class="center">Ações</th></tr></thead>' +
      '          <tbody>' + (revRows || '<tr><td colspan="4" class="table-empty">Nenhuma revisão salva no histórico ainda.</td></tr>') + '</tbody>' +
      '        </table>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +

      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group">' +
      '        <h2>Comparação Automática entre Revisões</h2>' +
      '        <p>Detecta automaticamente variações em tubulações, curvas, luvas, branchs, GBC, equipamentos e gases</p>' +
      '      </div>' +
      '      <div class="btn-group">' +
      (revisoes.length ? '<select id="sel-compare-rev" class="select select-sm" style="max-width:300px;">' + revOpts + '</select>' : '') +
      (state.externalCompareProject ? '<button type="button" class="btn btn-xs" id="btn-clear-external-cmp">Limpar JSON Externo (' + Utils.escapeHtml(baselineLabel) + ')</button>' : '') +
      '      </div>' +
      '    </div>' +
      '    <div class="card-body">' + diffHtml + '</div>' +
      '  </section>' +

      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group">' +
      '        <h2>Considerações de Levantamento</h2>' +
      '        <p>Texto estruturado automático das premissas + observações livres e histórico de alterações inseridas</p>' +
      '      </div>' +
      '      <label class="checkbox-row">' +
      '        <input type="checkbox" id="chk-incluir-cons-auto"' + (project.incluirConsideracoesAuto !== false ? ' checked' : '') + '>' +
      '        <span>Incluir premissas automáticas no Relatório</span>' +
      '      </label>' +
      '    </div>' +
      '    <div class="card-body stack-sm">' +
      (project.incluirConsideracoesAuto !== false
        ? '<div class="report-considerations-box" style="font-size:12px;">' + Utils.escapeHtml(autoConsiderations.join('\n')) + '</div>'
        : '<div class="text-xs text-muted">Premissas automáticas ocultadas do relatório (apenas o texto livre abaixo será exibido).</div>') +
      '      <div class="field">' +
      '        <label for="txt-consideracoes">Observações Editáveis &amp; Registro de Alterações de Revisão</label>' +
      '        <textarea id="txt-consideracoes" class="textarea" rows="10" placeholder="Digite observações manuais ou clique em Inserir Alterações nas Considerações acima...">' + Utils.escapeHtml(project.consideracoesTexto || '') + '</textarea>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '</div>';

    var btnSnap = container.querySelector('#btn-rev-snapshot');
    if (btnSnap) {
      btnSnap.addEventListener('click', function () {
        if (root.VRFApp.promptNewRevision) {
          root.VRFApp.promptNewRevision();
        }
      });
    }

    var inpExt = container.querySelector('#inp-compare-json');
    if (inpExt) {
      inpExt.addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (ev) {
          try {
            var parsed = JSON.parse(ev.target.result);
            if (!parsed || !parsed.obra) throw new Error('JSON inválido.');
            Store.setUI({ externalCompareProject: parsed });
            root.VRFApp.toast('Comparando com arquivo externo: ' + file.name, 'success');
          } catch (err) {
            root.VRFApp.toast('Erro ao ler JSON externo: ' + err.message, 'danger');
          }
        };
        reader.readAsText(file);
      });
    }

    var btnClearExt = container.querySelector('#btn-clear-external-cmp');
    if (btnClearExt) {
      btnClearExt.addEventListener('click', function () {
        Store.setUI({ externalCompareProject: null });
      });
    }

    var selCmp = container.querySelector('#sel-compare-rev');
    if (selCmp) {
      selCmp.addEventListener('change', function (e) {
        Store.setUI({ compareRevId: e.target.value, externalCompareProject: null });
      });
    }

    container.querySelectorAll('tr[data-rev-id]').forEach(function (row) {
      var revId = row.getAttribute('data-rev-id');
      row.querySelector('.rev-compare-btn').addEventListener('click', function () {
        Store.setUI({ compareRevId: revId, externalCompareProject: null });
      });
      row.querySelector('.rev-restore-btn').addEventListener('click', function () {
        if (confirm('Deseja carregar esta revisão como projeto ativo? Alterações não salvas da revisão atual serão substituídas.')) {
          Store.loadRevision(revId);
          root.VRFApp.toast('Revisão restaurada como projeto ativo.', 'success');
        }
      });
      row.querySelector('.rev-del-btn').addEventListener('click', function () {
        if (confirm('Excluir este snapshot do histórico?')) {
          Store.deleteRevision(revId);
          root.VRFApp.toast('Snapshot removido.', 'info');
        }
      });
    });

    var btnInsertDiff = container.querySelector('#btn-insert-diff-considerations');
    if (btnInsertDiff && diffResult) {
      btnInsertDiff.addEventListener('click', function () {
        var block = Diff.formatDiffAsConsiderationText(diffResult);
        Store.updateProject(function (p) {
          var existing = (p.consideracoesTexto || '').trim();
          p.consideracoesTexto = existing ? existing + '\n\n' + block : block;
        });
        root.VRFApp.toast('Alterações inseridas nas Considerações de Levantamento.', 'success');
      });
    }

    var chkAuto = container.querySelector('#chk-incluir-cons-auto');
    if (chkAuto) {
      chkAuto.addEventListener('change', function (e) {
        Store.updateProject(function (p) { p.incluirConsideracoesAuto = e.target.checked; });
      });
    }

    var txtCons = container.querySelector('#txt-consideracoes');
    if (txtCons) {
      txtCons.addEventListener('input', function (e) {
        Store.updateProject(function (p) {
          p.consideracoesTexto = e.target.value;
        }, { silentRender: true });
      });
    }
  }

  root.VRFApp.Views.revisoes = { render: render };
})(window);

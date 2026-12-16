(function (root) {
  'use strict';

  var VRFApp = (root.VRFApp = root.VRFApp || {});

  function toast(message, type) {
    var container = document.getElementById('toast-container');
    if (!container) return;
    var el = document.createElement('div');
    el.className = 'toast toast-' + (type || 'info');
    el.innerHTML = '<span>' + VRFApp.Utils.escapeHtml(message) + '</span>';
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3400);
  }

  function openModal(title, bodyHtml, footerHtml) {
    var backdrop = document.getElementById('app-modal');
    if (!backdrop) return;
    document.getElementById('app-modal-title').textContent = title || '';
    document.getElementById('app-modal-body').innerHTML = bodyHtml || '';
    document.getElementById('app-modal-footer').innerHTML =
      footerHtml || '<button type="button" class="btn btn-sm" id="modal-close-default">Fechar</button>';
    backdrop.classList.add('open');
    var defaultClose = document.getElementById('modal-close-default');
    if (defaultClose) {
      defaultClose.addEventListener('click', closeModal);
    }
  }

  function closeModal() {
    var backdrop = document.getElementById('app-modal');
    if (backdrop) backdrop.classList.remove('open');
  }

  function promptNewRevision() {
    var Store = VRFApp.Store;
    var Utils = VRFApp.Utils;
    var state = Store.getState();
    var currRev = state.project.obra.revisao || 'Rev00';
    var suggestedNext = Store.incrementRevisionCode(currRev);

    var bodyHtml =
      '<form id="form-new-rev" class="stack-sm">' +
      '  <p class="text-sm">Será salvo um snapshot completo da revisão atual (<strong>' + Utils.escapeHtml(currRev) + '</strong>) no histórico antes de avançar para a nova revisão.</p>' +
      '  <div class="field">' +
      '    <label for="rev-next-code">Código da Nova Revisão</label>' +
      '    <input id="rev-next-code" type="text" class="input mono" value="' + Utils.escapeHtml(suggestedNext) + '" required>' +
      '  </div>' +
      '  <div class="field">' +
      '    <label for="rev-note">Descrição / Motivo da Revisão</label>' +
      '    <input id="rev-note" type="text" class="input" placeholder="Ex.: Ajuste de projeto após compatibilização com arquitetura" required>' +
      '  </div>' +
      '</form>';

    var footerHtml =
      '<button type="button" class="btn btn-sm" id="btn-rev-cancel">Cancelar</button>' +
      '<button type="button" class="btn btn-primary btn-sm" id="btn-rev-confirm">Salvar Snapshot &amp; Avançar</button>';

    openModal('Nova Revisão do Levantamento', bodyHtml, footerHtml);

    document.getElementById('btn-rev-cancel').addEventListener('click', closeModal);
    document.getElementById('btn-rev-confirm').addEventListener('click', function () {
      var nextCode = document.getElementById('rev-next-code').value.trim();
      var note = document.getElementById('rev-note').value.trim();
      var entry = Store.createNewRevision(note || 'Snapshot salvo', nextCode);
      closeModal();
      toast('Snapshot ' + entry.revisao + ' salvo! Projeto avançado para ' + Store.getState().project.obra.revisao + '.', 'success');
    });
  }

  function updateHeaderAndKpis(state, calc) {
    var Utils = VRFApp.Utils;
    var pillText = document.getElementById('topbar-nome-padrao');
    if (pillText) {
      pillText.textContent = calc.identificacao.nomePadrao;
    }

    var kpis = [
      {
        label: 'Tubulação Final',
        value: Utils.fmtNum(calc.tubulacoes.totais.geralFinalM, 0) + ' m',
        sub: 'Medido: ' + Utils.fmtNum(calc.tubulacoes.totais.geralMedidoM, 1) + ' m (+' + calc.parametros.folgaPercentual + '%)'
      },
      {
        label: 'Flexível / Rígida',
        value: Utils.fmtNum(calc.tubulacoes.totais.flexivelFinalM, 0) + ' / ' + Utils.fmtNum(calc.tubulacoes.totais.rigidaFinalM, 0) + ' m',
        sub: 'Luvas > 3/4": ' + Utils.fmtInt(calc.tubulacoes.totais.totalLuvas) + ' un'
      },
      {
        label: 'Curvas (Rígida)',
        value: Utils.fmtInt(calc.curvas.totais.totalGeral) + ' un',
        sub: '90°: ' + Utils.fmtInt(calc.curvas.totais.total90) + ' | 45°: ' + Utils.fmtInt(calc.curvas.totais.total45)
      },
      {
        label: 'Válvulas GBC',
        value: Utils.fmtInt(calc.valvulasGBC.totalGeral) + ' un',
        sub: 'Líq. + Suc. flexíveis'
      },
      {
        label: 'Branchs',
        value: Utils.fmtInt(calc.branchs.totalGeral) + ' un',
        sub: 'Evap: ' + Utils.fmtInt(calc.equipamentos.totalEvaporadoras) + ' | Cond: ' + Utils.fmtInt(calc.equipamentos.totalCondensadoras)
      },
      {
        label: 'Acessórios',
        value: Utils.fmtInt(calc.acessorios.soldaFoscopper.total) + ' soldas',
        sub: 'Calços: ' + Utils.fmtInt(calc.acessorios.calcosNeoprene.total) + ' | Sifões: ' + Utils.fmtInt(calc.acessorios.sifoesDuplos.total)
      },
      {
        label: 'Gás R-410A (' + (calc.gases.cenarioSelecionadoKey === 'com_10' ? '+' + calc.gases.percentualEventualidade + '%' : 'Base') + ')',
        value: Utils.fmtNum(calc.gases.cenarioAtivo.r410a, 1) + ' kg',
        sub: 'R141B: ' + Utils.fmtNum(calc.gases.cenarioAtivo.r141b, 1) + ' | N2: ' + Utils.fmtNum(calc.gases.cenarioAtivo.nitrogenio, 1) + ' kg'
      }
    ];

    var strip = document.getElementById('kpi-strip-inner');
    if (strip) {
      strip.innerHTML = kpis
        .map(function (k) {
          return (
            '<div class="kpi-item">' +
            '  <span class="kpi-label">' + Utils.escapeHtml(k.label) + '</span>' +
            '  <span class="kpi-value">' + Utils.escapeHtml(k.value) + '</span>' +
            '  <span class="kpi-sub">' + Utils.escapeHtml(k.sub) + '</span>' +
            '</div>'
          );
        })
        .join('');
    }
  }

  function renderActiveView(state, calc) {
    var activeTab = state.activeTab || 'obra';
    document.querySelectorAll('.nav-tab').forEach(function (btn) {
      var tab = btn.getAttribute('data-tab');
      var isAct = tab === activeTab;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });

    document.querySelectorAll('.view-panel').forEach(function (panel) {
      var id = panel.id.replace('view-', '');
      var isAct = id === activeTab;
      panel.classList.toggle('active', isAct);
      if (isAct && VRFApp.Views[id] && typeof VRFApp.Views[id].render === 'function') {
        VRFApp.Views[id].render(panel, state, calc);
      }
    });
  }

  function initApp() {
    var Store = VRFApp.Store;
    var Exporter = VRFApp.Exporter;

    VRFApp.toast = toast;
    VRFApp.openModal = openModal;
    VRFApp.closeModal = closeModal;
    VRFApp.promptNewRevision = promptNewRevision;

    var state = Store.init();

    Store.subscribe(function (st, calc, mode) {
      updateHeaderAndKpis(st, calc);
      if (mode !== 'light') {
        renderActiveView(st, calc);
      }
    });

    // Topbar actions
    var pill = document.getElementById('btn-copy-topbar-name');
    if (pill) {
      pill.addEventListener('click', function () {
        var name = VRFApp.Engine.buildProjectName(Store.getState().project.obra);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(name);
        }
        toast('Nomenclatura copiada: ' + name, 'success');
      });
    }

    document.querySelectorAll('.nav-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Store.setUI({ activeTab: btn.getAttribute('data-tab') });
      });
    });

    document.getElementById('btn-top-sample').addEventListener('click', function () {
      if (confirm('Carregar o projeto demonstrativo (Edifício Horizonte Corporate)? Alterações atuais serão substituídas.')) {
        Store.loadSample();
        toast('Projeto exemplo carregado.', 'success');
      }
    });

    document.getElementById('btn-top-test01').addEventListener('click', function () {
      if (confirm('Carregar o caso real Teste 01 (Residência Sra. Michelle e Sr. Geraldo — Midea V8)? Alterações atuais serão substituídas.')) {
        Store.loadRealTest01();
        toast('Caso real Teste 01 carregado com sucesso.', 'success');
      }
    });

    document.getElementById('btn-top-new').addEventListener('click', function () {
      if (confirm('Iniciar um novo levantamento em branco? Certifique-se de ter salvado o projeto atual em JSON.')) {
        Store.resetToBlank();
        Store.setUI({ activeTab: 'obra' });
        toast('Novo projeto em branco iniciado.', 'info');
      }
    });

    document.getElementById('inp-top-open-json').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          Store.importProjectJson(ev.target.result);
          toast('Projeto carregado: ' + file.name, 'success');
        } catch (err) {
          toast('Erro ao abrir JSON: ' + err.message, 'danger');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btn-top-save-json').addEventListener('click', function () {
      var fname = Exporter.exportProjectJson(Store.getState().project);
      toast('Projeto exportado: ' + fname, 'success');
    });

    document.getElementById('btn-top-new-rev').addEventListener('click', promptNewRevision);

    document.getElementById('btn-top-print').addEventListener('click', function () {
      var st = Store.getState();
      var calc = Store.getCalc();
      var repPanel = document.getElementById('view-relatorio');
      if (repPanel && VRFApp.Views.relatorio) {
        VRFApp.Views.relatorio.render(repPanel, st, calc);
      }
      window.print();
    });

    document.getElementById('app-modal-close').addEventListener('click', closeModal);
    document.getElementById('app-modal').addEventListener('click', function (e) {
      if (e.target.id === 'app-modal') closeModal();
    });

    // Initial render
    var initialCalc = Store.getCalc();
    updateHeaderAndKpis(state, initialCalc);
    renderActiveView(state, initialCalc);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})(window);

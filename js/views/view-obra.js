(function (root) {
  'use strict';

  root.VRFApp = root.VRFApp || {};
  root.VRFApp.Views = root.VRFApp.Views || {};

  function getAmbienteLabel(amb) {
    if (amb === 'areaExposta') return 'Área Exposta / Cobertura';
    if (amb === 'umidade') return 'Alta Umidade / Casa de Máquinas';
    return 'Entreforro (Forro Seco)';
  }

  function render(container, state, calc) {
    var Utils = root.VRFApp.Utils;
    var Catalog = root.VRFApp.Catalog;
    var Store = root.VRFApp.Store;
    var project = state.project;
    var catalog = state.catalog;
    var obra = project.obra;
    var params = project.parametros;

    var isoSpec = Catalog.findIsolamentoPadrao(catalog, obra.isolamento.padrao);
    var isoCompatOk =
      !isoSpec ||
      !Array.isArray(isoSpec.ambientesRecomendados) ||
      isoSpec.ambientesRecomendados.indexOf(obra.isolamento.ambiente) !== -1;

    var marcasOptions = (catalog.marcas || [])
      .map(function (m) {
        var sel = m.id === obra.marca || m.nome === obra.marca ? ' selected' : '';
        return '<option value="' + Utils.escapeHtml(m.id) + '"' + sel + '>' + Utils.escapeHtml(m.nome + (m.linha ? ' — ' + m.linha : '')) + '</option>';
      })
      .join('');

    var isoOptions = (catalog.isolamentos || [])
      .map(function (iso) {
        var sel = iso.codigo === obra.isolamento.padrao ? ' selected' : '';
        return '<option value="' + Utils.escapeHtml(iso.codigo) + '"' + sel + '>' + Utils.escapeHtml(iso.codigo + ' (' + iso.espessuraMm + ' mm)') + '</option>';
      })
      .join('');

    var fragRows = project.fragmentos
      .map(function (frag, idx) {
        var fragSummary = calc.porFragmento[idx] || {};
        var fragIsoOpts = (catalog.isolamentos || [])
          .map(function (iso) {
            var sel = iso.codigo === frag.isolamentoPadrao ? ' selected' : '';
            return '<option value="' + Utils.escapeHtml(iso.codigo) + '"' + sel + '>' + Utils.escapeHtml(iso.codigo) + '</option>';
          })
          .join('');
        return (
          '<tr data-frag-id="' + Utils.escapeHtml(frag.id) + '">' +
          '<td><input type="text" class="input input-sm frag-name-input" value="' + Utils.escapeHtml(frag.nome) + '" placeholder="Nome do pavimento ou subsistema"></td>' +
          '<td>' +
          '<select class="select select-sm frag-iso-select">' +
          fragIsoOpts +
          '</select>' +
          '</td>' +
          '<td>' +
          '<select class="select select-sm frag-amb-select">' +
          '<option value="forro"' + (frag.ambientePadrao === 'forro' ? ' selected' : '') + '>Forro</option>' +
          '<option value="areaExposta"' + (frag.ambientePadrao === 'areaExposta' ? ' selected' : '') + '>Área Exposta</option>' +
          '<option value="umidade"' + (frag.ambientePadrao === 'umidade' ? ' selected' : '') + '>Umidade</option>' +
          '</select>' +
          '</td>' +
          '<td class="num">' + Utils.fmtNum((fragSummary.metrosFlexivelMedido || 0) + (fragSummary.metrosRigidaMedido || 0), 1) + ' m</td>' +
          '<td class="num">' + Utils.fmtInt(fragSummary.evaporadoras || 0) + ' / ' + Utils.fmtInt(fragSummary.condensadoras || 0) + '</td>' +
          '<td class="num">' + Utils.fmtInt(fragSummary.branchs || 0) + '</td>' +
          '<td class="center">' +
          '<div class="btn-group">' +
          '<button type="button" class="btn btn-xs btn-primary frag-open-btn" title="Abrir este pavimento no Levantamento">Abrir</button>' +
          '<button type="button" class="btn btn-xs frag-dup-btn" title="Duplicar pavimento/subsistema">Duplicar</button>' +
          '<button type="button" class="btn btn-xs btn-danger-ghost frag-del-btn"' + (project.fragmentos.length <= 1 ? ' disabled' : '') + ' title="Excluir">Excluir</button>' +
          '</div>' +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    container.innerHTML =
      '<div class="stack-md">' +
      '  <div class="grid-2">' +
      '    <section class="card">' +
      '      <div class="card-header">' +
      '        <div class="card-title-group">' +
      '          <h2>1. Identificação &amp; Nomenclatura da Obra</h2>' +
      '          <p>Padrão automático: <code>Lev - VRF - (Nome da Obra) - (Revisão)</code></p>' +
      '        </div>' +
      '      </div>' +
      '      <div class="card-body stack-sm">' +
      '        <div class="alert alert-info">' +
      '          <div>' +
      '            <div class="text-xs text-muted">Identificação gerada automaticamente</div>' +
      '            <strong id="obra-nome-padrao-preview" class="mono" style="font-size:14px;">' + Utils.escapeHtml(calc.identificacao.nomePadrao) + '</strong>' +
      '          </div>' +
      '          <button type="button" class="btn btn-xs" id="btn-copy-nome-padrao">Copiar</button>' +
      '        </div>' +
      '        <div class="grid-form">' +
      '          <div class="field" style="grid-column: span 2;">' +
      '            <label for="obra-nome">Nome da Obra</label>' +
      '            <input id="obra-nome" type="text" class="input" value="' + Utils.escapeHtml(obra.nome) + '" placeholder="Ex.: Edifício Horizonte Corporate">' +
      '          </div>' +
      '          <div class="field">' +
      '            <label for="obra-revisao">Revisão da Obra</label>' +
      '            <input id="obra-revisao" type="text" class="input mono" value="' + Utils.escapeHtml(obra.revisao) + '" placeholder="Rev00">' +
      '          </div>' +
      '          <div class="field">' +
      '            <label for="obra-orcamento">Nº do Orçamento</label>' +
      '            <input id="obra-orcamento" type="text" class="input mono" value="' + Utils.escapeHtml(obra.numeroOrcamento) + '" placeholder="ORC-2026-0001">' +
      '          </div>' +
      '          <div class="field">' +
      '            <label for="obra-orcamentista">Orçamentista</label>' +
      '            <input id="obra-orcamentista" type="text" class="input" value="' + Utils.escapeHtml(obra.orcamentista) + '" placeholder="Nome do orçamentista">' +
      '          </div>' +
      '          <div class="field">' +
      '            <label for="obra-data">Data</label>' +
      '            <input id="obra-data" type="date" class="input" value="' + Utils.escapeHtml(obra.data) + '">' +
      '          </div>' +
      '          <div class="field">' +
      '            <label for="obra-marca">Marca / Sistema VRF</label>' +
      '            <select id="obra-marca" class="select">' + marcasOptions + '</select>' +
      '          </div>' +
      '          <div class="field">' +
      '            <label for="obra-sistema-modelo">Linha / Modelo do Sistema</label>' +
      '            <input id="obra-sistema-modelo" type="text" class="input" value="' + Utils.escapeHtml(obra.sistemaModelo) + '" placeholder="Ex.: Multi V 5 / VRV A / Set Free">' +
      '          </div>' +
      '        </div>' +
      '      </div>' +
      '    </section>' +

      '    <section class="card">' +
      '      <div class="card-header">' +
      '        <div class="card-title-group">' +
      '          <h2>2. Isolamento Térmico &amp; Faturamento</h2>' +
      '          <p>Regras de ambiente/umidade, faturamento e gases em composições</p>' +
      '        </div>' +
      '      </div>' +
      '      <div class="card-body stack-sm">' +
      '        <div class="grid-form">' +
      '          <div class="field">' +
      '            <label for="obra-iso-padrao">Tipo / Padrão de Isolamento</label>' +
      '            <select id="obra-iso-padrao" class="select">' + isoOptions + '</select>' +
      '          </div>' +
      '          <div class="field">' +
      '            <label for="obra-iso-ambiente">Condição Predominante</label>' +
      '            <select id="obra-iso-ambiente" class="select">' +
      '              <option value="forro"' + (obra.isolamento.ambiente === 'forro' ? ' selected' : '') + '>Entreforro (Forro Seco)</option>' +
      '              <option value="areaExposta"' + (obra.isolamento.ambiente === 'areaExposta' ? ' selected' : '') + '>Área Exposta / Cobertura</option>' +
      '              <option value="umidade"' + (obra.isolamento.ambiente === 'umidade' ? ' selected' : '') + '>Alta Umidade / Casa de Máquinas</option>' +
      '            </select>' +
      '          </div>' +
      '        </div>' +
      '        <div id="obra-iso-feedback" class="alert ' + (isoCompatOk ? 'alert-success' : 'alert-warning') + '">' +
      '          <div>' +
      '            <strong>' + Utils.escapeHtml(obra.isolamento.padrao) + '</strong> — ' +
                     Utils.escapeHtml(isoSpec ? isoSpec.descricao : 'Padrão personalizado') +
                     (!isoCompatOk ? '<br><span><strong>Atenção:</strong> Espessura/tipo fora da recomendação típica para "' + getAmbienteLabel(obra.isolamento.ambiente) + '".</span>' : '') +
      '          </div>' +
      '        </div>' +
      '        <div class="divider"></div>' +
      '        <div class="grid-form">' +
      '          <div class="field">' +
      '            <label>Modalidade de Faturamento</label>' +
      '            <div class="segmented" id="obra-faturamento-seg">' +
      '              <button type="button" data-val="direto" class="' + (obra.faturamento.modalidade !== 'refaturado' ? 'active' : '') + '">Faturado Direto</button>' +
      '              <button type="button" data-val="refaturado" class="' + (obra.faturamento.modalidade === 'refaturado' ? 'active' : '') + '">Refaturado</button>' +
      '            </div>' +
      '          </div>' +
      '          <div class="field" style="justify-content:center;">' +
      '            <label>Composições de Fechamento</label>' +
      '            <label class="checkbox-row">' +
      '              <input type="checkbox" id="obra-gases-fechamento"' + (obra.faturamento.gasesInclusosFechamento ? ' checked' : '') + '>' +
      '              <span>Gases inclusos nas composições de fechamento</span>' +
      '            </label>' +
      '          </div>' +
      '        </div>' +
      '      </div>' +
      '    </section>' +
      '  </div>' +

      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group">' +
      '        <h2>3. Parâmetros de Cálculo Frigorígeno VRF</h2>' +
      '        <p>Regras automáticas aplicadas no levantamento (padrões do departamento orçamentário)</p>' +
      '      </div>' +
      '      <button type="button" class="btn btn-sm" id="btn-reset-params">Restaurar Padrões VRF</button>' +
      '    </div>' +
      '    <div class="card-body">' +
      '      <div class="grid-form-compact">' +
      '        <div class="field">' +
      '          <label for="param-folga">Folga Tubulação (%)</label>' +
      '          <input id="param-folga" type="number" step="0.5" min="0" class="input input-sm input-num" value="' + params.folgaPercentual + '">' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="param-multiplo">Arredondamento Teto (m)</label>' +
      '          <input id="param-multiplo" type="number" step="1" min="1" class="input input-sm input-num" value="' + params.multiploArredondamentoM + '">' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="param-luva-passo">Luva Rígida (&gt; 3/4") a cada (m)</label>' +
      '          <input id="param-luva-passo" type="number" step="1" min="1" class="input input-sm input-num" value="' + params.espacamentoLuvaM + '">' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="param-fator-curva">Fator Curva Branch→Branch</label>' +
      '          <input id="param-fator-curva" type="number" step="0.5" min="0" class="input input-sm input-num" value="' + params.fatorCurvaBranchBranch + '">' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="param-solda-evap">Solda Foscopper / Evap.</label>' +
      '          <input id="param-solda-evap" type="number" step="1" min="0" class="input input-sm input-num" value="' + params.soldaPorEvaporadora + '">' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="param-solda-cond">Solda Foscopper / Cond.</label>' +
      '          <input id="param-solda-cond" type="number" step="1" min="0" class="input input-sm input-num" value="' + params.soldaPorCondensadora + '">' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="param-calcos">Calços Neoprene / Cond.</label>' +
      '          <input id="param-calcos" type="number" step="1" min="0" class="input input-sm input-num" value="' + params.calcosPorCondensadora + '">' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="param-sifao-min">Sifão Duplo se Desnível &gt; (m)</label>' +
      '          <input id="param-sifao-min" type="number" step="0.5" min="0" class="input input-sm input-num" value="' + params.alturaMinSifaoDuploM + '">' +
      '        </div>' +
      '        <div class="field">' +
      '          <label for="param-sifao-passo">Sifão Duplo a cada (m)</label>' +
      '          <input id="param-sifao-passo" type="number" step="0.5" min="0.5" class="input input-sm input-num" value="' + params.passoSifaoDuploM + '">' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +

      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div class="card-title-group">' +
      '        <h2>4. Fragmentação por Pavimento ou Subsistema</h2>' +
      '        <p>Organize levantamentos extensos por pavimento, torre ou sistema e consolide no resumo geral</p>' +
      '      </div>' +
      '      <button type="button" class="btn btn-primary btn-sm" id="btn-add-fragmento">+ Novo Pavimento / Subsistema</button>' +
      '    </div>' +
      '    <div class="card-body">' +
      '      <div class="table-wrap">' +
      '        <table class="data-table">' +
      '          <thead>' +
      '            <tr>' +
      '              <th>Pavimento / Subsistema</th>' +
      '              <th>Isolamento Padrão</th>' +
      '              <th>Ambiente Padrão</th>' +
      '              <th class="num">Tubulação Medida</th>' +
      '              <th class="num">Evap / Cond</th>' +
      '              <th class="num">Branchs</th>' +
      '              <th class="center">Ações</th>' +
      '            </tr>' +
      '          </thead>' +
      '          <tbody>' + fragRows + '</tbody>' +
      '        </table>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '</div>';

    // Bind lightweight text/number handlers so focus is preserved
    function bindSilent(id, handler) {
      var el = container.querySelector('#' + id);
      if (!el) return;
      el.addEventListener('input', function (e) {
        Store.updateProject(function (proj) {
          handler(proj, e.target.value, e.target);
        }, { silentRender: true });
        var preview = container.querySelector('#obra-nome-padrao-preview');
        if (preview) {
          preview.textContent = root.VRFApp.Engine.buildProjectName(Store.getState().project.obra);
        }
      });
    }

    bindSilent('obra-nome', function (p, v) { p.obra.nome = v; });
    bindSilent('obra-revisao', function (p, v) { p.obra.revisao = v; });
    bindSilent('obra-orcamento', function (p, v) { p.obra.numeroOrcamento = v; });
    bindSilent('obra-orcamentista', function (p, v) { p.obra.orcamentista = v; });
    bindSilent('obra-sistema-modelo', function (p, v) { p.obra.sistemaModelo = v; });

    var elData = container.querySelector('#obra-data');
    if (elData) {
      elData.addEventListener('change', function (e) {
        Store.updateProject(function (p) { p.obra.data = e.target.value; });
      });
    }

    var elMarca = container.querySelector('#obra-marca');
    if (elMarca) {
      elMarca.addEventListener('change', function (e) {
        Store.updateProject(function (p) { p.obra.marca = e.target.value; });
      });
    }

    var elIsoPad = container.querySelector('#obra-iso-padrao');
    if (elIsoPad) {
      elIsoPad.addEventListener('change', function (e) {
        Store.updateProject(function (p) { p.obra.isolamento.padrao = e.target.value; });
      });
    }

    var elIsoAmb = container.querySelector('#obra-iso-ambiente');
    if (elIsoAmb) {
      elIsoAmb.addEventListener('change', function (e) {
        Store.updateProject(function (p) { p.obra.isolamento.ambiente = e.target.value; });
      });
    }

    var segFat = container.querySelector('#obra-faturamento-seg');
    if (segFat) {
      segFat.querySelectorAll('button').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var val = btn.getAttribute('data-val');
          Store.updateProject(function (p) { p.obra.faturamento.modalidade = val; });
        });
      });
    }

    var chkGases = container.querySelector('#obra-gases-fechamento');
    if (chkGases) {
      chkGases.addEventListener('change', function (e) {
        Store.updateProject(function (p) { p.obra.faturamento.gasesInclusosFechamento = e.target.checked; });
      });
    }

    var btnCopy = container.querySelector('#btn-copy-nome-padrao');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        var txt = root.VRFApp.Engine.buildProjectName(Store.getState().project.obra);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt);
        }
        root.VRFApp.toast('Nomenclatura copiada: ' + txt, 'success');
      });
    }

    // Parameters binding (silent on input, full on change)
    var paramBindings = [
      ['param-folga', 'folgaPercentual'],
      ['param-multiplo', 'multiploArredondamentoM'],
      ['param-luva-passo', 'espacamentoLuvaM'],
      ['param-fator-curva', 'fatorCurvaBranchBranch'],
      ['param-solda-evap', 'soldaPorEvaporadora'],
      ['param-solda-cond', 'soldaPorCondensadora'],
      ['param-calcos', 'calcosPorCondensadora'],
      ['param-sifao-min', 'alturaMinSifaoDuploM'],
      ['param-sifao-passo', 'passoSifaoDuploM']
    ];
    paramBindings.forEach(function (pair) {
      var input = container.querySelector('#' + pair[0]);
      if (!input) return;
      input.addEventListener('change', function (e) {
        var val = Math.max(0, Utils.toNumber(e.target.value, 0));
        Store.updateProject(function (p) {
          p.parametros[pair[1]] = val;
        });
      });
    });

    var btnResetParams = container.querySelector('#btn-reset-params');
    if (btnResetParams) {
      btnResetParams.addEventListener('click', function () {
        Store.updateProject(function (p) {
          p.parametros = root.VRFApp.Engine.getDefaultParameters();
        });
        root.VRFApp.toast('Parâmetros de cálculo restaurados para o padrão VRF.', 'success');
      });
    }

    // Fragment table actions
    var btnAddFrag = container.querySelector('#btn-add-fragmento');
    if (btnAddFrag) {
      btnAddFrag.addEventListener('click', function () {
        Store.updateProject(function (p) {
          var nextIdx = p.fragmentos.length + 1;
          var newFrag = {
            id: Utils.uid('frag'),
            nome: nextIdx + 'º Pavimento / Subsistema',
            ambientePadrao: p.obra.isolamento.ambiente || 'forro',
            isolamentoPadrao: p.obra.isolamento.padrao || 'C1 - 13MM',
            trechos: [],
            evaporadoras: [],
            condensadoras: [],
            branchs: [],
            prumadas: []
          };
          p.fragmentos.push(newFrag);
        });
        root.VRFApp.toast('Pavimento / Subsistema adicionado.', 'success');
      });
    }

    container.querySelectorAll('tr[data-frag-id]').forEach(function (tr) {
      var fid = tr.getAttribute('data-frag-id');
      var nameInput = tr.querySelector('.frag-name-input');
      var isoSelect = tr.querySelector('.frag-iso-select');
      var ambSelect = tr.querySelector('.frag-amb-select');
      var openBtn = tr.querySelector('.frag-open-btn');
      var dupBtn = tr.querySelector('.frag-dup-btn');
      var delBtn = tr.querySelector('.frag-del-btn');

      if (nameInput) {
        nameInput.addEventListener('input', function (e) {
          Store.updateProject(function (p) {
            var f = p.fragmentos.find(function (x) { return x.id === fid; });
            if (f) f.nome = e.target.value;
          }, { silentRender: true });
        });
      }
      if (isoSelect) {
        isoSelect.addEventListener('change', function (e) {
          Store.updateProject(function (p) {
            var f = p.fragmentos.find(function (x) { return x.id === fid; });
            if (f) f.isolamentoPadrao = e.target.value;
          });
        });
      }
      if (ambSelect) {
        ambSelect.addEventListener('change', function (e) {
          Store.updateProject(function (p) {
            var f = p.fragmentos.find(function (x) { return x.id === fid; });
            if (f) f.ambientePadrao = e.target.value;
          });
        });
      }
      if (openBtn) {
        openBtn.addEventListener('click', function () {
          Store.setUI({ activeTab: 'levantamento', activeFragmentId: fid });
        });
      }
      if (dupBtn) {
        dupBtn.addEventListener('click', function () {
          Store.updateProject(function (p) {
            var orig = p.fragmentos.find(function (x) { return x.id === fid; });
            if (!orig) return;
            var clone = Utils.deepClone(orig);
            clone.id = Utils.uid('frag');
            clone.nome = orig.nome + ' (Cópia)';
            ['trechos', 'evaporadoras', 'condensadoras', 'branchs', 'prumadas'].forEach(function (arrKey) {
              clone[arrKey] = (clone[arrKey] || []).map(function (item) {
                item.id = Utils.uid(arrKey.slice(0, 2));
                return item;
              });
            });
            p.fragmentos.push(clone);
          });
          root.VRFApp.toast('Pavimento/Subsistema duplicado.', 'success');
        });
      }
      if (delBtn) {
        delBtn.addEventListener('click', function () {
          Store.updateProject(function (p) {
            if (p.fragmentos.length <= 1) return;
            p.fragmentos = p.fragmentos.filter(function (x) { return x.id !== fid; });
          });
          if (Store.getState().activeFragmentId === fid) {
            Store.setUI({ activeFragmentId: 'all' });
          }
          root.VRFApp.toast('Pavimento/Subsistema removido.', 'info');
        });
      }
    });
  }

  root.VRFApp.Views.obra = { render: render };
})(window);

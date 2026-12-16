(function (root, factory) {
  var Utils =
    typeof module === 'object' && module.exports
      ? require('./utils.js')
      : root.VRFApp && root.VRFApp.Utils;
  var Catalog =
    typeof module === 'object' && module.exports
      ? require('./catalog.js')
      : root.VRFApp && root.VRFApp.Catalog;
  var Engine =
    typeof module === 'object' && module.exports
      ? require('./engine.js')
      : root.VRFApp && root.VRFApp.Engine;
  var SampleData =
    typeof module === 'object' && module.exports
      ? require('./sample-data.js')
      : root.VRFApp && root.VRFApp.SampleData;
  var mod = factory(Utils, Catalog, Engine, SampleData);
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
  root.VRFApp = root.VRFApp || {};
  root.VRFApp.Store = mod;
})(typeof window !== 'undefined' ? window : globalThis, function (Utils, Catalog, Engine, SampleData) {
  'use strict';

  var STORAGE_PROJECT_KEY = 'lev_vrf_project_v1';
  var STORAGE_CATALOG_KEY = 'lev_vrf_catalog_v1';

  var state = {
    project: null,
    catalog: null,
    activeTab: 'obra',
    activeLevantamentoSubtab: 'tubulacoes',
    activeBaseSubtab: 'bitolas',
    activeFragmentId: 'all', // 'all' ou fragment.id
    compareRevId: '',
    externalCompareProject: null,
    lastDiff: null
  };

  var listeners = [];
  var storageWarningShown = false;

  function hasStorage() {
    try {
      return typeof localStorage !== 'undefined' && localStorage !== null;
    } catch (e) {
      return false;
    }
  }

  function saveToStorage() {
    if (!hasStorage()) return true;
    try {
      localStorage.setItem(STORAGE_PROJECT_KEY, JSON.stringify(state.project));
      localStorage.setItem(STORAGE_CATALOG_KEY, JSON.stringify(state.catalog));
      storageWarningShown = false;
      return true;
    } catch (err) {
      if (!storageWarningShown && typeof window !== 'undefined' && window.VRFApp && window.VRFApp.toast) {
        storageWarningShown = true;
        window.VRFApp.toast(
          'Espaço local insuficiente (ex.: croquis muito grandes). Exporte o projeto em JSON para garantir backup.',
          'warning'
        );
      }
      return false;
    }
  }

  function normalizeProject(raw) {
    var blank = SampleData.createBlankProject();
    if (!raw || typeof raw !== 'object') return blank;
    var p = Utils.deepClone(raw);
    p.obra = Object.assign({}, blank.obra, p.obra || {});
    p.obra.isolamento = Object.assign({}, blank.obra.isolamento, p.obra.isolamento || {});
    p.obra.faturamento = Object.assign({}, blank.obra.faturamento, p.obra.faturamento || {});
    p.parametros = Engine.mergeParameters(p.parametros);
    p.gases = Object.assign({}, blank.gases, p.gases || {});
    p.acessorios = Object.assign({}, blank.acessorios, p.acessorios || {});
    if (!Array.isArray(p.fragmentos) || p.fragmentos.length === 0) {
      p.fragmentos = blank.fragmentos;
    } else {
      p.fragmentos = p.fragmentos.map(function (f) {
        return {
          id: f.id || Utils.uid('frag'),
          nome: f.nome || 'Pavimento / Subsistema',
          ambientePadrao: f.ambientePadrao || p.obra.isolamento.ambiente || 'forro',
          isolamentoPadrao: f.isolamentoPadrao || p.obra.isolamento.padrao || 'C1 - 13MM',
          trechos: Array.isArray(f.trechos) ? f.trechos : [],
          evaporadoras: Array.isArray(f.evaporadoras) ? f.evaporadoras : [],
          condensadoras: Array.isArray(f.condensadoras) ? f.condensadoras : [],
          branchs: Array.isArray(f.branchs) ? f.branchs : [],
          prumadas: Array.isArray(f.prumadas) ? f.prumadas : []
        };
      });
    }
    if (!Array.isArray(p.revisoes)) p.revisoes = [];
    if (p.incluirConsideracoesAuto === undefined) p.incluirConsideracoesAuto = true;
    if (p.consideracoesTexto === undefined) p.consideracoesTexto = '';
    return p;
  }

  function init() {
    var loadedCat = null;
    var loadedProj = null;

    if (hasStorage()) {
      try {
        var catStr = localStorage.getItem(STORAGE_CATALOG_KEY);
        if (catStr) loadedCat = Catalog.validateCatalog(JSON.parse(catStr));
      } catch (e) {
        loadedCat = null;
      }
      try {
        var projStr = localStorage.getItem(STORAGE_PROJECT_KEY);
        if (projStr) loadedProj = normalizeProject(JSON.parse(projStr));
      } catch (e2) {
        loadedProj = null;
      }
    }

    state.catalog = loadedCat || Catalog.getDefaultCatalog();
    state.project = loadedProj || SampleData.createSampleProject();
    state.activeFragmentId =
      state.project.fragmentos.length === 1 ? state.project.fragmentos[0].id : 'all';
    state.compareRevId =
      state.project.revisoes.length > 0
        ? state.project.revisoes[state.project.revisoes.length - 1].id
        : '';

    saveToStorage();
    return state;
  }

  function subscribe(fn) {
    listeners.push(fn);
    return function () {
      listeners = listeners.filter(function (l) { return l !== fn; });
    };
  }

  function notify(mode) {
    var kind = mode || 'full';
    var calc = Engine.calculateProject(state.project, state.catalog);
    listeners.forEach(function (fn) {
      fn(state, calc, kind);
    });
  }

  function getState() {
    return state;
  }

  function getCalc() {
    return Engine.calculateProject(state.project, state.catalog);
  }

  function updateProject(mutator, opts) {
    mutator(state.project);
    saveToStorage();
    var mode = opts && opts.silentRender ? 'light' : 'full';
    notify(mode);
  }

  function updateCatalog(mutator) {
    mutator(state.catalog);
    state.catalog = Catalog.validateCatalog(state.catalog);
    saveToStorage();
    notify('full');
  }

  function setUI(patch) {
    Object.assign(state, patch);
    notify('full');
  }

  function incrementRevisionCode(revStr) {
    var raw = String(revStr || 'Rev00').trim();
    var m = raw.match(/^(.*?)(\d+)$/);
    if (!m) return raw + '_01';
    var prefix = m[1];
    var numStr = m[2];
    var nextNum = parseInt(numStr, 10) + 1;
    var padded = String(nextNum).padStart(numStr.length, '0');
    return prefix + padded;
  }

  function createNewRevision(nota, nextRevCustom) {
    var snapshot = Utils.deepClone(state.project);
    // Avoid nesting recursive revision histories inside snapshots
    snapshot.revisoes = [];
    var revEntry = {
      id: Utils.uid('rev'),
      revisao: state.project.obra.revisao || 'Rev00',
      savedAt: new Date().toISOString(),
      nota: nota || 'Snapshot salvo pelo orçamentista',
      snapshot: snapshot
    };
    state.project.revisoes.push(revEntry);
    var nextRev =
      nextRevCustom && nextRevCustom.trim()
        ? nextRevCustom.trim()
        : incrementRevisionCode(state.project.obra.revisao);
    state.project.obra.revisao = nextRev;
    state.compareRevId = revEntry.id;
    state.externalCompareProject = null;
    saveToStorage();
    notify('full');
    return revEntry;
  }

  function loadRevision(revId) {
    var found = null;
    for (var i = 0; i < state.project.revisoes.length; i++) {
      if (state.project.revisoes[i].id === revId) {
        found = state.project.revisoes[i];
        break;
      }
    }
    if (!found || !found.snapshot) return false;
    var currentHistory = Utils.deepClone(state.project.revisoes);
    var restored = normalizeProject(found.snapshot);
    restored.revisoes = currentHistory;
    state.project = restored;
    state.activeFragmentId =
      restored.fragmentos.length === 1 ? restored.fragmentos[0].id : 'all';
    saveToStorage();
    notify('full');
    return true;
  }

  function deleteRevision(revId) {
    state.project.revisoes = state.project.revisoes.filter(function (r) {
      return r.id !== revId;
    });
    if (state.compareRevId === revId) {
      state.compareRevId =
        state.project.revisoes.length > 0
          ? state.project.revisoes[state.project.revisoes.length - 1].id
          : '';
    }
    saveToStorage();
    notify('full');
  }

  function resetToBlank() {
    state.project = SampleData.createBlankProject();
    state.activeFragmentId = state.project.fragmentos[0].id;
    state.compareRevId = '';
    state.externalCompareProject = null;
    saveToStorage();
    notify('full');
  }

  function loadSample() {
    state.project = SampleData.createSampleProject();
    state.activeFragmentId = 'all';
    state.compareRevId =
      state.project.revisoes.length > 0 ? state.project.revisoes[0].id : '';
    state.externalCompareProject = null;
    saveToStorage();
    notify('full');
  }

  function loadRealTest01() {
    state.project = SampleData.createRealTest01Project();
    state.activeFragmentId = 'all';
    state.compareRevId = '';
    state.externalCompareProject = null;
    saveToStorage();
    notify('full');
  }

  function importProjectJson(jsonStr) {
    var parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object' || !parsed.obra) {
      throw new Error('Arquivo JSON não corresponde a um projeto LevVRF válido.');
    }
    state.project = normalizeProject(parsed);
    state.activeFragmentId =
      state.project.fragmentos.length === 1 ? state.project.fragmentos[0].id : 'all';
    state.compareRevId =
      state.project.revisoes.length > 0
        ? state.project.revisoes[state.project.revisoes.length - 1].id
        : '';
    state.externalCompareProject = null;
    saveToStorage();
    notify('full');
  }

  function resetCatalogDefault() {
    state.catalog = Catalog.getDefaultCatalog();
    saveToStorage();
    notify('full');
  }

  return {
    init: init,
    subscribe: subscribe,
    notify: notify,
    getState: getState,
    getCalc: getCalc,
    updateProject: updateProject,
    updateCatalog: updateCatalog,
    setUI: setUI,
    incrementRevisionCode: incrementRevisionCode,
    createNewRevision: createNewRevision,
    loadRevision: loadRevision,
    deleteRevision: deleteRevision,
    resetToBlank: resetToBlank,
    loadSample: loadSample,
    loadRealTest01: loadRealTest01,
    importProjectJson: importProjectJson,
    resetCatalogDefault: resetCatalogDefault
  };
});

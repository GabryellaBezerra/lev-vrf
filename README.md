# LevVRF — Automação de Levantamento Frigorígeno VRF

Aplicação web local 100% client-side (HTML5, CSS3 e JavaScript puro) para levantamento automatizado de redes frigorígenas VRF (LG, Daikin, Hitachi e outras marcas cadastráveis) voltada para o departamento orçamentário de engenharia mecânica HVAC.

## Como executar localmente
Não requer Node.js, Python ou servidor para uso diário:
1. Abra o arquivo `index.html` diretamente em qualquer navegador moderno (Chrome, Edge, Firefox).
2. Todos os dados são salvos automaticamente no `localStorage` do navegador e podem ser exportados/importados a qualquer momento via **JSON**, **CSV** ou **XLSX (7 abas)**.
3. Para gerar PDF, clique em **Imprimir / PDF** e selecione *Salvar como PDF* no diálogo do navegador.

## Principais regras implementadas
- **Nomenclatura automática:** `Lev - VRF - (Nome da Obra) - (Revisão)`.
- **Fragmentação:** organização por pavimento/subsistema com consolidação geral automática.
- **Redes Flexível vs. Rígida:**
  - Branch → Evaporadora = **Flexível** (sem curvas e sem luvas).
  - Branch → Branch / Principal = **Rígida**.
- **Folga e arredondamento:** `+5%` sobre os totais medidos e teto em múltiplos de `5 m` (configurável).
- **Luvas de cobre:** 1 luva a cada `5 m` exclusivamente em tubulações rígidas `> 3/4"`.
- **Curvas (somente rede rígida):** multiplicador configurável (padrão `×2`) aplicado apenas em curvas **Branch → Branch**; curvas manuais **não** recebem multiplicador.
- **Válvulas GBC:** 2 válvulas por evaporadora/ramal flexível (1 líquido + 1 sucção).
- **Solda Foscopper, Calços Neoprene e Sifões Duplos:** cálculos automáticos pelos fechamentos e prumadas (`> 3 m` com condensadora acima → 1 a cada `3 m`), com suporte a registro sem planta de corte e anexo de croqui.
- **Simulador Comparativo de Gases:** Cenário Base vs. `+10%` (R-410A, R141B = `50%`, Nitrogênio = `100%`) com visualização de `Δ kg` e escolha do cenário ativo para relatório/exportação.
- **Revisões & Considerações:** snapshots, comparação automática entre revisões e inserção direta nas *Considerações de Levantamento*.

## Testes automatizados
```bash
node tests/engine.test.js
```

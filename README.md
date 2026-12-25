# RadixMap

## Objetivo

Mapa interativo de **dermátomos, miótomos e reflexos** para o exame da radiculopatia, com base no ISNCSCI (International Standards for Neurological Classification of Spinal Cord Injury). Clique numa área do corpo, escolha uma raiz (C2 a S4-5) ou busque por sintoma, músculo ou reflexo. A ficha mostra a área sensitiva, o ponto-chave e o músculo-chave do ISNCSCI, os reflexos, os testes provocativos, os diferenciais e as pérolas clínicas.

> **Ferramenta educacional.** Não substitui o exame físico completo, a avaliação clínica nem exames de imagem. Os dermátomos variam entre pessoas e se sobrepõem; use os pontos-chave como referência.

## Demonstração

Acesse a demonstração publicada no GitHub Pages: [https://julianakrmem.github.io/radixmap/](https://julianakrmem.github.io/radixmap/)

## Funcionalidades

- **Explorar:** mapa corporal interativo (vistas anterior e posterior) com as raízes de C2 a S4-5; clique numa área do corpo, use a lista de raízes ou busque por sintoma, músculo ou reflexo (por exemplo, *pé caído*, *tríceps*, *aquileu*).
- **Ficha da raiz:** área sensitiva, ponto-chave e músculo-chave do ISNCSCI, reflexos, testes provocativos, diagnósticos diferenciais e pérolas clínicas.
- **Localizar raiz:** marque os achados do exame (sensibilidade, força e reflexos) e veja quais raízes explicam melhor o conjunto. Sinais de alerta, como alteração em sela, aparecem em destaque.
- **Quiz:** identifique a raiz de uma área destacada no mapa. As alternativas erradas são raízes vizinhas, que é onde o erro acontece na prática.
- **Acessibilidade e atalhos:** navegação por teclado, links diretos para cada raiz e modo de mapa colorido ou com pontos-chave.

## Tecnologias

- **TypeScript** — linguagem do projeto, sem dependências de runtime.
- **Vite** — servidor de desenvolvimento e build estático.
- **SVG** gerado em string para o mapa corporal, sem framework de interface.
- **Node.js** (20 ou superior) e **npm** para desenvolvimento e testes.
- **GitHub Actions** para integração contínua e **GitHub Pages** para a publicação da demonstração.

## Como executar

Requisitos: Node.js 20 ou superior.

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm test           # testes automatizados
npm run check      # typecheck + testes
npm run build      # gera dist/ para publicação estática
```

## Links diretos

- `#/explorar/L5`: ficha de uma raiz
- `#/localizar`: localizador de raiz
- `#/quiz`: quiz

Atalhos: `/` busca, `←` `→` troca de raiz, `Esc` limpa a seleção, `1` a `4` respondem o quiz.

## Estrutura

```
src/
  data/       dados clínicos por raiz (roots.ts) e tipos
  anatomy/    geometria do corpo: polígonos de dermátomos, pontos-chave
  domain/     busca, localizador de raiz, quiz e roteamento (sem DOM, testáveis)
  lib/        utilitários de geometria e texto
  ui/         renderização SVG, painel, estado e persistência
tests/        testes com node:test (dados, geometria, localizador, busca, quiz, render)
docs/         referências bibliográficas
```

## Testes

Os testes cobrem:

- **Dados:** músculo-chave só em C5–T1 e L2–S1, reflexos clássicos, campos preenchidos.
- **Geometria:** cada raiz tem região e ponto-chave; os pontos-chave caem no próprio dermátomo e não ficam sobrepostos.
- **Localizador:** casos clássicos (C6, C7, C8, C5, L4, L5, S1, L3), alerta de cauda equina e aviso de achados incompatíveis.
- **Busca, rotas e quiz:** entradas como `pé caído`, `tríceps`, `s4`; links diretos; distratores próximos.

Execute com `npm test` ou, junto da verificação de tipos, com `npm run check`.

## Decisões de projeto

- **Sem dependências de runtime.** Só TypeScript e Vite no desenvolvimento. O SVG é gerado em string, o que mantém o site leve e fácil de publicar como página estática.
- **Geometria esquemática.** Os polígonos são aproximações baseadas na figura do ISNCSCI, não segmentação anatômica precisa.
- **Dados separados da interface.** Os dados clínicos e as regras de busca, localizador e quiz ficam fora do DOM, o que permite testá-los isoladamente.

## Referências

A lista completa está em [`docs/referencias.md`](docs/referencias.md). As principais são o ISNCSCI (ASIA/ISCoS, revisão 2019) e Hoppenfeld & deBoer, *Orthopaedic Neurology*.

## Limitações

- Ferramenta educacional: não substitui avaliação clínica, exame físico completo nem exames de imagem.
- Os dermátomos variam entre pessoas e se sobrepõem; o mapa é esquemático e os pontos-chave são a referência mais confiável.
- O localizador sugere raízes compatíveis com os achados informados, mas não fecha diagnóstico.

## Licença

Este projeto está licenciado sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## Autora
Juliana Carmem Costa — estudante de Medicina (FAG) e Terapia Ocupacional (UniFatecie), ex-programadora.
GitHub: https://github.com/julianakrmem

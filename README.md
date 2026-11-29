# RadixMap

Mapa interativo de **dermátomos, miótomos e reflexos** para estudo do exame neurológico na radiculopatia. Clique numa área do corpo, escolha uma raiz (C2 a S4-5) ou busque por sintoma, músculo ou reflexo. A ficha mostra a área sensitiva, o ponto-chave e o músculo-chave do ISNCSCI, os reflexos, os testes provocativos, os diferenciais e as pérolas clínicas.

Há também dois modos:

- **Localizar raiz:** marque os achados do exame (sensibilidade, força e reflexos) e veja quais raízes explicam melhor o conjunto. Sinais de alerta, como alteração em sela, aparecem em destaque.
- **Quiz:** identifique a raiz de uma área destacada no mapa. As alternativas erradas são raízes vizinhas, que é onde o erro acontece na prática.

> **Ferramenta educacional.** Não substitui o exame físico completo, a avaliação clínica nem exames de imagem. Os dermátomos variam entre pessoas e se sobrepõem; use os pontos-chave como referência.

## Demonstração

Após o deploy no GitHub Pages: `https://<usuario>.github.io/radixmap/`

## Rodando localmente

Requisitos: Node.js 20 ou superior.

```bash
npm install
npm run dev        # servidor de desenvolvimento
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
- **Geometria:** cada raiz tem região e ponto-chave; os pontos-chave caem no próprio dermátomo e não ficam escondidos por outra parte; as regiões de cada parte não se sobrepõem.
- **Localizador:** casos clássicos (C6, C7, C8, C5, L4, L5, S1, L3), alerta de cauda equina e aviso de quadro multifocal.
- **Busca, rotas e quiz:** entradas como `pé caído`, `tríceps`, `s4`; links diretos; distratores próximos da resposta.

## Decisões de projeto

- **Sem dependências de runtime.** Só TypeScript e Vite no desenvolvimento. O SVG é gerado em string, o que deixa a renderização testável em Node.
- **Geometria esquemática.** Os polígonos são aproximações baseadas na figura do ISNCSCI, não segmentações anatômicas. Por isso o mapa traz os pontos-chave com rótulos e a legenda de uso.
- **Dados revisados por fonte.** Cada raiz traz o texto clínico, e as referências ficam em `docs/referencias.md`.

## Limitações conhecidas

- O mapa é uma aproximação. Não representa a variação individual dos dermátomos.
- O localizador usa pesos didáticos, não um modelo estatístico. Serve para treinar o raciocínio topográfico.
- O conteúdo clínico deve ser revisado por professores ou especialistas antes de uso em avaliação ou publicação.
- Não cobre a região cranial além da face (território do nervo trigêmeo, que aparece apenas como referência).

## Licença

MIT. Ver `LICENSE`.

## Autoria

Juliana Carmem Costa · estudante de medicina, FAG (Faculdade Guarulhos).

# PRF • Patrulha BR

Simulador operacional 2D em HTML, CSS e JavaScript puro, inspirado nas atividades de patrulhamento ostensivo, fiscalização e segurança viária da Polícia Rodoviária Federal.

A proposta não é um jogo de ondas. Você começa no posto, recebe chamados pelo rádio, sai em viatura, aborda veículos, consulta documentos, registra autos, atende sinistros, auxilia usuários e decide quando uma ocorrência precisa de apoio. O uso da força não é o objetivo do turno: é uma exceção de risco, com escalonamento e preservação da vida.

> Projeto independente e ficcional, sem vínculo, endosso ou patrocínio da PRF.

## O que existe no jogo

- Posto operacional entrável com rádio, garagem, sala, pátio e saída para a BR-101.
- Rodovia com dois sentidos, acostamento, tráfego, bolsões de abordagem, quilometragem e acesso ao pátio.
- Viatura dirigível e patrulhamento a pé.
- Chamados de fiscalização documental, carga irregular, pane no acostamento, sinistro sem vítima e alerta operacional.
- Abordagem com sinalização, comunicação, documentos, consulta e vistoria visual.
- Decisões administrativas: orientação, auto de infração, regularização, recolhimento/remoção e liberação.
- Registro de sinistro, proteção do acostamento, apoio ao usuário e reorganização do fluxo.
- Apoio escalonado: patrulha de área, NOE regional e GRR. NOE e GRR são recursos raros, reservados para risco e complexidade elevados.
- Rádio, mapa tático, marcador de ocorrência, relatório operacional e persistência local.
- Índice de serviço baseado em segurança, atendimento, decisão proporcional e qualidade dos registros, não em abates.

## Controles

| Tecla | Ação |
| --- | --- |
| `W` `A` `S` `D` ou setas | Andar a pé / conduzir a viatura |
| `E` | Interagir, assumir a viatura, iniciar abordagem ou registrar retorno |
| `R` | Abrir o rádio e aceitar um chamado |
| `M` | Abrir o mapa operacional |
| `Shift` | Aumentar a velocidade da viatura ou caminhar mais rápido |
| `Esc` | Pausar a escala |

## Ciclo de uma ocorrência

1. Consulte o rádio no posto.
2. Aceite um chamado e siga o marcador amarelo no mapa.
3. Chegue de viatura ou a pé.
4. Sinalize o local e inicie o atendimento.
5. Solicite documentos e consulte os dados quando for uma fiscalização.
6. Escolha uma decisão proporcional: orientar, autuar, regularizar, remover ou pedir apoio.
7. Retorne ao posto e registre o retorno no livro operacional.
8. Pegue o próximo chamado ou encerre a escala pelo menu de pausa.

## Apoio especializado

O jogo diferencia as respostas. A patrulha de área é a primeira camada para controle de local e risco operacional. O NOE regional representa uma unidade especializada para ocorrências de maior complexidade. O GRR é reservado para situações atípicas e críticas. Uma abordagem documental comum não deve gerar uma resposta de operações especiais.

## Rodar localmente

Não há dependências, instalação ou build:

```bash
python3 -m http.server 8080
# abra http://localhost:8080
```

Também é possível abrir `index.html` diretamente no navegador. O progresso fica salvo no `localStorage` deste navegador.

## Publicar no GitHub Pages

1. Envie `index.html`, `css/`, `js/`, `README.md`, `LICENSE` e `.nojekyll` para a raiz do repositório.
2. Abra **Configurações → Páginas**.
3. Em **Compilação e implantação**, escolha **Implantar a partir de uma ramificação**.
4. Selecione a ramificação `main` e a pasta `/ (raiz)`.
5. Clique em **Salvar** e aguarde o build.

## Referências de realismo

A reconstrução foi orientada por referências públicas da própria PRF sobre competências de fiscalização, patrulhamento, atendimento de sinistros, multas, medidas administrativas, remoção e apoio especializado:

- [Competências institucionais da PRF](https://www.gov.br/prf/pt-br/acesso-a-informacao/institucional/competencias)
- [Recolhimento e liberação de veículos e documentos](https://www.gov.br/prf/pt-br/seguranca-viaria/liberacao-de-veiculos-e-documentos)
- [Serviços da PRF](https://www.gov.br/prf/pt-br/servicos)
- [Instrução Normativa PRF nº 104/2022 — GRR](https://www.gov.br/prf/pt-br/acesso-a-informacao/arquivos-dos-atos-normativos/instrucao-normativa-prf-no-104-de-20-de-dezembro-de-2022.pdf/@@display-file/file)

## Estrutura

- `index.html` — telas, posto operacional, HUD, rádio, mapa e relatório.
- `css/style.css` — identidade visual operacional responsiva.
- `js/prf-v2.js` — mapa, tráfego, viatura, ocorrências, abordagem, decisões, apoio e save.
- `REFERENCIAS-REALISMO.md` — notas de design e fontes usadas para a reconstrução.
- `LICENSE` — licença MIT com aviso de não afiliação.

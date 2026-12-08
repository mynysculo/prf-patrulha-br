# PRF • Patrulha BR

Jogo de tiro tático 2D em HTML, CSS e JavaScript puro, inspirado na rotina de patrulhamento da
Polícia Rodoviária Federal. Você assume o turno na BR-101, escolhe fardamento e armamento e
responde às ocorrências da rodovia — com voz de prisão, uso progressivo da força e consequências
para cada decisão.

> Projeto independente, sem vínculo oficial com a PRF. Nenhuma dependência, biblioteca ou build:
> é só subir os arquivos no GitHub e ativar o GitHub Pages.

---

## Como jogar

| Tecla | Ação |
| --- | --- |
| `W` `A` `S` `D` | Movimentação |
| Mouse | Mirar |
| Botão esquerdo | Atirar |
| `Shift` | Correr (consome fôlego) |
| `Espaço` | Rolamento tático (esquiva rápida) |
| `R` | Recarregar |
| `Q` ou roda do mouse | Trocar entre arma primária e pistola |
| `1` / `2` | Selecionar arma |
| `E` | Voz de prisão / algemar / reabastecer na viatura |
| `Esc` | Pausar |
| `M` | Ligar/desligar som |

**Objetivo:** sobreviver a todas as ondas do turno. Cada onda neutralizada paga um bônus e abre um
intervalo de 8 segundos para se reabastecer na viatura.

### Uso progressivo da força

1. **Voz de prisão** (`E` a até 270 px): quanto mais ferido o suspeito, maior a chance de ele se render.
2. **Algemar** (segure `E` perto do rendido): a prisão paga **1,5×** mais que o abate.
3. **Excesso de força**: atirar em suspeito rendido custa 120 créditos; atingir civil custa 200.
4. Suspeitos rendidos que ficam para trás são conduzidos à delegacia ao fim da onda (paga 0,8×).

### Turnos (dificuldade e pagamento)

| Turno | Horário | Pagamento | Adversidade |
| --- | --- | --- | --- |
| Diurno | 06:00 — 18:00 | x1,00 | Visibilidade total |
| Noturno | 18:00 — 06:00 | x1,40 | Escuridão, lanterna e suspeitos mais agressivos |
| Operação Blitz | 00:00 — 04:00 | x1,75 | Chuva, relâmpagos e uma onda extra |

### Fardamento e acessórios

- **Operacional** — máxima mobilidade, sem colete.
- **Tático** — +45 de colete, 93 % de velocidade.
- **Choque** — +85 de colete e 14 % de redução de dano, 82 % de velocidade.
- Acessórios: **Colete Nível II**, **Colete Nível III** e **Lanterna Tática** (mais alcance no escuro).

### Arsenal

| Arma | Calibre | Perfil |
| --- | --- | --- |
| PT-840 | .40 S&W | Equilibrada, dotação inicial |
| RT-38 | .38 SPL | Alto dano, recarga lenta |
| C-556 | 5.56 mm | Automática, cadência alta |
| E-12 | Cal. 12 | Oito chumbos por disparo, letal de perto |
| F-762 | 7.62 mm | Poder de parada máximo |

Os créditos do turno compram armas e fardamento no **Arsenal**. O progresso fica salvo no
`localStorage` do navegador (créditos, armas, melhor onda, abates e prisões).

---

## Rodar localmente

Não precisa de servidor, build ou instalação:

1. Baixe a pasta do projeto.
2. Abra `index.html` no navegador (duplo clique já funciona).

Se preferir servir por HTTP:

```bash
python3 -m http.server 8080
# abra http://localhost:8080
```

---

## Publicar no GitHub Pages (passo a passo)

1. Crie um repositório novo no GitHub, por exemplo `prf-patrulha-br`.
2. Envie os arquivos para a **raiz** do repositório, mantendo a estrutura:
   ```
   index.html
   README.md
   css/style.css
   js/*.js
   ```
3. No repositório, abra **Settings → Pages**.
4. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
5. Selecione a branch `main` e a pasta `/ (root)`; clique em **Save**.
6. Em 1–2 minutos o jogo estará em:
   `https://SEU-USUARIO.github.io/prf-patrulha-br/`

Dica: se o repositório se chamar `SEU-USUARIO.github.io`, o site fica em
`https://SEU-USUARIO.github.io/`.

### Atualizar o jogo

Edite os arquivos, faça commit e envie para a branch `main`. O GitHub Pages republica sozinho.

---

## Estrutura do código

| Arquivo | Responsabilidade |
| --- | --- |
| `index.html` | Estrutura das telas, HUD e canvas |
| `css/style.css` | Identidade visual (azul-marinho e dourado), layout responsivo |
| `js/utils.js` | Matemática, colisão, aleatoriedade e helpers |
| `js/save.js` | Progresso em `localStorage` |
| `js/weapons.js` | Definições de armamento |
| `js/gear.js` | Turnos, uniformes e acessórios |
| `js/audio.js` | Sons sintetizados via WebAudio (sem arquivos externos) |
| `js/input.js` | Teclado, mouse e mira |
| `js/world.js` | Cenário procedural da BR-101, colisão e props |
| `js/entities.js` | Jogador, suspeitos, civis, projéteis, partículas e itens |
| `js/game.js` | Loop, ondas, IA de combate, iluminação, câmera e HUD |
| `js/ui.js` | Menus, briefing, arsenal, resultados e avisos |
| `js/main.js` | Inicialização, resize e atalhos globais |

Todo o cenário, personagens e efeitos são desenhados por código no `<canvas>` — não há imagens,
fontes ou áudios para baixar.

---

## Ajustes rápidos de balanceamento

- Dificuldade e pagamento por turno: `js/gear.js` (`diff`, `pay`, `waves`).
- Vida, dano e cadência dos suspeitos: `js/entities.js` (`ENEMY_TYPES`).
- Armas: `js/weapons.js` (`dmg`, `rpm`, `spread`, `mag`, `reload`).
- Ritmo de spawn: `js/game.js` (`buildWave` e `spawnTimer`).

## Compatibilidade

Chrome, Edge, Firefox e Safari recentes, com Canvas 2D e WebAudio. Recomendado jogar no desktop com
teclado e mouse. O progresso é salvo apenas no navegador usado — não há servidor nem conta.

<div align="center">

# 🎬 SOMBRAS DE NEON — O FILME
### Edição Definitiva • 13 Atos + Epílogo (V11)

**Uma Produção Original Gemini Studios • Experiência Cinematográfica 16-Bit 2.5D Neo-Noir**

![Resolução](https://img.shields.io/badge/Resolução-640x480_(4:3)-00e5ff?style=for-the-badge)
![Engine](https://img.shields.io/badge/Engine-HTML5_Canvas_2.5D-ff0055?style=for-the-badge)
![Áudio](https://img.shields.io/badge/Áudio-Web_Audio_API_16--Bit-ffcc00?style=for-the-badge)
![Licença](https://img.shields.io/badge/Versão-V11_Definitiva-10b981?style=for-the-badge)

</div>

---

## 🌃 Sobre o Projeto

**Sombras de Neon** é um filme interativo em estilo **16-Bit 2.5D** com estética **neo-noir / cyberpunk**, ambientado na metrópole chuvosa de **Nova Veridia (2084)** e renderizado 100% no navegador sem dependências ou bibliotecas externas.

A narrativa acompanha o **Detetive Julian Vance** e a arquivista **Clara Moreau** em uma corrida contra o tempo ao longo de **13 atos e um epílogo**, enfrentando corrupção na cúpula policial, emboscadas no cais, sequências em *bullet-time* e revelações até o desfecho sob o sol diante da Catedral de Cristal.

---

## ✨ Destaques & Recursos

* **Engine Gráfica 16-Bit 2.5D (`640×480`):** Camadas de paralaxe dinâmicas (céu, horizonte urbano, cenários detalhados, reflexos de neon no asfalto molhado e chuva em 3 profundidades).
* **Sintetizador Chiptune/FM em Tempo Real (`Synth16Bit`):** Trilha sonora procedural via *Web Audio API* que altera melodia, harmonia, baixo e andamento automaticamente conforme o clima da cena (`intro`, `noir`, `romance`, `tension`, `slowmo`, `tragic`, `credits`), além de efeitos sonoros sintetizados de disparo e impacto.
* **Câmera Cinematográfica Inteligente:** Enquadramento dinâmico em plano médio que acompanha suavemente quem está falando, além de zoom dramático e tremor de impacto (*screen shake*) durante cenas de ação.
* **Animação Procedural & Lip-Sync:** Personagens articulados com ciclo de caminhada, sombras no solo, recuo de disparo e sincronia labial acompanhando a digitação das legendas.
* **Legendas Emocionais & CRT Retrô:** Caixa de diálogo adaptativa por emoção (`noir`, `anger`, `whisper`, `romance`, `fear`, `grief`) com filtro sutil de *scanlines* e vinheta de monitor clássico `4:3`.
* **Abertura de Estúdios & Controle Completo:** Suporte a vídeos de abertura (`01_fox.mp4`, `02_columbia.mp4`, `03_ubisoft.mp4`) com fallback automático, botão **`PULAR ABERTURA ⏭`** após 4 segundos e menu de pausa completo.

---

## 🆕 Novidades da Edição V11

1. **Epílogo Inédito (*Votos Sob o Sol de Nova Veridia*):** Cerimônia de casamento ao ar livre diante da Catedral de Cristal com Julian Vance (smoking com flor na lapela) e Clara Vance (vestido de noiva, véu, tiara e buquê), cercados por Elena, Miller, Valéria e Cipher.
2. **Botão `PULAR ABERTURA ⏭`:** Surge automaticamente **4 segundos** após o início da exibição dos vídeos de estúdio (respeitando pausas) e pula toda a sequência de abertura direto para o filme.
3. **Foco Equilibrado nos Personagens:** A câmera centraliza suavemente quem está falando em plano médio (`1.14x` a `1.24x`), dando destaque sem aproximar demais.
4. **Cenários Aprimorados & Legendas Compactas:** Reflexos de neon no chão molhado, nuvens no céu diurno, detalhes extras no parque, cenário completo da catedral e legendas mais compactas para liberar mais área visual.

---

## 🚀 Como Clonar e Assistir

### 1. Clone o repositório
```bash
git clone https://github.com/bGarcia80/SombrasDeNeon_OFilme.git
cd SombrasDeNeon_OFilme
```

### 2. (Opcional) Adicione os vídeos de abertura
Caso possua os arquivos MP4 de abertura dos estúdios, coloque-os dentro da pasta `assets/intros/` com os seguintes nomes:
```text
assets/intros/
├── 01_fox.mp4
├── 02_columbia.mp4
└── 03_ubisoft.mp4
```
> *Nota: Se os vídeos não estiverem presentes, o sistema exibirá automaticamente vinhetas tipográficas de fallback para cada estúdio antes de iniciar o longa-metragem.*

### 3. Execute no navegador
Abra o arquivo `index.html` diretamente no navegador (ou via *Live Server*) e clique em **`▶ INICIAR PROJEÇÃO EM TELA CHEIA`**.

---

## 🎮 Controles e Atalhos

| Ação | Comando / Botão |
| :--- | :--- |
| **Iniciar Projeção** | Clique em **`▶ INICIAR PROJEÇÃO EM TELA CHEIA`** |
| **Pausar / Retomar** | Tecla **`P`** ou botão **`❚❚ PAUSA`** no canto superior direito |
| **Pular Abertura** | Botão **`PULAR ABERTURA ⏭`** (aparece após 4s da abertura) |
| **Reiniciar Filme** | Opção **`↻ REINICIAR FILME`** no menu de pausa |
| **Tela Inicial** | Opção **`⌂ TELA INICIAL`** no menu de pausa |
| **Sair da Tela Cheia** | Tecla **`ESC`** |

---

## 📁 Estrutura do Repositório

```text
SombrasDeNeon_OFilme/
├── index.html          # Estrutura da sala de projeção, HUD e canvas 640x480
├── style.css           # Estilização retrô 4:3, efeitos CRT e temas emocionais
├── script.js           # Engine 2.5D, sintetizador Web Audio e roteiro completo
├── LEIA-ME.txt         # Instruções rápidas de uso offline
├── README.md           # Documentação do projeto
└── assets/
    └── intros/         # Pasta para os vídeos de abertura (01_fox, 02_columbia, 03_ubisoft)
```

---

## 📖 Guia de Atos (13 Atos + Epílogo)

| Ato | Título | Cenário | Sinopse |
| :--- | :--- | :--- | :--- |
| **Abertura** | Créditos & Logo | Ruas de Nova Veridia | Apresentação dos estúdios e logotipo animado *Sombras de Neon*. |
| **Ato I** | *A Chuva Sobre Nova Veridia* | Rua Residencial | Det. Julian Vance e Sgt. Miller recebem o alerta do roubo do Chip Ômega na mansão de Victor Kaine. |
| **Ato II** | *Sussurros no Beco Escarlate* | Beco Escarlate | O informante Silas revela ter visto Clara Moreau fugindo perseguida pelo assassino Viper. |
| **Ato III** | *O Pacto da Mansão Kaine* | Mansão Kaine | Victor Kaine pressiona o Comissário Sterling, que confessa ter soltado Viper das celas federais. |
| **Ato IV** | *Balística e Traição* | Delegacia Central | Dra. Elena Rostova prova que o chefe de segurança de Kaine foi morto com arma oficial da polícia. |
| **Ato V** | *Refúgio Entre Sombras* | Apartamento de Julian | Clara busca abrigo com Julian e revela que o Chip Ômega prova a adulteração de remédios pela Kaine Corp. |
| **Ato VI** | *Última Valsa no Blue Velvet* | Clube Blue Velvet | Julian e Clara planejam transmitir os arquivos via satélite à meia-noite e deixar a cidade. |
| **Ato VII** | *Emboscada no Cais Neblinado* | Cais do Porto | Viper encurrala o casal no píer após Sgt. Miller, chantageado por Sterling, revelar a rota. |
| **Ato VIII** | *O Preço da Verdade* | Cais (*Bullet-Time*) | Em câmera lenta, Julian salta na frente da bala disparada por Viper para salvar Clara enquanto Miller abate o atirador. |
| **Ato IX** | *Entre a Vida e a Morte* | Hospital Central | Julian sobrevive à cirurgia em coma induzido; Sterling bloqueia o satélite e fragmenta os dados. |
| **Ato X** | *O Código Fantasma* | Bunker Subterrâneo | O hacker Cipher quebra a criptografia quântica do Chip Ômega e reconstrói todas as provas. |
| **Ato XI** | *O Cerco à Delegacia Central* | Delegacia Central | Promotora Valéria Cruz transmite as gravações nos telões da cidade, levando à prisão de Sterling e Kaine. |
| **Ato XII** | *O Julgamento de Nova Veridia* | Tribunal Supremo | A organização criminosa cai no tribunal e Elena anuncia que Julian despertou do coma. |
| **Ato XIII** | *Amanhecer Sem Neon* | Parque Central (Dia) | Sob um céu limpo sem chuva, Julian e Clara celebram o recomeço de Nova Veridia. |
| **Epílogo** | *Votos Sob o Sol de Nova Veridia* | Catedral de Cristal | Julian e Clara se casam ao ar livre diante de todos os seus aliados. |
| **Final** | Créditos Rolantes | Tela de Créditos | Créditos completos da produção, elenco, arte 16-bit e engenharia. |

---

<div align="center">

**Gemini Studios — Divisão Interactive & Noir Labs**  
*Nova Veridia nunca dorme.*

</div>
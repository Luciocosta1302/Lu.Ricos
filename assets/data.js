/* ============================================================
   LU.RICOS — catálogo
   Troque aqui nomes, preços, fotos e textos. Todas as páginas
   leem deste arquivo (vitrine, produto, coleções, home).
   Fotos: assets/img/relogios/
   ============================================================ */

window.LR = window.LR || {};

LR.brand = {
  name: 'LU.RICOS',
  tagline: 'Relógios selecionados, com fotos reais.',
  city: 'Marabá — PA',
  whatsapp: '5594981371647',           // só números: 55 + DDD + número
  instagram: 'https://instagram.com/lu.ricos',
  email: 'luciohrcosta@gmail.com',
  address: 'Atendimento online',      // ou o endereço da loja física
  hours: 'Seg–Sáb · 10h–19h',
  currency: 'BRL',
  entrega: 'Entrega em Marabá em até 2 dias úteis',
  pagamento: 'Pix ou cartão de crédito, com opção de parcelar',
  site: 'https://storeluricos.netlify.app', // endereço oficial (troque se tiver domínio próprio)
};

const IMG = 'assets/img/relogios/';

LR.collections = [
  {
    slug: 'technos',
    name: 'Technos Riviera',
    code: 'COL. 01',
    season: 'Destaque',
    cover: IMG + 'riviera-02.jpg',
    intro: 'Mostrador azul, luneta dourada e pulseira bicolor. O modelo mais completo da vitrine, com dia da semana e data.',
  },
  {
    slug: 'aco',
    name: 'Pulseira de aço',
    code: 'COL. 02',
    season: 'Dia a dia',
    cover: IMG + 'colmeia-04.jpg',
    intro: 'Pulseira prateada em elos de aço. Para usar todos os dias, do trabalho ao fim de semana.',
  },
  {
    slug: 'couro',
    name: 'Pulseira de couro',
    code: 'COL. 03',
    season: 'Pablo Raez',
    cover: IMG + 'rosa-04.jpg',
    intro: 'Couro com textura croco e caixa prateada. Leves, confortáveis e com ar clássico.',
  },
  {
    slug: 'saint-germain',
    name: 'Saint Germain',
    code: 'COL. 04',
    season: 'Novidade',
    cover: IMG + 'sg-boxy-bicolor-01.jpg',
    intro: 'Quatro femininos de caixa pequena, dourados, prateados e bicolor, e o Houston, todo preto, de 40 mm.',
  },
  {
    slug: 'digital',
    name: 'Digitais',
    code: 'COL. 05',
    season: 'Vintage',
    cover: IMG + 'casio-digital-prateado-01.jpg',
    intro: 'Relógio digital com visual dos anos 80: caixa pequena, visor iluminado e pulseira prateada.',
  },
];

// status: 'disponivel' | 'esgotado' | 'encomenda'
// stock: unidades que você tem. 1 mostra "Peça única", 2 ou 3 mostram "Últimas N unidades".
//        Quando vender, diminua aqui; em 0, troque o status para 'esgotado'.
// para: 'ela' ou 'ele' (opcional), usado no filtro "Para ele / Para ela" do Natal. Sem ele, o relógio entra em "Para ele".
// escolha: frase que aparece no carrinho ("Boa escolha: …") para confirmar a decisão.
// @catalogo:inicio — bloco mantido pelo painel /admin. Pode editar à mão, mas mantenha JSON válido.
LR.products = [
  {
    "id": "technos-riviera",
    "stock": 1,
    "escolha": "o mostrador azul muda de tom com a luz, e ele ainda mostra dia e data.",
    "code": "LR-01",
    "brand": "Technos",
    "name": "Technos Riviera",
    "subtitle": "Azul e dourado · pulseira bicolor",
    "collection": "technos",
    "category": "Aço",
    "price": 799.99,
    "status": "disponivel",
    "badge": "Destaque",
    "images": [
      "assets/img/relogios/riviera-02.jpg",
      "assets/img/relogios/riviera-01.jpg",
      "assets/img/relogios/riviera-03.jpg"
    ],
    "colors": [
      "Azul"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Mostrador azul com acabamento solar, que muda de tom conforme a luz. Índices e ponteiros dourados, luneta canelada dourada e pulseira em aço bicolor, prata e dourado. Mostra o dia da semana e a data.",
    "specs": {
      "Marca": "Technos",
      "Linha": "Riviera",
      "Mostrador": "Azul solar, índices dourados",
      "Luneta": "Canelada, dourada",
      "Funções": "Horas, minutos, segundos, dia da semana e data",
      "Movimento": "Quartzo, máquina japonesa",
      "Resistência à água": "50 m",
      "Pulseira": "Aço bicolor, prata e dourado"
    }
  },
  {
    "id": "pablo-raez-colmeia",
    "stock": 2,
    "escolha": "o relevo em colmeia aparece a cada reflexo do mostrador.",
    "code": "LR-02",
    "brand": "Pablo Raez",
    "name": "Pablo Raez Colmeia",
    "subtitle": "Azul gelo · pulseira de aço",
    "collection": "aco",
    "category": "Aço",
    "price": 159.99,
    "status": "disponivel",
    "badge": "",
    "images": [
      "assets/img/relogios/colmeia-01.jpg",
      "assets/img/relogios/colmeia-02.jpg",
      "assets/img/relogios/colmeia-03.jpg",
      "assets/img/relogios/colmeia-04.jpg"
    ],
    "colors": [
      "Azul gelo"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Mostrador azul gelo com relevo em colmeia que aparece em cada reflexo. Algarismos aplicados no 12, 6 e 9, luneta trabalhada em relevo e pulseira de aço prateada. Tem data às 3 horas.",
    "specs": {
      "Marca": "Pablo Raez",
      "Mostrador": "Azul gelo, relevo em colmeia",
      "Luneta": "Prateada, trabalhada em relevo",
      "Funções": "Horas, minutos, segundos e data",
      "Movimento": "Quartzo",
      "Resistência à água": "Water resistant (respingos)",
      "Pulseira": "Aço prateado"
    }
  },
  {
    "id": "pablo-raez-colmeia-branco",
    "stock": 0,
    "escolha": "o branco com relevo em colmeia combina com qualquer roupa.",
    "code": "LR-08",
    "brand": "Pablo Raez",
    "name": "Pablo Raez Colmeia",
    "subtitle": "Branco · pulseira de aço",
    "collection": "aco",
    "category": "Aço",
    "price": 159.99,
    "status": "esgotado",
    "badge": "",
    "images": [
      "assets/img/relogios/colmeia-branco-01.jpg",
      "assets/img/relogios/colmeia-branco-02.jpg",
      "assets/img/relogios/colmeia-branco-03.jpg",
      "assets/img/relogios/colmeia-branco-04.jpg"
    ],
    "colors": [
      "Branco"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Mesmo relevo em colmeia, agora em branco. Algarismos aplicados no 12, 6 e 9, luneta trabalhada em relevo e pulseira de aço prateada. Tem data às 3 horas.",
    "specs": {
      "Marca": "Pablo Raez",
      "Mostrador": "Branco, relevo em colmeia",
      "Luneta": "Prateada, trabalhada em relevo",
      "Funções": "Horas, minutos, segundos e data",
      "Movimento": "Quartzo",
      "Resistência à água": "Water resistant (respingos)",
      "Pulseira": "Aço prateado"
    }
  },
  {
    "id": "pablo-raez-classico",
    "stock": 0,
    "escolha": "limpo, com pulseira de aço, combina com tudo.",
    "code": "LR-03",
    "brand": "Pablo Raez",
    "name": "Pablo Raez Clássico",
    "subtitle": "Branco · pulseira de aço",
    "collection": "aco",
    "category": "Aço",
    "price": 159.99,
    "status": "esgotado",
    "badge": "",
    "images": [
      "assets/img/relogios/classico-01.jpg",
      "assets/img/relogios/classico-02.jpg",
      "assets/img/relogios/classico-03.jpg",
      "assets/img/relogios/classico-04.jpg",
      "assets/img/relogios/classico-05.jpg"
    ],
    "colors": [
      "Branco"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Mostrador branco com textura em linhas verticais, índices em bastão e minuteria numerada de 5 em 5. Caixa polida e pulseira de aço prateada. Um relógio limpo, que combina com tudo. Tem data às 3 horas.",
    "specs": {
      "Marca": "Pablo Raez",
      "Mostrador": "Branco, textura vertical",
      "Índices": "Bastão, com minuteria numerada",
      "Funções": "Horas, minutos, segundos e data",
      "Movimento": "Quartzo",
      "Pulseira": "Aço prateado"
    }
  },
  {
    "id": "pablo-raez-rosa-dos-ventos",
    "stock": 1,
    "escolha": "a rosa dos ventos em relevo e o couro croco chamam atenção sem exagero.",
    "code": "LR-04",
    "brand": "Pablo Raez",
    "name": "Pablo Raez Rosa dos Ventos",
    "subtitle": "Branco · couro marrom",
    "collection": "couro",
    "category": "Couro",
    "price": 129.99,
    "status": "disponivel",
    "badge": "",
    "images": [
      "assets/img/relogios/rosa-01.jpg",
      "assets/img/relogios/rosa-02.jpg",
      "assets/img/relogios/rosa-03.jpg",
      "assets/img/relogios/rosa-04.jpg",
      "assets/img/relogios/rosa-06.jpg",
      "assets/img/relogios/rosa-05.jpg"
    ],
    "colors": [
      "Branco"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Mostrador branco com uma rosa dos ventos em relevo no centro, escala de 24 horas e algarismos romanos. Caixa prateada e pulseira de couro marrom com textura croco e a marca gravada por dentro. Tem data às 3 horas.",
    "specs": {
      "Marca": "Pablo Raez",
      "Mostrador": "Branco, rosa dos ventos em relevo",
      "Escalas": "Algarismos romanos e 24 horas",
      "Funções": "Horas, minutos, segundos e data",
      "Movimento": "Quartzo",
      "Fundo": "Aço inoxidável",
      "Pulseira": "Couro marrom, textura croco"
    }
  },
  {
    "id": "pablo-raez-romano",
    "stock": 3,
    "escolha": "vai do trabalho ao casamento sem trocar de relógio.",
    "code": "LR-05",
    "brand": "Pablo Raez",
    "name": "Pablo Raez Romano",
    "subtitle": "Preto · couro preto",
    "collection": "couro",
    "category": "Couro",
    "price": 129.99,
    "status": "disponivel",
    "badge": "",
    "images": [
      "assets/img/relogios/romano-01.jpg"
    ],
    "colors": [
      "Preto"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Mostrador preto com textura quadriculada e algarismos romanos prateados. Caixa polida e pulseira de couro preto com textura croco. Discreto e elegante, bom para o dia a dia e para ocasiões formais. Tem data às 3 horas.",
    "specs": {
      "Marca": "Pablo Raez",
      "Mostrador": "Preto, textura quadriculada",
      "Escalas": "Algarismos romanos",
      "Funções": "Horas, minutos, segundos e data",
      "Movimento": "Quartzo",
      "Pulseira": "Couro preto, textura croco"
    }
  },
  {
    "id": "pablo-raez-esmeralda",
    "stock": 2,
    "escolha": "o verde com efeito solar muda de tom conforme a luz.",
    "code": "LR-06",
    "brand": "Pablo Raez",
    "name": "Pablo Raez Esmeralda",
    "subtitle": "Verde · pulseira integrada",
    "collection": "aco",
    "category": "Aço",
    "price": 159.99,
    "status": "disponivel",
    "badge": "Novidade",
    "images": [
      "assets/img/relogios/verde-01.jpg",
      "assets/img/relogios/verde-02.jpg",
      "assets/img/relogios/verde-03.jpg",
      "assets/img/relogios/verde-04.jpg"
    ],
    "colors": [
      "Verde"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Mostrador verde degradê com efeito solar, índices e ponteiros prateados. Caixa de aço com pulseira integrada, estilo esportivo-elegante. Mostra o dia da semana e a data.",
    "specs": {
      "Marca": "Pablo Raez",
      "Mostrador": "Verde degradê, efeito solar",
      "Caixa": "Aço, pulseira integrada",
      "Funções": "Horas, minutos, segundos, dia da semana e data",
      "Movimento": "Quartzo",
      "Resistência à água": "Water resistant 50 m",
      "Pulseira": "Aço, integrada à caixa"
    }
  },
  {
    "id": "pablo-raez-retangular",
    "stock": 1,
    "escolha": "o formato retangular com ponteiros azuis tem um ar clássico que pouca gente usa.",
    "code": "LR-15",
    "brand": "Pablo Raez",
    "name": "Pablo Raez Retangular",
    "subtitle": "Branco · couro preto",
    "collection": "couro",
    "category": "Couro",
    "price": 149.99,
    "status": "disponivel",
    "badge": "Novidade",
    "images": [
      "assets/img/relogios/retangular-real-01.jpg",
      "assets/img/relogios/retangular-real-02.jpg",
      "assets/img/relogios/retangular-real-03.jpg"
    ],
    "colors": [
      "Branco"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Caixa retangular prateada com mostrador branco, algarismos romanos e moldura interna trabalhada. Ponteiros azuis e data na posição das 6 horas. Pulseira de couro preto com textura croco.",
    "specs": {
      "Marca": "Pablo Raez",
      "Caixa": "Retangular, prateada",
      "Mostrador": "Branco, algarismos romanos",
      "Ponteiros": "Azuis",
      "Coroa": "Com pedra azul",
      "Funções": "Horas, minutos e data",
      "Movimento": "Quartzo",
      "Pulseira": "Couro preto, textura croco"
    }
  },
  {
    "id": "pablo-raez-serrilhado",
    "stock": 1,
    "escolha": "a luneta serrilhada pega a luz e deixa o relógio mais elegante.",
    "code": "LR-16",
    "brand": "Pablo Raez",
    "name": "Pablo Raez Serrilhado",
    "subtitle": "Branco · pulseira de elos",
    "collection": "aco",
    "category": "Aço",
    "price": 159.99,
    "status": "disponivel",
    "badge": "Novidade",
    "images": [
      "assets/img/relogios/serrilhado-real-01.jpg",
      "assets/img/relogios/serrilhado-real-02.jpg",
      "assets/img/relogios/serrilhado-real-03.jpg"
    ],
    "colors": [
      "Branco"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Mostrador branco com acabamento solar, índices em bastão aplicados e data às 3 horas. Luneta serrilhada prateada e pulseira de aço com elos.",
    "specs": {
      "Marca": "Pablo Raez",
      "Mostrador": "Branco, índices em bastão",
      "Luneta": "Serrilhada, prateada",
      "Funções": "Horas, minutos, segundos e data",
      "Movimento": "Quartzo",
      "Pulseira": "Aço, elos"
    }
  },
  {
    "id": "pablo-raez-prata",
    "stock": 1,
    "escolha": "o prateado com efeito solar combina com tudo, do trabalho ao fim de semana.",
    "code": "LR-17",
    "brand": "Pablo Raez",
    "name": "Pablo Raez Prata",
    "subtitle": "Prata · pulseira integrada",
    "collection": "aco",
    "category": "Aço",
    "price": 159.99,
    "status": "disponivel",
    "badge": "Novidade",
    "images": [
      "assets/img/relogios/prata-real-01.jpg",
      "assets/img/relogios/prata-real-02.jpg",
      "assets/img/relogios/prata-real-03.jpg"
    ],
    "colors": [
      "Prata"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Mostrador prateado com efeito solar, índices em bastão e dia da semana com data às 3 horas. Caixa de aço com pulseira integrada, no mesmo estilo do Esmeralda.",
    "specs": {
      "Marca": "Pablo Raez",
      "Mostrador": "Prateado, efeito solar",
      "Caixa": "Aço, pulseira integrada",
      "Funções": "Horas, minutos, segundos, dia da semana e data",
      "Movimento": "Quartzo",
      "Resistência à água": "Water resistant 50 m (indicado no mostrador)",
      "Pulseira": "Aço, integrada à caixa"
    }
  },
  {
    "id": "sunlifex-cronografo",
    "stock": 0,
    "escolha": "visual de cronógrafo, robusto, com data em janela própria.",
    "code": "LR-07",
    "brand": "Sunlifex",
    "name": "Sunlifex Cronógrafo",
    "subtitle": "Prata · visual cronógrafo",
    "collection": "aco",
    "category": "Aço",
    "price": 199.99,
    "status": "esgotado",
    "badge": "",
    "images": [
      "assets/img/relogios/sunlifex-01.jpg",
      "assets/img/relogios/sunlifex-02.jpg",
      "assets/img/relogios/sunlifex-03.jpg",
      "assets/img/relogios/sunlifex-04.jpg"
    ],
    "colors": [
      "Prata"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Mostrador prata com três sub-mostradores em estilo cronógrafo e escala na luneta. Caixa e pulseira de aço prateado, com data em janela própria. Visual técnico, para quem gosta de um relógio mais robusto.",
    "specs": {
      "Marca": "Sunlifex",
      "Mostrador": "Prata, com 3 sub-mostradores decorativos",
      "Luneta": "Prateada, com escala",
      "Funções": "Horas, minutos, segundos e data",
      "Movimento": "Quartzo",
      "Pulseira": "Aço prateado"
    }
  },
  {
    "id": "saint-germain-boxy-bicolor",
    "stock": 1,
    "escolha": "a caixa quadrada bicolor combina com joias prata e douradas.",
    "code": "LR-09",
    "brand": "Saint Germain",
    "name": "Saint Germain Boxy Bicolor",
    "subtitle": "Quadrado · bicolor · ponteiros azuis",
    "collection": "saint-germain",
    "category": "Metal",
    "price": 299.9,
    "status": "disponivel",
    "badge": "Novidade",
    "images": [
      "assets/img/relogios/sg-boxy-bicolor-01.jpg",
      "assets/img/relogios/sg-boxy-bicolor-02.jpg"
    ],
    "colors": [
      "Branco"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Caixa quadrada prateada com moldura dourada, mostrador branco com índices dourados em traço e ponteiros azuis. A pulseira de elos mistura prata e dourado, então combina com joias das duas cores.",
    "para": "ela",
    "specs": {
      "Marca": "Saint Germain",
      "Modelo": "Boxy Bicolor Gold",
      "Caixa": "Quadrada, prateada com moldura dourada",
      "Mostrador": "Branco, índices dourados em traço",
      "Ponteiros": "Azuis",
      "Coroa": "Dourada",
      "Movimento": "Quartzo",
      "Pulseira": "Elos bicolor, prata e dourado"
    }
  },
  {
    "id": "saint-germain-mini-belle-gold",
    "stock": 1,
    "escolha": "a caixa de 24 mm fica delicada no pulso e o dourado combina com tudo.",
    "code": "LR-10",
    "brand": "Saint Germain",
    "name": "Saint Germain Mini Belle Gold",
    "subtitle": "Dourado · 24 mm · pulseira de elos",
    "collection": "saint-germain",
    "category": "Metal",
    "price": 299.9,
    "status": "disponivel",
    "badge": "Novidade",
    "images": [
      "assets/img/relogios/sg-mini-belle-gold-01.jpg",
      "assets/img/relogios/sg-mini-belle-gold-02.jpg"
    ],
    "colors": [
      "Branco"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Caixa redonda dourada de 24 mm, pequena e delicada no pulso. Mostrador branco com índices e ponteiros dourados, e pulseira de elos dourada.",
    "para": "ela",
    "specs": {
      "Marca": "Saint Germain",
      "Modelo": "Mini Belle Gold",
      "Caixa": "Redonda, dourada, 24 mm",
      "Mostrador": "Branco, índices dourados em traço",
      "Ponteiros": "Dourados",
      "Movimento": "Quartzo",
      "Pulseira": "Elos dourados"
    }
  },
  {
    "id": "saint-germain-mini-belle-silver",
    "stock": 1,
    "escolha": "a caixa de 24 mm fica delicada no pulso e o prateado vai do trabalho à festa.",
    "code": "LR-11",
    "brand": "Saint Germain",
    "name": "Saint Germain Mini Belle Silver",
    "subtitle": "Prateado · 24 mm · pulseira de elos",
    "collection": "saint-germain",
    "category": "Metal",
    "price": 279.9,
    "status": "disponivel",
    "badge": "Novidade",
    "images": [
      "assets/img/relogios/sg-mini-belle-silver-01.jpg",
      "assets/img/relogios/sg-mini-belle-silver-02.jpg",
      "assets/img/relogios/sg-mini-belle-silver-03.jpg"
    ],
    "colors": [
      "Branco"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Caixa redonda prateada de 24 mm, pequena e delicada no pulso. Mostrador branco com índices e ponteiros prateados, e pulseira de elos prateada.",
    "para": "ela",
    "specs": {
      "Marca": "Saint Germain",
      "Modelo": "Mini Belle Silver",
      "Caixa": "Redonda, prateada, 24 mm",
      "Mostrador": "Branco, índices prateados em traço",
      "Ponteiros": "Prateados",
      "Movimento": "Quartzo",
      "Pulseira": "Elos prateados"
    }
  },
  {
    "id": "saint-germain-vintage-amber",
    "stock": 1,
    "escolha": "os algarismos romanos e a pulseira croco marrom dão o ar vintage.",
    "code": "LR-12",
    "brand": "Saint Germain",
    "name": "Saint Germain Vintage Amber",
    "subtitle": "Creme · dourado · pulseira croco marrom",
    "collection": "saint-germain",
    "category": "Croco",
    "price": 269.9,
    "status": "disponivel",
    "badge": "Novidade",
    "images": [
      "assets/img/relogios/sg-vintage-amber-01.jpg",
      "assets/img/relogios/sg-vintage-amber-02.jpg",
      "assets/img/relogios/sg-vintage-amber-03.jpg"
    ],
    "colors": [
      "Creme"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Caixa redonda dourada com mostrador creme, algarismos romanos no 12, 3, 6 e 9 e ponteiros azuis. A pulseira croco marrom, com costura aparente, completa o visual vintage.",
    "para": "ela",
    "specs": {
      "Marca": "Saint Germain",
      "Modelo": "Vintage Amber",
      "Caixa": "Redonda, dourada",
      "Mostrador": "Creme, algarismos romanos",
      "Ponteiros": "Azuis",
      "Movimento": "Quartzo",
      "Pulseira": "Croco marrom, com costura aparente"
    }
  },
  {
    "id": "saint-germain-houston",
    "stock": 1,
    "escolha": "todo preto e de mostrador limpo, combina com qualquer roupa.",
    "code": "LR-13",
    "brand": "Saint Germain",
    "name": "Saint Germain Houston",
    "subtitle": "Preto · 40 mm · pulseira de malha",
    "collection": "saint-germain",
    "category": "Metal",
    "price": 239.9,
    "status": "disponivel",
    "badge": "Novidade",
    "images": [
      "assets/img/relogios/sg-houston-01.jpg",
      "assets/img/relogios/sg-houston-02.jpg",
      "assets/img/relogios/sg-houston-03.jpg"
    ],
    "colors": [
      "Preto"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Caixa redonda preta de 40 mm com mostrador preto, índices em traço e ponteiros prateados. Pulseira de malha preta, no estilo milanesa. Visual minimalista, sem números e sem data.",
    "specs": {
      "Marca": "Saint Germain",
      "Modelo": "Houston Full Black",
      "Caixa": "Redonda, preta, 40 mm",
      "Mostrador": "Preto, índices prateados em traço",
      "Ponteiros": "Prateados",
      "Movimento": "Quartzo",
      "Pulseira": "Malha preta, estilo milanesa"
    }
  },
  {
    "id": "casio-digital-prateado",
    "stock": 1,
    "escolha": "o digital prateado com visual dos anos 80 combina com qualquer roupa.",
    "code": "LR-14",
    "brand": "Casio",
    "name": "Casio Digital Prateado",
    "subtitle": "Digital · novo, nunca usado · pulseira prateada",
    "collection": "digital",
    "category": "Metal",
    "price": 149.9,
    "status": "disponivel",
    "badge": "Novidade",
    "images": [
      "assets/img/relogios/casio-digital-prateado-01.jpg",
      "assets/img/relogios/casio-digital-prateado-02.jpg"
    ],
    "colors": [
      "Branco"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Relógio digital com caixa pequena de cantos arredondados, mostrador branco e pulseira prateada, no visual vintage que voltou com força. O mostrador indica alarme, luz e os botões de modo e reset. Nunca foi usado: ainda está com a película de proteção.",
    "para": "ela",
    "specs": {
      "Marca": "Casio",
      "Tipo": "Digital",
      "Estado": "Novo, nunca usado, com película de proteção",
      "Caixa": "Prateada, quadrada de cantos arredondados",
      "Mostrador": "Branco, visor digital",
      "Funções indicadas no mostrador": "Alarme, luz, modo, start e reset",
      "Resistência à água": "Water resist (indicado no mostrador)",
      "Movimento": "Quartzo",
      "Pulseira": "Metal prateado"
    }
  },
  {
    "id": "pablo-raez-barril",
    "stock": 1,
    "escolha": "a caixa em formato de barril com algarismos romanos é diferente de tudo que ele já tem.",
    "code": "LR-18",
    "brand": "Pablo Raez",
    "name": "Pablo Raez Barril",
    "subtitle": "Branco · algarismos romanos · pulseira de aço",
    "collection": "aco",
    "category": "Aço",
    "price": 159.99,
    "status": "disponivel",
    "badge": "Novidade",
    "images": [
      "assets/img/relogios/barril-real-02.jpg",
      "assets/img/relogios/barril-real-01.jpg",
      "assets/img/relogios/barril-real-03.jpg"
    ],
    "colors": [
      "Branco"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Caixa polida em formato de barril (tonneau), mais larga no meio e curvada nas laterais, com mostrador branco e algarismos romanos pretos. Ponteiros prateados, ponteiro de segundos e data na posição das 6 horas. Pulseira de aço com elos.",
    "specs": {
      "Marca": "Pablo Raez",
      "Caixa": "Formato barril (tonneau), prateada",
      "Mostrador": "Branco, algarismos romanos",
      "Funções": "Horas, minutos, segundos e data às 6h",
      "Movimento": "Quartzo, a bateria",
      "Pulseira": "Aço, elos"
    }
  },
  {
    "id": "pablo-raez-raios",
    "stock": 1,
    "escolha": "o mostrador em raios reflete a luz de um jeito diferente a cada movimento do pulso.",
    "code": "LR-19",
    "brand": "Pablo Raez",
    "name": "Pablo Raez Presage",
    "subtitle": "Prata · mostrador em raios · pulseira de aço",
    "collection": "aco",
    "category": "Aço",
    "price": 159.99,
    "status": "disponivel",
    "badge": "Novidade",
    "images": [
      "assets/img/relogios/raios-real-02.jpg",
      "assets/img/relogios/raios-real-01.jpg",
      "assets/img/relogios/raios-real-03.jpg"
    ],
    "colors": [
      "Prata"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Mostrador prateado com textura em raios que saem do centro e refletem a luz, índices aplicados em bastão e data às 3 horas. Caixa redonda polida, ponteiros finos e pulseira de aço com elos.",
    "specs": {
      "Marca": "Pablo Raez",
      "Mostrador": "Prateado, textura em raios",
      "Índices": "Aplicados, em bastão",
      "Funções": "Horas, minutos, segundos e data às 3h",
      "Modelo": "Presage (escrito no mostrador)",
      "Movimento": "Quartzo, a bateria",
      "Pulseira": "Aço, elos"
    }
  },
  {
    "id": "pablo-raez-cronografo",
    "stock": 1,
    "escolha": "o visual esportivo com três submostradores chama atenção sem exagero.",
    "code": "LR-20",
    "brand": "Pablo Raez",
    "name": "Pablo Raez Cronógrafo",
    "subtitle": "Branco e preto · três submostradores · pulseira de aço",
    "collection": "aco",
    "category": "Aço",
    "price": 199.99,
    "status": "disponivel",
    "badge": "Novidade",
    "images": [
      "assets/img/relogios/cronografo-real-03.jpg",
      "assets/img/relogios/cronografo-real-02.jpg",
      "assets/img/relogios/cronografo-real-01.jpg"
    ],
    "colors": [
      "Branco"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Cronógrafo funcional: os dois botões ao lado da coroa ligam, param e zeram o cronômetro. Mostrador branco com três submostradores pretos, escala taquimétrica na borda e data entre as 4 e as 5 horas. Luneta com números gravados, pulseira de aço inoxidável com elos e resistência à água de 50 m (5 ATM).",
    "specs": {
      "Marca": "Pablo Raez",
      "Mostrador": "Branco, três submostradores pretos",
      "Escala": "Taquímetro na borda do mostrador",
      "Luneta": "Números gravados",
      "Caixa": "Liga de zinco, prateada",
      "Funções": "Horas, minutos, segundos, cronômetro e data",
      "Data": "Entre as 4 e as 5 horas",
      "Movimento": "Quartzo, a bateria",
      "Pulseira": "Aço inoxidável, elos",
      "Resistência à água": "50 m (5 ATM): respingos, chuva e lavar as mãos"
    }
  },
  {
    "id": "ciloa-vintage",
    "stock": 1,
    "escolha": "o quadradinho rosé com couro caramelo tem o charme dos relógios antigos.",
    "code": "LR-21",
    "brand": "Ciloa",
    "name": "Ciloa Deenkeen Rosé",
    "subtitle": "Rosé · numerais árabes · couro caramelo",
    "collection": "couro",
    "category": "Couro",
    "price": 139.9,
    "status": "disponivel",
    "badge": "Novidade",
    "images": [
      "assets/img/relogios/rose-real-03.jpg",
      "assets/img/relogios/rose-real-01.jpg",
      "assets/img/relogios/rose-real-02.jpg"
    ],
    "colors": [
      "Rosé"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Caixa quadrada pequena em tom rosé, mostrador branco com numerais árabes orientais (os números usados no Oriente Médio) e ponteiros rosé. Pulseira de couro marrom caramelo com costura aparente.",
    "para": "ela",
    "specs": {
      "Marca": "Ciloa",
      "Modelo": "Deenkeen (escrito no mostrador)",
      "Caixa": "Quadrada, pequena, rosé",
      "Mostrador": "Branco, numerais árabes orientais",
      "Funções": "Horas e minutos",
      "Movimento": "Quartzo, a bateria",
      "Pulseira": "Couro marrom caramelo, costura aparente"
    }
  },
  {
    "id": "21design-retangular",
    "stock": 1,
    "escolha": "o retangular prateado é delicado e combina com qualquer roupa.",
    "code": "LR-22",
    "brand": "21 Design",
    "name": "21 Design Retangular",
    "subtitle": "Prata · cantos chanfrados · pulseira de aço",
    "collection": "aco",
    "category": "Aço",
    "price": 119.9,
    "status": "disponivel",
    "badge": "Novidade",
    "images": [
      "assets/img/relogios/design21-real-02.jpg",
      "assets/img/relogios/design21-real-01.jpg",
      "assets/img/relogios/design21-real-03.jpg"
    ],
    "colors": [
      "Prata"
    ],
    "sizes": [
      "Único"
    ],
    "desc": "Caixa retangular pequena com cantos chanfrados, mostrador prateado com acabamento solar e índices em bastão. Ponteiros prateados, ponteiro de segundos e pulseira de aço com elos.",
    "para": "ela",
    "specs": {
      "Marca": "21 Design",
      "Caixa": "Retangular, cantos chanfrados, prateada",
      "Mostrador": "Prateado, efeito solar, índices em bastão",
      "Funções": "Horas, minutos e segundos",
      "Movimento": "Quartzo, a bateria",
      "Pulseira": "Aço, elos"
    }
  }
];
// @catalogo:fim

// ---------- Natal ----------
// ativo: true mostra a seção de Natal na home; depois do Natal, troque para false.
// chegando: relógios comprados que ainda não chegaram. Ficam só na seção de Natal, sem preço
// e sem página própria, com a foto do fornecedor. Quando a peça chegar, tire a foto, defina o
// preço e mova o relógio para LR.products.
// para: 'ele' ou 'ela', usado no filtro "Para ele / Para ela".
LR.natal = {
  ativo: true,
  ano: 2026,
  // último dia para pedir e receber em Marabá antes do Natal (2 dias úteis antes do dia 24).
  // A frase "Pedindo até …" some sozinha depois dessa data.
  ultimoDia: '2026-12-22',
  // Campanha "Tempo de presentear" (assets/natal.js e assets/natal.css). Cada parte pode ser desligada
  // apagando a linha dela; com ativo: false, o site volta inteiro ao visual de sempre.
  campanha: 'Natal 2026',
  // guia de presentes: um relógio real para cada tipo de pessoa
  // imagem: arte de campanha (assets/img/natal/campanha). O cartão marca "Arte de campanha";
  // a página de cada relógio continua com as fotos reais.
  guia: [
    { titulo: 'Para quem gosta do clássico', id: 'pablo-raez-romano', imagem: 'assets/img/natal/campanha/romano.jpg', texto: 'Algarismos romanos, mostrador quadriculado e couro preto croco.' },
    { titulo: 'Para quem gosta de elegância', id: 'technos-riviera', imagem: 'assets/img/natal/campanha/riviera.jpg', texto: 'Azul solar, luneta dourada e pulseira bicolor.' },
    { titulo: 'Para quem prefere o casual', id: 'pablo-raez-colmeia', imagem: 'assets/img/natal/campanha/colmeia-azul.jpg', texto: 'Aço prateado e relevo em colmeia, para usar todo dia.' },
    { titulo: 'Para surpreender alguém especial', id: 'pablo-raez-esmeralda', imagem: 'assets/img/natal/campanha/esmeralda.jpg', texto: 'Verde com efeito solar, que muda de tom com a luz.' },
  ],
  // arte da faixa "Não deixe para a última hora"
  bannerArte: { id: 'pablo-raez-colmeia-branco', imagem: 'assets/img/natal/campanha/colmeia-branco.jpg' },
  // anúncios da campanha (artes do dono da loja), na seção "Anúncios de Natal" da home.
  // Cada um só aparece se todos os relógios dele estiverem à venda. Só entram artes em que o relógio é igual ao real.
  // fundo (opcional): para artes em 4:5, mostra a arte inteira no cartão 3:4 e preenche a sobra com a cor da borda dela.
  anuncios: [
    { imagem: 'assets/img/natal/anuncios/natal-boxy-25.jpg', titulo: 'Feliz Natal', ids: ['saint-germain-boxy-bicolor'], fundo: '#f2ece0' },
    { imagem: 'assets/img/natal/anuncios/natal-prata-boas-festas.jpg', titulo: 'Boas festas', ids: ['pablo-raez-prata'], fundo: '#c82a40' },
    { imagem: 'assets/img/natal/anuncios/natal-retangular-25.jpg', titulo: 'Natal em grade', ids: ['pablo-raez-retangular'], fundo: '#e3e3e3' },
    { imagem: 'assets/img/natal/anuncios/ano-novo-barril-2027.jpg', titulo: 'Feliz 2027', ids: ['pablo-raez-barril'], fundo: '#f2ebd8' },
    { imagem: 'assets/img/natal/anuncios/riviera-redoma.jpg', titulo: 'Natal na redoma', ids: ['technos-riviera'] },
    { imagem: 'assets/img/natal/anuncios/tres-relogios.jpg', titulo: 'Tempo de presentear', ids: ['pablo-raez-rosa-dos-ventos', 'technos-riviera', 'pablo-raez-esmeralda'] },
    { imagem: 'assets/img/natal/anuncios/riviera-classico.jpg', titulo: 'Clássico e atemporal', ids: ['technos-riviera'] },
  ],
  // seleção de Natal: relógios em mini vitrines (plataforma + cúpula de vidro). Recorte: 600 × 828, mostrador no centro
  selecao: [
    { id: 'technos-riviera', recorte: 'assets/img/natal/vitrine/riviera.webp' },
    { id: 'pablo-raez-rosa-dos-ventos', recorte: 'assets/img/natal/vitrine/rosa.webp' },
    { id: 'sunlifex-cronografo', recorte: 'assets/img/natal/vitrine/sunlifex.webp' },
    { id: 'pablo-raez-esmeralda', recorte: 'assets/img/natal/vitrine/esmeralda.webp' },
  ],
  chegando: [],
};

// Fotos que passam no topo da home, de ponta a ponta. Cada uma leva ao produto indicado.
// wide: foto deitada para o computador (ideal 2400 px de largura, proporção perto de 16:9 ou 2:1),
//       com uma versão de 1200 px ao lado (nome-1200.jpg).
// img:  foto vertical usada no celular.
// pos:  ponto da foto que fica sempre visível ao cortar (opcional, padrão '50% 50%').
LR.hero = [
  { wide: IMG + 'hero-colmeia.jpg', img: IMG + 'colmeia-02.jpg', id: 'pablo-raez-colmeia', pos: '40% 50%' },
  { wide: IMG + 'hero-riviera.jpg', img: IMG + 'riviera-02.jpg', id: 'technos-riviera', pos: '62% 45%' },
  { wide: IMG + 'hero-rosa.jpg', img: IMG + 'rosa-06.jpg', id: 'pablo-raez-rosa-dos-ventos', pos: '60% 50%' },
  { wide: IMG + 'hero-romano.jpg', img: IMG + 'romano-01.jpg', id: 'pablo-raez-romano', pos: '50% 50%' },
];

LR.articles = [
  { slug: 'relogio-feminino', title: 'Relógio feminino: tamanho, formato e como combinar', kicker: 'Guia', date: '2026-12-03', cover: IMG + 'sg-boxy-bicolor-02.jpg', excerpt: 'O que olhar na hora de escolher e o que está em alta: caixa pequena, formato quadrado e bicolor.', body: [
    'Nos últimos anos, os relógios grandes tomaram conta dos pulsos. Agora, revistas de moda e lojas apontam o caminho contrário: caixas menores, formatos clássicos e metais misturados. Veja o que olhar na hora de escolher um relógio feminino.',
    'Comece pelo tamanho da caixa, medido em milímetros de um lado ao outro, sem contar a coroa. Para a maioria dos pulsos femininos, caixas de 32 a 38 mm são consideradas o tamanho padrão. Quem tem o pulso fino costuma se dar melhor com modelos menores, abaixo de 30 mm, que ficam delicados e não sobram nas laterais. Uma regra prática: as pontas da caixa, onde a pulseira encaixa, não devem passar da largura do pulso.',
    'Depois, o formato. O redondo é o mais versátil e combina com tudo. O quadrado e o retangular voltaram com força: são formatos de linhas retas, inspirados em relógios clássicos, que vão bem tanto com roupa de trabalho quanto com vestido de festa.',
    'Dourado, prateado ou bicolor? A dica mais simples é combinar com as joias que você mais usa. Se anel, brinco e pulseira são dourados, vá de dourado; se são de prata, de prateado. O bicolor, que mistura os dois, é a escolha de quem usa joias das duas cores, e aparece em várias listas de tendências de 2026.',
    'Repare no mostrador. Branco ou creme, com índices em traço, é o mais fácil de combinar. Algarismos romanos e ponteiros azuis dão o ar vintage, outra tendência que continua forte. Mostrador e caixa pretos são para quem prefere um visual minimalista.',
    'Por fim, a pulseira. Os elos de metal são resistentes, aguentam o dia a dia e o ajuste é feito tirando elos. A pulseira com textura croco é mais leve e tem cara de relógio antigo, mas pede cuidado com água e perfume.',
    'Na hora de usar, relógio pequeno combina com pulseiras finas no mesmo pulso. Use o relógio sozinho em ocasiões formais e, no dia a dia, junto com uma ou duas pulseiras delicadas. Evite empilhar peças grossas, que escondem o mostrador.',
    'Na vitrine da LU.RICOS, a coleção Saint Germain tem quatro femininos nessa linha: o Boxy Bicolor, quadrado; os Mini Belle de 24 mm, dourado e prateado; e o Vintage Amber, com algarismos romanos e pulseira croco marrom. Em Marabá, entregamos em até 2 dias úteis, e pedindo até 22 de dezembro chega antes do Natal. Se ficar em dúvida, mande a medida do pulso pelo WhatsApp que a gente ajuda a escolher.',
  ] },
  { slug: 'aco-ou-couro', title: 'Aço ou couro?', kicker: 'Guia', date: '2026-11-06', cover: IMG + 'rosa-05.jpg', excerpt: 'As duas pulseiras têm vantagens. O que muda é o seu dia a dia.', body: [
    'A pulseira de aço é a mais resistente. Aguenta suor, respingos e uso diário sem marcar, e combina tanto com roupa social quanto com camiseta. É um pouco mais pesada no pulso, e o ajuste é feito tirando ou colocando elos.',
    'A pulseira de couro é mais leve e confortável, e dá ao relógio um ar mais clássico. Ela pede um pouco mais de cuidado: evite molhar e não passe perfume ou creme direto nela. Com o tempo, o couro amacia e se molda ao pulso.',
    'Se você vai usar todo dia e quer esquecer que está de relógio, vá de aço. Se quer algo mais leve e elegante, para trabalho e ocasiões especiais, o couro é a escolha.',
  ] },
  { slug: 'como-cuidar', title: 'Como cuidar do seu relógio', kicker: 'Cuidado', date: '2026-11-06', cover: IMG + 'rosa-04.jpg', excerpt: 'Alguns hábitos simples fazem o relógio durar muitos anos com cara de novo.', body: [
    'Limpe com um pano macio e seco. No aço, um pano levemente úmido tira a sujeira entre os elos; seque bem em seguida. No couro, só pano seco.',
    'Resistência à água não é o mesmo que poder mergulhar. Relógios marcados como water resistant aguentam respingos e chuva. Os de 50 metros aguentam lavar as mãos e chuva forte, mas não são feitos para piscina ou mar.',
    'Evite acertar a data entre 21h e 3h, quando o mecanismo está trocando o dia. E, se o relógio for de quartzo, troque a bateria assim que ele começar a atrasar.',
  ] },
  { slug: 'por-que-quartzo', title: 'Por que quartzo', kicker: 'Mecanismo', date: '2026-11-06', cover: IMG + 'colmeia-04.jpg', excerpt: 'Preciso, prático e quase sem manutenção. Entenda o mecanismo dos relógios da vitrine.', body: [
    'Um relógio de quartzo usa uma bateria e um pequeno cristal que vibra numa frequência constante. É isso que faz ele marcar a hora com tanta precisão, sem precisar dar corda.',
    'Na prática, você coloca no pulso e esquece. A manutenção se resume à troca da bateria a cada poucos anos, que qualquer relojoaria faz em minutos.',
  ] },
  { slug: 'presente-de-natal', title: 'Como escolher um relógio para presentear no Natal', kicker: 'Natal', date: '2026-11-27', cover: IMG + 'riviera-01.jpg', excerpt: 'Cinco perguntas que ajudam a acertar o relógio de quem você ama.', body: [
    'Comece pelo jeito da pessoa, não pelo relógio. Quem usa roupa social no trabalho costuma combinar com um mostrador limpo e pulseira de aço ou de couro preto. Quem vive de camiseta e tênis prefere algo mais robusto, como um modelo com visual de cronógrafo. E quem gosta de chamar atenção aproveita bem um mostrador colorido, verde ou azul.',
    'Depois, escolha a pulseira. A de aço é a mais resistente e aguenta o dia a dia sem marcar. A de couro é mais leve e tem um ar mais clássico, mas pede cuidado com água. Se você não sabe a medida do pulso de quem vai ganhar, a pulseira de aço é a escolha mais segura: ela é ajustada tirando elos, em poucos minutos.',
    'Olhe também as funções. Data e dia da semana são úteis para quem tem rotina cheia. Algarismos romanos dão um ar tradicional; índices em bastão deixam o relógio mais moderno.',
    'Pense no orçamento sem vergonha de dizer. Um relógio de R$ 129,99 bem escolhido faz mais efeito do que um caro que não combina com a pessoa. Se ficar em dúvida entre dois, mande os dois no WhatsApp com uma frase sobre quem vai ganhar, que a gente ajuda a decidir.',
    'Por fim, não deixe para a última hora. Em Marabá, entregamos em até 2 dias úteis: pedindo até 22 de dezembro, o presente chega antes do Natal. Avise no pedido que é presente.',
  ] },
];

LR.format = {
  price(n) { return n.toLocaleString('pt-BR', { style: 'currency', currency: LR.brand.currency }); },
  date(iso) { const d = new Date(iso + 'T12:00:00'); return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).replace('.', ''); },
};
LR.byId = id => LR.products.find(p => p.id === id);
// estoque verdadeiro: só aparece quando é 1, 2 ou 3 unidades
LR.stockLabel = (p, longo) => {
  if (!p || p.status === 'esgotado' || !p.stock || p.stock > 3) return '';
  if (p.stock === 1) return longo ? 'Peça única · não perca' : 'Peça única';
  return longo ? `Últimas ${p.stock} unidades` : `Últimas ${p.stock}`;
};
// prazo de Natal: devolve a data (dd/mm) enquanto ainda dá tempo, senão ''
LR.natalPrazo = () => {
  const N = LR.natal; if (!N || !N.ativo || !N.ultimoDia) return '';
  const hoje = new Date(), lim = new Date(N.ultimoDia + 'T23:59:59');
  return hoje <= lim ? N.ultimoDia.slice(8, 10) + '/' + N.ultimoDia.slice(5, 7) : '';
};
// Cada relógio e cada artigo tem uma página própria, já com o conteúdo no HTML
// (gerada por scripts/seo.mjs), para o Google e as IAs lerem sem JavaScript.
LR.url = {
  product: p => `relogio-${p.id}.html`,
  article: a => `artigo-${a.slug}.html`,
};
LR.collection = slug => LR.collections.find(c => c.slug === slug);

/* ---------- Busca e filtros da vitrine ----------
   Usados pela vitrine (loja.html) e pela busca do menu.
   Público: relógio com "para: 'ela'" é feminino; os outros entram em masculino
   (a mesma regra do filtro "Para ele / Para ela" do Natal). */
LR.norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
LR.publico = p => p.para === 'ela' ? 'ela' : 'ele';
LR.PUBLICOS = [['ele', 'Masculino'], ['ela', 'Feminino']];
/* "Feminino" ou "Masculino": aparece no card, na página do relógio e no título da página,
   para a pessoa saber o público sem precisar perguntar */
LR.genero = p => LR.publico(p) === 'ela' ? 'Feminino' : 'Masculino';

/* ---------- Ajustes feitos pelo painel ----------
   O painel da loja (luricos-painel.vercel.app) grava preço, estoque, status e textos
   num banco (Supabase). O site busca esses ajustes ao abrir e aplica por cima deste
   arquivo. Se o banco não responder, vale o que está escrito aqui.
   A chave abaixo é pública (só deixa LER a tabela catalogo; gravar exige o login do dono). */
LR.AJUSTES = {
  url: 'https://stqspnpwhcwkhpgvxgcr.supabase.co/rest/v1/catalogo?select=produto_id,dados',
  chave: 'sb_publishable_zY5RpEIoqxW4R5dpNcn3Wg_w24sgN2Z',
  campos: {
    name: 'texto', subtitle: 'texto', desc: 'texto', escolha: 'texto',
    price: 'preco', stock: 'qtd',
    status: ['disponivel', 'esgotado', 'encomenda'], badge: ['', 'Novidade', 'Destaque'], para: ['ela', 'ele'],
  },
};
LR.ajusteValido = (campo, v) => {
  const t = LR.AJUSTES.campos[campo];
  if (Array.isArray(t)) return t.includes(v);
  if (t === 'texto') return typeof v === 'string' && v.length <= 2000;
  if (t === 'preco') return typeof v === 'number' && v > 0 && v < 100000;
  if (t === 'qtd') return Number.isInteger(v) && v >= 0 && v < 1000;
  return false;
};
// Aplica as linhas do banco ([{ produto_id, dados }]). Sempre parte dos valores originais deste
// arquivo, então um ajuste apagado no painel volta ao valor daqui.
// Começa a buscar os ajustes já aqui (primeiro arquivo da página), em paralelo com o
// resto do site; o app.js só espera a resposta se ela ainda não chegou.
LR.ajustesBusca = (typeof window !== 'undefined' && window.fetch && window.document)
  ? fetch(LR.AJUSTES.url, { headers: { apikey: LR.AJUSTES.chave }, cache: 'no-store' })
      .then(r => r.ok ? r.json() : Promise.reject(new Error(String(r.status))))
  : null;
if (LR.ajustesBusca) LR.ajustesBusca.catch(() => {});
LR.aplicarAjustes = (() => {
  const base = new Map();
  return (linhas, produtos = LR.products) => {
    const campos = Object.keys(LR.AJUSTES.campos);
    for (const p of produtos) {
      if (!base.has(p)) base.set(p, Object.fromEntries(campos.map(k => [k, p[k]])));
      Object.assign(p, base.get(p));
    }
    for (const l of Array.isArray(linhas) ? linhas : []) {
      const p = l && produtos.find(x => x.id === l.produto_id);
      if (!p || !l.dados || typeof l.dados !== 'object') continue;
      for (const k of campos) if (k in l.dados && LR.ajusteValido(k, l.dados[k])) p[k] = l.dados[k];
    }
    return produtos;
  };
})();
LR.PRECOS = [
  { k: 'ate-150', label: 'Até R$ 150', min: 0, max: 150 },
  { k: '150-250', label: 'R$ 150 a R$ 250', min: 150, max: 250 },
  { k: '250-400', label: 'R$ 250 a R$ 400', min: 250, max: 400 },
  { k: 'acima-400', label: 'Acima de R$ 400', min: 400, max: Infinity },
];
LR.faixaPreco = p => LR.PRECOS.find(f => p.price > f.min && p.price <= f.max) || LR.PRECOS[0];
// texto em que a busca procura: nome, marca, código, descrição, cores, ficha técnica e coleção
LR.textoBusca = p => LR.norm([
  'relogio', p.name, p.brand, p.code, p.subtitle, p.category, p.desc,
  (LR.collection(p.collection) || {}).name, ...(p.colors || []), ...Object.values(p.specs || {}),
  LR.publico(p) === 'ela' ? 'feminino mulher para ela' : 'masculino homem para ele',
].join(' '));
// todas as palavras digitadas precisam aparecer no começo de alguma palavra do relógio
// (sem acento; "dour" acha "dourado", "dourados" também; "casio" não acha "ocasiões")
LR.combina = (p, q) => {
  const palavras = LR.norm(q).split(/[^a-z0-9]+/).filter(Boolean);
  if (!palavras.length) return true;
  const t = LR.textoBusca(p).split(/[^a-z0-9]+/);
  const tem = w => t.some(x => x.startsWith(w));
  return palavras.every(w => tem(w) || (w.length > 3 && w.endsWith('s') && tem(w.slice(0, -1))));
};
// filtros: { q, para, marca, preco, cat, col } (vazio ou 'todos' = sem filtro)
LR.filtrar = (lista, f = {}) => lista.filter(p =>
  (!f.q || LR.combina(p, f.q)) &&
  (!f.para || LR.publico(p) === f.para) &&
  (!f.marca || p.brand === f.marca) &&
  (!f.preco || LR.faixaPreco(p).k === f.preco) &&
  (!f.cat || f.cat === 'todos' || p.category === f.cat) &&
  (!f.col || p.collection === f.col));

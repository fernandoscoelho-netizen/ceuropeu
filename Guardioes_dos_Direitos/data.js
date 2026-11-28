// Guardiões dos Direitos: dados e textos (PT-PT)
const ART={
1:['Livres e iguais','Todos os seres humanos nascem livres e iguais em dignidade e em direitos. Têm razão e consciência e devem agir uns com os outros com espírito de fraternidade.'],
2:['Sem discriminação','Os direitos são de todos, sem distinção de cor da pele, sexo, língua, religião, opinião, origem, riqueza ou qualquer outra condição.'],
3:['Vida, liberdade e segurança','Todas as pessoas têm direito à vida, à liberdade e à segurança pessoal.'],
4:['Ninguém é escravo','Ninguém pode ser mantido em escravatura ou em servidão.'],
5:['Sem tortura','Ninguém pode ser torturado nem tratado de forma cruel, desumana ou humilhante.'],
6:['Reconhecido como pessoa','Todas as pessoas têm o direito de ser reconhecidas como pessoa perante a lei, em qualquer lugar.'],
7:['Iguais perante a lei','A lei é igual para todos e protege todos contra a discriminação.'],
8:['Direito a pedir justiça','Quem vê os seus direitos desrespeitados pode pedir ajuda aos tribunais do seu país.'],
9:['Sem prisão injusta','Ninguém pode ser preso, detido ou exilado sem um motivo justo.'],
10:['Julgamento justo','Todas as pessoas têm direito a ser ouvidas por um tribunal independente e imparcial.'],
11:['Inocente até prova','Todas as pessoas são consideradas inocentes até que se prove o contrário, num julgamento justo.'],
12:['Privacidade','Ninguém se pode intrometer sem razão na tua vida privada, na tua família, na tua casa ou nas tuas mensagens, nem atacar o teu bom nome.'],
13:['Liberdade de circular','Todas as pessoas podem circular dentro do seu país, sair de qualquer país, incluindo o seu, e regressar ao seu país.'],
14:['Direito de asilo','Quem é perseguido tem o direito de procurar refúgio e proteção noutro país.'],
15:['Nacionalidade','Todas as pessoas têm direito a uma nacionalidade, e ninguém pode ser privado dela sem razão.'],
16:['Casar e ter família','Os adultos podem casar-se e constituir família por vontade livre de ambos. A família deve ser protegida.'],
17:['Direito a ter bens','Todas as pessoas podem ter bens, sozinhas ou com outras, e ninguém lhos pode tirar sem razão.'],
18:['Pensamento, consciência e religião','Todas as pessoas são livres de pensar, de ter as suas convicções e de praticar ou mudar de religião.'],
19:['Liberdade de expressão','Todas as pessoas podem ter opiniões e exprimi-las, e procurar, receber e partilhar informação por qualquer meio.'],
20:['Reunião e associação','Todas as pessoas se podem reunir em paz e juntar-se a associações, e ninguém pode ser obrigado a pertencer a uma.'],
21:['Participar no governo','Todas as pessoas podem participar na vida política do seu país, votar em eleições livres e ter acesso aos serviços públicos.'],
22:['Segurança social','Todas as pessoas têm direito à segurança social e aos direitos económicos, sociais e culturais de que precisam para viver com dignidade.'],
23:['Trabalho justo','Todas as pessoas têm direito a trabalhar em condições justas, a salário igual por trabalho igual e a juntar-se a sindicatos.'],
24:['Descanso e lazer','Todas as pessoas têm direito a descansar, a ter tempo livre e a férias pagas.'],
25:['Vida digna','Todas as pessoas têm direito a alimentação, casa, roupa, cuidados de saúde e apoio quando precisam. As mães e as crianças merecem cuidados especiais.'],
26:['Educação','Todas as pessoas têm direito à educação. O ensino básico deve ser gratuito, e a educação deve promover a compreensão, a tolerância e a amizade entre os povos.'],
27:['Cultura e ciência','Todas as pessoas podem participar na vida cultural, gozar das artes e partilhar os benefícios da ciência. Os autores têm direitos sobre as suas obras.'],
28:['Um mundo justo','Todas as pessoas têm direito a uma ordem social e internacional em que estes direitos possam ser cumpridos.'],
29:['Deveres para com os outros','Todos temos deveres para com a comunidade. Os nossos direitos só podem ser limitados para respeitar os direitos dos outros.'],
30:['Ninguém os pode tirar','Nada nesta Declaração pode ser usado para destruir os direitos e as liberdades que ela proclama.']
};

const ZONES={
 praca:{name:'Praça das Bandeiras',r:[900,700,1660,1820],guide:'amara',ch:6,page:2,group:['Justiça e lei para todos',[15,7,8,10,11]]},
 biblio:{name:'Biblioteca',r:[1720,1060,2460,1820],guide:'leonor',ch:1,page:19,group:['Aprender, criar e participar',[26,27,21]]},
 jardins:{name:'Jardins',r:[100,720,840,1820],guide:'tomas',ch:23,page:25,group:['Trabalho, família e vida digna',[24,22,17,16]]},
 patio:{name:'Pátio das Crianças',r:[1720,120,2460,940],guide:'mei',ch:14,page:18,group:['Circular, juntar-se e estar seguro',[13,20,9,12]]},
 assembleia:{name:'Sala da Assembleia',r:[900,120,1660,620],guide:'abebe',ch:28,page:30,group:['Vida, liberdade e deveres',[3,29,4,5]]}
};
const ZORDER=['praca','biblio','jardins','patio','assembleia'];
const GATES=[
 {z:'biblio',r:[1610,1376,1770,1504]},
 {z:'jardins',r:[790,1236,950,1364]},
 {z:'patio',r:[2036,890,2164,1110]},
 {z:'assembleia',r:[1216,570,1344,750]}
];
const HOURS=['17h30','18h40','19h50','21h00','22h10','23h20'];

// Páginas escondidas: uma por zona
const PAGES={
 2:{z:'praca',x:1606,y:822,name:'o mastro mais alto',
  rid:'Há bandeiras de muitas cores e nenhuma vale mais do que outra. Procura aos pés do mastro mais alto, onde a bandeira de todos ondula.',
  h:['As bandeiras estão em arco, na parte de cima da praça, junto à Assembleia.','O mastro mais alto tem a bandeira com o sol e os círculos. Fica no canto de cima, à direita.','Segue o feixe de luz: a página está aos pés desse mastro.'],
  code:'Na margem da página alguém escreveu: «1.º algarismo do código = o número deste artigo».'},
 19:{z:'biblio',x:1830,y:1476,name:'o globo',
  rid:'Uma ideia pode dar a volta ao mundo sem passaporte. Procura o sítio onde o mundo inteiro cabe nas tuas mãos e gira sem parar.',
  h:['Na biblioteca há um objeto redondo que mostra todos os continentes.','Fica perto da entrada que vem da praça, à esquerda.','Segue o feixe de luz até ao globo.'],
  code:''},
 25:{z:'jardins',x:300,y:1570,name:'a laranjeira',
  rid:'Comida na mesa, um teto e cuidados quando estamos doentes. Procura a árvore que dá fruta a quem passa, ao lado da horta.',
  h:['Nos jardins há uma árvore cheia de laranjas.','Fica no canto de baixo, à esquerda, junto aos canteiros da horta.','Segue o feixe de luz até à laranjeira.'],
  code:''},
 18:{z:'patio',x:2300,y:446,name:'a árvore dos desejos',
  rid:'Cada fita guarda um pensamento diferente e todos ficam pendurados lado a lado, sem que nenhum apague o outro. Procura a árvore dos desejos.',
  h:['No pátio há uma árvore com fitas coloridas atadas aos ramos.','Fica no canto de cima, à direita, longe da tenda.','Segue o feixe de luz até à árvore das fitas.'],
  code:''},
 30:{z:'assembleia',x:1600,y:168,name:'o vitral',
  rid:'Nenhuma sombra apaga a luz que atravessa as cores. Procura onde a luz se transforma em cores, na sala onde se vota.',
  h:['Na Assembleia, olha para a parede do fundo.','É uma janela de vidros coloridos, à direita do palco.','Segue o feixe de luz até ao vitral.'],
  code:''}
};
const CODECLUES=[
 {t:'1.º algarismo: o número do artigo que encontraste aos pés do mastro mais alto.',need:()=>S.arts.includes(2)},
 {t:'2.º algarismo: o número do artigo que a Hansa Mehta corrigiu.',need:()=>S.arts.includes(1)},
 {t:'3.º algarismo: conta os girassóis que guardam a homenagem a Eleanor Roosevelt, nos jardins.',need:()=>S.q.jardins>=1}
];

const SEEDS=[[1000,900],[1600,1700],[1140,1250],[150,1000],[700,1700],[480,800],[1760,1750],[2400,1300],[2100,1130],[1760,420],[2400,250],[2050,880],[960,580],[1620,380]];

// Desafio da praça: fichas de visitantes
const DOCS=[
 {id:'lanim',n:'Lani Moreira',t:'Lenço azul. Veio com uma excursão da escola.',ok:false},
 {id:'lani',n:'Lani Tane',t:'Lenço amarelo. Veio com a família.',ok:true},
 {id:'tavita',n:'Tavita Tane',t:'Barba, sem óculos. Veio sozinho, em trabalho.',ok:false},
 {id:'sione',n:'Sione Tane',t:'Barba e óculos. Veio com a família.',ok:true},
 {id:'marta',n:'Marta Silva',t:'Óculos e cabelo apanhado. Veio com o marido.',ok:false}
];
// Biblioteca: cronologia
const ORDER=[
 ['1946','É criada a Comissão dos Direitos Humanos, que Eleanor Roosevelt vai presidir.'],
 ['1947','John Humphrey escreve o primeiro rascunho e René Cassin reorganiza-o.'],
 ['setembro de 1948','A Declaração chega à Assembleia Geral, reunida em Paris.'],
 ['10 de dezembro de 1948','A Declaração é aprovada em Paris, no Palais de Chaillot.']
];
// Jardins: direitos e situações
const MATCH=[
 ['A Rosa e o Tomás fazem o mesmo trabalho e devem ganhar o mesmo.',23],
 ['Depois de um dia nos jardins, a Rosa precisa de tempo para descansar e de férias.',24],
 ['O Tomás torceu um pé e precisa de ir ao centro de saúde.',25],
 ['A Rosa quer escrever ao jornal a contar a situação.',19]
];
// Pátio: seis línguas
const LANGS=[
 ['Inglês','All human beings are born free and equal in dignity and rights.'],
 ['Francês','Tous les êtres humains naissent libres et égaux en dignité et en droits.'],
 ['Espanhol','Todos los seres humanos nacen libres e iguales en dignidad y derechos.'],
 ['Russo','Все люди рождаются свободными и равными в своем достоинстве и правах.'],
 ['Chinês','人人生而自由，在尊严和权利上一律平等。'],
 ['Árabe','يولد جميع الناس أحرارًا متساوين في الكرامة والحقوق.']
];
// Assembleia: delegados indecisos
const DOUBTS={
 ingrid:{q:'Uma declaração não é uma lei. É só papel. Para que serve?',o:['Para nada, mas fica bonita na parede.','É um ideal comum para todos os povos, e o artigo 28 pede um mundo onde estes direitos se cumpram.','Serve para castigar quem não a cumprir.'],a:1,
  ok:'Um ideal comum, que todos podem usar para exigir mais... Tens razão. Conta com o meu voto.'},
 kofi:{q:'E se alguém usar estas palavras para tirar direitos aos outros?',o:['O artigo 30 diz que nada na Declaração pode ser usado para destruir estes direitos.','Então é melhor não escrever nada.','Isso nunca acontece.'],a:0,
  ok:'Uma Declaração que se protege a si própria. Gosto disso! Voto a favor.'},
 lucia:{q:'Estes direitos são só para quem nasceu num país rico?',o:['Sim, primeiro os países ricos.','Depende do passaporte.','São de todos, sem distinção de origem, língua ou riqueza. É o artigo 2.'],a:2,
  ok:'De todos, sem exceção. Era isso que eu precisava de ouvir. Podes contar comigo.'}
};

// Dilemas da vida dos alunos
const DIL=[
 {z:'patio',t:'Um colega novo excluído',q:'Na tua turma chega a Nour, que ainda está a aprender português. No intervalo, o grupo diz: «Ela não percebe as regras, não pode jogar.» O que fazes?',
  o:['Explico as regras com gestos e convido a Nour para a minha equipa.','Fico calado para não arranjar confusão.','Digo que ela pode ficar a ver de fora.'],
  c:['A Nour jogou na tua equipa e ensinou a todos uma palavra na língua dela. Hoje está sentada ao teu lado.','A Nour ficou a ver de fora, mas a Mei sentou-se com ela. Amanhã ainda podes ir ter com ela e convidá-la.','A Nour viu o jogo de fora. Ver também ensina: amanhã já conhece as regras e pode entrar, se alguém a convidar.']},
 {z:'biblio',t:'Um boato na turma',q:'Recebes no telemóvel uma mensagem: «Sabem o que dizem do Rui?…» Pedem-te para a reencaminhar a toda a turma. O que fazes?',
  o:['Reencaminho, toda a gente já sabe.','Não reencaminho e digo ao grupo que isto magoa o Rui.','Apago a mensagem e não digo nada.'],
  c:['O boato espalhou-se e o Rui passou uma semana difícil. Ainda vais a tempo de lhe pedir desculpa: o artigo 12 protege o bom nome de todos.','O boato parou em ti. Outros dois colegas seguiram o teu exemplo, e o Rui nem chegou a saber.','O boato não passou por ti. Da próxima vez, dizer ao grupo que magoa pode travá-lo de vez.']},
 {z:'jardins',t:'O aparelho auditivo do Rafael',q:'Na visita, um colega imita o Rafael e goza com o aparelho auditivo dele. Alguns riem-se. O que fazes?',
  o:['Digo ao colega para parar e fico ao lado do Rafael.','Rio-me também, para não ficar de fora.','Falo com o Rafael mais tarde, quando estivermos sozinhos.'],
  c:['O colega parou e, no fim, até perguntou ao Rafael como funciona o aparelho. O Rafael guardou-te um lugar na cerimónia.','O Rafael ficou triste, mas percebeu que te sentiste pressionado. Um pedido de desculpa sincero ainda resolve muito.','O Rafael gostou muito da tua conversa. Na próxima vez, ter alguém ao lado no momento também vai ajudar.']},
 {z:'assembleia',t:'Uma votação injusta',q:'A turma vota o destino da visita de estudo. Três colegas faltaram nesse dia e o delegado diz: «Paciência, votam os que cá estão.» O que fazes?',
  o:['Proponho repetir a votação quando todos estiverem presentes.','Aceito: a maioria já decidiu.','Voto duas vezes, para compensar os que faltaram.'],
  c:['A votação repetiu-se com todos e ganhou outro destino. Ninguém se sentiu deixado de fora.','A visita fez-se, mas os três colegas sentiram que a voz deles não contou. Para a próxima, a turma combinou esperar por todos.','O teu voto duplo foi anulado e a turma riu-se. A ideia de pensar nos ausentes era boa: a turma decidiu repetir a votação.']}
];
const DBEST=[0,1,0,0];

// Perspetivas sorteadas
const PERSP={
 ana:{intro:'A Ana anda de cadeira de rodas e conhece todas as rampas desta casa. Hoje vai contigo e vai contar-te o que vê.',
  z:{praca:'«Viste a cara do Kiri quando viu os pais? Também já me perdi numa estação. Ter um nome e um cartão faz diferença.»',biblio:'«A rampa da biblioteca é a melhor da cidade. Quando alguém pensa em todos, toda a gente entra.»',jardins:'«A Rosa vai conseguir. Às vezes só falta alguém dizer as coisas em voz alta.»',patio:'«A Nour riu-se pela primeira vez hoje. Reparaste?»',assembleia:'«Votar é dizer: eu conto. Mal posso esperar por amanhã!»'},
  end:'A Ana subiu a rampa do Palais de Chaillot e disse: «Afinal, a Declaração também foi escrita a pensar em mim.»'},
 leo:{intro:'O Leo tem 9 anos e veio de visita com a avó. Faz perguntas sobre tudo, e hoje as perguntas dele são as tuas pistas.',
  z:{praca:'«Porque é que o Kiri precisava de um cartão? Ele é uma pessoa, não chega?» Chega, Leo. É o artigo 6.',biblio:'«Uma palavra muda tudo? Homens, seres humanos... ah, já percebi!»',jardins:'«Se fazem o mesmo trabalho, ganham o mesmo. Até eu sei isso!»',patio:'«Eu também quero aprender a dizer olá em seis línguas!»',assembleia:'«Os adultos também têm dúvidas? Pensava que sabiam tudo.»'},
  end:'O Leo adormeceu no colo da avó no fim da cerimónia, com o certificado na mão.'},
 yuki:{intro:'A Yuki quer ser jornalista e anda sempre com um caderno. Hoje vai escrever a reportagem da tua missão.',
  z:{praca:'«Título: Kiri reencontra os pais. Artigo 6 de volta!»',biblio:'«A Hansa Mehta mudou uma palavra e mudou o mundo. Isto é notícia!»',jardins:'«Vou entrevistar a Rosa. Salário igual por trabalho igual: escrevi em letras grandes.»',patio:'«A mesma frase em seis línguas. Vou pôr todas na minha reportagem.»',assembleia:'«Três delegados convencidos. Estás a fazer história, sabias?»'},
  end:'A reportagem da Yuki chamava-se «Uma noite para lembrar 1948» e terminava com o teu nome.'},
 rafael:{intro:'O Rafael usa um aparelho auditivo e repara em sons que mais ninguém ouve. Hoje vai ajudar-te a ouvir as pistas.',
  z:{praca:'«Ouvi a mãe do Kiri a chamar por ele antes de toda a gente. Ainda bem que o encontrámos.»',biblio:'«Na biblioteca o silêncio é tão bom. Dá para ouvir as páginas a virar.»',jardins:'«Os patos fazem um som engraçado. E a Rosa falou baixinho, mas firme. Gostei.»',patio:'«Seis línguas, seis músicas diferentes. Todas dizem o mesmo.»',assembleia:'«Quando todos aplaudirem, vou baixar um bocadinho o volume do aparelho!»'},
  end:'No fim, o Rafael ensinou-te a dizer «obrigado» em língua gestual portuguesa.'}
};

// Redatores e defensores (contributos; só as citações marcadas como reais são palavras textuais)
const DRAFTERS={
 eleanor:{n:'Eleanor Roosevelt',w:'Estados Unidos · presidiu à comissão de redação',L:{k:0,s:'bun',hc:4,sh:'#3d5a8a',p:'#2b3550',f:'#2a2a2a',a:['pearls'],sk:'#2b3550'},
  say:['Presidi à comissão que escreveu a Declaração. Discutimos durante quase dois anos, com pessoas de culturas muito diferentes.','No fim, ninguém votou contra. Foi o primeiro texto em que tantos países disseram, juntos, que os direitos são de todos.'],
  q:'«Onde começam, afinal, os direitos humanos universais? Em pequenos lugares, perto de casa…»',src:'Citação real, discurso nas Nações Unidas, 1958'},
 cassin:{n:'René Cassin',w:'França · jurista',L:{k:0,s:'bald',hc:4,sh:'#333344',p:'#2a2a33',f:'#1a1a1a',a:['beard','tie']},
  say:['Eu organizei os artigos como um pórtico de um templo: os alicerces, as colunas e o telhado.','Em 1968 recebi o Prémio Nobel da Paz por este trabalho.'],
  q:'Comparou a Declaração ao pórtico de um templo, com alicerces, colunas e um telhado.',src:'Contributo (descrição)'},
 chang:{n:'P. C. Chang',w:'China · filósofo e diplomata',L:{k:1,s:'short',hc:5,sh:'#2d3b4a',p:'#22303a',f:'#1a1a1a',a:['glasses','tie']},
  say:['Lembrei a comissão de que os direitos não pertencem a uma só cultura.','Propus juntar a palavra «consciência» ao artigo 1: pensar também nos outros.'],
  q:'Defendeu que os direitos não são de uma só cultura e propôs a palavra «consciência» no artigo 1.',src:'Contributo (descrição)'},
 malik:{n:'Charles Malik',w:'Líbano · filósofo e relator',L:{k:1,s:'short',hc:0,sh:'#3a3a48',p:'#2a2a36',f:'#1a1a1a',a:['tie']},
  say:['Fui o relator da comissão e defendi com força a liberdade de pensamento, de consciência e de religião.','Hoje é o artigo 18.'],
  q:'Defendeu a liberdade de pensamento, de consciência e de religião, que é hoje o artigo 18.',src:'Contributo (descrição)'},
 humphrey:{n:'John Humphrey',w:'Canadá · jurista do secretariado',L:{k:0,s:'short',hc:1,sh:'#4a4a5a',p:'#2e2e3a',f:'#1a1a1a',a:['glasses','tie']},
  say:['Escrevi o primeiro rascunho, em 1947, a partir de constituições de muitos países.','Era longo! Depois a comissão foi limando cada palavra.'],
  q:'Escreveu o primeiro rascunho da Declaração, em 1947.',src:'Contributo (descrição)'},
 mehta:{n:'Hansa Mehta',w:'Índia · escritora e ativista',L:{k:3,s:'bun',hc:5,sh:'#d8763a',p:'#7a3a2a',f:'#3a2a1a',a:['sari'],sk:'#c25a2a'},
  say:['Um rascunho dizia «todos os homens nascem livres e iguais».','Eu perguntei: e as mulheres? Mudámos para «todos os seres humanos». Uma palavra pode deixar alguém de fora, ou trazer toda a gente para dentro.'],
  q:'Mudou «todos os homens» para «todos os seres humanos» no artigo 1.',src:'Contributo (descrição)'},
 uralova:{n:'Evdokia Uralova',w:'Bielorrússia · delegada',L:{k:0,s:'bun',hc:2,sh:'#5a4a6a',p:'#3a3040',f:'#2a2a2a',a:[],sk:'#3a3040'},
  say:['Defendi que mulheres e homens recebam salário igual por trabalho igual.','Ficou escrito no artigo 23.'],
  q:'Defendeu o salário igual para trabalho igual, no artigo 23.',src:'Contributo (descrição)'},
 bernardino:{n:'Minerva Bernardino',w:'República Dominicana · diplomata',L:{k:2,s:'bun',hc:0,sh:'#4a6a8a',p:'#2a3a4a',f:'#2a2a2a',a:[],sk:'#2a3a4a'},
  say:['Insisti para que o preâmbulo falasse da igualdade entre mulheres e homens.'],
  q:'Insistiu para que o preâmbulo falasse da igualdade entre mulheres e homens.',src:'Contributo (descrição)'},
 santacruz:{n:'Hernán Santa Cruz',w:'Chile · diplomata',L:{k:1,s:'short',hc:0,sh:'#3a4a3a',p:'#2a302a',f:'#1a1a1a',a:['moustache','tie']},
  say:['Defendi que a Declaração incluísse direitos económicos e sociais, como a saúde e a habitação.'],
  q:'Defendeu os direitos económicos e sociais, como a saúde e a habitação.',src:'Contributo (descrição)'}
};
const ALBUM=['eleanor','cassin','chang','malik','humphrey','mehta','uralova','bernardino','santacruz'];

// Perguntas de conversa para o modo professor
const TQ={
 praca:['Porque é importante ter um nome e um documento? O que acontece a quem não tem?','O Kiri não tinha cartão. Devia poder entrar na mesma? Porquê?','Lembras-te de uma situação em que alguém foi tratado de forma diferente pela aparência?'],
 biblio:['Porque é que Hansa Mehta quis trocar «homens» por «seres humanos»?','Há palavras que deixam pessoas de fora? Dá exemplos da tua língua.','O que farias se recebesses um boato sobre um colega?'],
 jardins:['O que quer dizer «salário igual por trabalho igual»?','Porque precisamos de descanso e de tempos livres?','Como podemos apoiar um colega com um aparelho auditivo ou outra necessidade?'],
 patio:['Como te sentirias se chegasses a uma escola onde ninguém fala a tua língua?','O que é um refugiado? Porque precisa de proteção?','Que gestos simples ajudam alguém a sentir-se em casa?'],
 assembleia:['Porque é importante votar? E porque é importante que todos possam votar?','A Declaração não é uma lei. Mesmo assim, para que serve?','Que direito escreverias tu, se pudesses acrescentar um 31.º artigo?']
};
const ACTIVITY='Atividade de 10 minutos: em pares, cada aluno escolhe um artigo do caderno e desenha uma situação da escola em que esse direito é respeitado. No fim, juntem os desenhos num mural «A nossa Declaração» e leiam em voz alta as promessas dos certificados.';

const SKINS=['#f6d3b5','#eab68f','#c98e62','#a86b45','#7a4a2c','#5a3520'];
const HAIRC=['#2a1a12','#5a3420','#a0602a','#e0b060','#d8d8d8','#141414','#b0452a'];
const STYLES=[['short','Curto'],['long','Comprido'],['bun','Carrapito'],['pony','Rabo de cavalo'],['curly','Encaracolado'],['afro','Afro'],['hijab','Lenço'],['cap','Boné'],['bald','Rapado']];
const SHIRTS=['#2f6fd0','#e0533d','#f2b631','#2f9a68','#8a4fc0','#f07ab0','#1fa3b8','#f08a3a'];

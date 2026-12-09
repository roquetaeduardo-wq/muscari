export type ProductSection = "flores" | "lujo";

export type DecoKind =
  | "oleo"
  | "diptico"
  | "seri"
  | "espejo"
  | "lampara"
  | "cojines"
  | "manta"
  | "camino"
  | "tela"
  | "escultura"
  | "charola"
  | "candelabro";

export interface CatalogProduct {
  id: string;
  section: ProductSection;
  category: string;
  name: string;
  description: string;
  price: number;
  dimensions: string;
  materials: string;
  care: string;
  /** Cuando envíes tus fotos reales, coloca la ruta aquí (ej. "/assets/productos/comedor.jpg") */
  image?: string;
  colors: string[];
  vaseColor?: string;
  tall?: boolean;
  decoKind?: DecoKind;
}

export const FLORAL_PRODUCTS: CatalogProduct[] = [
  {
    id: "comedor",
    section: "flores",
    category: "Comedor",
    name: "Centro de mesa Comedor",
    description:
      "Diseño bajo y redondo para conversar sin obstruir la vista. Rosas de jardín, claveles y eucalipto fresco.",
    price: 890,
    dimensions: "35 cm diámetro × 25 cm alto",
    materials: "Cuenco artesanal de barro terracota · Esponja hidratante",
    care: "Añade agua fresca cada tercer día; evita sol directo.",
    colors: ["#f28aa8", "#ffffff", "#e85d75", "#f7c6a3"],
    vaseColor: "#c97b5a",
    tall: false,
  },
  {
    id: "cocina",
    section: "flores",
    category: "Cocina",
    name: "Frescura de cocina",
    description:
      "Margaritas y limonium en jarra de cerámica esmaltada. Luminoso, ligero y de muy bajo mantenimiento.",
    price: 650,
    dimensions: "22 cm diámetro × 28 cm alto",
    materials: "Jarra de cerámica esmaltada azul humo",
    care: "Cambia el agua cada 2 días y mantén lejos de la estufa.",
    colors: ["#ffffff", "#ffd34d", "#b9a3e3"],
    vaseColor: "#7fb0b8",
    tall: false,
  },
  {
    id: "entrada",
    section: "flores",
    category: "Recibidor",
    name: "Florero alto de recibidor",
    description:
      "Lilis orientales y follaje escultórico de tallo largo que da la bienvenida desde el primer paso en casa.",
    price: 1450,
    dimensions: "30 cm ancho × 68 cm alto",
    materials: "Cilindro de cerámica negra mate",
    care: "Recorta tallos 1 cm en diagonal al cuarto día.",
    colors: ["#ffffff", "#f4b6c2", "#ffffff", "#e6d5f5"],
    vaseColor: "#2b2b2b",
    tall: true,
  },
  {
    id: "sala",
    section: "flores",
    category: "Sala",
    name: "Mesa de centro Boho",
    description:
      "Tonos arena, durazno y terracota con pampas naturales y rosas preservadas. Conserva su forma por semanas.",
    price: 980,
    dimensions: "34 cm diámetro × 26 cm alto",
    materials: "Vaso orgánico de cerámica cruda",
    care: "No requiere agua; sacude suavemente con aire frío.",
    colors: ["#e9b48a", "#d98b6a", "#f3e1c7", "#b5654a"],
    vaseColor: "#e8e2d6",
    tall: false,
  },
  {
    id: "trio",
    section: "flores",
    category: "Detalles",
    name: "Trío de mini floreros",
    description:
      "Tres piezas delicadas en cristal tintado para vestir tocadores, burós, repisas o baño de visitas.",
    price: 520,
    dimensions: "3 piezas de 14 a 18 cm alto",
    materials: "Cristal soplado artesanal",
    care: "Rellena con agua limpia cada dos días.",
    colors: ["#c9b6e4", "#ffffff", "#f28aa8"],
    vaseColor: "#bcd9df",
    tall: true,
  },
  {
    id: "evento",
    section: "flores",
    category: "Eventos",
    name: "Paquete evento en casa",
    description:
      "Centro principal de gran presencia más cuatro acentos florales coordinados para vestir tu mesa de celebración.",
    price: 2600,
    dimensions: "1 pieza de 45 cm + 4 piezas de 18 cm",
    materials: "Bases de barro terracota artesanal",
    care: "Entregado hidratado y listo para colocarse el mismo día.",
    colors: ["#e85d75", "#ffffff", "#f7c6a3", "#f28aa8", "#ffd34d"],
    vaseColor: "#c97b5a",
    tall: false,
  },
];

export const LUXURY_PRODUCTS: CatalogProduct[] = [
  {
    id: "l-oleo",
    section: "lujo",
    category: "Arte",
    decoKind: "oleo",
    name: "Óleo «Tierra y olivo», 120 × 90 cm",
    description: "Pintura original de gran formato en tonos tierra y olivo. Pieza única firmada por el artista.",
    price: 18500,
    dimensions: "120 × 90 cm (enmarcado en latón cepillado)",
    materials: "Óleo sobre lino belga · Bastidor de madera sólida",
    care: "Limpiar suavemente con plumero seco; evitar luz solar directa.",
    colors: ["#e9dcc6", "#7a7a3a", "#b5654a", "#3d2b22"],
  },
  {
    id: "l-dip",
    section: "lujo",
    category: "Arte",
    decoKind: "diptico",
    name: "Díptico en relieve de yeso",
    description: "Dos lienzos con textura orgánica esculpida a mano; cobra vida bajo iluminación rasante.",
    price: 12900,
    dimensions: "2 piezas de 70 × 100 cm cada una",
    materials: "Yeso mineral y pigmentos naturales sobre madera",
    care: "Evitar humedad excesiva y limpiar con brocha suave.",
    colors: ["#efe6da", "#c9b79c", "#8a5a44"],
  },
  {
    id: "l-seri",
    section: "lujo",
    category: "Arte",
    decoKind: "seri",
    name: "Serigrafía enmarcada, edición limitada",
    description: "Tiraje numerado de 30 piezas sobre papel algodón, enmarcada en nogal negro con paspartú.",
    price: 6800,
    dimensions: "65 × 85 cm",
    materials: "Papel algodón 300g · Vidrio antirreflejante",
    care: "Paño de microfibra seco sobre el marco.",
    colors: ["#b5654a", "#2f4a3a", "#c9a35c"],
  },
  {
    id: "l-tercio",
    section: "lujo",
    category: "Telas",
    decoKind: "cojines",
    name: "Par de cojines terciopelo y bouclé",
    description: "Combinación táctil de terciopelo verde olivo con bouclé crudo y cierre oculto de latón.",
    price: 2450,
    dimensions: "50 × 50 cm cada pieza (incluye relleno de pluma)",
    materials: "Terciopelo de algodón y bouclé europeo",
    care: "Lavado en seco recomendado.",
    colors: ["#5d6b2f", "#efe7da", "#c9b79c"],
  },
  {
    id: "l-manta",
    section: "lujo",
    category: "Telas",
    decoKind: "manta",
    name: "Manta de lana teñida a mano",
    description: "Tejida en telar de pedal artesanal y teñida con extractos botánicos en tonos cálidos.",
    price: 3900,
    dimensions: "140 × 200 cm",
    materials: "100% lana merino nacional",
    care: "Airear a la sombra; lavado en seco.",
    colors: ["#8a3b3b", "#3d2b22", "#e9b48a"],
  },
  {
    id: "l-camino",
    section: "lujo",
    category: "Telas",
    decoKind: "camino",
    name: "Camino de mesa en jacquard",
    description: "Tejido con trazo geométrico discreto; diseñado para enmarcar tu centro de mesa floral.",
    price: 1850,
    dimensions: "40 × 240 cm",
    materials: "Mezcla de lino belga y algodón peinado",
    care: "Lavado delicado en frío y plancha suave al revés.",
    colors: ["#2f3e5c", "#c9a35c", "#1b2438"],
  },
  {
    id: "l-tela",
    section: "lujo",
    category: "Telas",
    decoKind: "tela",
    name: "Chenille estampado gran formato (metro)",
    description: "Textil de alto cuerpo ideal para tapicería de acento o cortinas con caída arquitectónica.",
    price: 1150,
    dimensions: "Ancho 145 cm · Venta por metro lineal",
    materials: "Chenille de algodón y viscosa de alto tráfico",
    care: "Aspirado suave o lavado en seco profesional.",
    colors: ["#efe2cf", "#b5654a", "#5d6b2f", "#7a4a6a"],
  },
  {
    id: "l-espejo",
    section: "lujo",
    category: "Espejos y luz",
    decoKind: "espejo",
    name: "Espejo orgánico con marco de latón",
    description: "Silueta fluida que multiplica la luz natural y funciona como pieza escultórica de recibidor.",
    price: 9400,
    dimensions: "82 × 112 cm",
    materials: "Latón sólido envejecido a mano · Cristal 6 mm",
    care: "Limpiar cristal con paño libre de pelusa.",
    colors: ["#c9a35c"],
  },
  {
    id: "l-lampara",
    section: "lujo",
    category: "Espejos y luz",
    decoKind: "lampara",
    name: "Lámpara escultórica de travertino",
    description: "Base torneada en piedra travertino natural con pantalla de lino crudo para luz cálida ambiental.",
    price: 7900,
    dimensions: "38 cm diámetro × 54 cm alto",
    materials: "Mármol travertino nacional · Lino natural · Soquet E27",
    care: "Incluye foco LED cálido 2700K; limpiar con paño seco.",
    colors: ["#efe2cf", "#c9a35c", "#d8c3a5", "#b9a283"],
  },
  {
    id: "l-escultura",
    section: "lujo",
    category: "Objetos",
    decoKind: "escultura",
    name: "Dúo de esculturas de cerámica",
    description: "Volúmenes orgánicos en gres esmaltado mate, modelados a mano en taller de Jalisco.",
    price: 5600,
    dimensions: "26 cm y 19 cm de altura",
    materials: "Cerámica de alta temperatura en esmalte mate",
    care: "Limpiar con paño ligeramente húmedo.",
    colors: ["#d8c3a5", "#5d6b2f", "#3d2b22"],
  },
  {
    id: "l-charola",
    section: "lujo",
    category: "Objetos",
    decoKind: "charola",
    name: "Charola de mármol travertino",
    description: "Diseñada para mesas de centro: agrupa libros de arte, velas y un florero compacto.",
    price: 3200,
    dimensions: "42 × 28 × 3.5 cm",
    materials: "Travertino sellado mate con base de fieltro",
    care: "Secar líquidos de inmediato; no usar limpiadores ácidos.",
    colors: ["#e6d6bf", "#c9b79c", "#a08868", "#8a3b3b"],
  },
  {
    id: "l-cand",
    section: "lujo",
    category: "Objetos",
    decoKind: "candelabro",
    name: "Candelabro Art Déco de latón",
    description: "Tres brazos de líneas geométricas pensados para dialogar con centros de mesa florales.",
    price: 2900,
    dimensions: "30 cm ancho × 24 cm alto",
    materials: "Latón fundido pulido",
    care: "Retirar cera tibia con paño suave y agua tibia.",
    colors: ["#c9a35c"],
  },
];

export const ALL_PRODUCTS: CatalogProduct[] = [...FLORAL_PRODUCTS, ...LUXURY_PRODUCTS];

export interface AtelierOption {
  v: string;
  s?: string;
  ic?: string;
  m?: number[];
  t: string;
  c?: string[];
  custom?: boolean;
  alto?: boolean;
  col?: string;
  sp?: boolean;
  other?: boolean;
  tag?: boolean;
  priority?: boolean;
  badge?: string;
}

export interface AtelierStep {
  k: "uso" | "espacio" | "estilo" | "paleta" | "flores" | "forma" | "florero" | "aroma" | "fin";
  n: string;
  q: string;
  sub: string;
  tip?: string;
  otro?: string;
  noOtra?: boolean;
  multi?: number;
  o?: AtelierOption[];
}

export const SURPRISE_OPTION: AtelierOption = {
  v: "Sorpréndeme",
  s: "Que lo decida tu diseñadora",
  ic: "sorpresa",
  sp: true,
  t: "Lo dejas en mis manos y lo descubres al abrir la puerta. Es mi parte favorita del trabajo.",
};

export const OTHER_OPTION: AtelierOption = {
  v: "Otra",
  s: "Escríbela tú",
  ic: "otra",
  other: true,
  t: "Cuéntame con tus palabras; si se puede hacer, lo hacemos realidad.",
};

export const BASE_ATELIER_STEPS: AtelierStep[] = [
  {
    k: "uso",
    n: "Ocasión",
    q: "¿Cuál es la ocasión?",
    sub: "Empezamos por la decoración de tu espacio y después las fechas de temporada.",
    tip: "Cuéntame si es para vestir tu casa o para una fecha especial, y diseño pensando en quién lo va a contemplar.",
    otro: "ocasión",
    o: [
      { v: "Para decorar mi espacio", s: "Sala, comedor, cocina o recibidor", ic: "casa", priority: true, badge: "Prioridad", t: "Para vestir tu casa todos los días priorizo flores frescas de larga vida que dialoguen con tus muebles." },
      { v: "Navidad", s: "Rojos, dorados y follaje de pino", ic: "navidad", m: [11, 12], t: "Para Navidad combino nochebuenas, rosas rojas, pino y piñas: dura todas las fiestas." },
      { v: "Año Nuevo", s: "Blancos, dorados y brillo", ic: "anio", m: [12, 1], t: "Blancos y dorados para recibir el año: luce increíble junto a velas y copas." },
      { v: "Día de Reyes", s: "Para la mesa de la rosca", ic: "reyes", m: [1], t: "Un centro bajo y festivo pensado para acompañar la mesa de la rosca." },
      { v: "San Valentín", s: "Rosas y tonos vino", ic: "valentin", m: [1, 2], t: "Más allá de la rosa clásica: vino, rubor y ranúnculos crean una textura memorable." },
      { v: "Día de las Madres", s: "Suave, abundante y con tarjeta", ic: "madres", m: [4, 5], t: "Peonías y rosas de jardín en tonos suaves: un clásico luminoso que nunca falla." },
      { v: "Día de Muertos", s: "Cempasúchil, terciopelo y velas", ic: "muertos", m: [10, 11], t: "Cempasúchil, flor de terciopelo rojo y nube para vestir tu altar o tu mesa." },
      { v: "Cumpleaños", s: "Color y alegría", ic: "cumple", t: "Dime sus colores favoritos y diseñamos una pieza que refleje su personalidad." },
      { v: "Aniversario", s: "Romántico y elegante", ic: "aniversario", t: "Podemos integrar las flores de su boda o de una fecha especial para ustedes." },
      { v: "Boda o compromiso", s: "Pedida, despedida, brindis", ic: "boda", t: "Blancos y verdes con capas de textura: impecable en fotografía y en persona." },
      { v: "Bautizo o comunión", s: "Blancos y delicados", ic: "bautizo", t: "Blancos puros, lisianthus y follaje fino para una atmósfera serena y luminosa." },
      { v: "Evento en casa", s: "Comida, cena, celebración", ic: "evento", t: "Para reuniones elijo flores en su punto óptimo de apertura para que brillen esa noche." },
      { v: "Agradecimiento", s: "Para dar las gracias", ic: "gracias", t: "Un arreglo equilibrado y cálido que dice gracias con distinción." },
      { v: "Condolencias", s: "Blancos serenos", ic: "condolencias", t: "Blancos y follajes calmos, alcatraces y lilis: respetuoso y lleno de paz." },
    ],
  },
  {
    k: "espacio",
    n: "Espacio",
    q: "¿Dónde va a vivir?",
    sub: "El lugar define la altura, la proporción y hasta el perfume.",
    tip: "Cada rincón pide una escala distinta; aquí te orientamos qué funciona mejor.",
    otro: "espacio",
    o: [
      { v: "Mesa del comedor", s: "Se ve de frente y sentada", ic: "comedor", t: "Regla de oro: máximo 30 cm de alto para que todos puedan mirarse y conversar." },
      { v: "Cocina", s: "Barra o isla", ic: "cocina", t: "Piezas compactas, lejos del calor directo de la estufa y de fruteros." },
      { v: "Sala / mesa de centro", s: "Se contempla desde arriba", ic: "sala", t: "Bajo y generoso: como se aprecia sentado desde el sillón, cuidamos el dibujo superior." },
      { v: "Recibidor / entrada", s: "La primera impresión", ic: "recibidor", t: "Aquí sí va alto y escultural: marca el carácter de tu casa desde la puerta." },
      { v: "Recámara", s: "Buró o tocador", ic: "recamara", t: "Aromas suaves o neutros: evitamos nardos y lilis intensas cerca de la cama." },
      { v: "Baño", s: "Espacio con humedad", ic: "bano", t: "Orquídeas y follajes resistentes disfrutan la humedad y duran semanas." },
    ],
  },
  {
    k: "estilo",
    n: "Estilo",
    q: "¿Cómo es tu casa?",
    sub: "Elige el aire que más se parezca a tus muebles y acabados.",
    tip: "El arreglo debe sentirse como parte de tu arquitectura, no como un objeto ajeno.",
    otro: "estilo",
    o: [
      { v: "Moderno minimalista", s: "Líneas limpias, pocos objetos", ic: "minimal", t: "Pocas variedades, aire entre tallos y una flor protagonista bien definida." },
      { v: "Rústico mexicano", s: "Madera, barro, talavera", ic: "rustico", t: "Barro artesanal, flores de campo y movimiento orgánico recién cortado." },
      { v: "Boho natural", s: "Fibras, plantas, tonos arena", ic: "boho", t: "Pampas, textura seca y tonos cálidos: permanece impecable por meses." },
      { v: "Clásico elegante", s: "Molduras, telas finas", ic: "clasico", t: "Composición redonda y abundante, con rosas de jardín o peonías suaves." },
      { v: "Japandi", s: "Japonés + nórdico, madera clara", ic: "japandi", t: "Inspiración ikebana: ramas esculturales, calma y espacio negativo." },
      { v: "Maximalista con color", s: "Estampados, arte, mucho color", ic: "maximal", t: "Tonos joya intensos y contrastes valientes sin perder armonía editorial." },
    ],
  },
  {
    k: "paleta",
    n: "Paleta",
    q: "Elige tu paleta de color",
    sub: "Las combinaciones más pedidas, o crea la tuya con los tonos de tu espacio.",
    tip: "Las tendencias actuales favorecen tonos tierra, verde olivo y colores joya profundos.",
    noOtra: true,
    o: [
      { v: "Rubor y marfil", c: ["#f6c9cf", "#ffffff", "#f28aa8", "#efe2cf"], t: "Suave y luminosa: dialoga con madera clara, lino y mármol blanco." },
      { v: "Rojo Navidad", c: ["#b3192e", "#ffffff", "#2f5d3a", "#c9a35c"], t: "Rojo profundo, blanco, pino y acento dorado: la paleta clásica de diciembre." },
      { v: "Terracota y arena", c: ["#d98b6a", "#e9b48a", "#f3e1c7", "#b5654a"], t: "Cálida y contemporánea; favorece maderas medias y muros neutros." },
      { v: "Verde olivo y crema", c: ["#efe7da", "#8a9a5b", "#ffffff", "#c9b79c"], t: "Serenidad botánica; el verde olivo es el tono protagonista del año." },
      { v: "Joya profunda", c: ["#7a1f3d", "#4b2a5c", "#1f5c4a", "#c9a35c"], t: "Vino, ciruela y esmeralda: dramática y sofisticada para interiores con carácter." },
      { v: "Blanco total", c: ["#ffffff", "#f4f1ea", "#e7efe4", "#ffffff"], t: "Blancos puros y verdes frescos: atemporal y luminosa en cristal o piedra." },
      { v: "Atardecer", c: ["#ff7a59", "#ffb347", "#ffd34d", "#e85d75"], t: "Coral, mandarina y ámbar: vitalidad inmediata para cocinas y terrazas." },
      { v: "Lavanda y gris", c: ["#c9b6e4", "#e6e1f0", "#9aa3ad", "#ffffff"], t: "Fresca y reposada; ideal para recámaras, estudios y baños." },
      { v: "Chocolate y rosa", c: ["#5a3a2e", "#f28aa8", "#e9b48a", "#3d2b22"], t: "Contraste editorial: moca profundo con rosas suaves, muy de revista." },
      { v: "Mi propia paleta", custom: true, s: "Elige tus colores", t: "Toma los tonos directamente de tus cojines, cortinas o cuadro favorito." },
    ],
  },
  {
    k: "flores",
    n: "Flores",
    multi: 4,
    q: "¿Cuáles son tus flores?",
    sub: "Elige hasta 4 variedades. Te contamos cómo se comportan en casa.",
    tip: "Elige con el corazón; nosotras equilibramos alturas, texturas y durabilidad.",
    otro: "flor",
    o: [
      { v: "Peonías", s: "Temporada de primavera", ic: "peonia", t: "La reina de la textura: sus botones abren generosamente; fuera de temporada son de importación." },
      { v: "Rosas de jardín", s: "Muchos pétalos y aroma", ic: "rosa", t: "Más pétalos y fragancia que una rosa estándar; duran entre 6 y 8 días." },
      { v: "Ranúnculos", s: "Capas como de papel", ic: "ranunculo", t: "Delicados y escultóricos; lucen increíbles en mesas de centro y comedor." },
      { v: "Hortensias", s: "Gran volumen", ic: "hortensia", t: "Aportan presencia inmediata; agradecen agua abundante y fresca." },
      { v: "Orquídeas", s: "Duran semanas", ic: "orquidea", t: "Elegancia arquitectónica de larga duración, tanto en corte como en maceta." },
      { v: "Lisianthus", s: "Delicada y duradera", ic: "lisianthus", t: "Aspecto etéreo similar a la rosa con gran resistencia en florero." },
      { v: "Alcatraces", s: "Elegancia mexicana", ic: "alcatraz", t: "Trazos limpios y modernos, perfectos para piezas altas de recibidor." },
      { v: "Tulipanes", s: "Siguen creciendo en agua", ic: "tulipan", t: "Se inclinan y buscan la luz cada día: un arreglo vivo y cambiante." },
      { v: "Nardos", s: "Aroma intenso", ic: "nardo", t: "Perfuman toda la estancia; ideales para recibidor, sala o comedor amplio." },
      { v: "Dalias", s: "Flor nacional", ic: "dalia", t: "Geometría fascinante y colores profundos; protagonistas en verano y otoño." },
      { v: "Pampas y flores secas", s: "Duran meses", ic: "pampas", t: "Cero mantenimiento y estética orgánica duradera." },
      { v: "Eucalipto y follajes", s: "Aroma fresco", ic: "eucalipto", t: "Brindan estructura, movimiento natural y un aroma limpio." },
    ],
  },
  {
    k: "forma",
    n: "Forma",
    q: "¿Qué silueta te imaginas?",
    sub: "La arquitectura del arreglo transforma por completo la lectura del espacio.",
    tip: "Si dudas, bajo funciona perfecto en mesas; alto, en entradas y consolas.",
    otro: "forma",
    o: [
      { v: "Bajo y redondo", s: "Clásico de centro de mesa", ic: "redondo", alto: false, t: "Abundante, equilibrado y amigable para conversar alrededor." },
      { v: "Alto y escultural", s: "De piso o consola", ic: "alto", alto: true, t: "Ramas y tallos estilizados que funcionan como escultura viva." },
      { v: "Cascada", s: "Caída fluida lateral", ic: "cascada", alto: false, t: "Romántico y con movimiento orgánico; luce en consolas y repisas." },
      { v: "Asimétrico tipo ikebana", s: "Pocas flores, mucho aire", ic: "ikebana", alto: true, t: "Minimalista y arquitectónico; cada tallo tiene intención." },
      { v: "Varias piezas pequeñas", s: "Repartidas en la mesa", ic: "varias", alto: false, t: "Conjunto rítmico a lo largo de la mesa: contemporáneo y versátil." },
    ],
  },
  {
    k: "florero",
    n: "Florero",
    q: "Elige tu base o florero",
    sub: "Forma parte integral de la pieza y se queda en tu casa.",
    tip: "El florero ideal repite o dialoga con un material existente: madera, metal, barro o piedra.",
    otro: "florero",
    o: [
      { v: "Barro artesanal", s: "Oaxaca y Michoacán", ic: "barro", col: "#c97b5a", t: "Calidez mexicana; armoniza con maderas naturales y tonos tierra." },
      { v: "Cristal transparente", s: "Deja ver los tallos", ic: "cristal", col: "#bcd9df", t: "Ligero y luminoso; espectacular con paletas blancas y verdes." },
      { v: "Cerámica mate", s: "Hecha a mano", ic: "ceramica", col: "#e8e2d6", t: "Textura serena y atemporal; combina con cualquier ambiente." },
      { v: "Latón dorado", s: "Acento de lujo", ic: "laton", col: "#c9a35c", t: "Refleja la luz de las velas; ideal para mesas de noche o estilos clásicos." },
      { v: "Piedra / travertino", s: "Sólido y escultural", ic: "piedra", col: "#d8c3a5", t: "Material estrella del diseño actual: aporta peso y lujo silencioso." },
      { v: "Canasta tejida", s: "Fibras naturales", ic: "canasta", col: "#b08a5a", t: "Aire orgánico y relajado; ideal para flores silvestres o de jardín." },
    ],
  },
  {
    k: "aroma",
    n: "Detalles",
    q: "Últimos detalles",
    sub: "Intensidad de aroma, frecuencia de entrega y notas para tu diseñadora.",
    tip: "Si hay alergias, mascotas curiosas o flores que prefieres evitar, cuéntamelo aquí.",
    noOtra: true,
    o: [
      { v: "Sin aroma", s: "Ideal para comer o dormir cerca", ic: "sinaroma", t: "Perfecto para mesas de comedor o recámaras sensibles." },
      { v: "Aroma suave", s: "Sutil al acercarte", ic: "suave", t: "Rosas de jardín y eucalipto: presentes sin invadir el ambiente." },
      { v: "Aroma intenso", s: "Perfuma la estancia", ic: "intenso", t: "Nardos o lilis orientales: llenan la casa con presencia floral." },
    ],
  },
  {
    k: "fin",
    n: "Tu ficha",
    q: "Tu ficha de diseño",
    sub: "Así quedó tu pieza exclusiva para Muscari Decor.",
  },
];

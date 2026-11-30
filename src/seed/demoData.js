/**
 * Datos de demostración. Las contraseñas de los usuarios normales son solo para la demo;
 * la del administrador se puede cambiar con ADMIN_PASSWORD.
 */
export const demoUsers = [
  { key: "lucia", name: "Lucía Martín", email: "lucia@recetea.dev", password: "Lucia1234!", bio: "Cocina de mercado y de aprovechamiento. Madrid." },
  { key: "carlos", name: "Carlos Ruiz", email: "carlos@recetea.dev", password: "Carlos1234!", bio: "Arroces los domingos y repostería cuando llueve." },
  { key: "marta", name: "Marta Gil", email: "marta@recetea.dev", password: "Marta1234!", bio: "Estudiante, cocina rápida y barata para el día a día." },
];

export const demoRecipes = [
  {
    author: "lucia",
    title: "Tortilla de patatas jugosa",
    description: "La tortilla de toda la vida, con cebolla pochada a fuego lento y el centro poco cuajado. El truco está en dejar reposar la patata con el huevo antes de cuajar.",
    ingredients: ["5 huevos camperos", "600 g de patatas", "1 cebolla grande", "250 ml de aceite de oliva virgen extra", "Sal"],
    steps: [
      "Pela las patatas y córtalas en láminas finas. Pica la cebolla en juliana.",
      "Confita patata y cebolla en el aceite a fuego medio-bajo durante 20 minutos, sin que lleguen a dorarse.",
      "Escurre bien el aceite y mezcla con los huevos batidos y la sal. Deja reposar 10 minutos.",
      "Cuaja en una sartén con una cucharada de aceite, 2 minutos por cada lado, ayudándote de un plato para darle la vuelta.",
    ],
    prepTime: 45, servings: 4, difficulty: "media", category: "principal", tags: ["clásico", "huevo", "vegetariano"],
  },
  {
    author: "lucia",
    title: "Gazpacho andaluz",
    description: "Sopa fría de tomate maduro, pepino y pimiento. Refrescante, rápida y perfecta para el verano.",
    ingredients: ["1 kg de tomates maduros", "1 pimiento verde italiano", "1/2 pepino", "1 diente de ajo", "50 g de pan del día anterior", "80 ml de aceite de oliva", "2 cucharadas de vinagre de Jerez", "Sal"],
    steps: [
      "Trocea las verduras y remoja el pan en un poco de agua.",
      "Tritura todo junto hasta obtener una crema fina, añadiendo el aceite en hilo al final.",
      "Pasa por un colador fino, rectifica de sal y vinagre y enfría al menos 2 horas.",
    ],
    prepTime: 15, servings: 6, difficulty: "facil", category: "sopa", tags: ["verano", "vegano", "sin cocción"],
  },
  {
    author: "carlos",
    title: "Paella valenciana",
    description: "Arroz con pollo, conejo, judía verde y garrofó, hecho a fuego vivo y con su socarrat. Receta tradicional para compartir un domingo.",
    ingredients: ["400 g de arroz bomba", "500 g de pollo troceado", "400 g de conejo troceado", "200 g de judía verde plana", "150 g de garrofó", "1 tomate rallado", "1,2 l de agua", "Azafrán en hebra", "1 cucharadita de pimentón dulce", "Aceite de oliva", "Sal", "Romero fresco"],
    steps: [
      "Sofríe la carne salpimentada en la paella con aceite hasta que esté bien dorada.",
      "Añade las verduras y rehoga 5 minutos. Incorpora el tomate y el pimentón.",
      "Vierte el agua con el azafrán y cuece 25 minutos. Rectifica de sal.",
      "Reparte el arroz en forma de cruz y extiéndelo. Cuece 10 minutos a fuego fuerte y 8 a fuego suave sin remover.",
      "Sube el fuego al final 1 minuto para el socarrat y deja reposar 5 minutos con el romero por encima.",
    ],
    prepTime: 75, servings: 6, difficulty: "dificil", category: "arroz", tags: ["tradicional", "domingo", "valencia"],
  },
  {
    author: "carlos",
    title: "Croquetas de jamón",
    description: "Croquetas cremosas por dentro y crujientes por fuera, con bechamel bien cocinada y jamón ibérico.",
    ingredients: ["100 g de jamón ibérico picado", "1 l de leche entera", "90 g de harina", "90 g de mantequilla", "1/2 cebolla", "Nuez moscada", "2 huevos", "Pan rallado", "Aceite para freír"],
    steps: [
      "Pocha la cebolla muy picada en la mantequilla. Añade el jamón y rehoga un minuto.",
      "Incorpora la harina y tuéstala 3 minutos. Añade la leche caliente poco a poco sin dejar de remover.",
      "Cocina la masa 15 minutos a fuego suave. Extiéndela en una fuente, tápala a piel y refrigera toda la noche.",
      "Forma las croquetas, pásalas por huevo y pan rallado y fríelas en aceite muy caliente.",
    ],
    prepTime: 90, servings: 8, difficulty: "media", category: "entrante", tags: ["tapas", "jamón", "fritura"],
  },
  {
    author: "marta",
    title: "Pasta con pesto de espinacas",
    description: "Un pesto verde intenso con espinacas frescas y nueces. Listo en lo que tarda en cocerse la pasta.",
    ingredients: ["320 g de pasta corta", "100 g de espinacas baby", "40 g de nueces", "40 g de parmesano", "1 diente de ajo", "80 ml de aceite de oliva", "Zumo de 1/2 limón", "Sal y pimienta"],
    steps: [
      "Cuece la pasta en abundante agua con sal.",
      "Tritura espinacas, nueces, parmesano, ajo, limón y aceite hasta tener una salsa untuosa.",
      "Mezcla la pasta escurrida con el pesto y un poco del agua de cocción para darle cremosidad.",
    ],
    prepTime: 15, servings: 4, difficulty: "facil", category: "arroz", tags: ["rápido", "vegetariano", "barato"],
  },
  {
    author: "marta",
    title: "Ensalada de garbanzos y aguacate",
    description: "Ensalada completa, con proteína vegetal y aliño de lima y comino. Ideal para llevar en tupper.",
    ingredients: ["400 g de garbanzos cocidos", "1 aguacate", "12 tomates cherry", "1/2 cebolla morada", "Cilantro fresco", "Zumo de 1 lima", "1/2 cucharadita de comino", "Aceite de oliva", "Sal"],
    steps: [
      "Lava y escurre los garbanzos. Corta el aguacate en dados y los tomates por la mitad.",
      "Pica la cebolla y el cilantro y mezcla todo en un bol.",
      "Aliña con lima, comino, aceite y sal justo antes de servir.",
    ],
    prepTime: 10, servings: 2, difficulty: "facil", category: "ensalada", tags: ["tupper", "vegano", "sin cocción"],
  },
  {
    author: "lucia",
    title: "Crema catalana",
    description: "Crema de leche aromatizada con limón y canela, con la clásica capa de azúcar caramelizado crujiente.",
    ingredients: ["500 ml de leche entera", "4 yemas de huevo", "100 g de azúcar", "20 g de maicena", "Piel de 1 limón", "1 rama de canela", "Azúcar para caramelizar"],
    steps: [
      "Infusiona la leche con la piel de limón y la canela durante 10 minutos.",
      "Bate las yemas con el azúcar y la maicena. Añade la leche colada y cuece removiendo hasta que espese.",
      "Reparte en cazuelitas y enfría al menos 3 horas.",
      "Antes de servir, espolvorea azúcar y quémalo con un soplete o una pala caliente.",
    ],
    prepTime: 30, servings: 4, difficulty: "media", category: "postre", tags: ["tradicional", "cataluña"],
  },
  {
    author: "carlos",
    title: "Tarta de queso al horno",
    description: "Tarta de queso cremosa de estilo vasco, con la superficie tostada y el interior fluido.",
    ingredients: ["500 g de queso crema", "200 ml de nata para montar", "4 huevos", "150 g de azúcar", "1 cucharada de harina"],
    steps: [
      "Precalienta el horno a 220 °C y forra un molde con papel de horno arrugado.",
      "Mezcla el queso con el azúcar, añade los huevos uno a uno, la nata y por último la harina tamizada.",
      "Hornea 30-35 minutos: debe quedar muy dorada por fuera y temblorosa en el centro.",
      "Deja enfriar a temperatura ambiente y luego en la nevera.",
    ],
    prepTime: 50, servings: 8, difficulty: "facil", category: "postre", tags: ["horno", "queso"],
  },
  {
    author: "marta",
    title: "Tostadas de aguacate y huevo",
    description: "Desayuno completo en 10 minutos: pan tostado, aguacate machacado y huevo a la plancha con un toque de chile.",
    ingredients: ["2 rebanadas de pan de masa madre", "1 aguacate maduro", "2 huevos", "Copos de chile", "Zumo de limón", "Sal en escamas"],
    steps: [
      "Tuesta el pan. Machaca el aguacate con limón y sal.",
      "Haz los huevos a la plancha dejando la yema líquida.",
      "Unta el aguacate en las tostadas, coloca el huevo encima y termina con chile y sal en escamas.",
    ],
    prepTime: 10, servings: 2, difficulty: "facil", category: "desayuno", tags: ["rápido", "brunch"],
  },
  {
    author: "lucia",
    title: "Lentejas estofadas",
    description: "Un guiso de cuchara reconfortante con verduras y pimentón. Mejor al día siguiente.",
    ingredients: ["300 g de lentejas pardinas", "1 cebolla", "1 pimiento rojo", "2 zanahorias", "2 dientes de ajo", "1 hoja de laurel", "1 cucharadita de pimentón de la Vera", "1 patata", "Aceite de oliva", "Sal"],
    steps: [
      "Sofríe la cebolla, el pimiento, la zanahoria y el ajo picados durante 10 minutos.",
      "Añade el pimentón, remueve unos segundos y agrega las lentejas, el laurel y agua hasta cubrir.",
      "Cuece 30 minutos a fuego suave. Añade la patata chascada y cuece 15 minutos más.",
    ],
    prepTime: 60, servings: 4, difficulty: "facil", category: "principal", tags: ["cuchara", "invierno", "vegano"],
  },
  {
    author: "carlos",
    title: "Pulpo a la gallega",
    description: "Pulpo tierno con cachelos, aceite de oliva, sal gorda y pimentón. Como en las ferias de Galicia.",
    ingredients: ["1 pulpo de 2 kg (congelado previamente)", "4 patatas medianas", "Aceite de oliva virgen extra", "Pimentón dulce y picante", "Sal gorda"],
    steps: [
      "Lleva a ebullición una olla grande con agua. «Asusta» el pulpo metiéndolo y sacándolo 3 veces.",
      "Cuece el pulpo unos 40 minutos y déjalo reposar 10 minutos en el agua.",
      "Cuece las patatas en esa misma agua y córtalas en rodajas.",
      "Corta el pulpo con tijeras sobre las patatas y aliña con sal gorda, pimentón y aceite.",
    ],
    prepTime: 70, servings: 4, difficulty: "media", category: "principal", tags: ["galicia", "marisco"],
  },
  {
    author: "marta",
    title: "Limonada de hierbabuena",
    description: "Limonada casera con hierbabuena fresca y un punto de jengibre. Sin azúcares añadidos si usas sirope de agave.",
    ingredients: ["4 limones", "1 l de agua fría", "1 manojo de hierbabuena", "1 trozo de jengibre (2 cm)", "3 cucharadas de sirope de agave", "Hielo"],
    steps: [
      "Exprime los limones y machaca ligeramente la hierbabuena con el jengibre.",
      "Mezcla todo con el agua y el sirope y deja reposar 15 minutos en la nevera.",
      "Cuela y sirve con mucho hielo.",
    ],
    prepTime: 10, servings: 4, difficulty: "facil", category: "bebida", tags: ["verano", "sin alcohol"],
  },
  {
    author: "lucia",
    title: "Salmorejo cordobés",
    description: "Crema fría espesa de tomate y pan, coronada con huevo duro y jamón.",
    ingredients: ["1 kg de tomates pera", "200 g de pan de telera", "1 diente de ajo", "150 ml de aceite de oliva virgen extra", "Sal", "2 huevos cocidos", "50 g de jamón en taquitos"],
    steps: [
      "Tritura los tomates con el ajo y cuela para quitar pieles y semillas.",
      "Añade el pan troceado y deja que se empape 10 minutos. Tritura de nuevo.",
      "Emulsiona añadiendo el aceite en hilo con la batidora en marcha. Sala y enfría.",
      "Sirve con huevo picado, jamón y un hilo de aceite.",
    ],
    prepTime: 20, servings: 4, difficulty: "facil", category: "sopa", tags: ["verano", "andalucía"],
  },
  {
    author: "carlos",
    title: "Tortitas americanas esponjosas",
    description: "Pancakes altos y esponjosos gracias a las claras montadas. Perfectos con fruta y sirope de arce.",
    ingredients: ["200 g de harina", "250 ml de leche", "2 huevos", "2 cucharadas de azúcar", "1 sobre de levadura química", "30 g de mantequilla derretida", "Una pizca de sal"],
    steps: [
      "Mezcla los ingredientes secos. Aparte, bate las yemas con la leche y la mantequilla.",
      "Une ambas mezclas sin batir en exceso e incorpora las claras montadas con movimientos envolventes.",
      "Cocina cucharones de masa en una sartén antiadherente a fuego medio hasta que salgan burbujas; da la vuelta y dora el otro lado.",
    ],
    prepTime: 25, servings: 4, difficulty: "facil", category: "desayuno", tags: ["brunch", "dulce"],
  },
];

/** [autor de la reseña, índice de la receta, puntuación, comentario] */
export const demoReviews = [
  ["carlos", 0, 5, "La mejor tortilla que he hecho. El reposo con el huevo marca la diferencia."],
  ["marta", 0, 4, "Muy rica, yo le puse un poco menos de aceite."],
  ["marta", 1, 5, "Perfecto para los días de calor."],
  ["lucia", 2, 5, "¡Socarrat conseguido a la primera! Gracias por los tiempos tan claros."],
  ["marta", 2, 4, "Lleva su tiempo, pero merece la pena."],
  ["lucia", 3, 5, "Cremosísimas."],
  ["marta", 3, 5, "Las hice para una cena y volaron."],
  ["lucia", 4, 4, "Rápida y sana, la repetiré."],
  ["carlos", 4, 3, "Bien, aunque prefiero el pesto clásico con albahaca."],
  ["carlos", 5, 4, "Muy fresca, el comino le da mucha gracia."],
  ["carlos", 6, 5, "Igual que la de mi abuela."],
  ["lucia", 7, 5, "Textura perfecta, temblorosa en el centro."],
  ["marta", 7, 5, "Facilísima y espectacular."],
  ["lucia", 9, 4, "Mi desayuno favorito de los domingos."],
  ["carlos", 9, 5, "Plato de cuchara de 10."],
  ["marta", 10, 4, "Muy buena explicación del «asustado» del pulpo."],
  ["lucia", 11, 4, "Muy refrescante."],
  ["carlos", 12, 5, "Espeso y sabroso, como debe ser."],
  ["lucia", 13, 4, "Salen muy esponjosas."],
];

/** [usuario, índices de recetas favoritas] */
export const demoFavorites = [
  ["lucia", [2, 7, 13]],
  ["carlos", [0, 3, 12]],
  ["marta", [0, 1, 7, 9]],
];

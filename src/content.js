/**
 * Every word on the site, English and Spanish side by side.
 *
 * Where each fact comes from:
 * - The program (years, universities, subjects, workshops, founder): Sarahy Condor
 *   Montes's record, supplied 2026-11-19. Change it only on their word.
 * - The plan for May 2020, and printing before the trip: this repo's first version.
 * - Altitude, province, tapestries: the district's page on Spanish Wikipedia, read 2026-12-22.
 * - Ground heights: src/profile.json (Terrain Tiles on AWS), made by scripts/profile.py.
 * - The videos (years, length, what they were for): their pages on the program's own YouTube channel, read 2026-12-22.
 * - Peru closed its borders on 16 March 2020.
 * Do not add numbers, quotes, partners or results that have no source here.
 */

export const FACEBOOK = 'https://www.facebook.com/ChildrenotAndes/'
export const SOURCE = 'https://github.com/gr8monk3ys/children-of-the-andes'
export const TOWN_MAP = 'https://www.openstreetmap.org/?mlat=-11.25063&mlon=-75.86186#map=14/-11.2506/-75.8619'
export const CHANNEL = 'https://www.youtube.com/@childrenoftheandes2586'
/** The program's own videos: year, YouTube id, seconds. */
export const FILMS = [
  ['2017', 'AWKRADcWSUs', 135],
  ['2018', 'Gk4UFN227yo', 130],
]
export const NAME = 'Children of the Andes'

export const PAGES = {
  home: { en: 'index.html', es: 'es.html' },
  sheets: { en: 'worksheets.html', es: 'hojas.html' },
}

const en = {
  lang: 'en',
  other: { lang: 'es', label: 'Español' },
  skip: 'Skip to the page',
  menu: { taught: 'What volunteers taught', town: 'The town', sheets: 'Worksheets', write: 'Write to us' },
  home: {
    title: 'Children of the Andes, San Pedro de Cajas, Peru',
    description:
      'University volunteers spent two weeks a year teaching in San Pedro de Cajas, a weaving town in the highlands of Peru, from 2013 to 2021.',
    heroAlt: 'Two students in red and white tracksuits run past a school wall painted with sports figures.',
    lead: 'Between 2013 and 2021, university students came for two weeks a year to teach in San Pedro de Cajas, a weaving town in the highlands of Peru.',
    taught: {
      title: 'What volunteers taught',
      text: 'Primary and secondary students got help in four subjects, with university in view. Their parents came to free health workshops.',
      items: {
        math: 'Math',
        science: 'Science',
        english: 'English',
        spanish: 'Spanish',
        health: 'Health, for parents',
      },
    },
    // Photos that wait for the families' permission (photos.json, "cleared").
    pupils: {
      lookout: 'A student in a red hat makes binoculars with both hands in front of the painted wall.',
      class: 'Two children work with paper and pencils at a light blue table.',
      students: 'Two girls in blue school cardigans stand arm in arm on the grass.',
      lesson: 'A volunteer laughs with five students in a classroom.',
    },
    people: {
      title: 'Who came',
      text: [
        'The volunteers were students at UC Berkeley, UCLA, Chico State and UC Merced.',
        'Sarahy Condor Montes, who is from San Pedro de Cajas, founded the program and directed it.',
      ],
      alt: 'Twelve people sit on a curved red bench in a valley. Several wear white Children of the Andes T-shirts.',
    },
    town: {
      title: 'San Pedro de Cajas',
      alt: 'The town seen from a green hillside: tile and metal roofs, trees and bare hills behind.',
      text: [
        'The town sits 4,014 meters above the sea, in the province of Tarma, Junín. It is known for tapestries woven from sheep’s wool.',
      ],
      weavingsAlt: 'Folded weavings in purple, rust and green on a table. Someone holds up the flag of Peru behind them.',
      alpacasAlt: 'Two pale alpacas look straight at the camera from the middle of a herd.',
    },
    climb: {
      title: 'The way up',
      text: 'This is the real ground on a straight line from the coast at Lima to the town. Move along it.',
      slider: 'Distance from Lima',
      from: 'Lima',
      to: 'San Pedro de Cajas',
      read: { km: 'km from Lima', m: 'm above the sea' },
      note: 'Heights are drawn ten times taller than distances. The road winds, so it is longer.',
      map: 'Open the town on OpenStreetMap',
    },
    plan: {
      title: 'A trip, day by day',
      text: 'This was the plan for May 2020. Peru closed its borders that March.',
      days: [
        ['17', 'Land in Lima in the evening.'],
        ['18', 'See the Plaza de Armas, then the fountains at the Circuito Mágico del Agua after dark.'],
        ['19', 'Arrive in San Pedro de Cajas by way of Condorín.'],
        ['23', 'Spend the afternoon at the town’s art school.'],
        ['26', 'Go out to the Pampa de Condorín to see the vicuñas.'],
      ],
      month: 'May',
    },
    sheets: {
      title: 'Make a worksheet',
      text: 'Volunteers could not count on internet in the town, so they printed everything before they left. You can do the same here: math, or words in English and Spanish, ready for paper.',
      action: 'Make a worksheet',
    },
    films: {
      title: 'The program in two videos',
      text: 'The program made them in 2017 and 2018 to raise money for its trips. Those fundraisers are over. A video comes from YouTube only when you press play.',
      play: 'Play the video from',
      length: 'min, in English',
      channel: 'Open the YouTube channel',
    },
    write: {
      title: 'Write to us',
      text: 'The program’s last year was 2021, and there is no trip to sign up for. If you taught, studied or helped, or want to know how it worked, send a message on Facebook.',
      action: 'Open our Facebook page',
    },
  },
  sheets: {
    title: 'Make a worksheet, Children of the Andes',
    description: 'Make a math sheet or a word sheet in English and Spanish, with or without answers, and print it.',
    heading: 'Make a worksheet',
    intro: 'Choose what to practice, then print. Each number makes a different sheet, and the same number always makes the same one.',
    kind: 'Practice',
    kinds: {
      add: 'Adding',
      subtract: 'Subtracting',
      multiply: 'Multiplying',
      divide: 'Dividing',
      words: 'Words in English and Spanish',
    },
    level: 'Level',
    levels: {
      add: ['One digit', 'Two digits, no carrying', 'Two digits, with carrying'],
      subtract: ['Up to 18', 'Two digits, no borrowing', 'Two digits, with borrowing'],
      multiply: ['Tables 1 to 5', 'Tables 2 to 10', 'Two digits by one'],
      divide: ['Tables 1 to 5', 'Tables 2 to 10', 'Answers over ten'],
    },
    topic: 'Topic',
    topics: { school: 'School', town: 'The town', food: 'Food', body: 'The body', family: 'Family' },
    answerIn: 'Students write in',
    languages: { en: 'English', es: 'Spanish' },
    answers: 'Add a page with the answers',
    number: 'Sheet number',
    another: 'Another sheet',
    print: 'Print',
    printFailed: 'Printing did not open. Use your browser’s own Print command.',
    noscript: 'The worksheet maker needs JavaScript. Turn it on in your browser and load this page again.',
    paper: {
      name: 'Name',
      date: 'Date',
      math: { add: 'Add.', subtract: 'Subtract.', multiply: 'Multiply.', divide: 'Divide.' },
      words: { en: 'Write each word in English.', es: 'Write each word in Spanish.' },
      bank: 'Words to use',
      answers: 'Answers',
      sheet: 'Sheet',
    },
  },
  missing: { title: 'This page is not here', text: 'The address may be old or mistyped.', action: 'Go to the first page' },
  credits: 'First built at HackMerced in March 2020 by Lorenzo Scaturchio, Paulo and Jet.',
  drawing: 'The drawing of San Pedro de Cajas is made over the photo of the town.',
  source: 'See the code',
  teacher: 'Sarahy’s site for teachers',
  town: 'San Pedro de Cajas, Junín, Peru',
}

const es = {
  lang: 'es',
  other: { lang: 'en', label: 'English' },
  skip: 'Ir al contenido',
  menu: { taught: 'Qué enseñaron', town: 'El pueblo', sheets: 'Hojas de práctica', write: 'Escríbanos' },
  home: {
    title: 'Children of the Andes, San Pedro de Cajas, Perú',
    description:
      'De 2013 a 2021, voluntarios universitarios enseñaron dos semanas al año en San Pedro de Cajas, un pueblo de tejedores en la sierra del Perú.',
    heroAlt: 'Dos alumnos con buzo rojo y blanco corren junto al muro de un colegio pintado con figuras de deportes.',
    lead: 'Entre 2013 y 2021, estudiantes universitarios vinieron dos semanas al año a enseñar en San Pedro de Cajas, un pueblo de tejedores en la sierra del Perú.',
    taught: {
      title: 'Qué enseñaron',
      text: 'Los alumnos de primaria y secundaria recibieron apoyo en cuatro materias, con la universidad como meta. Para sus padres hubo talleres gratuitos de salud.',
      items: {
        math: 'Matemáticas',
        science: 'Ciencias',
        english: 'Inglés',
        spanish: 'Español',
        health: 'Salud, para los padres',
      },
    },
    pupils: {
      lookout: 'Un alumno con sombrero rojo hace unos binoculares con las manos delante del muro pintado.',
      class: 'Dos niños trabajan con papel y lápices en una mesa celeste.',
      students: 'Dos niñas con chompa azul del colegio, abrazadas sobre el pasto.',
      lesson: 'Un voluntario ríe con cinco alumnos en un salón de clase.',
    },
    people: {
      title: 'Quiénes vinieron',
      text: [
        'Los voluntarios estudiaban en UC Berkeley, UCLA, Chico State y UC Merced, en California.',
        'Sarahy Condor Montes, de San Pedro de Cajas, fundó el programa y lo dirigió.',
      ],
      alt: 'Doce personas sentadas en una banca roja y curva, en un valle. Varios llevan el polo blanco de Children of the Andes.',
    },
    town: {
      title: 'San Pedro de Cajas',
      alt: 'El pueblo visto desde una ladera verde: techos de teja y calamina, árboles y cerros pelados al fondo.',
      text: [
        'El pueblo está a 4014 metros sobre el nivel del mar, en la provincia de Tarma, Junín. Es conocido por sus tapices de lana de oveja.',
      ],
      weavingsAlt: 'Tejidos doblados, morados, rojizos y verdes, sobre una mesa. Detrás, alguien sostiene la bandera del Perú.',
      alpacasAlt: 'Dos alpacas claras miran de frente a la cámara en medio del rebaño.',
    },
    climb: {
      title: 'La subida',
      text: 'Este es el terreno real en línea recta desde la costa de Lima hasta el pueblo. Recórralo.',
      slider: 'Distancia desde Lima',
      from: 'Lima',
      to: 'San Pedro de Cajas',
      read: { km: 'km desde Lima', m: 'm s. n. m.' },
      note: 'Las alturas están dibujadas diez veces más grandes que las distancias. La carretera da vueltas, así que es más larga.',
      map: 'Ver el pueblo en OpenStreetMap',
    },
    plan: {
      title: 'Un viaje, día por día',
      text: 'Este era el plan para mayo de 2020. En marzo de ese año el Perú cerró sus fronteras.',
      days: [
        ['17', 'Llegada a Lima al final de la tarde.'],
        ['18', 'Visita a la Plaza de Armas y, de noche, a las fuentes del Circuito Mágico del Agua.'],
        ['19', 'Llegada a San Pedro de Cajas, pasando por Condorín.'],
        ['23', 'Tarde en la escuela de arte del pueblo.'],
        ['26', 'Salida a la Pampa de Condorín para ver las vicuñas.'],
      ],
      month: 'mayo',
    },
    sheets: {
      title: 'Haga una hoja de práctica',
      text: 'En el pueblo los voluntarios no podían contar con internet, así que imprimían todo antes de salir. Aquí puede hacer lo mismo: matemáticas, o palabras en español y en inglés, listas para el papel.',
      action: 'Hacer una hoja',
    },
    films: {
      title: 'El programa en dos videos',
      text: 'El programa los hizo en 2017 y 2018 para reunir fondos para sus viajes. Esas colectas ya terminaron. El video viene de YouTube solo cuando usted lo pone.',
      play: 'Ver el video de',
      length: 'min, en inglés',
      channel: 'Abrir el canal de YouTube',
    },
    write: {
      title: 'Escríbanos',
      text: 'El último año del programa fue 2021 y no hay ningún viaje al que inscribirse. Si enseñó, estudió o ayudó, o si quiere saber cómo funcionaba, mándenos un mensaje por Facebook.',
      action: 'Abrir nuestra página de Facebook',
    },
  },
  sheets: {
    title: 'Haga una hoja de práctica, Children of the Andes',
    description: 'Haga una hoja de matemáticas o de palabras en español y en inglés, con o sin respuestas, e imprímala.',
    heading: 'Haga una hoja de práctica',
    intro: 'Elija qué practicar e imprima. Cada número da una hoja distinta, y el mismo número siempre da la misma.',
    kind: 'Practicar',
    kinds: {
      add: 'Sumas',
      subtract: 'Restas',
      multiply: 'Multiplicaciones',
      divide: 'Divisiones',
      words: 'Palabras en español y en inglés',
    },
    level: 'Nivel',
    levels: {
      add: ['Una cifra', 'Dos cifras, sin llevar', 'Dos cifras, llevando'],
      subtract: ['Hasta 18', 'Dos cifras, sin prestar', 'Dos cifras, prestando'],
      multiply: ['Tablas del 1 al 5', 'Tablas del 2 al 10', 'Dos cifras por una'],
      divide: ['Tablas del 1 al 5', 'Tablas del 2 al 10', 'Respuestas mayores que diez'],
    },
    topic: 'Tema',
    topics: { school: 'La escuela', town: 'El pueblo', food: 'La comida', body: 'El cuerpo', family: 'La familia' },
    answerIn: 'El alumno escribe en',
    languages: { en: 'Inglés', es: 'Español' },
    answers: 'Agregar una página con las respuestas',
    number: 'Número de hoja',
    another: 'Otra hoja',
    print: 'Imprimir',
    printFailed: 'No se abrió la impresión. Use el comando Imprimir de su navegador.',
    noscript: 'Para hacer hojas se necesita JavaScript. Actívelo en su navegador y vuelva a cargar la página.',
    paper: {
      name: 'Nombre',
      date: 'Fecha',
      math: { add: 'Suma.', subtract: 'Resta.', multiply: 'Multiplica.', divide: 'Divide.' },
      words: { en: 'Escribe cada palabra en inglés.', es: 'Escribe cada palabra en español.' },
      bank: 'Palabras para usar',
      answers: 'Respuestas',
      sheet: 'Hoja',
    },
  },
  missing: { title: 'Esta página no existe', text: 'La dirección puede ser antigua o estar mal escrita.', action: 'Ir a la primera página' },
  credits: 'Hecho por primera vez en HackMerced, en marzo de 2020, por Lorenzo Scaturchio, Paulo y Jet.',
  drawing: 'El dibujo de San Pedro de Cajas está hecho sobre la foto del pueblo.',
  source: 'Ver el código',
  teacher: 'El sitio de Sarahy para docentes',
  town: 'San Pedro de Cajas, Junín, Perú',
}

export const COPY = { en, es }

/**
 * Textos del carrusel "5 trucos para que tus clientes sí llenen la tarjeta de sellos".
 * Lo que va entre [corchetes] se pinta en verde (o menta sobre fondo verde).
 * Los dos estudios citados son reales; sus fuentes van en la lámina y en el caption.
 */
export const COPY = {
  portada: {
    kicker: "GUÁRDALO PARA TU NEGOCIO 📌",
    title: "5 trucos para que\ntus clientes [sí llenen]\nla tarjeta de sellos",
    sub: "El #1 lo probaron en un lavadero de carros →",
  },
  t1: {
    n: "1",
    title: "Regala los\n[primeros sellos].",
    body: "Un lavadero de carros probó dos tarjetas. En las dos había que pagar 8 lavados para ganar el premio.",
    a: { label: "Tarjeta de 8 sellos,\ntodos vacíos", pct: "19%" },
    b: { label: "Tarjeta de 10 sellos,\n2 ya regalados", pct: "34%" },
    result: "la completó",
    source: "Fuente: Nunes y Drèze, Journal of Consumer Research, 2006.",
  },
  t2: {
    n: "2",
    title: "Que el premio\nse vea [cerca].",
    body: "Una tarjeta de 20 sellos da pereza desde el primer día. Entre 6 y 10 se siente alcanzable.",
    far: "Muy lejos 😩",
    near: "¡Alcanzable! 🙌",
  },
  t3: {
    n: "3",
    title: "Premia con algo\nque [de verdad quieran].",
    body: "Tu producto estrella o un descuento que se note. Si no sabes cuál, pregúntales.",
    ideas: [
      ["☕", "Café", "Un capuchino gratis"],
      ["💈", "Barbería", "El corte número 10 gratis"],
      ["🚗", "Lavadero", "Un lavado gratis"],
      ["🍰", "Repostería", "Un postre de la casa"],
      ["🐾", "Mascotas", "10% de descuento"],
    ] as [string, string, string][],
  },
  t4: {
    n: "4",
    title: "Muéstrales\n[cuánto les falta].",
    body: "En un café con tarjeta de 10 sellos, la gente compraba más seguido a medida que se acercaba al premio.",
    pill: "¡Te faltan 2! ☕",
    source: "Fuente: Kivetz, Urminsky y Zheng, Journal of Marketing Research, 2006.",
  },
  t5: {
    n: "5",
    title: "Recuérdaselo\n[en el momento justo].",
    body: "La tarjeta de papel no avisa. Un aviso cuando pasa cerca de tu negocio lo hace volver hoy, no \"algún día\".",
    notifTitle: "☕ Café Origen",
    notifBody: "Estás cerca: te faltan 2 sellos para tu café gratis",
  },
  cta: {
    title: "Mi Tarjetica te\nayuda con [los 5].",
    bullets: ["Tú eliges cuántos sellos y el premio", "Tu cliente ve en el celular cuánto le falta", "Le llega un aviso cuando pasa cerca"],
    start: "Empieza gratis",
    url: "mitarjetica.com",
    comment: "Comenta TARJETICA y te mando el link",
    save: "Guarda este post para cuando armes tu tarjeta 📌",
  },
  caption: `¿Tienes tarjeta de sellos y casi nadie la completa? 🤔
Estos 5 trucos ayudan a que tus clientes sí la llenen:

1️⃣ Regala los primeros sellos. En un lavadero de carros, la tarjeta con 2 sellos de regalo la completó el 34% de los clientes; la de 8 casillas vacías, solo el 19%, aunque las dos pedían 8 lavados.
2️⃣ Que el premio se vea cerca: entre 6 y 10 sellos.
3️⃣ Premia con algo que de verdad quieran.
4️⃣ Muéstrales cuánto les falta: entre más cerca del premio, más seguido compran.
5️⃣ Recuérdaselo en el momento justo, cuando pasan cerca de tu negocio.

Con Mi Tarjetica tú eliges los sellos y el premio, tu cliente ve en el celular cuánto le falta y le llega un aviso cuando pasa cerca. 💚
Comenta TARJETICA y te mando el link para empezar gratis.

📌 Guárdalo para cuando armes tu tarjeta.

Fuentes: Nunes y Drèze, "The Endowed Progress Effect", Journal of Consumer Research (2006) · Kivetz, Urminsky y Zheng, "The Goal-Gradient Hypothesis Resurrected", Journal of Marketing Research (2006).

#MiTarjetica #TarjetaDeSellos #Fidelizacion #MarketingParaNegocios #Emprendimiento #NegociosColombia #ClientesFieles #PequeñosNegocios`,
} as const;

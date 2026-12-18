# Especificación — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con temática **Black Mesa Navideño** (estética híbrida cálido-geek inspirada en *Half-Life* decorado para Navidad) que permite a los usuarios escribir una carta dirigida a Santa Claus desde el Sector C, enviarla al "Polo Norte" y recibir al instante una respuesta cálida en formato de postal, además de explorar las cartas recientes enviadas por otros visitantes.

El proyecto está construido con arquitectura moderna de Next.js (App Router) y preparado desde el primer día para desplegarse como contenedor en **Google Cloud Run**.

---

## 2. Stack técnico

* **Framework**: Next.js 15 (App Router, `output: "standalone"`)
* **Lenguaje**: TypeScript (modo estricto)
* **UI y estilos**: React 19 + Tailwind CSS v4 (`@tailwindcss/postcss`)
* **Tipografía**: Google Fonts vía `next/font/google` (`Fraunces` para encabezados, `Plus Jakarta Sans` para formularios e interfaz, `Caveat` como tipografía manuscrita para la postal de Santa y `JetBrains Mono` para etiquetas técnicas de Black Mesa)
* **IA generativa**: Google Gen AI SDK (`@google/genai`) conectado a **Vertex AI** (`vertexai: true`, proyecto `gdp-event-no24pm`, ubicación `global`, modelo `gemini-3.8-flash`)
* **Base de datos**: Cloud Firestore (`@google-cloud/firestore`, solo servidor, autenticado con ADC)
* **Runtime**: Node.js 22
* **Contenerización y despliegue**: Docker multi-etapa (`node:22-alpine`) configurado en `0.0.0.0:8080` para Google Cloud Run

---

## 3. Funcionalidades

### Bienvenida de la Administración (Hero inicial)
* Al ingresar a la página, la pantalla completa inicial (`min-h-[100svh]`) muestra el **Comunicado Oficial de Fin de Año** acompañado del **video vertical de agradecimiento** (`public/dr-wallace-breen.mp4`, reproducción manual con controles y sonido, usando `public/dr-wallace-breen.jpg` como `poster`) y la firma del **Dr. Wallace Breen** (*Administrador General · Black Mesa Research Facility*), celebrando un año extraordinariamente productivo y 365 días sin accidentes (con un guiño al microondas del Sector C).
* Incluye un botón interactivo con desplazamiento suave (*"Desliza hacia abajo para escribir tu carta a Santa ↓"*) hacia la sección `#correspondencia-santa`.

### Formulario de envío (Terminal de Empleados)
* Ubicado debajo de la bienvenida, en el panel izquierdo de la sección `#correspondencia-santa` (`src/app/page.tsx`).
* Incluye tres campos obligatorios armonizados con la narrativa del complejo: **Nombre del empleado (o visitante)**, **Sector asignado o ciudad** y **Tu carta navideña para Santa**.
* **Chips de sugerencias rápidas**: permiten completar o enriquecer la carta con un clic, combinando deseos navideños con guiños corporativos de *Half-Life* (*"Paz para el Sector C"*, *"Un aumento en Black Mesa"*, *"Que nadie toque el microondas"*, *"Una palanca nueva"*, *"Cero cascadas de resonancias"*, *"Un headcrab domesticado"*).
* **Validación y límites**:
  * Ninguno de los tres campos puede quedar vacío (validación tanto en cliente como en servidor).
  * Contador en vivo hasta un máximo de **500 caracteres** para la carta.
* Botón **"Enviar carta al Polo Norte"** que deshabilita envíos duplicados mientras la petición está en curso.

### Postal de Santa
* Ubicada en la pestaña **"Postal de Santa"** del buzón postal (panel derecho).
* Al enviar una carta, muestra un estado de carga animado con el mensaje: *"Los elfos están entregando tu carta..."* (con ambientación del Sistema de Tránsito de Black Mesa).
* Despliega la respuesta de Santa con apariencia de **postal oficial festiva de Black Mesa**:
  * Borde perforado tipo **sello postal** en los cuatro lados con franja diagonal en rojo navideño, azul petróleo Black Mesa, naranja HEV y verde pino.
  * Cabecera con código `FORM BM-NP-25`, destinatario (nombre y ciudad), **matasellos circular** (`BM · POLO N.`) con fecha/hora y **estampilla Lambda (`λ`) del Sector C / Polo Norte**.
  * Mensaje redactado con **tipografía manuscrita** (`Caveat`) sobre papel técnico antiguo con renglones y cuadrícula sutil.
  * Pie con sello de lacre (`λ`), firma manuscrita oficial **"Santa Claus, Polo Norte"** y copia de transmisión de la carta original.

### Estética y ambiente navideño (Black Mesa — Híbrido cálido-geek)
* **Fondo ilustrado de la fiesta navideña en la recepción de Black Mesa**: imagen atmosférica a medida (`public/fondo-black-mesa-fiesta.jpg`) en la recepción de Black Mesa Research Facility con iluminación cálida y muy festiva (hileras de luces doradas en el techo, guirnaldas con lazos rojos, árbol iluminado, monitores con *"FELIZ NAVIDAD · BLACK MESA"* y el logo con gorro de Santa, científicos, guardias y Gordon en traje HEV celebrando, además del cartel **"DÍAS SIN ACCIDENTES: 365 — ¡FELIZ NAVIDAD!"**), aplicada mediante `body::before` fijo con velo sutil para garantizar fluidez en celular y alto contraste.
* **Consolas de recepción y postal armonizadas**: los dos paneles principales (`.bm-console`) adoptan una estética de terminal en acero azul petróleo translúcido con indicadores luminosos, campos oscuros con foco en naranja HEV (`#F29D38`), chips en verde pino y botón de envío en rojo navideño (`#8C1922`), haciendo que la postal física en papel crema antiguo resalte al recibir la respuesta de Santa.
* **Cursor personalizado de la palanca (*crowbar*)**: cursores SVG propios (`public/cursor-crowbar.svg` y `public/cursor-crowbar-pointer.svg` con destello naranja HEV sobre enlaces y botones), manteniendo el cursor de texto dentro de los inputs y áreas de texto.
* **Easter egg del microondas del Sector C**: el cartel `365 días sin accidentes` y el botón *"Calentar guiso en el microondas"* en el comunicado del Administrador replican el clásico gag de *Half-Life* en 3 clics; al tercer clic el guiso del Dr. Magnusson explota con un destello naranja HEV, el contador pasa a `0 días sin accidentes` en toda la página (tachando `365` en el comunicado) y aparece la opción de limpiar el microondas para restaurarlo.
* **Efectos de sonido retro y música navideña suave (Web Audio API)**: controles independientes en la barra superior (`🔇 FX: OFF / 🔊 FX: ON` y `🎶 Música: ON / 🎵 Música: OFF`), implementados en `src/lib/audio.ts` sin archivos de audio externos. Incluye *blips* estilo HEV, tono de despacho, campanilla al recibir la postal, sonidos del microondas y una melodía navideña ambiental tipo cajita musical (*We Wish You a Merry Christmas* + *Jingle Bells*) activa por defecto al entrar (con desbloqueo automático en la primera interacción si el navegador bloquea el autoplay inicial) que se pausa automáticamente mientras se reproduce el video del Dr. Wallace Breen.
* **Nieve cayendo en el fondo**: animación sutil implementada con CSS puro acelerado por GPU (`NieveFondo`), situada detrás del contenido (`z-0` vs `z-10`), con menor cantidad de copos en celular y respeto a `prefers-reduced-motion: reduce`.

### Cartas recientes
* Ubicada en la pestaña **"Cartas recientes"** del buzón postal, con contador de cartas almacenadas.
* Consulta `GET /api/cartas` (`export const dynamic = "force-dynamic"`) al cargar la aplicación, al abrir la pestaña y al enviar una nueva carta.
* Devuelve hasta las **20 cartas más recientes** ordenadas por `createdAt` descendente desde Cloud Firestore, exponiendo **únicamente** `id`, `nombre`, `ciudad`, `respuesta` y `createdAt` (sin exponer la carta original `carta`).
* Lista cada postal con nombre del remitente, ciudad, fecha/hora y un extracto de la respuesta de Santa, con botón **"Ver postal de Santa →"** y opción de reintentar si falla la carga.

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── public/
│   ├── cursor-crowbar.svg              # Cursor SVG personalizado de la palanca (Half-Life)
│   ├── cursor-crowbar-pointer.svg      # Variante interactiva del cursor de palanca con brillo HEV
│   ├── dr-wallace-breen.mp4            # Video de agradecimiento navideño del Dr. Wallace Breen (720×1280)
│   ├── dr-wallace-breen.jpg            # Imagen poster del video del Dr. Wallace Breen
│   ├── fondo-black-mesa-fiesta.jpg     # Ilustración de fondo: fiesta navideña en recepción Black Mesa (con Gordon, personal y cartel 365 días)
│   ├── fondo-black-mesa-recepcion.jpg  # Ilustración alternativa: recepción de Black Mesa navideña sin personajes
│   ├── fondo-black-mesa-pasillo.jpg    # Ilustración alternativa: pasillo interior de Black Mesa navideño
│   ├── fondo-black-mesa-navidad.jpg    # Ilustración alternativa: exterior de Black Mesa nevado
│   ├── fondo-navidad.jpg               # Ilustración alternativa: Navidad clásica
│   └── .gitkeep                        # Directorio de activos estáticos requerido por el build Docker
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── carta/
│   │   │   │   └── route.ts     # Endpoint POST (validar, generar respuesta con Vertex AI y guardar en Firestore)
│   │   │   └── cartas/
│   │   │       └── route.ts     # Endpoint GET (force-dynamic; últimas 20 cartas públicas desde Firestore)
│   │   ├── globals.css          # Estilos base de Tailwind v4, papel antiguo, borde de sello postal y nieve CSS
│   │   ├── layout.tsx           # Layout raíz, metadatos en español, fuentes y montaje de NieveFondo
│   │   └── page.tsx             # Interfaz responsiva de dos paneles (formulario + buzón)
│   ├── components/
│   │   └── NieveFondo.tsx       # Animación sutil de nieve en el fondo (Server Component, 0 KB JS cliente)
│   └── lib/
│       ├── audio.ts             # Sintetizador Web Audio API para sonidos retro HEV, postal y microondas
│       ├── firestore.ts         # Cliente singleton de Firestore (ADC, solo servidor) para la colección `cartas`
│       └── santa.ts             # Tipos y función generarRespuesta({ nombre, ciudad, carta }) con Vertex AI
├── Dockerfile                   # Build multi-etapa para producción (0.0.0.0:8080)
├── .dockerignore                # Excluye node_modules, .next, .git y .env* del contexto Docker
├── .gcloudignore                # Excluye node_modules, .next, .git y .env* al desplegar con gcloud
├── .gitignore                   # Exclusiones estándar de Next.js + .env*
├── next.config.ts               # Configuración de Next.js con output: 'standalone'
├── postcss.config.mjs           # Plugin PostCSS para Tailwind CSS v4
├── tsconfig.json                # Configuración de TypeScript
├── package.json                 # Dependencias y scripts
└── SPEC.md                      # Documentación técnica del proyecto
```

---

## 5. Cómo correr en local

### Requisitos previos
* Node.js 20 o superior (recomendado Node.js 22)
* npm

### Pasos

1. **Instalar dependencias**:
   ```bash
   npm install
   ```

2. **Iniciar el servidor de desarrollo**:
   ```bash
   npm run dev
   ```
   Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

3. **Probar el build de producción localmente**:
   ```bash
   npm run build
   npm run start
   ```

4. **Probar el contenedor Docker localmente (opcional)**:
   ```bash
   docker build -t correspondencia-santa .
   docker run -p 8080:8080 correspondencia-santa
   ```
   Luego abre [http://localhost:8080](http://localhost:8080).

---

## 6. Cómo desplegar en Cloud Run

### Requisitos previos
* Tener instalado y autenticado [Google Cloud CLI (`gcloud`)](https://cloud.google.com/sdk/docs/install).
* Un proyecto de Google Cloud con facturación activa y las APIs de **Cloud Run** y **Cloud Build** habilitadas.

### Despliegue directo desde el código fuente

Desde la raíz del proyecto, ejecuta:

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```

* `gcloud` utilizará automáticamente el `Dockerfile` multi-etapa y respetará `.gcloudignore` / `.dockerignore`.
* El contenedor escucha en `0.0.0.0` y en el puerto `8080` (puerto por defecto de Cloud Run).
* Al finalizar, la CLI devolverá la URL pública HTTPS del servicio.

---

## 7. Decisiones tomadas

* **Respuestas de Santa generadas con Vertex AI (`@google/genai`)**: La función `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` utiliza el SDK `@google/genai` configurado con `vertexai: true`, proyecto `gdp-event-no24pm` (sobrescribible vía `GOOGLE_CLOUD_PROJECT`), ubicación `global` y el modelo `gemini-3.8-flash` (en la constante `MODELO_GEMINI`). En Cloud Run se autentica automáticamente mediante Application Default Credentials (ADC) usando la cuenta de servicio del servicio con el rol `roles/aiplatform.user`, sin guardar claves estáticas en el repositorio. El endpoint `POST /api/carta` devuelve `{ respuesta, carta }`.
* **Persistencia en Cloud Firestore (solo servidor con ADC)**: Cada carta se guarda en la colección `cartas` con `nombre`, `ciudad`, `carta`, `respuesta` y `createdAt` (`FieldValue.serverTimestamp()`), usando `@google-cloud/firestore` con ADC (sin API keys ni archivos JSON). Si el guardado en Firestore falla, el error se registra con `console.error` y el endpoint igual devuelve HTTP `201` con la respuesta de Santa para no interrumpir la experiencia del usuario. `GET /api/cartas` proyecta únicamente los 5 campos públicos (`id`, `nombre`, `ciudad`, `respuesta`, `createdAt`) y no expone la carta original.
* **Next.js en modo `standalone`**: Habilitado en `next.config.ts` para reducir drásticamente el tamaño de la imagen final de Docker y acelerar el arranque en frío (*cold start*) en Cloud Run.
* **Validación en doble capa**: Tanto el cliente como `POST /api/carta` validan campos obligatorios y el límite de 500 caracteres para dar retroalimentación inmediata en la UI y proteger el backend ante peticiones directas.
* **Estética navideña accesible y ligera en móvil**: Fondo ilustrado de la recepción de Black Mesa Navideño montado con `body::before` (evitando repintados de `background-attachment: fixed` en móviles), paneles tipo consola en acero azul petróleo translúcido con alto contraste, acentos en naranja HEV, verde pino y rojo navideño, postal física en papel técnico antiguo con tipografía manuscrita y animación de nieve 100% CSS acelerada por GPU (`transform: translate3d`) con menos copos en pantallas pequeñas y soporte para `prefers-reduced-motion`.

---

## 8. Pendientes

* **Moderación y control de abuso**: Incorporar *rate limiting* por IP y filtros de contenido antes de publicar cartas en la pestaña "Cartas recientes".
* **Pruebas automatizadas**: Añadir pruebas unitarias/integración para la API y pruebas E2E del flujo completo.

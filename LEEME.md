# NovaFlow · Demo en vivo

## Qué hay en esta carpeta

| Archivo | Para qué sirve | ¿Lo tocas tú? |
|---|---|---|
| `index.html` | La página de la demo (la sección "Pruébalo") | Sí, al maquetar tu diseño |
| `demo/demo.css` | El aspecto: colores, tipografía, animaciones | **Sí, aquí va tu diseño** |
| `demo/businesses.js` | Lo que se ve: nombres, bienvenidas, preguntas sugeridas y fichas de producto con foto | **Sí, aquí escribes los textos** |
| `api/_kb.js` | Lo que sabe la IA: las bases de conocimiento de cada negocio | Sí, si cambian datos del negocio |
| `demo/assets/bg.mp4` | El vídeo de fondo | Puedes cambiarlo por otro con el mismo nombre |
| `demo/fonts/` | La tipografía Poppins | No |
| `demo/img/` | Las fotos de los productos | Sí, cámbialas por las tuyas con el mismo nombre |
| `demo/demo.js` | Lo que hace funcionar el chat en la página | No hace falta |
| `api/chat.js` | El "camarero de cocina" que habla con la IA en Vercel | No hace falta |
| `package.json` | Una ficha técnica que necesita Vercel | No |

## Probarla gratis, sin IA
Añade `?mock=1` al final de la dirección (por ejemplo `tudemo.vercel.app/?mock=1`).
Responde con frases preparadas: sirve para revisar el diseño sin gastar nada.

## Publicarla (sin usar la terminal)

1. **Clave de IA.** Entra en console.anthropic.com, crea la cuenta, añade 5 € de saldo, pon un límite de gasto y crea una API key. Cópiala y no la compartas con nadie.
2. **GitHub.** Crea una cuenta en github.com → botón **New repository** → nombre `novaflow-demo` → **Create**. En la página siguiente pulsa **uploading an existing file** y arrastra TODO el contenido de esta carpeta (no la carpeta entera, lo de dentro) → **Commit changes**.
3. **Vercel.** En vercel.com → **Add New… → Project** → elige `novaflow-demo` → antes de pulsar Deploy, abre **Environment Variables** y añade:
   - Name: `ANTHROPIC_API_KEY`
   - Value: la clave del paso 1
4. Pulsa **Deploy**. En un minuto tendrás una dirección tipo `novaflow-demo.vercel.app`.
5. **Conectarla con tu landing.** En NovaFlow, haz que "Get Started" y "See how it works" enlacen a esa dirección. Más adelante podemos meter la demo dentro de la propia landing.

## Cambiar cosas
- **Textos, precios, preguntas sugeridas:** `demo/businesses.js`
- **Enlace de "Book a call":** `CALL_URL` en `demo/businesses.js` (pon tu Calendly)
- **Mensajes máximos por visitante:** `MAX_USER_MESSAGES` en `demo/businesses.js`
- Cada cambio que subas a GitHub se publica solo en Vercel.

# Consumir y publicar — @ondesk/shared

## Consumir

Cada app fija un **tag** y sube cuando quiere:

```json
"dependencies": {
  "@ondesk/shared": "git+https://github.com/OnDesk-cc/shared.git#v1.4.0"
}
```

Escribe la especificación **a mano** en `package.json` en vez de con
`npm install <url>`, que guarda el atajo `github:OnDesk-cc/shared#v1.4.0`.
Las dos formas instalan lo mismo; la URL explícita sólo dice qué es.

`package-lock.json` mostrará la dependencia como
`git+ssh://git@github.com/OnDesk-cc/shared.git#<sha>` sea cual sea la forma que
uses. Es cosmético: para una URL de GitHub, npm clona por **https** primero y
sólo cae a ssh si eso falla, así que **no hace falta ninguna clave SSH en ningún
sitio** (verificado con `npm ci` en npm 11). El `<sha>` es lo que hace un build
reproducible, y una vuelta atrás es revertir una línea.

### Después, en la app

**1. Tailwind v4 no escanea `node_modules`.** En el `index.css` de la app, justo
después de los `@import`:

```css
@source "../node_modules/@ondesk/shared";
```

Sin esto **cada componente compartido se renderiza sin estilos y no falla nada**.

**2. Borra la copia que la app tenía de cada archivo que ahora importa de aquí.**
Dos copias de un `Dialog` es exactamente cómo los seis se separaron.

### ⚠️ La trampa del tag

El pin es **al tag, no a master**.

- Un commit empujado **sin tag** rompió el CI de los seis productos a la vez.
- `npm install` **no vuelve a resolver un tag** por su cuenta. Para que una app
  recoja un tag movido o nuevo hay que pedírselo:
  `npm install @ondesk/shared@git+https://github.com/OnDesk-cc/shared.git#v1.4.0`

## Idiomas (desde v1.26.0)

Cada app monta `I18nProvider` (`@ondesk/shared/i18n/react`) dentro de su provider de sesión, con sus propios diccionarios:

```tsx
// src/i18n/index.ts
import { useI18n } from "@ondesk/shared/i18n/react";
import type { Translation } from "@ondesk/shared/i18n";
import { en } from "./en";
export type AppDict = Translation<typeof en>;
export const useT = () => useI18n<AppDict>();

// el layout
<I18nProvider dictionaries={{ en, es, pt }} profileLocale={user?.locale} ondeskOrigin={ondeskUrl()}>
```

`profileLocale` es `users.locale` de `/api/auth/me` (null = «Automático», undefined = la sesión todavía carga). El idioma sale de: perfil → cookie `ondesk_lang` → navegador → `en`. Los componentes de shared leen el mismo contexto con `useSharedStrings()`. Los términos están en [`glosario.md`](glosario.md) y el escáner se corre así:

```bash
node node_modules/@ondesk/shared/scripts/i18n-literals.mjs src --allow i18n-literals.allow.json
```

## Publicar

1. Cambia el archivo. `npm run typecheck`.
2. Sube `version` en `package.json`, commit, y **tag**:
   ```bash
   git tag v1.5.0 && git push --tags
   ```
3. En cada app que lo quiera: cambia el tag en su `package.json`, `npm install`,
   luego su typecheck y su build, y abre su PR.

**Semver es para personas:** *major* cuando un consumidor tiene que cambiar
código, *minor* cuando se añade algo, *patch* para un arreglo. Una app que no
está lista simplemente se queda en el tag anterior.

### Historial de versiones

| Versión | Qué trajo |
|---|---|
| `v1.1.0` | UI y `crud` |
| `v1.2.0` | el núcleo de auth del worker |
| `v1.3.0` | `presence`, `console`, `initials` |
| `v1.4.0` | `worker/api` — el núcleo de la API con token bearer |
| `v1.5.0` | las horas de trabajo y la plantilla de correo del mapa de red (`worker/email`: banda, placa con la línea de la app, billete, tabla de datos) |
| `v1.6.0` | los seis productos en el mundo del mapa (estilos y piezas de producto) |
| `v1.7.0` | la tarjeta de correo en el mundo «Clear Sky» (`worker/email`: la baldosa de la app sobre el suelo azulado, tarjeta blanca, píldora azul marino, filas de datos con filetes finos); misma API, nada que cambiar en un consumidor |
| `v1.8.0` | los seis productos en el mundo «Clear Sky»: `styles/sky.css` (copia de ondesk), el bloque «los productos en el cielo» de `product.css`, `components/sky.tsx` (Mark, AppTile), `console-kit.tsx` = el `console.tsx` de ondesk, `Card` como tarjeta blanca y `components/product-shell.tsx` con forma de consola (`ProductFrame`, `BareFrame`, `sideLinkClass`, `SideLinkBody`). **Rompe la API de `product-shell`** (fuera `ProductStrip`, `StripBrand`, `AppsMenu`, `Board`, `Mobile*`): las seis apps se repinearon ya adaptadas, y cada una importa `sky.css` entre `site.css` y `product.css` y lleva `site sk` en `<html>` |
| `v1.23.0` | las automatizaciones entre apps (spec `ondesk/docs/specs/2026-10-21-automatizaciones.md`): en el worker, los disparadores del manifiesto (`triggers` en `createNovaTools`, `NovaTriggerDef`), la bandeja `automation_events` (`worker/automation-events.ts`: tabla, `enqueueAutomationEvents`, `automationEventsTool`, `pokeNovaFor`), el `origin` de un paso (`flowOrigin`, `parseFlowOrigin`, `viaOfOrigin`), `key` validada también para una persona y `x-options` en `JsonSchema`; en la interfaz, `components/automations` (`AutomationsPanel` para la sección de Ajustes de cada app, `AutomationsConsole` para la consola). Aditiva: quien no la usa no cambia nada. En estilos, las primitivas de consola (filas, `Tag`, `Segmented`, panel sin relleno, `Callout`, paginación) pasan de product.css a `styles/kit.css` con selectores `.site.sk`; product.css lo importa, y ondesk lo importa aparte para su página Automations. Quien estaba en v1.20.0 recibe además lo de v1.21.0 y v1.22.0 |
| `v1.26.0` | los tres idiomas de la plataforma (spec `ondesk/docs/specs/2026-11-06-plataforma-multilingue.md`): `i18n/` (núcleo `locale`/`format`/`dictionary`, `cookie` de `ondesk_lang`, `flag` del interruptor, `react` con `I18nProvider`/`useI18n`/`useSharedStrings`, `language-select`, y `strings/{en,es,pt}` con los textos de todos los componentes de shared); `presence/status`, `lib/lines`, `nova-chat-parts`, `nova-dock-state` y `automations-model` aceptan un `locale` final opcional (`en` por defecto, así que quien no lo pasa no cambia nada); `worker/i18n` (`stripeLocale`, `localeOr`), `worker/detect-language` y el espejo con `locale`/`customer_locale`/`languages_enabled` opcionales; **`NotificationEmailInput.locale` pasa a ser obligatorio** (cada producto lo arregla al instalar el tag); `scripts/i18n-literals.mjs`, el escáner de textos sin traducir; y `docs/glosario.md`. Sin `I18nProvider` los componentes hablan inglés, como antes |
| `v1.27.0` | los idiomas quedan siempre encendidos: fuera el interruptor `languages_enabled` (`i18n/flag`, el `enabled` de `useI18n`/`useSharedStrings`/`resolveLocale`/`shouldReportLocale`/`chatBody`, la prop `ondeskOrigin` de `I18nProvider` y `languages_enabled` en `upsertMirroredWorkspace`). `PublicLanguageSelect` se enseña siempre y `chatBody` manda siempre `locale` |
| `v2.0.0` | los logos de los seis productos: `lib/app-marks.ts` y `AppMark` en `components/sky.tsx`; los correos piden `/brand/mark-email.png` (cada app lo publica con su kit). **Rompe la API**: `AppTile` pasa a `AppMark` y `APP_ICON` desaparece |
| `v2.0.1` | `PublicLanguageSelect` usa `sk-field`: fuera de una consola (el pie de partners y developers) salía con el borde negro antiguo. Misma API |
| `v1.24.0` | compliance de EE. UU., plan 3 (2026-10-30): el correo de producto (`worker/email.ts`) deja de cargar Geist de Google Fonts y se queda con la pila de sistema; el panel de Nova pinta siempre «Nova is an AI assistant.» (`NOVA_AI_NOTICE`, `components/nova-chat-parts.ts`) delante de la nota de cada app; y `worker/workspace-purge.ts` (`scheduleWorkspacePurge`, `runDuePurges`, `keysFromCdnUrls`, `WORKSPACE_PURGES_SQL`): la purga de un workspace borrado a los 30 días, que el webhook programa y el reconcile ejecuta. Aditiva. Quien estaba en v1.20.0 (Vault) recibe además lo de v1.21.0 a v1.23.0 |

## Las reglas de qué entra

- **Sólo código genuinamente idéntico entre productos.** Algo que necesite un
  `if (app === "halo")` pertenece a la app, o hay que **parametrizarlo antes** de
  moverlo aquí.
- **Sólo importaciones relativas dentro del paquete** (`../lib/utils`, no
  `@/lib/utils`). El alias `@/` es de cada app; el bundler del consumidor no sabe
  nada del nuestro.
- **Las dependencias de runtime son `peerDependencies`, nunca `dependencies`.**
  Una segunda copia de React dentro de `node_modules/@ondesk/shared/` rompe todos
  los hooks.
- **Nunca importes cruzando la frontera navegador ↔ worker.** Ver
  [modulos.md](modulos.md#la-frontera).

## ⚠️ Pasarlo a privado rompe los seis a la vez

Mientras el repositorio es público, `npm ci` en un runner lo clona anónimamente y
los workflows de las apps se quedan como están.

**En el momento en que se ponga privado, eso se rompe en los seis**: el
`GITHUB_TOKEN` por defecto está limitado al repositorio de la propia app y no
puede leer otro repositorio privado de la organización, y la resolución del
lockfile es una URL de git.

Hay **exactamente un sitio** que arreglar, porque Cloudflare Pages no construye
desde el código fuente — el workflow construye y luego hace
`wrangler pages deploy dist`. Cada app necesita esto **antes** de su `npm ci`:

```yaml
- run: git config --global url."https://x-access-token:${SHARED_READ_TOKEN}@github.com/".insteadOf "https://github.com/"
  env:
    SHARED_READ_TOKEN: ${{ secrets.SHARED_READ_TOKEN }}
    # PAT de grano fino, Contents: read, como secreto de REPOSITORIO en cada app
```

**Ese paso hay que ponerlo en los seis ANTES de cambiar la visibilidad**, no
después.

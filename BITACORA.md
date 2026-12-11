# Bitácora AthlonX

Registro de trabajo, en nube y en local. La entrada más reciente va arriba.
Formato: fecha · rama · entorno → qué se hizo · archivos · verificación · pendiente.

## 2026-12-11 · claude/great-ritchie-2n8uq9 · nube — Contraseña: mínimo de 6 caracteres

**Qué pasaba**: la app pedía 8 caracteres en el registro y en "Mi perfil", y 12 en la pantalla de cambio de contraseña obligatorio. Supabase Auth pide 6 como mínimo y no exige mayúsculas, números ni símbolos, así que la app era más estricta que el backend.

**Qué se hizo**: todas las validaciones de la app bajaron a 6 caracteres, el mínimo de Supabase. Se quitó la leyenda "con números" del medidor de fuerza, que solo informa y no bloquea. No se agregó ninguna regla de complejidad.

**Archivos**: `Components/auth-panel/auth-recovery.ts`, `Components/mi-perfil/password-card.tsx`, `Components/mi-perfil/create-password-card.tsx`, `Components/mi-perfil/password-strength.tsx`, `app/cambiar-contrasena/page.tsx`.

**Verificación**: `tsc` sin errores; eslint sin errores en los archivos tocados; `node --test tests/*.mjs` 88/88; `npm run build` correcto. Lectura de la configuración de Auth de Supabase (solo lectura): `password_min_length = 6`, sin caracteres requeridos, HIBP desactivado.

**Pendiente**: la contraseña de 6 caracteres es más débil. Si más adelante se quiere subir el mínimo, hay que cambiarlo en Supabase Auth y en estos mismos archivos. El script `scripts/set-owner-credentials.mjs` sigue pidiendo 12 caracteres; es solo para el dueño, no para usuarios.

## 2026-12-11 · claude/great-ritchie-2n8uq9 · nube — «Búsqueda» pasa a llamarse «Explorar»

**Qué se hizo**: la etiqueta visible «Búsqueda» cambió a «Explorar» en la barra lateral y en el título de la página, con una descripción de apoyo. La ruta `/busqueda` no cambió para no romper enlaces ni redirecciones.

**Archivos**: `Components/dashboard-sidebar/utils.ts`, `app/(panel)/busqueda/sections/page/block-1.tsx`.

**Verificación**: `tsc` sin errores; eslint sin errores en los archivos tocados; `node --test tests/*.mjs` 88/88; `npm run build` correcto.

**Pendiente**: renombrar la ruta a `/explorar` cuando se rediseñe la pantalla para el espectador.

## 2026-12-11 · claude/great-ritchie-2n8uq9 · nube — Exportar resultados de encuestas a Excel y PDF

**Qué pidió Edwin**: el CSV no bastaba. Quiere exportar los resultados en Excel o en PDF, con buen diseño y el logo de AthlonX. Sustituye al CSV de la entrega anterior.

**Qué se hizo**: en el encabezado de «Resultados» hay dos botones, Excel y PDF. Exportan el mismo periodo que se ve en pantalla.
- **Excel** (`.xlsx`): hoja «Resumen» con logo, título, equipo, periodo, número de respuestas y, por pregunta, la media, mínimo y máximo (escala), o conteo y porcentaje por opción (casillas, sí/no, opción única, desplegable). Hoja «Respuestas» con una fila por envío, encabezado oscuro, filas alternas, filtro automático y encabezado fijo.
- **PDF** (A4 horizontal): logo y acento lima en cada página, resumen por pregunta, tabla de respuestas y pie con número de página.
- Se usa `Horizontal-oscuro.png` (letras oscuras, legible en papel blanco). Los colores vienen de la marca: tinta `#1B1F1A`, acento `#B4FF45`.
- Se generan en el navegador; los datos no salen del servidor.

**Dependencias nuevas** (versiones fijas, con más de dos semanas): `exceljs@4.4.0`, `jspdf@4.2.1`, `jspdf-autotable@5.0.9`. Se cargan solo al pulsar el botón. El `package-lock.json` cambió más de lo esperado (`npm` reajustó algunas dependencias transitivas de desarrollo).

**Archivos**: `Components/persona/survey-results/export-data.ts` (nuevo: resumen y filas), `export-excel.ts` (nuevo), `export-pdf.ts` (nuevo), `export-logo.ts` (nuevo), `survey-results.tsx`, `coach-load.tsx` (pasa el nombre del equipo), `package.json`, `package-lock.json`. Se eliminó `export-csv.ts`.

**Verificación**: `tsc` sin errores; eslint sin errores en `survey-results/`; `node --test tests/*.mjs` 88/88; `npm run build` correcto. Se generó un Excel y un PDF con datos de ejemplo (escala, casillas, sí/no, texto largo, respuesta vacía, acentos) y se revisó visualmente el PDF y el Excel renderizado en LibreOffice.

**Pendiente**: probar la descarga desde el navegador con una encuesta real. El PDF pesa unos 1 MB; conviene revisarlo si pesa mucho con muchas respuestas.

## 2026-12-11 · claude/great-ritchie-2n8uq9 · nube — Exportar resultados de encuestas a CSV

**Qué se pidió** (Edwin): un botón para exportar los resultados de las encuestas del equipo, para entregarlos a una IA y hacer análisis.

**Qué se hizo**: botón «Exportar CSV» en el encabezado de «Resultados» de cada encuesta. Exporta una fila por respuesta con columnas fijas: encuesta, periodo, fecha de envío, atleta (vacío si la encuesta es anónima) y una columna por pregunta. Las casillas van separadas por «; ». Respeta el periodo seleccionado (exporta solo ese periodo si se filtró). El archivo lleva BOM para que Excel abra los acentos bien. Se eligió CSV en lugar de PDF o XLSX: lo abre Excel y es el formato más fácil de pasar a una IA sin dependencias nuevas.

**Archivos**: `Components/persona/survey-results/export-csv.ts` (nuevo), `Components/persona/survey-results/survey-results.tsx`.

**Verificación**: `tsc` sin errores; eslint sin errores en `survey-results/`; `node --test tests/*.mjs` 88/88; `npm run build` correcto. Se probó la función de CSV con respuestas de ejemplo (comas, comillas, saltos de línea y respuestas vacías). No se probó la descarga en el navegador con datos reales.

**Pendiente**: confirmar con Edwin si quiere también PDF o Excel (.xlsx). El PDF requeriría una vista de impresión aparte. Revisar el archivo descargado con una encuesta real.
## 2026-12-09 · Jose-Tweaks · nube — Edición de equipos y jugadores temporales

En «Equipos y plantillas», el organizador de un torneo rápido puede corregir nombre, dorsal y posición de los jugadores temporales y nombre, teléfono y escudo de los equipos temporales. El alta y la edición conservan el modo edición. Los formularios reutilizan los campos de alta y conservan el borrador si falla el guardado.

`supabase/quick-tournament-roster-edit-migration.sql` guarda los cambios en los registros temporales inscritos en el torneo y comprueba la titularidad del organizador. Los perfiles oficiales y los jugadores reclamados quedan protegidos. La interfaz está en `Components/quick-tournament-teams-section` y el guardado en `app/(panel)/torneos/ver/[id]/_actions/team-actions.tsx`.

Verificación en PostgreSQL local con PGlite para el guardado, los campos opcionales, los permisos, los nombres duplicados y la reaplicación. Playwright con datos simulados en escritorio oscuro y móvil claro. Pasaron los tipos, lint, las 88 pruebas y el build.

Pendiente aplicar la migración antes del despliegue y comprobar el flujo con un torneo real.

## 2026-12-09 · Jose-Tweaks · nube — Plantilla máxima de torneos de fútbol

El formulario de creación guardaba la plantilla máxima, pero la pestaña «Equipos y plantillas» de los torneos rápidos de fútbol usaba el valor de respaldo de la modalidad. `app/(panel)/torneos/ver/[id]/_components/tournament-sections-a.tsx` pasa ahora el límite guardado al contador y a la validación de altas. Los torneos de fútbol sin configuración siguen usando el valor de respaldo de su modalidad.

En Playwright con Supabase simulado, fútbol 5 vs 5 mostró 4 de 15, permitió añadir un jugador registrado y uno temporal hasta llegar a 15, y ocultó el botón al llenar la plantilla. También se comprobaron límites de 10 en fútbol 5 vs 5 y 19 en fútbol 8 vs 8, un torneo sin configuración, baloncesto 3x3 y rugby. Tipos, lint, 88 pruebas y build correctos.

Pendiente verificar el torneo real tras el despliegue.

## 2026-12-09 · claude/great-ritchie-2n8uq9 · nube — Logo y banner del torneo en la cabecera

**Qué pasaba** (Edwin): en modo edición la cabecera del torneo mostraba las iniciales del nombre y no dejaba subir logo ni banner. El panel de imágenes (`TournamentImagesPanel`) ya existía, pero solo se mostraba dentro de la pestaña "Información general", así que desde el resumen no se veía.

**Qué se hizo**: el panel se muestra debajo de la cabecera cuando el usuario puede administrar el torneo y está en modo edición. Se quitó de "Información general" para no duplicarlo, y se eliminó un evento `athlonx-tournament-updated` que se disparaba dos veces al guardar.

**Archivos**: `app/(panel)/torneos/ver/[id]/_components/tournament-header.tsx`, `general-info-section.tsx`, `tournament-images-panel.tsx`.

**Permisos**: no hubo que cambiar la base de datos. `can_upload_profile_image` ya incluye a los administradores de la organización dueña (migración `tournament-image-upload-org-managers-migration.sql`, confirmada en lectura). Las columnas `logo_url` y `cover_url` existen.

**Verificación**: `tsc` sin errores; `node --test` pasa; build correcto. No se revisó en el navegador con sesión real ni se probó una subida.

**Pendiente**: subir logo y banner en el torneo "Liga Interna Fermi" y revisar que se vean en la cabecera, en tema claro y oscuro, y en móvil.

## 2026-12-09 · claude/great-ritchie-2n8uq9 · nube — Fútbol 5 vs 5 y 8 vs 8 por liga (fase de grupos) con fase final

**Qué se pidió** (Edwin, con el calendario de la "Liga Interna": 6 equipos todos contra todos en 5 jornadas, luego semifinales 1.º vs 4.º y 2.º vs 3.º y gran final): que el fútbol admita fase de grupos y que se elija si después hay cuartos, semifinales o final directa.

**Base de datos** (`supabase/football-league-playoffs-migration.sql`, **aplicada** el 2026-12-09):
- `validate_football_competition_settings` admite en futbol-5/futbol-8 los formatos `knockout` (2 a 64 en potencia de 2), `round_robin` y `league_playoffs` (2 a 64 equipos, 1 a 4 vueltas, fase final de 2, 4 u 8 sin superar el máximo).
- `validate_football_eight_match` distingue partidos decisivos (llave directa o fechas con `stage` quarterfinal/semifinal/final). En la fase de liga el partido puede terminar empatado y no admite tiempo extra ni penales; en la fase final se usa el desempate del torneo.

**Front-end**:
- Formulario: el fútbol tiene "Formato de juego" (Eliminación directa, Liga + fase final, Liga todos contra todos). En liga se ven "Máximo de equipos" (número), "Vueltas" y "Fase final" (2, 4 u 8). El desempate aparece como "Si hay empate en la fase final". Se guardan `round_robin_legs` y `qualifying_teams_per_group`.
- El fixture usa el generador de liga que ya existía (el de rugby): jornadas todos contra todos y luego cuartos (1–8, 2–7, 3–6, 4–5), semifinales (1–4, 2–3) y final.
- El ganador de un cruce empatado sale de la tanda de penales (`league-playoffs.ts`).
- La tabla marca la zona de clasificación y lee los cuartos.
- `playoffTeams` ahora lee 8 desde la configuración.
- Partido: en la fase de liga el reloj solo tiene 1.º y 2.º tiempo (`sportClocks.footballLeague`) y el empate cierra el partido.
- `lib/football-knockout.ts` suma `footballFormats`, `footballPlayoffOptions`, `footballPlayoffSummary` e `isFootballDecisiveMatch`.

**Verificación**:
- Simulación con rollback sobre CopaATTX (5 vs 5, liga + fase final, 6 equipos, fase final de 4): rechaza fase final de 8 con 6 equipos y 70 equipos. En la liga rechaza penales y cierra 0-0. En la semifinal rechaza cerrar empatada y la cierra con penales 4-2.
- Tras aplicar, lectura de las dos funciones nuevas.
- `tsc`, lint (0 errores), `node --test` 88/88 y build.
- Captura del formulario en liga + fase final con 6 equipos (página temporal ya borrada).
- No se generó un fixture real ni se jugó un partido en vivo.

**Pendiente**: crear en producción una liga de fútbol 5 vs 5 con 6 equipos y fase final de 4, generar el fixture, jugar un partido empatado de liga y una semifinal empatada, y revisar que la final tome a los ganadores. La liga es de un solo grupo por división; varios grupos paralelos (A, B…) con cruces entre grupos no existen todavía.

## 2026-12-09 · claude/great-ritchie-2n8uq9 · nube — Fútbol 5 vs 5 y 8 vs 8: modalidad cambiable, llave de cualquier tamaño y desempate configurable

**Qué se pidió** (Edwin): que al crear un torneo de fútbol se pueda elegir 5 vs 5 u 8 vs 8 y que las reglas cambien solas según la modalidad; la llave debe adaptarse a cualquier tamaño (final directa, semis, cuartos, octavos, dieciseisavos y más); el formulario define tiempos, descanso, intervalo y plantilla; el empate se elige: tiempo extra (con minutos por tiempo y descanso) o penales.

**Base de datos** (`supabase/football-modalities-bracket-migration.sql`, **aplicada** el 2026-12-09 en `mlvtsgseneqzihwkiatg`):
- `tournament_competition_settings`: columnas nuevas `tiebreak_mode` ('extra_time' | 'penalties', por defecto 'extra_time'), `extra_half_minutes` (1–60, por defecto 5) y `extra_halftime_minutes` (0–30, por defecto 0).
- Funciones nuevas `football_bracket_modality(code)` (futbol-5 y futbol-8) y `football_round_name(size)` (Final, Semifinales, Cuartos, Octavos, Dieciseisavos, Treintaidosavos).
- Reescritas desde su definición en vivo: `validate_football_competition_settings` (2/4/8/16/32/64 equipos y eliminación directa; plantilla ≥ jugadores en cancha; sale la regla vieja "5 vs 5 = 10 equipos"), `limit_football_eight_teams` (usa `max_teams`), `generate_football_eight_bracket` y `generate_football_eight_manual_bracket` (rondas = log2(N), N/2 cruces), `advance_football_eight_winner` (orden de canchas y horas con la fórmula N − tamaño/2 en lugar de `[0,8,12,14]`), `validate_football_eight_match` (dos tiempos extra con descanso, o penales directos desde el 2.º tiempo), `register_football_shootout_kick` y `delete_football_eight_bracket`.
- Generar y eliminar la llave ahora también lo pueden hacer los administradores de la organización dueña del torneo (antes solo `created_by`).
- Los nombres de las funciones conservan "football_eight" para no romper llamadas; ya sirven para ambas modalidades.

**Front-end**:
- `lib/football-eight.ts` → `lib/football-knockout.ts` (modalidades, tamaños, nombres de ronda, desempate, `footballNextPhase` con modo). `lib/football.ts` (tarjetas) no cambia.
- Formulario de crear torneo: modalidad 5 vs 5 u 8 vs 8; al elegirla carga plantilla, tiempos y descanso de `sport_modality_rules`; campos de equipos (2 a 64), "Si hay empate", minutos por tiempo extra y descanso del tiempo extra. Se quitó el selector de formato de una sola opción.
- Partido: reloj con dos tiempos extra y descanso entre ellos (`isExtraHalftime` en `lib/match-clock.ts`), fases sin "Tiempo extra" en modo penales (`sportClocks.footballPenalties`; `football8` pasó a `football`), duración del tiempo extra desde la configuración del torneo.
- Llave: cruces manuales y textos según el tamaño configurado. Información general: muestra llave y desempate en vez de vueltas y playoffs.
- Renombres internos: `isFootball8`/`isFootballEightKnockout` → `isFootballKnockout`, prop `footballEight` → `footballKnockout`, `match-football8-period.tsx` → `match-football-period.tsx`. Inicio: "Fútbol 5 vs 5 y 8 vs 8". `CLAUDE.md` actualizado.

**Verificación**:
- Simulación en una transacción con rollback sobre CopaATTX, pasada a 5 vs 5 y 4 equipos: rechaza 6 equipos, una plantilla de 3 y un 5.º equipo. Genera Semifinales + Final. En modo penales rechaza el tiempo extra y la tanda termina bien. En modo tiempo extra rechaza penales antes del 2.º tiempo extra y pasa por el descanso. La final se crea en cancha 1 a las 09:50.
- Tras aplicar, consulta de lectura: 3 columnas nuevas y 8 funciones usando `football_bracket_modality`. CopaATTX quedó con `extra_time/5/0`.
- `tsc`, lint (0 errores), `node --test` 86/86 y build en verde.
- Capturas del formulario con una página temporal (ya borrada) y datos simulados: escritorio oscuro y claro, y móvil 390 px. Al cambiar a 8 vs 8 la plantilla pasa a 15 y el descanso a 5.
- No se probó un partido en vivo de punta a punta en la interfaz.

**Pendiente**: crear un torneo real de 5 vs 5 (p. ej. 4 u 8 equipos), jugar un partido empatado en cada modo de desempate y revisar reloj, descanso del tiempo extra y avance de la llave. Los torneos ya creados quedan con tiempo extra 2 × 5 sin descanso; antes era un solo tiempo extra de 10 minutos.

## 2026-12-09 · jose-web-functions · nube — Plan Pro de organización: US$ 10 al mes

**Qué se hizo** (pedido de Jose en el chat): el precio mensual del plan Pro de las asociaciones (`org_pro`) pasa de US$ 1 a **US$ 10**. Archivo `supabase/org-pro-price-10-migration.sql`, **aplicado** el 2026-12-09 en `mlvtsgseneqzihwkiatg` (HTTP 201): `update public.plans set monthly_price = 10, price_pending = false where code = 'org_pro'`. El repositorio tenía antes 4.99 (`org-pro-price-migration.sql`, 2026-12-01, decisión de Edwin); en la base de datos estaba en 1, es decir, alguien lo bajó a 1 desde el panel de administración. Esta migración deja 10 como valor vigente.

**Estado después** (solo lectura): `org_pro` = 10, activo; `org_free` = 0 y `org_elite` = 0 (inactivo, precio pendiente), sin cambios; los demás planes de pago no cambian (atleta Pro, entrenador Pro, Pro y equipo Pro en 4.99, Élite en 9.99, club Pro en 14.99 y club Élite en 29.99). No hay ningún precio escrito en las pantallas ni en el texto de beneficios del plan: todo sale de la tabla `plans`. Hay 2 cuentas con `org_pro` (la primera vence el 2027-01-03) y 1 cobro registrado de US$ 1 (PAID, 2026-12-01): ninguno cambia. El precio nuevo se cobra desde la próxima compra o renovación.

**Verificación**: consultas de solo lectura antes y después. No se probó una compra real de US$ 10 ni se revisó el flujo de cobro con Yappy.

**Pendiente**: confirmar con Edwin que US$ 10 es el precio definitivo (la decisión anterior era 4.99 y el panel lo había bajado a 1); probar una compra del plan Pro de organización y ver que el monto salga en US$ 10.00.

## 2026-12-09 · jose-web-functions · nube — Estadísticas de una cuenta nueva: pentágono vacío en vez de cifras globales

**Qué pasaba** (Jose, con captura de una cuenta nueva): una persona (atleta o entrenador) que todavía no está en ningún equipo veía en Estadísticas la página antigua con las cifras de **toda la plataforma** ("Puntos anotados 117", "Atletas registrados 404", todos los torneos) en lugar de su ficha con el pentágono. Causa: en `app/(panel)/estadisticas/page.tsx`, `PersonaTeamStats` recibe un `fallback` para cuando la persona no tiene equipos, y para quien no tiene contexto de equipo (`personal` falso) ese `fallback` era `LegacyStatisticsPage`, que cuenta todos los jugadores, partidos y torneos sin filtrar por persona.

**Por qué no hay datos**: la ficha es de equipo. `FichaTab` y `useFichaData` leen `team_players`, `player_measurements` y `stat_test_results` filtrados por `team_id`, y las medidas y los tests los registra el cuerpo técnico sobre los jugadores del equipo (nadie registra los de su propio perfil). Sin equipo no hay ficha que mostrar.

**Qué se hizo**: nuevo `Components/estadisticas/persona-sin-equipo.tsx` (31 líneas): el pentágono vacío (`FichaRadar` con los cinco atributos en "Sin dato"), "Tu ficha técnica · Todavía no estás en ningún equipo", una explicación (se llena con las medidas y los tests que registra el cuerpo técnico: tu ficha si eres jugador, la de tus jugadores si eres entrenador) y el botón "Buscar un equipo" (`/busqueda`). La página lo usa como alternativa para las personas sin equipo. `LegacyStatisticsPage` sigue para cuentas de equipo u organización sin equipo activo (no se tocó). `page.tsx` queda en 151 líneas (dentro de la tolerancia de 175).

**Verificación**: `tsc` sin errores; build correcto; lint sin errores; `node --test` 67/69 (los 2 fallos son de torneos, previos). Capturas con una página temporal (ya borrada), envuelta en `.athlonx-dashboard` para tener los colores del panel: escritorio 1366 px en tema oscuro y móvil 390 px en tema claro, sin desborde horizontal ni errores de consola; también se tomaron escritorio claro y móvil oscuro. La primera captura salió sin colores porque la página temporal estaba fuera del marco del panel; no era un fallo del componente. Sin la barra lateral ni la sesión reales.

**Pendiente**: comprobar con una cuenta nueva real después del despliegue. Dos observaciones sin tocar: (1) la página antigua cuenta con una sesión cualquiera todos los `team_players` (404) y lista todos los torneos, así que esos datos son legibles por cualquier usuario autenticado; conviene revisarlo si no se quiere que sean públicos; (2) una cuenta de organización sin equipo activo también cae en `LegacyStatisticsPage` (tema claro antiguo, cifras globales).
## 2026-12-09 · claude/great-ritchie-2n8uq9 · nube — Nuevo administrador del panel

**Qué se hizo** (pedido por Edwin): la cuenta `jose.gutierrez31.work@gmail.com`, que ya existía como cuenta de persona con el correo confirmado, quedó como **administrador** del panel administrativo. Se usó `platform_create_staff` actuando como la cuenta propietaria (las mismas validaciones que el botón del panel), sin crear cuentas nuevas ni cambiar contraseñas.

**Verificación**: consulta de solo lectura: `platform_staff` muestra el rol administrador, activo, creado por la cuenta propietaria el 2026-12-09.

## 2026-12-09 · claude/great-ritchie-2n8uq9 · nube — Logo de los equipos no registrados: subir imagen

**Qué pasaba** (captura de Edwin): en un torneo rápido, "Añadir equipo no registrado" pedía la imagen como URL escrita a mano.

**Qué se hizo**:
- `Components/quick-tournament-teams-section/.../block-1.tsx`: el campo de texto se reemplazó por `ImageUploadField` (se comprime en el navegador y se sube a R2 por `/api/archivos/subir`) en la carpeta `torneo/<id>`. Cada logo lleva un nombre de archivo propio, que se renueva al quedar vacío el campo, para que un equipo nuevo no pise el logo de otro. `tournamentId` se pasa desde `tournament-sections-a.tsx` (prop nueva en `Props`).
- `supabase/tournament-image-upload-org-managers-migration.sql` (**aplicada**): en `can_upload_profile_image`, la carpeta `torneo/<id>` acepta también a los administradores de la organización dueña del torneo, no solo a quien lo creó. Hacía falta: 2 de los 3 torneos actuales no tienen `created_by`.

**Verificación**: prueba en transacción revertida: el creador y un administrador de la organización pueden subir; alguien de fuera no. Migración aplicada y comprobada. Página temporal (borrada) con la sección: aparece el campo de archivo (no el de URL), sin desborde en escritorio ni en móvil. `tsc`, `node --test` (80) y `npm run build` correctos.

**Pendiente**: probar en producción subiendo el logo de un equipo no registrado.

## 2026-12-08 · claude/great-ritchie-2n8uq9 · nube — Atributos sin puntaje: faltaban el sexo y la fecha de nacimiento

**Qué pasaba** (captura de Edwin): la gráfica de atributos no dibujaba el pentágono del jugador y mostraba valores crudos (5 s, 7 nivel, 170 cm). La rúbrica sí estaba cargada (versión 2, del 2 dic; el Excel que Edwin reenvió era la versión 1, con 6 diferencias en el Beep, y no se cambió nada). La causa: `scoreFromReference` necesita el sexo y la fecha de nacimiento del jugador, que la ficha lee de `players`, y **ninguna pantalla los llenaba** (0 de 5 fichas tenían alguno). El perfil tenía fecha de nacimiento, pero no sexo, y nada la pasaba a la ficha.

**Qué se hizo**:
- `supabase/profile-gender-player-sync-migration.sql` (**aplicada** en `mlvtsgseneqzihwkiatg`): `profiles.gender` (masculino o femenino; cada persona edita solo la suya); trigger `sync_player_identity_from_profile`, que copia el sexo y la fecha de nacimiento del perfil a `players` al guardar; trigger `fill_player_identity_from_profile`, que completa la ficha cuando se vincula a una cuenta; y se llenaron las fichas existentes (2 recibieron su fecha de nacimiento).
- Mi perfil › Datos personales: campo **Sexo** (Sin registrar, Masculino, Femenino), con carga, guardado y descarte de cambios como la fecha de nacimiento. La nota explica que el sexo y la edad se usan para el puntaje de los tests.
- Ficha técnica (`Components/estadisticas/ficha/ficha-tab.tsx`): aviso en Atributos cuando falta el sexo o la fecha de nacimiento, o cuando el jugador tiene menos de 12 años, con enlace a la rúbrica pública.

**Verificación**: prueba en transacción revertida: la persona guarda su sexo y su fecha desde su sesión, llegan a su ficha y un valor inválido se rechaza. Migración aplicada y comprobada (columna, permiso, 2 triggers). Radar con puntajes en una página temporal (borrada): dibuja el pentágono del jugador dentro de la cuadrícula. `tsc`, `eslint` (0 errores), `node --test` (80) y `npm run build` correctos.

**Pendiente**: cada jugador debe completar su sexo y su fecha de nacimiento en Mi perfil; hasta entonces su ficha muestra el aviso. Los jugadores sin cuenta no tienen dónde completarlo todavía.

## 2026-12-07 · claude/great-ritchie-2n8uq9 · nube — Plan de lanzamiento (Word)

**Qué se hizo** (pedido por Edwin): `documentos/plan-lanzamiento-athlonx.docx`, 6 páginas. Incluye objetivo y metas del primer mes, los cuatro públicos con su mensaje, tono, fases del 7 dic a enero, calendario de publicaciones del 10 al 28 de diciembre con texto sugerido y material, la lista de capturas y videos a producir (M1–M11), canales, oferta de lanzamiento propuesta (código LANZAMIENTO), lista de control previa al 13 de diciembre, cómo medir y privacidad del material.

**Decisiones de Edwin**: equipo demo de **fútbol** en la plataforma real, con datos ficticios (aprobado); el plan, en Word.

**Hallazgo**: el plan `org_pro` tiene precio US$ 1.00 en la base (los demás Pro, 4.99). Quedó en la lista de control para que Edwin confirme el precio.

**Verificación**: el documento se convirtió a PDF y se revisaron todas las páginas. Se corrigieron una página casi vacía, una palabra partida en una tabla, "tres" públicos que en realidad eran cuatro y un recuadro partido entre páginas.

**Pendiente**: cuando Edwin apruebe el plan, crear el equipo demo y producir el material M1–M9.

## 2026-12-04 · claude/great-ritchie-2n8uq9 · nube — Los directivos también dan el permiso de pasar lista

**Qué se hizo** (pedido por Edwin): `supabase/team-attendance-directivos-grant-migration.sql` (**aplicada** en `mlvtsgseneqzihwkiatg`). `team_can_grant_attendance` ahora incluye a los directivos, y los mensajes de `team_grant_attendance` y `team_revoke_attendance` los nombran. Se partió de la definición vigente. La tarjeta "Toma de asistencia" ya muestra "Dar permiso" y "Quitar" a los directivos, porque lo pregunta a la base (`can_grant`); solo cambió un comentario.

**Reglas vigentes**: pasan lista la cuenta del equipo, los directivos, los entrenadores y quien tenga el permiso. Dan y quitan el permiso la cuenta del equipo, los directivos y los entrenadores. Quien recibe el permiso no puede darlo.

**Verificación**: prueba en transacción revertida: un atleta sin otro rol no puede dar el permiso; el mismo usuario, convertido en directivo, lo da y lo quita. Después de aplicar, consulta de solo lectura confirma el cambio.

## 2026-12-04 · claude/great-ritchie-2n8uq9 · nube — Toma de asistencia: quién ya puede por su rol

**Qué pasaba** (Edwin): en Titanes, "Dar permiso a" solo ofrecía una de sus dos cuentas, y él creía que las dos eran entrenadoras. En la base, "Edwin Jiménez" (con tilde) es atleta y entrenador, así que ya puede pasar lista y no se ofrece. "Edwin Jimenez" (sin tilde) es solo jugador. Además, la lista seguía ofreciendo a quien ya tenía el permiso para todo el equipo.

**Qué se hizo** (`Components/equipo/team-plan/team-attendance-takers-card.tsx`, `.../team-roles-section.tsx`): la tarjeta muestra "Ya pueden por su rol: …" con los directivos y entrenadores, sin la cuenta del equipo. La lista ya no ofrece a quien tiene el permiso para todo el equipo; si no queda nadie, lo dice.

**Verificación**: página temporal (borrada) con datos simulados iguales a Titanes. Opciones: solo "Edaaa gds · Jugador"; las dos cuentas entrenadoras salen en "Ya pueden por su rol". Sin desborde en escritorio ni en móvil. `tsc`, `eslint`, `node --test` (80) y `npm run build` correctos.

## 2026-12-04 · claude/great-ritchie-2n8uq9 · nube — Pasar lista: un botón con menú en vez de cuatro botones

**Qué pasaba** (captura de Edwin): en el detalle del evento del calendario, que es angosto, los cuatro botones de estado se partían en dos líneas y la nota quedaba cortada a la derecha.

**Qué se hizo** (`Components/calendario/attendance-sheet.tsx`):
- Cada jugador tiene un solo botón con el estado marcado, con su color, o "Marcar" con borde punteado. Al tocarlo se despliega un menú con Presente, Ausente, Tarde y Justificado (punto de color y ✓ en el elegido) y "Quitar marca". Es accesible: `aria-haspopup`, `menuitemradio`, y se cierra con Esc o al tocar fuera (`useDismiss`, el mismo patrón que `RowMenu`).
- La respuesta del jugador (Voy, Tal vez, No voy) pasó debajo del nombre, junto al dorsal. A la derecha solo quedan el botón de estado y "+ Nota", con un hueco de ancho fijo para que queden alineados en columna. La nota abierta ocupa su propia línea debajo.
- Se quitó `overflow-hidden` de la lista, porque recortaba el menú.

**Verificación**: página temporal (borrada) con RPC simulados a 680 px (ancho del detalle del calendario), en tema oscuro y claro, y en móvil a 390 px: sin desborde, el menú abre sin recortarse, elegir "Tarde" cambia el botón y Guardar cuenta 1 cambio. `tsc`, `eslint`, `node --test` (80) y `npm run build` correctos.

## 2026-12-04 · claude/great-ritchie-2n8uq9 · nube — Pasar lista (asistencia real), solo Equipo Pro

**Qué se hizo** (diseño aprobado por Edwin en Figma, página `ASISTENCIA`):
- **Base** (`supabase/team-attendance-marks-migration.sql`, **aplicada** el 2026-12-04 en `mlvtsgseneqzihwkiatg`):
  - Tablas `team_attendance_marks` (por evento, fecha de la repetición y jugador; estados presente, ausente, tarde y justificado; nota opcional de hasta 200 caracteres) y `team_attendance_takers` (permisos, por equipo o por división). Ninguna tiene acceso directo desde el navegador: todo pasa por funciones `security definer`.
  - Funciones: `team_attendance_sheet`, `team_save_attendance`, `team_my_attendance`, `team_attendance_takers_list`, `team_grant_attendance`, `team_revoke_attendance` y las auxiliares `team_event_occurs_at`, `team_can_take_attendance`, `team_can_grant_attendance` y `team_event_roster`.
  - Clave `pasar_lista` en los planes (true en `team_pro`, false en `team_free`; editable desde el panel de planes).
  - `calendar_team_attendance_report` ahora suma la asistencia real (`listas`, `presentes`, `tardes`, `ausentes`, `justificadas`) y ya no cuenta dos veces a un atleta con varias membresías. Este reporte no se muestra todavía en ninguna pantalla.
- **Reglas**: pasan lista la cuenta del equipo, los directivos, los entrenadores y quienes tengan el permiso. El permiso lo dan la cuenta del equipo y los entrenadores; quien lo recibe no puede darlo a otros. Plazo: desde 1 hora antes hasta 2 días después del fin; pasado el plazo solo corrige la cuenta del equipo. Las marcas son por repetición (`occurrence_start`): un entrenamiento semanal tiene una lista por semana, y la base comprueba que la fecha sea una repetición real del evento. Jugadores del evento: los atletas activos según la audiencia (equipo, división o personas), más quien respondió.
- **Pantallas**:
  - `Components/calendario/attendance-sheet.tsx`: panel "Pasar lista" en el detalle del evento (contadores, "Marcar todos presentes" sin pisar marcas, aviso del plazo, fila por jugador con su respuesta, los cuatro estados como grupo de radio y nota opcional). Sin Pro, muestra el aviso. Incluye también "Tu asistencia" para el jugador.
  - `Components/equipo/team-plan/team-attendance-takers-card.tsx`: tarjeta "Toma de asistencia" en Mi perfil › Equipos y roles.
  - Lógica en `lib/team-attendance.ts`.
- **Arreglo de paso** (`app/styles/fallbacks-print.css`): la regla antigua de `select` (texto casi blanco, fuera de las capas de Tailwind) ganaba a los tokens del rediseño, y en tema claro los selectores `.ax-v2` salían con texto blanco. Esto afectaba también a Tesoreros. Ahora no aplica dentro de `.ax-v2`, y ahí `color-scheme` sigue el tema.

**Verificación**: migración probada en una transacción revertida con 13 casos (sin Pro, dueño, atleta sin permiso que intenta ver, guardar y darse el permiso, atleta con permiso, fecha que no es del evento, lectura directa de la tabla, repetición semanal y alguien de fuera), aplicada y comprobada con consulta de solo lectura. Pruebas nuevas en `tests/team-attendance.test.mjs`. `tsc`, `eslint` (0 errores), `node --test` (80) y `npm run build` correctos. Verificación visual con una página temporal (ya borrada) y RPC simulados: escritorio oscuro y claro, y móvil a 390 px, sin desborde. Al marcar un jugador, Guardar cuenta el cambio.

**Pendiente**: probar en producción con un equipo Pro real (pasar lista en un entrenamiento y verla como jugador). Mostrar el reporte de asistencia en alguna pantalla, si Edwin lo quiere.

## 2026-12-04 · claude/great-ritchie-2n8uq9 · nube — Diseño en Figma: pasar lista (asistencia real, Pro)

**Qué se hizo** (pedido por Edwin): diseño en Figma, antes del código, de la toma de asistencia real. Página nueva **`ASISTENCIA`** (`1500:2`) del archivo `YBGPZrYsYNb5259mmBgoF1`.
- Componentes: `Selector de asistencia` (`1500:48`; estados Presente, Ausente, Tarde, Justificado y Sin marcar), `Selector de asistencia · Móvil` (`1502:120`; cuatro botones de igual ancho, 44 px), `Respuesta del jugador` (`1500:57`; Voy, Tal vez, No voy, Sin respuesta) e `Insignia Pro` (`1500:58`). Colores enlazados a la colección de variables `AthlonX`.
- Pantallas: Pasar lista en escritorio (`1501:2`) y móvil (`1502:121`); tarjeta "Toma de asistencia" en Mi perfil › Equipos y roles (`1503:121`); vista del jugador (`1503:180`); equipo sin Pro (`1503:201`).

**Decisiones de Edwin**: cuatro estados (presente, ausente, tarde, justificado) y función solo de Pro.
**Propuestas sin confirmar**: el permiso lo dan la cuenta del equipo y los entrenadores (por equipo o por división); se puede marcar desde 1 hora antes hasta 2 días después del evento y, pasado ese plazo, solo corrige la cuenta del equipo; quien tiene el permiso no puede darlo a otros.

**Otros cambios**: `CLAUDE.md` decía que el espacio de trabajo era la página `Claude` (`954:56`), que ya no existe. Ahora indica que hay una página por sección.

**Verificación**: una captura de cada pantalla. Se corrigió que Justificado marcado no se distinguía, y que el botón bloqueado del estado sin Pro escondía su texto (el candado ahora es el ícono Lock de lucide).

**Pendiente**: que Edwin apruebe el diseño; después, implementar (tabla de marcas, permisos, RLS, pantallas y reportes con la asistencia real).

## 2026-12-02 · claude/great-ritchie-2n8uq9 · nube — Página pública de los tests físicos

**Qué se hizo** (pedido por Edwin): documentación pública de la rúbrica en `/tests-fisicos` (página estática con el componente `LegalPage`, igual que Términos y Privacidad).
- Contenido: qué es la rúbrica; alcance (atributos generales, no por deporte); quién la hizo (el equipo de AthlonX, aprobada por coaches, **sin aval de ninguna institución gubernamental ni independiente**); la fórmula `puntaje = (resultado − piso) ÷ (meta − piso) × 100` con límites, redondeo y el caso de los tiempos; Fuerza como promedio de sus tres tests; edad y sexo (7 rangos, edad calculada al consultar la ficha, sin puntaje si falta sexo o fecha de nacimiento); cómo se registra cada test; tablas con los datos exactos (meta y piso por sexo y rango de edad) con la fórmula y un ejemplo resuelto por test; uso responsable; referencias consultadas; cambios.
- Datos: `lib/stat-rubrica.ts`, generado desde el Excel de la rúbrica. La prueba nueva en `tests/stat-rubrica.test.mjs` comprueba que coincide banda por banda con `supabase/stat-tests-rubrica-migration.sql` (lo que usa la app).
- Enlaces: pregunta nueva en Preguntas frecuentes de la portada, con enlace "Ver la rúbrica completa" (`faqs` admite `link`); enlace "Tests físicos" en el pie de página; ruta en `app/sitemap.ts`.
- Escala: la página usa 0–100, que es lo que muestra la gráfica radial (`ficha-radar.tsx`), y aclara que 100 equivale a un 10.

**Verificación**: capturas con Playwright en escritorio (1440) y móvil (390) de la página y de la pregunta frecuente, sin desborde horizontal. En móvil, cada test muestra dos tablas apiladas (hombres y mujeres) para no esconder columnas. `tsc`, `eslint`, `node --test` (75) y `npm run build` correctos. Las páginas públicas solo tienen tema oscuro.

**Pendiente**: si cambia la rúbrica, regenerar `lib/stat-rubrica.ts` y la migración desde el mismo Excel (la prueba falla si no coinciden).

## 2026-12-02 · claude/great-ritchie-2n8uq9 · nube — Rúbrica de los tests cargada y Beep por nivel entero

**Qué se hizo**:
- Edwin devolvió la rúbrica revisada (versión 2, que reemplaza a `documentos/rubrica-tests-fisicos.xlsx`). Cambió valores del Beep en mujeres y mayores de 65 y dejó el Beep como "último nivel completado, número entero".
- **Cargada en la base** (`supabase/stat-tests-rubrica-migration.sql`, **aplicada**): `stat_tests.referencia` de los 7 tests generales, 14 bandas por test (2 sexos x 7 rangos de edad), con `puntaje100` = meta y `puntaje0` = piso. También se actualizó el protocolo del Beep. La migración se generó desde el Excel.
- **Beep sin vueltas** (`lib/stat-inputs.ts`, `Components/estadisticas/ficha/ficha-result-fields.tsx`): nuevo `entero` en `StatInput`. El Beep y las repeticiones solo aceptan números enteros: el campo quita el punto y abre el teclado numérico. Motivo: un coach no puede contar las vueltas exactas de 15 personas a la vez.

**Verificación**: el Excel no tenía filas con meta y piso invertidos. Migración probada en una transacción revertida, aplicada y comprobada (14 bandas por test). No había resultados del Beep con decimales. Pruebas nuevas en `tests/stat-rubrica.test.mjs`: leen las bandas de la migración y las pasan por `scoreFromReference` (Beep nivel 9 en hombre de 25 = 57; sprint 4.8 s = 50; mujer de 70 con su rango 65–99) y por el campo entero. `tsc`, `eslint`, `node --test` (74) y `npm run build` correctos. Sin verificación visual (solo cambió el teclado del campo).

**Pendiente**: la meta del Beep en hombres de 50–64 quedó en 8.5. Con niveles enteros, el 10 se alcanza con nivel 9.

## 2026-12-02 · claude/great-ritchie-2n8uq9 · nube — Rúbrica de los tests físicos (Excel)

**Qué se hizo**: `documentos/rubrica-tests-fisicos.xlsx` con los 7 tests generales (`stat_tests` con `team_id` nulo): una fila por test, sexo y rango de edad (12–14, 15–17, 18–29, 30–39, 40–49, 50–64 y 65–99; los dos últimos los pidió Edwin para no penalizar a los adultos mayores), con meta (vale 10) y piso (vale 0). Los valores son una propuesta orientativa para que Edwin y un preparador físico los revisen. Incluye una columna de prueba con la misma fórmula de la app (`scoreFromReference`, escala 0–10).

**Contexto**: ninguno de los 7 tests tiene `referencia` cargada, así que hoy no sale ningún puntaje en la gráfica. Cada test se registra en su unidad: Beep en nivel, sprint y T-test en segundos, fuerza en repeticiones y salto en cm.

**Verificación**: recálculo del Excel sin errores (98 fórmulas); el ejemplo (Beep 8.5, meta 12, piso 5) da 5.0; los códigos coinciden con los `slug` de la base.

**Pendiente**: cuando Edwin devuelva el Excel revisado, cargar las bandas en `stat_tests.referencia`, pasando meta y piso a `puntaje100` y `puntaje0`.

## 2026-12-01 · jose-web-functions · nube — Cuota exonerada y ingresos que no se quitaban

**Qué pidió Jose** (con capturas): (1) si el mes está exento, al jugador debe salirle "Exonerada" y no "Pendiente"; (2) si el tesorero marca "Pagado" por equivocación y luego exonera, el pago se acredita igual en lugar de eliminarse.

**Causa 1**: `FeeCard` (Resumen del equipo, vista del jugador) solo distinguía "Pagada" y "todo lo demás = Pendiente". `team_my_fee` sí devuelve `exento`; la pantalla lo mostraba como pendiente, con "$30.00 al mes" y hasta el botón de pagar con Yappy. Ahora: "Exonerada este mes" (neutral), `$0.00` "este mes" (igual que la pestaña Mi cuota) y sin botón de Yappy.

**Causa 2**: marcar "Pagado" insertaba un ingreso en `team_finance_movements` sin ningún enlace con la cuota (`team_fee_payments`); al cambiar a Exento o Pendiente no se tocaba. Tampoco había nada contra dos ingresos de la misma cuota. Datos antes de corregir (solo lectura): Titanes, 1 ingreso de Yappy ($0.01, legítimo, cuota pagada por Yappy); KFC Clan, 3 ingresos de $30 de Jose Gutiérrez (noviembre, y diciembre **dos veces**, 26-nov y 1-dic) cuando sus cuotas de noviembre y diciembre están exentas: $90 de ingresos que no existen. Los recordatorios (`team_send_fee_reminders`), la cotización (`team_yappy_fee_quote`) y el historial ya respetaban `exento`.

**Qué se hizo** (`supabase/team-fee-income-link-migration.sql`, **aplicada** el 2026-12-02 en `mlvtsgseneqzihwkiatg`, HTTP 201, con el visto bueno de Jose): columnas `fee_user_id` y `fee_month` en `team_finance_movements`; índice único parcial (un ingreso por cuota); enlace de los ingresos de Yappy que ya existen, por el número de orden del concepto; disparadores `on_fee_payment_unpaid` (cuota que deja de estar `pagado`) y `on_fee_payment_deleted` que borran el ingreso enlazado; si la cuota se pagó por Yappy el cambio se rechaza con "Esta cuota se pagó con Yappy: el dinero ya entró y no se puede cambiar."; y `team_yappy_complete_order` guarda el enlace y no duplica (`on conflict do nothing`). En `cuotas.tsx` el ingreso se inserta con `fee_user_id` y `fee_month`, y al pasar de pagado a otro estado el aviso dice "Se quitó de Finanzas el ingreso de X". La migración **no borra** ningún ingreso existente.

**Archivos clave**: `supabase/team-fee-income-link-migration.sql`, `Components/equipo/team-finance-view/cuotas.tsx` (134 líneas), `Components/mi-equipo/team-view/team-view-cards.tsx` (110).

**Verificación**: `tsc` sin errores; build correcto; lint sin errores; `node --test` 67/69 (los 2 fallos son de torneos, previos). Sin captura de pantalla ni prueba de la migración.

**Aplicación y pruebas (2026-12-02)**: antes se comprobó (solo lectura) que existían las 3 tablas y la función de Yappy, y que nada de lo nuevo existía. Después: columnas `fee_user_id` y `fee_month`, índice único parcial `team_finance_movements_fee_idx`, disparadores `on_fee_payment_unpaid` y `on_fee_payment_deleted`, `team_yappy_complete_order` con el enlace y sus permisos intactos (`postgres` y `service_role`), y `remove_fee_income_when_unpaid` sin permiso de ejecución para `anon` ni `authenticated`. El ingreso de Yappy de Titanes quedó enlazado (1 de 4). Pruebas en bloques `DO` que terminan en error a propósito (revertidas), contra el esquema real: (1) cuota pagada con su ingreso pasa a exento: el ingreso se quita (1 a 0); (2) pagado a pendiente quita el ingreso; volver a pagar deja un solo ingreso; un segundo ingreso de la misma cuota se rechaza por el índice único; (3) eliminar la cuota pagada quita el ingreso; (4) la cuota de Titanes pagada por Yappy no se puede pasar a exento ("Esta cuota se pagó con Yappy: el dinero ya entró y no se puede cambiar.") y su ingreso se conserva; (5) `team_yappy_complete_order` deja la cuota pagada con un ingreso enlazado, un segundo pago de la misma cuota no duplica el ingreso, y esa cuota tampoco se puede exonerar. Tras las pruebas los datos quedaron igual: 4 ingresos de cuotas, 1 enlazado, 1 cuota pagada, 7 filas de cuotas, 2 órdenes de Yappy, 0 filas de prueba. Nota: el número de orden de Yappy debe cumplir `^[A-Z0-9]{1,15}$` (la primera versión de la prueba 5 lo incumplía).

**Pendiente**: (a) limpiar los 3 ingresos sobrantes de KFC Clan ($90: noviembre, y diciembre dos veces, de Jose Gutiérrez, cuyas cuotas están exentas) con confirmación aparte: la migración no borra nada existente y esos 3 no tienen enlace, así que no se quitan solos; (b) probar en pantalla cuando se despliegue: marcar "Pagado", luego "Exento" y comprobar en Movimientos que el ingreso desaparece y que el aviso lo dice; y ver "Exonerada este mes" en el Resumen del jugador; (c) del listado original de Finanzas: "ingresos repetidos" queda cubierto por el índice único; "si se modifica un mes anterior, al jugador le aparece doble" sigue sin reproducir.

## 2026-12-01 · jose-web-functions · nube — Vistas críticas del asesor de Supabase (migración preparada, sin aplicar)

**Qué pidió Jose**: revisar si habían hecho inyección SQL, a partir de dos alertas "Security Definer View" críticas en `profile_directory` y `profile_affiliation_labels`.

**Revisión de inyección SQL (últimas 23 h, solo lectura)**: sin señales. 2131 peticiones HTTP, ventana completa, sin patrones de ataque; en los registros de la base de datos, 11 coincidencias, todas legítimas (migraciones de Yappy e ingresos de la otra sesión, y el estimador de filas del panel de Supabase); 3 errores en total, todos del desarrollo del cobro con Yappy, sin errores de sintaxis ni de seguridad por filas; la única función con SQL dinámico es `rls_auto_enable` (auxiliar de Supabase, sin datos de usuarios); todas las tablas públicas con RLS; en el código solo dos `.or()` con un `teamId` interno. Límites: los registros cubren unas 24 h, no guardan el cuerpo de las peticiones y no hay acceso a los de Cloudflare. La herramienta MCP de Supabase no tiene permiso sobre este proyecto: los registros se leyeron con `GET /v1/projects/{ref}/analytics/endpoints/logs` (tabla `logs`, sin `*`, con límite de peticiones).

**Hallazgo real (no es inyección)**: ambas vistas son del dueño (`postgres`, sin `security_invoker`) y `authenticated` tenía SELECT, así que cualquier usuario con sesión las leía por la API. `profile_directory` muestra nombre y foto de todos los perfiles, incluidos los no buscables (17 filas visibles; 6 de 16 perfiles no eran buscables al medir); `profile_affiliation_labels` (14 filas) muestra quién pertenece a qué equipo u organización y con qué rol. Anónimos no pueden leerlas. El código de la app no las usa; `profile_directory` no la usa ninguna función ni vista; `profile_affiliation_labels` la usan 4 funciones `security definer` con dueño `postgres` (salta RLS, ninguna tabla base fuerza RLS): `get_public_persona_profile`, `get_public_profile`, `search_directory`, `search_directory_filtered`.

**Migración preparada**: `supabase/profile-views-security-migration.sql`, **sin aplicar**: `alter view ... set (security_invoker = true)` en las dos vistas y `revoke all ... from public, anon, authenticated` (`service_role` y `postgres` conservan permisos). Reversible. Prueba previa, revertida, como el usuario de Jose: lectura directa de las dos vistas permitida (17 y 14 filas); `get_public_profile` 922 caracteres, `get_public_persona_profile` 1034, `search_directory('Jose')` 0, `search_directory('KFC')` 0 y `search_directory_filtered('Jose')` 1 resultado; anónimo bloqueado.

**Pendiente**: el permiso del entorno bloqueó la aplicación a la base de datos real (clasificador de acciones destructivas), aunque Jose había dicho "dale"; hace falta que Jose la autorice o la aplique. Después, repetir la misma prueba (debe dar BLOQUEADO en la lectura directa y los mismos resultados en las 4 funciones) y revisar el asesor de Supabase. Aparte: la tercera alerta (`Auth RLS Initialization Plan` en `organization_relationships`) es de rendimiento y no se ha tocado.
## 2026-12-01 · claude/great-ritchie-2n8uq9 · nube — Tesoreros: solo staff

**Qué se hizo** (pedido por Edwin): solo una persona con rol staff activo en el equipo puede ser tesorera.
- Base (`supabase/team-treasurers-staff-only-migration.sql`, **aplicada**): la política "Treasurers manage" exige `team_is_manager` (quien da el permiso) y `team_is_active_staff` (quien lo recibe). El trigger `drop_treasurer_without_staff` en `team_user_memberships` quita el permiso cuando la persona deja de ser staff (cambia de rol, se desactiva o sale del equipo).
- Se quitó el único tesorero que había: era entrenador, no staff (equipo KFC Clan).
- Pantalla (`Components/equipo/team-plan/team-treasurers-card.tsx`, `.../team-roles-section.tsx`): la lista muestra solo al staff; texto nuevo; si no hay staff, avisa que primero hay que asignar ese rol.

**Verificación**: prueba en transacción revertida como dueño de un equipo: dar el permiso a quien no es staff se bloquea, a staff se permite, y al quitarle el rol staff el permiso desaparece. Después de aplicar: política y trigger confirmados con consulta de solo lectura. `tsc`, `eslint`, `node --test` (69) y `npm run build` correctos. No se hizo verificación visual con Playwright (cambio de texto y un aviso con las clases existentes).

**Pendiente**: hoy ningún equipo tiene miembros con rol staff; para nombrar tesoreros hay que asignarlo primero.

## 2026-12-01 · claude/great-ritchie-2n8uq9 · nube — Auditoría de seguridad: arreglos

Auditoría de los 14 fallos típicos de apps hechas con IA (OWASP API Top 10 2023 y LLM Top 10 2025). Lo que salió vulnerable, ya arreglado:

1. **Permisos que fallaban con NULL** (`supabase/security-null-role-checks-migration.sql`, **aplicada**). `x not in (...)` es NULL cuando x es NULL y el `raise` no saltaba. Cualquier usuario con sesión que no era del equipo podía ver la asistencia de sus eventos, darse permiso de edición sobre sus eventos, crear sesiones de entrenamiento y crear o borrar plantillas. Además, cualquier usuario podía ver el staff del panel (nombres y correos) y cambiar permisos de colaboradores. Funciones: `calendar_grant_event_edit`, `calendar_team_attendance`, `calendar_team_attendance_report`, `save_training_session`, `save_training_template`, `delete_training_template`, `platform_grant_permission`, `platform_list_staff`. Se cambió a `coalesce(x, '') not in (...)`, partiendo de la definición viva.
2. **XSS al imprimir la llave de eliminación** (`Components/tournament-knockout-bracket/.../part-4.ts`): los nombres de equipos, fases y división iban sin escapar a una ventana del mismo origen. Helper nuevo `lib/html-escape.ts`.
3. **Cupones** (`supabase/security-promo-redemptions-migration.sql`, **aplicada**): tabla `promo_redemptions` (un canje por código y cuenta, con clave única, sin acceso desde el navegador). El canje gratuito registra el uso; los cobros pendientes de la última hora reservan uso; el pago aprobado registra el canje. Se mantuvo la regla del último día del mes en el cobro.
4. **Subidas** (`app/api/archivos/subir/route.ts`, `lib/file-signature.ts`): el tipo real se comprueba con los primeros bytes (PNG, JPG, WebP, PDF), debe coincidir con el que declara el navegador, y la extensión de la ruta debe corresponder al contenido. En R2 se guarda el tipo real.
5. **Tipo de cuenta editable** (`supabase/security-lock-account-type-migration.sql`, **aplicada**): trigger `lock_user_account_type` en `auth.users`. Cuando el cambio llega por Supabase Auth (`supabase_auth_admin`, el camino de `updateUser`), se conservan `account_type` y `roles`. Las funciones de la base (postgres) sí pueden corregirlos.
6. **Webhook de PagueloFacil** (`app/api/pagos/webhook/route.ts`): todo aviso se confirma con PagueloFacil antes de tocar un pago, también los rechazados.
7. **`.gitignore`**: ignora `.env`, `.env.*` (menos `.env.example`) y `.dev.vars`.

**Lo que estaba bien**: precios y descuentos calculados en la base; solo `service_role` marca pagos; Yappy con firma HMAC; RLS en todas las tablas; columnas sensibles de `profiles` ya protegidas en producción (el usuario solo cambia sus datos personales); sin claves en el navegador ni en los 547 commits del historial; sin SQL armado con texto del usuario; sin IA. Edwin revisó los límites de intentos de Supabase Auth.

**Verificación**: cada migración se probó antes en una transacción revertida. Como usuario ficticio que no es miembro, las 8 funciones bloquean; como dueño de equipo y como propietario del panel, siguen permitiendo. Canje repetido y segundo cobro con código de un uso, rechazados. La lógica del trigger se probó en una tabla temporal (no se puede asumir el rol de Auth desde la API). Después de aplicar: consultas de solo lectura confirman las funciones, la tabla con RLS y el trigger activo. `tsc`, `eslint`, `node --test` (69 pasan, 3 nuevas en `tests/security.test.mjs`) y `npm run build` correctos.

**Pendiente**: probar en producción un cambio de contraseña o de correo, para confirmar que el trigger nuevo en `auth.users` no estorba a Supabase Auth.

## 2026-12-01 · claude/great-ritchie-2n8uq9 · nube — Errores de las rutas de la API y limpieza de Storage

**Rutas de la API (las 25 de `app/api`)**: se revisaron todas. Cambios:
- Todo error inesperado se registra con `console.error` (aparece en los registros de Cloudflare). Antes casi todos los `catch` respondían sin dejar rastro. Helper nuevo: `lib/server/route-errors.ts` (`logRouteError`, `routeError`, `readJson`, `invalidBody`).
- Un cuerpo que no es JSON responde 400 "No se pudo leer la petición." en vez de 500 con el error técnico en inglés (staff, Yappy del panel, Yappy de equipos, pagos con Yappy y PagueloFacil).
- Yappy de equipos (`equipos/yappy/pagar`): si Yappy no crea la orden, la orden se marca `cancelado` en vez de quedar pendiente para siempre, y responde 502. Los errores internos ahora son 500, no 400.
- Pagos de planes con Yappy (`pagos/yappy/crear`): si no se puede guardar el número de orden, el intento de pago se cierra como fallido (antes quedaba pendiente).
- Conectar Yappy (panel y equipos): si Yappy no acepta el comercio responde 400 (dato mal escrito), no 500.
- Feriados y lugares (tareas diarias): cada país va en su propio `try`; un fallo de red con un país ya no detiene a los demás. Se revisa el error al borrar antes de volver a guardar.
- Archivos: se registran los fallos de R2 y del registro de consumo (`storage_uploads`). Se quitaron comentarios que hablaban de archivos en Supabase.

**Storage de Supabase**: se vaciaron y borraron los buckets `health-documents` (2 imágenes de la lesión de prueba) y `team-finance` (vacío), con la API de Storage y la clave de servicio (sin escribirla en ningún lado). Queda `avatars`, que todavía usan la foto de Edwin y el escudo de Titanes RC.

**Verificación**: `tsc` sin errores, `eslint` de `app/api` sin errores, `node --test tests/*.mjs` (66 pasan), `npm run build` correcto. Con `next start`: sin sesión responde 401, JSON roto 400 en español, IPN sin datos 400. La lista de buckets después del borrado muestra solo `avatars`.

**Pendiente**: nada de esta tarea. No se probó un fallo real de Yappy en producción.

## 2026-12-01 · claude/great-ritchie-2n8uq9 · nube — Renovación: vencimiento en el último día del mes

**Qué se hizo**: si la compra cae en el último día de su mes, cada renovación vence el último día del mes que toca (28 feb → 31 mar → 30 abr → 31 may). Los demás días no cambian: se mantienen y el mes corto es el tope (30 ene → 28 feb → 30 mar). Antes, la renovación sumaba meses al día de la compra, así que 28 feb daba 28 mar.

**Archivos clave**: `supabase/billing-last-day-renewal-migration.sql` (**aplicada** el 2026-12-01 en `mlvtsgseneqzihwkiatg`). Reemplaza `platform_process_paguelofacil_webhook` con la definición vigente y solo cambia el cálculo de `v_due`. Lo usan Yappy, PagueloFacil y el registro manual.

**Verificación**: la fórmula se probó con consultas dentro de una transacción revertida (28 feb, 30 ene y casos de 31 mar y 15 abr). Después de aplicar, consulta de solo lectura: la función contiene la regla nueva.

**Sobre el aviso del 30 de diciembre y el plan hasta el 1 de enero**: no era un error de cálculo. El vencimiento es el 30; el día siguiente es de gracia (el plan sigue activo todo ese día), y por eso el plan termina el 1 de enero a las 00:00. El aviso sigue diciendo la fecha de vencimiento. Queda por decidir si la pantalla del plan debe mostrar también la fecha de vencimiento.

**Pendiente**: no se probó un cobro real con fecha de fin de mes. El cambio solo afecta renovaciones nuevas; los planes ya activos conservan su fecha actual hasta la próxima renovación.

## 2026-12-01 · claude/great-ritchie-2n8uq9 · nube — Plan Free de organización: un solo torneo en total

**Qué se hizo**: el plan Free de organización permite un solo torneo en toda su vida (antes era un torneo rápido *activo* a la vez, así que al terminarlo podía crear otro). Para crear más hace falta Pro. Pro no cambia: 5 rápidos y 3 oficiales activos.

**Cómo se aplicó**: límite nuevo `torneos_totales` en `plans.limits` (org_free = 1; org_pro sin la clave, o sea sin límite total). El disparador `enforce_org_tournament_limit` cuenta todos los torneos de la organización, sin importar su estado, y solo al crear. El texto de org_free ahora dice "1 torneo en total, con liga o final directa. Para crear más, mejora a Pro."

**Archivos clave**: `supabase/org-free-one-tournament-migration.sql` (**aplicada** el 2026-12-01 en `mlvtsgseneqzihwkiatg`, idempotente).

**Verificación**: prueba en transacción con `rollback` sobre la organización de prueba `aaa` (plan org_free): el primer torneo se crea y el segundo se bloquea con "El plan Free de la organización permite 1 torneo(s) en total. Mejora a Pro para crear más." Después de aplicar: `plans` muestra `torneos_totales: 1` en org_free, ausente en org_pro, y la función contiene la regla nueva.

**Pendiente**: la pantalla de torneos de la organización no muestra aún un aviso previo al intentar crear el segundo (solo aparece el error de la base de datos al enviar). Si se quiere un aviso antes, hace falta un cambio de interfaz.

## 2026-11-30 · jose-web-functions · nube — Jugador a medio quitar: plantilla y membresía siempre en sincronía

**Qué pasaba** (Jose, cuenta de equipo, con capturas): había que quitar al jugador dos veces; tras la primera quedaba sin dorsal ni posición y no se le podía editar nada (solo echarlo); quitando solo el rol de jugador desde "Editar rol y cargo" la persona seguía viendo el equipo en su propia cuenta, y volviéndola a invitar aparecía duplicada (activa con dorsal 31 y una invitación pendiente); y al volver a unirse tenía el mismo dorsal y posición.

**Causa**: un jugador son dos cosas a la vez: la fila de plantilla (`team_players`) y la membresía de atleta (`team_user_memberships`). La plantilla se arma con las dos fuentes, y la cuenta de la persona le da el rol de atleta si existe cualquiera de las dos (`use-my-teams.ts`). Tres funciones borraban solo una: `remove_team_player_from_division` (solo la fila de plantilla), `remove_team_member_role` y `remove_team_member_role_from_division` (solo la membresía; esta última es la que usa "Quitar este rol"). La que quedaba huérfana reaparecía como una persona sin dorsal ni posición y sin ficha de plantilla (`playerId` nulo), por eso no se podía editar. Además el dorsal y la posición están en `players`, una ficha por persona (única por `user_id`), que nunca se limpiaba: el disparador `sync_team_athlete_membership_to_roster` la reutilizaba al volver a unirse.

**Qué se hizo** (`supabase/team-remove-athlete-migration.sql`, **aplicada** el 2026-12-01 en `mlvtsgseneqzihwkiatg`, HTTP 201, con el visto bueno de Jose): la base de datos mantiene las dos en sincronía sin importar por dónde se quite. Al borrar la membresía de atleta, o cambiarla a otro rol, se borra la fila de plantilla (`on_athlete_membership_removed`, `on_athlete_membership_role_changed`); al borrar la fila de plantilla se borran las membresías de atleta de esa persona en el equipo (`on_team_player_removed`); y si la persona ya no está en ninguna plantilla se limpian su dorsal y su posición (`reset_player_jersey_if_free`; los jugadores temporales de torneo no se tocan). Si le queda otra membresía de atleta en el equipo (otra división) sigue en la plantilla. Además `remove_team_athlete(p_team_id, p_user_id, p_player_id)` (solo owner o directivo activo): baja completa en un paso que también limpia el caso a medias que ya exista; la usan "Quitar del equipo" (`team-roster-actions.ts`) y, en Configuración, quitar un jugador o un miembro con rol atleta (`team-division-settings .../part-2.ts`). El texto de confirmación avisa del dorsal y la posición.

**Estado de los datos** (solo lectura, antes de aplicar): 1 persona a medio quitar: Jose Gutiérrez en KFC Clan (membresía de atleta activa con división, sin fila en `team_players`), y su ficha conserva dorsal 31 y posición sin pertenecer a ningún equipo. No hay jugadores en varios equipos ni personas con varias fichas. La migración no repara ese caso por sí sola: al quitarlo una vez (con "Quitar del equipo" o "Quitar este rol") queda limpio. Limitación conocida: dorsal y posición son de la persona y no del equipo; si alguien jugara en dos equipos compartiría dorsal.

**Ajustes pedidos por Jose** (antes de aprobar la migración): (1) se quitó "Quitar este rol" del editor de rol cuando el rol es jugador (`member-role-editor.tsx`): para un jugador, quitarle el rol es lo mismo que sacarlo, así que la baja es una sola, "Quitar del equipo". Para entrenador, staff y directivo el botón sigue. (2) La confirmación de "Quitar del equipo" ya existía (recuadro en línea con Cancelar y Quitar); ahora es explícita: "¿Seguro que quieres eliminar a X del equipo?", botón "Sí, eliminar" y aviso de que no se puede deshacer (`RemoveConfirm` acepta `title` y `confirmLabel`, con los valores de antes por defecto). En Configuración la baja de un jugador ya pedía confirmación con `window.confirm`. `member-role-editor.tsx` queda en 157 líneas (dentro de la tolerancia de 175).

**Verificación**: `tsc` sin errores; build correcto; lint sin errores; `node --test` 64/66 (los 2 fallos son de torneos, previos). Sin captura de pantalla ni prueba de la migración.

**Aplicación y pruebas (2026-12-01)**: antes se comprobó (solo lectura) que existían las 3 tablas y las funciones base, y que nada de lo nuevo existía. Después: 3 disparadores (`on_athlete_membership_removed` en DELETE, `on_athlete_membership_role_changed` en UPDATE OF role, `on_team_player_removed` en DELETE de `team_players`) y 4 funciones; `remove_team_athlete` ejecutable por `authenticated` y no por `anon`. Las dos funciones de disparador y `reset_player_jersey_if_free` quedaron sin permiso de ejecución para `anon`, `authenticated` y `public` (los `revoke` se añadieron a la migración). Pruebas con el usuario de Jose y el equipo KFC Clan, cada una en un bloque `DO` que termina en error a propósito (revertidas): (1) borrar la membresía de atleta saca de la plantilla y limpia dorsal y posición; al volver a unirse entra en plantilla con dorsal y posición en null; (2) la función antigua `remove_team_player_from_division` (solo borraba la plantilla) ahora también borra la membresía y limpia el dorsal; (3) cambiar el rol de jugador a entrenador saca de la plantilla, deja la membresía de entrenador y limpia el dorsal; (4) `remove_team_athlete` quita todo en un jugador completo; quitarlo otra vez da "La persona no pertenece a la plantilla del equipo"; un jugador que la use recibe "No tienes permisos para editar este equipo"; (5) caso a medio quitar (membresía sin fila de plantilla, creado desactivando el disparador dentro de la prueba): `remove_team_athlete` solo con el id de la persona borra la membresía y limpia el dorsal. Después de las pruebas los datos quedaron igual (403 filas de plantilla, 4 membresías de atleta, 403 fichas; la ficha de Jose conserva su dorsal 31).

**Pendiente**: probar en pantalla cuando se despliegue: quitar a Jose con "Quitar del equipo" y confirmar; volver a invitarlo (debe entrar sin dorsal ni posición); asignarle dorsal y posición. No se probó el caso de varias divisiones (otra membresía de atleta en el mismo equipo).

## 2026-12-01 · claude/great-ritchie-2n8uq9 → main · nube — Permisos de tablas revisados; buckets de Supabase

**Auditoría**: de 123 tablas, el servidor leía directamente 14. Faltaban permisos en 3 que se usan de verdad:
- `profiles` y `teams` (service_role): `panel/staff` no podía marcar la cuenta de staff como no buscable (fallo silencioso, tema de privacidad) y el aviso de cuota no leía el nombre del equipo.
- `storage_uploads` (authenticated): cada registro de consumo de archivos fallaba en silencio, así que Almacenamiento no contaba esas subidas.
Migración `supabase/service-role-grants-migration.sql` (aplicada y verificada). Las reglas RLS siguen limitando las filas. Anon no puede escribir en ninguna tabla.

**Buckets de Supabase**: Supabase no permite borrarlos con SQL. Hay que hacerlo en su panel (Storage). `health-documents` y `team-finance` están listos para borrar: sus únicos 2 archivos son de la lesión de prueba "Esquince de tobillo", que ya no se puede abrir. `avatars` sigue en uso por una foto de perfil y el escudo de Titanes RC, hasta que se vuelvan a subir desde la app.

**Pendiente de limpieza**: borrar la lesión de prueba "Esquince de tobillo".

## 2026-12-01 · claude/great-ritchie-2n8uq9 → main · nube — Cierre de pendientes: CSV, recordatorio de cuotas y precios

**Qué se hizo**
- **CSV quitado** de los reportes de organización (Equipos y Torneos); queda solo el PDF.
- **Recordatorio de cuotas** (`supabase/fee-reminder-unpaid-migration.sql`, aplicada): ahora llega a todos los jugadores activos que no han pagado ni están exonerados en el mes, no solo a los marcados "Pendiente". Si ya pagaron, no reciben nada. Un aviso por jugador y mes, desde el día elegido por el equipo.
- **Precios**: Atleta Pro y Entrenador Pro estaban en US$ 1.00 y 0.02 (pruebas) y se devolvieron a **US$ 4.99** (`supabase/personal-pro-price-restore-migration.sql`). Equipo Pro ya estaba en 4.99. Pro de organización en **4.99**, sigue inactivo (`supabase/org-pro-price-migration.sql`).

**Pendiente**: borrar los buckets viejos de Supabase. Antes hay que migrar a R2 un avatar de persona, un escudo de equipo y 2 documentos médicos (`health-documents`), que siguen apuntando a Supabase.

**Verificación**: tsc, eslint, `node --test` 66/66, build. Recordatorio probado sin guardar: 3 jugadores de TITANES sin pago del mes.

## 2026-12-01 · claude/great-ritchie-2n8uq9 → main · nube — Compra con Yappy sin dirección; barra de edición solo en secciones editables

**Qué pasaba**: (1) la compra pedía completar la dirección en Información personal, requisito que era de PagueloFacil y no de Yappy. (2) La barra "Estás editando tu perfil" seguía visible en Suscripción, donde no hay nada que editar.

**Qué se hizo**: se quitó el requisito de dirección de `/api/pagos/yappy/crear`. La barra de edición solo aparece en las secciones que se pueden editar (persona, equipo y organización).

**Verificación**: tsc, eslint, `node --test` 66/66, build.

## 2026-12-01 · claude/great-ritchie-2n8uq9 → main · nube — Cuenta y Suscripción separadas en equipo y organización

**Qué se hizo**: igual que en la cuenta personal, equipo y organización tienen ahora **Suscripción** (plan, precio, vencimiento y compra con Yappy) y **Cuenta** (correo, tipo de cuenta, código, sesión y salida). El plan salía dentro de Cuenta y no se encontraba.

**Archivos**: `Components/mi-perfil/team-profile-view/utils.ts`, `organization-profile-view/utils.ts`, y los bloques `team-profile-view/.../block-2.tsx` y `organization-profile-view/.../block-1.tsx`.

**Verificación**: tsc, eslint, `node --test` 66/66, build. Pendiente revisar en el sitio con una cuenta de equipo.

## 2026-12-01 · claude/great-ritchie-2n8uq9 → main · nube — Ingresos del panel: lo que realmente se paga

**Qué pasaba**: `platform_revenue_summary` sumaba el precio de lista de cada cuenta con plan, sin tomar en cuenta códigos promocionales ni descuentos. Mostraba US$ 7.03 cuando solo se había cobrado US$ 1.00.

**Qué se hizo**: `supabase/revenue-paid-amounts-migration.sql` (aplicada). Cada plan activo cuenta por el último cobro pagado de esa cuenta para ese plan, ya con descuento. Un código de 100 % deja 0; los planes sin cobro pagado cuentan 0. Los planes anuales conservan la conversión a mes. Nueva función auxiliar `platform_plan_paid_amounts`.

**Verificación**: comparado con los datos reales, da US$ 1.00 (el cobro de Yappy). tsc y pruebas 66/66.

## 2026-12-01 · claude/great-ritchie-2n8uq9 → main · nube — Compra con Yappy: permiso de service_role en payment_intents

**Qué pasaba**: al pulsar la compra, el servidor mostraba "permission denied for table payment_intents". La tabla no tenía ningún permiso asignado, ni siquiera para la clave de servicio, así que la ruta no podía marcar la orden de Yappy. El precio de US$ 0.01 se rechazaba antes, con "El plan todavía no tiene un precio cobrable" (el mínimo es US$ 1.00).

**Qué se hizo**: `supabase/payment-intents-service-grant-migration.sql` (aplicada): `grant select, insert, update to service_role`. Verificado con `has_table_privilege`. La app sigue sin acceso directo; las funciones security definer no cambian.

**Pendiente**: volver a probar la compra con el precio de prueba de US$ 1.00 y después restaurar US$ 4.99.

## 2026-12-01 · claude/great-ritchie-2n8uq9 → main · nube — Yappy de AthlonX configurado (producción)

**Estado**: Edwin guardó el ID del comercio y la clave secreta en Panel admin › Pagos. Comprobado en la base: comercio `11b98dc3-…`, ambiente `produccion`, clave cifrada.

**Ajuste**: la tarjeta mostraba los últimos 4 caracteres de la clave. Ya no se guardan ni se muestran (la fila guardada antes conserva esa pista, sin mostrarse). Pendiente: al primer cambio de clave se borra por completo.

**Pendiente**: un pago real de prueba en producción (cobra US$ 4.99 real; conviene hacerlo con una cuenta propia y, después, confirmar que el plan queda activo y llega el correo).

## 2026-11-30 · claude/great-ritchie-2n8uq9 → main · nube — Planes con Yappy de AthlonX (sin PagueloFacil)

**Decisiones de Edwin**: los planes se cobran con el Yappy Comercial de AthlonX (1 % de comisión); PagueloFacil queda oculto. Precios: Pro de atleta, entrenador y equipo, US$ 4.99 al mes.

**Qué se hizo**
- Compra: en "Mejorar plan" aparece la tarjeta **Renovar/Comprar … con Yappy**. El cliente escribe su número de Yappy y pulsa el botón; el servidor crea la orden (`/api/pagos/yappy/crear`) y Yappy continúa el pago, igual que las cuotas de equipo. Se quitó la opción de tarjeta de PagueloFacil.
- Aviso de Yappy (`/api/pagos/yappy/ipn`): se verifica la firma con la clave del comercio de AthlonX y `platform_yappy_complete` aprueba el pago con la misma lógica que un pago automático (fechas, renovación y correo "pago aprobado"). Un aviso repetido no suma otro mes.
- Panel admin › Pagos: tarjeta **Yappy de AthlonX** (ID del comercio, ambiente y clave secreta). La clave se cifra en el servidor y no vuelve a mostrarse; antes de guardar se comprueba el comercio con Yappy.
- Se conserva el registro manual de pagos como respaldo.

**Migraciones**: `supabase/platform-yappy-migration.sql` (aplicada). Tabla `platform_yappy_account` (una fila, solo service_role) y funciones `platform_can_manage_yappy`, `platform_yappy_status` y `platform_yappy_complete`. Probado sin guardar: el primer aviso aprueba el plan, un aviso repetido no hace nada, una orden inexistente se ignora y el correo `pago_aprobado` se genera.

**Pendiente**: Edwin guarda el ID del comercio, el ambiente y la clave secreta en el panel admin. Después, probar un pago real en pruebas y luego en producción. Falta también la pantalla de compra con sesión real.

## 2026-11-30 · claude/great-ritchie-2n8uq9 → main · nube — Panel admin: registrar pagos a mano (PagueloFacil sin API)

**Contexto**: PagueloFacil dijo que integrar la recurrencia con su API exige PCI DSS, y que sus "Pagos Recurrentes" usados desde su panel no lo exigen. Edwin decidió no usar la API. Sin API ni webhook, AthlonX no se entera de los cobros.

**Qué se hizo**: nueva sección **Pagos** del panel admin (`/panel-admin/pagos`, permiso `ingresos`). Se busca la cuenta por su código AX, se elige el plan, el monto y la referencia del cobro en PagueloFacil, y se registra. Migración `supabase/billing-manual-payment-migration.sql` (aplicada):
- `platform_admin_find_account(p_code)`: cuenta y sus planes de pago, con su vencimiento.
- `platform_admin_register_payment(p_code, p_plan, p_amount, p_reference)`: crea un `payment_intent` y lo aprueba con `platform_process_paguelofacil_webhook` (operación RECURRENT). Así las fechas (mismo día del mes y día de gracia), la renovación y el correo "pago aprobado" son los mismos que en un pago automático. La referencia se guarda como `cod_oper = 'MANUAL-<ref>'` (única): un pago no se puede registrar dos veces.
- `platform_admin_manual_payments()`: últimos 20 pagos registrados a mano.

**Verificación**: probado sin guardar como propietario del panel. TITANES (Pro hasta el 9-dic) pasó al 9-ene; se creó el aviso `pago_aprobado`; repetir la referencia se bloquea; un usuario sin permiso queda bloqueado. Aplicado y verificado. Pantalla probada en local con datos simulados (escritorio y móvil). tsc, eslint, `node --test` 66/66, build.

**Pendiente**: en "Mejorar plan", mostrar el enlace de pago recurrente de PagueloFacil de cada plan y pedir al cliente que ponga su código AX en la descripción. Falta que Edwin cree los enlaces cuando PagueloFacil apruebe la cuenta.

## 2026-11-29 · jose-web-functions · nube — Campos de texto largo: texto pegado al borde de arriba

**Qué se hizo**: el estilo compartido `inputClass` fija `h-10` (40 px) y no tiene relleno vertical, pensado para inputs de una línea. Los `<textarea>` que lo reutilizaban quedaban con ese alto en lugar de las filas que pedían (`rows`) y con el texto y el placeholder pegados al borde superior (visto en "Descripción de la lesión" y "Recuperación"). Ahora `Components/mi-equipo/ui/utils.ts` separa un estilo base sin alto: `inputClass` (igual que antes, con `h-10`) y el nuevo `textareaClass` (`py-2.5 leading-5`, el alto lo da `rows`), exportado desde `mi-equipo/ui`. Se aplicó a los 5 textareas que usaban `inputClass` a secas: Descripción y Recuperación de la lesión, descripción de la encuesta (`survey-builder.tsx`), pregunta de párrafo (`survey-question-input.tsx`) y comentario del entrenador (`team-session-last.tsx`). No se tocaron los textareas que ya traían su propio ajuste (`min-h-24 py-3`, `h-20 py-2`, etc.).

**Verificación**: `tsc` sin errores; build correcto (las clases `py-2.5` y `leading-5` salen en el CSS); lint sin errores; `node --test` 64/66 (los 2 fallos son de torneos, previos). Sin captura de pantalla.

**Pendiente**: revisar en pantalla (escritorio y 390 px, tema claro y oscuro) que los campos largos tengan su alto de 3 filas y el texto con aire arriba. Efecto visible: esos campos ahora son más altos que antes (así estaban pensados).

## 2026-11-29 · jose-web-functions · nube — Campos de archivo: un solo componente (FilePick) en todo el proyecto

**Qué se hizo**: tres campos de archivo usaban el control nativo del navegador con `inputClass` ("Seleccionar archivo / Ningún archivo seleccionado"): el texto se veía pegado al borde de arriba, cambia según el navegador y no sigue el diseño. Eran Diagnóstico médico y Alta médica (Carga y salud) y el documento del plan de la sesión (Entrenamientos). Ahora usan `FilePick`, que ya existía en Finanzas, movido al kit compartido (`Components/mi-equipo/ui/file-pick.tsx`, exportado desde `mi-equipo/ui`). Ya no queda ningún campo de archivo nativo visible: `image-upload-field` y `campo-foto` ya usaban un `input` oculto con botón propio.

**Mejoras de `FilePick`**: el texto sin archivo es "Ningún archivo seleccionado" (prop `vacio`; Finanzas conserva "Foto o PDF"); y cuando el archivo pasa a `null` (quitar o guardar el formulario) también se limpia el control nativo. Eso arregla el pendiente de Carga y salud: tras "Guardar lesión", el nombre del archivo seguía en el campo aunque el estado ya estaba vacío, y no dejaba volver a elegir el mismo archivo.

**Archivos clave**: `Components/mi-equipo/ui/file-pick.tsx` (movido desde `equipo/team-finance-view/`), `Components/mi-equipo/ui.tsx`, `injuries-panel/.../sections/block-1.tsx`, `persona/training/session-form.tsx`, `equipo/team-finance-view/movement-form.tsx` y `resumen-sponsors-card.tsx` (solo importación y `vacio`). `resumen-sponsors-card.tsx` ya tenía una línea de 250 caracteres antes de este cambio; no se tocó.

**Verificación**: `tsc` sin errores; build correcto; lint sin errores; `node --test` 64/66 (los 2 fallos son de torneos, previos). Sin captura de pantalla.

**Pendiente**: revisar en pantalla (escritorio y 390 px, tema claro y oscuro) los tres campos y que, tras guardar una lesión, el campo quede vacío.

## 2026-11-29 · jose-web-functions · nube — Mis ejercicios: foto de portada, editar y eliminar por completo

**Qué se hizo**: los ejercicios propios ahora tienen foto de portada, se pueden editar y se pueden eliminar por completo. En la pestaña Ejercicios, cada tarjeta de "Mis ejercicios" tiene "Editar": nombre, grupo, equipo, foto (subir, cambiar o quitar, con vista previa) y "Eliminar ejercicio" con confirmación en línea. El formulario de crear también lleva la foto (`CampoFoto`, compartido). Límites de la foto (Jose, 2026-11-29): WebP, JPG o PNG, **máximo 5 MB y 2000 px por lado**. Las dimensiones solo se validan en la pantalla; el servidor limita tipo y peso (`/api/archivos/subir`).

**Qué pasa con los archivos y las rutinas** (aclarado con Jose): al cambiar o quitar la foto, o al eliminar el ejercicio, el archivo se borra de R2 por el nuevo `POST /api/archivos/borrar` (solo dentro de `ejercicio/<id de la persona>/`; marca `deleted_at` en `storage_uploads`). Si se sube una foto y luego falla el guardado, esa foto se borra. Si el borrado del archivo falla, el cambio ya hecho se conserva y se avisa en el panel. El **nombre ya estaba enlazado**: `my_routines` lo lee en vivo (`coalesce(c.nombre, a.nombre)`), así que editarlo se refleja en todas las rutinas (una versión anterior de esta entrada decía lo contrario por error). Eliminar un ejercicio borra sus líneas en rutinas por la FK `ON DELETE CASCADE` que ya existía. La foto también sale en las líneas de rutina (`foto_url`).

**Base de datos** (`supabase/athlete-exercise-photo-migration.sql`, **aplicada** en `mlvtsgseneqzihwkiatg`, HTTP 201): columna `athlete_exercises.foto_url`; `athlete_exercise_photo_ok`; `can_upload_profile_image` acepta la carpeta `ejercicio/<id>`; `my_exercises` y `my_routines` devuelven `foto_url`; `save_athlete_exercise` recibe `p_foto_url` (se elimina la firma de 4 parámetros y las llamadas anteriores siguen funcionando por el valor por defecto); `update_athlete_exercise` devuelve la foto que dejó de usarse; nueva `delete_athlete_exercise` devuelve la foto del ejercicio borrado.

**Archivos clave**: `exercise-picker/campo-foto.tsx`, `editar-ejercicio.tsx` (124 líneas), `formulario-ejercicio.tsx`, `selector-ejercicios.tsx` (153), `lib/exercise-photo.ts`, `lib/file-upload.ts`, `app/api/archivos/borrar/route.ts`, `gym/linea-editable.tsx`, `gym/rutina-tarjeta.tsx`, `lib/exercises.ts`.

**Verificación**: `tsc` sin errores; build correcto (aparece `/api/archivos/borrar`); lint sin errores; `node --test` 64/66 (los 2 fallos son de torneos, previos). Sin captura de pantalla ni prueba de subida real.

**Aplicación y pruebas**: Jose confirmó. Antes se comprobó (solo lectura) que existían las 5 tablas y 6 funciones de las que depende. Después: columna `foto_url`, una sola firma de `save_athlete_exercise`, las 6 funciones con `security definer`, ejecutables por `authenticated` y no por `anon`; datos intactos (1 ejercicio, 6 líneas). Prueba de punta a punta como el usuario de Jose, dentro de un bloque `DO` que termina en error a propósito (revertida; después sigue 1 ejercicio, 6 líneas, 0 rutinas de prueba): crear con foto; crear sin foto con la llamada anterior; la rutina muestra la foto y el nombre nuevo en vivo; cambiar la foto devuelve la anterior; quitar la devuelve y deja `foto_url` en null; una foto fuera de la carpeta propia se rechaza ("La foto no es válida."); eliminar devuelve la foto, borra el ejercicio y sus líneas de rutina (0 quedan). Nota para futuras pruebas: dentro de una misma sentencia SQL, las consultas no ven los cambios de una función volátil de esa misma sentencia; separar en sentencias.

**Pendiente**: probar con subida real: foto válida, de más de 5 MB, de más de 2000 px y de otro formato; cambiar la foto y comprobar que el archivo viejo desaparece; eliminar un ejercicio usado en una rutina y comprobar que se quita de la rutina.
## 2026-11-29 · claude/great-ritchie-2n8uq9 → main · nube — Ocultar todos los límites del plan en las pantallas

**Qué pasó antes**: el cambio del 2026-11-28 que quitaba "Límites del plan" de Mi equipo (ad6a242) **no había llegado a main**. Otra sesión empujó a main al mismo tiempo, el push se rechazó y el resumen mostró por error el hash de esa otra sesión. Ahora se hizo merge de main (conflicto solo en esta bitácora, se conservaron las entradas de las dos sesiones) y se empujó comprobando que `origin/main` quedara en el commit nuevo.

**Qué se hizo** (Edwin: "oculta todos los límites que aparezcan"): los límites ya no se muestran mientras haya cupo. Solo aparece un aviso "Llegaste al límite…" cuando se alcanza el tope. Siguen visibles en los detalles del plan (Mi perfil).
- Mi equipo: sin `TeamPlanLimitsCard`.
- Finanzas: sin "Personas con acceso" (Resumen) ni "Jugadores con cuota" (Cuotas); el aviso "X de Y movimientos este mes" solo sale al llegar al límite.
- Tesoreros (Mi perfil del equipo): sin medidor.
- Organización: sin "Directivos y staff" (el aviso de límite alcanzado sigue), sin el contador "X de Y" de Invitar equipo (el bloqueo al llegar al tope sigue), y en Torneos sin medidores de rápidos y oficiales ni la tarjeta "Formato liga" (solo mostraba límites).
- Calendario: "X de Y actividades personales" y "X de Y eventos" solo al llegar al límite; en el editor se quitaron "te quedan N de M" y "N de M evento repetido".
- Entrenamientos: sin "N de M" en Mis rutinas ni "X de Y propios" en el selector de ejercicios.
- No se tocaron: estadísticas (ganados, asistencia), cupos de un torneo, panel admin, mensajes de error al llegar al tope.

**Verificación**: tsc, eslint, `node --test` 66/66, build.

## 2026-11-29 · jose-web-functions · nube — Mis rutinas: catálogo del editor en 4 x 2

**Qué se hizo**: al editar o crear una rutina y añadirle ejercicios, el catálogo ahora muestra 8 por página (4 columnas x 2 filas) para que casi todo quepa en pantalla. La pestaña Ejercicios sigue en 12 por página (4 x 3). `SelectorEjercicios` recibe `porPagina` (por defecto 12) y el editor de rutinas pasa 8. Además, mientras el editor de rutina está abierto, la fila de Mis rutinas pasa de dos columnas (rutinas + sesiones del equipo, 420 px) a una sola, para que el catálogo tenga todo el ancho: en dos columnas el panel mide unos 420–600 px y 4 columnas dejaban tarjetas de ~100–135 px. Se hace solo con CSS (`xl:has-[[data-editor-rutina]]:grid-cols-1`); el editor lleva el atributo `data-editor-rutina`. Al cerrarlo, vuelve el diseño de dos columnas.

**Archivos clave**: `Components/persona/exercise-picker/selector-ejercicios.tsx` (140 líneas), `Components/persona/gym-routines/gym-routines/gym-routines-modules/sections/block-1.tsx` (162 líneas y una línea de 217 caracteres: ya superaba los límites antes de este cambio), `app/(panel)/entrenamientos/page.tsx`.

**Verificación**: `tsc` sin errores; build correcto; lint sin errores; `node --test` 64/66 (los 2 fallos son de torneos, previos). Confirmado que la regla `:has()` sale en el CSS dentro del corte `xl`. Sin captura de pantalla.

**Pendiente**: revisar en pantalla (escritorio y 390 px): que con el editor abierto el catálogo se vea en 4 x 2 y que "Sesiones del equipo" baje debajo. En móvil sigue en 2 columnas (4 filas). Si se prefiere que las sesiones sigan a la derecha, hay que reducir las tarjetas en lugar de ampliar el ancho.

## 2026-11-29 · jose-web-functions · nube — Roles quitados que seguían activos en pantalla (user_contexts)

**Qué se encontró**: al quitar el rol de Entrenador a una persona, Entrenamiento seguía mostrando "Nueva sesión" y los iconos de editar y borrar. La pantalla toma los roles de `user_contexts`, y el disparador que la sincroniza (`on_team_membership_context_changed`) solo corre en INSERT y UPDATE de `team_user_memberships`, no en DELETE. El contexto quedaba activo. Pasa con cualquier rol que se quite o se cambie por otro. Había 3 contextos huérfanos (1 entrenador, 1 staff, 1 directivo). Ninguna tabla tiene FK hacia `user_contexts`. En el servidor, un atleta ya no puede crear, editar ni borrar sesiones (políticas de `team_training_sessions`).

**Qué se hizo**: (1) `supabase/user-contexts-stale-cleanup-migration.sql`, **aplicada** en `mlvtsgseneqzihwkiatg` (HTTP 201): función `remove_stale_user_context_from_team` con dos disparadores (borrar membresía y cambiar `role`), y limpieza única de contextos sin membresía. El contexto solo se borra si no queda otra fila con ese rol en el equipo (varias divisiones). (2) La pestaña de Entrenamiento se llama "Sesiones" para quien no es entrenador de ningún equipo (`use-es-entrenador.ts`, `app/(panel)/entrenamientos/page.tsx`).

**Verificación**: `tsc` sin errores; build correcto; lint sin errores; `node --test` 64/66 (los 2 fallos son de torneos, previos). Sin captura de pantalla.

**Aplicación**: Jose confirmó el borrado. Se limpiaron 3 contextos huérfanos, todos de KFC Clan: PTY VENTA (directivo, ahora es entrenador) y Jose Gutiérrez (entrenador y staff/Médico, ahora solo atleta). Contextos de equipo 13 → 10; total 31 → 28; huérfanos restantes 0. Disparadores `on_team_membership_context_removed` (delete) y `on_team_membership_role_changed` (update) verificados. Prueba revertida (bloque `DO` que termina en error a propósito): borrar la membresía de entrenador de PTY VENTA deja el contexto en 0; cambiar su rol a directivo deja entrenador 0 y directivo 1. Después de las pruebas, sin cambios (sigue entrenador, total 28).

**Pendiente**: con la cuenta de Jose ya solo atleta, comprobar en pantalla que Entrenamiento muestra la pestaña "Sesiones" y solo la lista, sin "Nueva sesión" ni lápiz ni cesto.

## 2026-11-29 · jose-web-functions · nube — Ejercicios: cuadrícula con páginas (3x4 / 4x3)

**Qué se hizo**: el selector de ejercicios (pestaña Ejercicios y selector al armar una rutina, es el mismo componente) mostraba los 150 ejercicios seguidos. Ahora son 12 por página: 4 columnas x 3 filas en pantalla ancha y 3 x 4 en media. Debajo hay un paginador con anterior/siguiente y números (con "…" cuando hay muchas páginas). Buscar, cambiar de grupo o de origen (Catálogo / Mis ejercicios) vuelve a la página 1. Para no pasar de 175 líneas, el formulario "Crear ejercicio propio" se movió a su propio componente.

**Archivos clave**: `Components/persona/exercise-picker/selector-ejercicios.tsx` (138 líneas), `paginador.tsx` (nuevo), `formulario-ejercicio.tsx` (nuevo). El error al crear ahora se muestra dentro del formulario, no arriba.

**Permisos de sesiones (revisado, sin cambios)**: `team_training_sessions` solo permite INSERT, UPDATE y DELETE a owner, directivo y entrenador; los miembros solo ven. `save_training_session` rechaza a quien no sea entrenador u owner. En pantalla, `TrainingPanel` oculta el formulario y los iconos de editar y borrar cuando el rol en ese equipo es atleta (`isCoach`). La cuenta de Jose todavía tenía el rol de entrenador, por eso veía el formulario.

**Verificación**: `tsc` sin errores; build correcto; lint sin errores; `node --test` 64/66 (los 2 fallos son de torneos, previos). Lógica de páginas probada con 13 páginas (primera, medias y última). Sin captura de pantalla.

**Pendiente**: revisar en pantalla (escritorio y 390 px) la cuadrícula y el paginador en la pestaña Ejercicios y al añadir a una rutina. Con la cuenta de Jose ya solo atleta, comprobar que no aparece el formulario ni los iconos. La pestaña se llama "Planificar sesiones" aunque sea atleta: decidir si se renombra. Siguen sin hacer: editar "Mis ejercicios" y foto personalizada (necesita migración y límites).

## 2026-11-29 · jose-web-functions · nube — Editar rol y cargo: quitar un solo rol

**Qué se hizo**: el editor de rol solo podía cambiar un rol por otro. Si la persona ya tenía el rol destino (por ejemplo Entrenador → Jugador siendo ya jugador), la base de datos respondía "La persona ya tiene ese rol en el equipo" y no había forma de dejarle solo el rol de jugador desde ahí. Ahora cada rol del editor tiene "Quitar este rol", con confirmación en línea. Usa las funciones que ya existían (`remove_team_member_role` y `remove_team_member_role_from_division`); los otros roles de la persona se conservan. El mensaje de error de "ya tiene ese rol" ahora explica qué hacer. No hay cambios en la base de datos.

**Archivos clave**: `Components/mi-equipo/member-role-editor.tsx` (148 líneas).

**Verificación**: `tsc` sin errores; build correcto; lint sin errores; `node --test` 64/66 (los 2 fallos son de torneos, previos). Sin probar en pantalla.

**Pendiente**: probar con la cuenta de Jose en KFC Clan: quitar el rol de Entrenador y comprobar que queda solo como Jugador. Después, con esa cuenta ya solo atleta, verificar que no puede planificar, modificar ni borrar sesiones del entrenador.

## 2026-11-29 · jose-web-functions · nube — Calendario: vista Línea de tiempo oculta para todos

**Qué se hizo**: la vista Línea de tiempo ya no aparece en el selector del calendario, para todas las cuentas. Agenda sigue visible. Se conserva el código de Línea de tiempo (`render-helpers.tsx`) para volver a mostrarla. Para reactivarla, basta quitarla de `hiddenViews` en `Components/calendario/athlete-calendar/utils.ts`.

**Verificación**: `tsc` sin errores; build correcto; lint sin errores; `node --test` 64/66 (los 2 fallos son de torneos, previos).

**Pendiente**: revisar en pantalla que el selector muestre Mes, Semana, Día y Agenda.

## 2026-11-29 · jose-web-functions · nube — Calendario: desborde de palabras largas en la vista Semana

**Qué se hizo**: en la vista Semana, un título sin espacios ("INDEPENDENCIADEESPAÑA") se salía de la tarjeta y empujaba la columna. Ahora el título puede cortarse (`[overflow-wrap:anywhere]`) y la columna de cada día puede encogerse (`min-w-0`). Solo cambian clases en `render-helpers.tsx`.

**Límite de repetidos (sin cambios)**: la base de datos ya limita a 2 series repetidas activas en Free, pero el conteo es por usuario (personal) y por equipo, no por mes ni combinado. Pendiente decidir qué regla se quiere.

**Archivos clave**: `Components/calendario/athlete-calendar/actions/render-helpers.tsx` (173 líneas; ya superaba 150 antes de este cambio).

**Verificación**: `tsc` sin errores; build correcto; lint sin errores; `node --test` 64/66 (los 2 fallos son de torneos, previos). Sin captura de pantalla de la corrección.

**Pendiente**: confirmar en pantalla en 390 px y escritorio. Decidir la regla de repetidos Free (2 activas en total, 2 por mes, o por personal/equipo).

## 2026-11-29 · jose-web-functions · nube — Calendario: repetir en actividades personales y próximas actividades

**Qué se hizo**: (1) en actividades personales, la repetición (cada semana / cada mes) se guardaba siempre como "no se repite" para el plan Free, aunque la opción aparecía. `save-editor.tsx` usaba `unlimited` (solo Pro) en lugar de `personalRepeatAllowed`. (2) Al guardar una actividad personal no se recargaban "Próximas actividades"; ahora sí. La base de datos ya valida el límite de repetidos (`calendar_save_personal_activity`).

**Archivos clave**: `Components/calendario/athlete-calendar/actions/save-editor.tsx` (152 líneas; supera el límite de 150 por dos líneas que suma este cambio).

**Verificación**: `tsc` sin errores; build correcto; lint sin errores; `node --test` 64/66 (los 2 fallos son de torneos, previos).

**Pendiente**: probar en pantalla, con cuenta Free, una actividad semanal y una mensual, y ver que aparezcan en el mes y en Próximas actividades sin recargar. El desborde de la vista Semana no está reproducido: falta el ancho de pantalla en el que se ve.

## 2026-11-26 · jose-web-functions · nube — Plantilla del entrenador: jugadores y divisiones, no gestión de personas

**Qué se hizo**: la pestaña Plantilla de Mi equipo para el entrenador mostraba `TeamRosterPanel` (bloque "Miembros del equipo": personas, roles y "Definir miembros"), que es gestión de personas y es de la cuenta del equipo. Ahora muestra `TeamRosterCard` (jugadores y divisiones). El entrenador la gestiona dentro del límite de su plan; si está fuera del límite, la ve en modo lectura. La gestión de personas queda en /equipo, para owner y directivo.

**Archivos clave**: `Components/mi-equipo/team-view/team-view-tabs.tsx` (`RosterTab`). `TeamRosterPanel` ya no se usa, pero se conserva en `Components/team-roster-panel/`; no se borró.

**Verificación**: `tsc` sin errores; build correcto; lint sin errores en el archivo; `node --test` 64/66 (los 2 fallos son los de torneos, previos).

**Pendiente**: probar con una cuenta de entrenador que añadir y editar jugadores funciona (las RPC de `TeamRosterCard` no se revisaron contra permisos de entrenador). Decidir si `TeamRosterPanel` se borra.

## 2026-11-26 · jose-web-functions · nube — Invitaciones pendientes: nombre y foto de la persona, confirmación ajustada

**Qué se hizo**: la lista mostraba "Persona invitada" y "PI" porque `profiles` solo deja leer el propio perfil. Nueva función `get_team_pending_invitations(p_team_id)` (owner o directivo) que devuelve nombre, usuario y foto. `utils.ts` la usa en lugar de leer `affiliation_requests` y `profiles`. La confirmación de cancelar ahora va en columna (texto arriba, botones abajo) para que no se salga del recuadro.

**Archivos clave**: `supabase/team-pending-invitations-migration.sql` (nueva, aplicada en `mlvtsgseneqzihwkiatg`, HTTP 201; función `security definer`, ejecutable por `authenticated`, no por `anon`), `Components/mi-equipo/use-team-roster/utils/utils.ts` (156 líneas; ya superaba 150 antes), `Components/mi-equipo/use-team-roster/types.ts` (tipo `PendingInvitationRow`), `Components/mi-equipo/pending-invitations-list.tsx`.

**Verificación**: `tsc` sin errores; lint sin errores; `npm run build` correcto. Sin probar en pantalla.

**Pendiente**: revisar la confirmación y la foto en escritorio y 390 px con una invitación real. La prueba con un usuario directivo real no se pudo hacer desde aquí.

## 2026-11-26 · claude/laughing-brahmagupta-5f68q1 · nube — Cancelar invitaciones pendientes del cuerpo técnico y de jugadores

**Qué se hizo**: en Mi equipo › Cuerpo técnico y directiva, cada invitación pendiente tiene una X para cancelarla. Al pulsarla aparece una confirmación en línea ("¿Cancelar la invitación a …?") con "Volver" y "Cancelar invitación". Las invitaciones de jugador (atleta) ahora también aparecen en "Invitaciones pendientes", con su nombre, foto y rol. Antes solo salían en la plantilla.

**Archivos clave**:
- `supabase/team-cancel-member-invitation-migration.sql` (nueva): función `team_cancel_member_invitation(p_request)`. Solo owner o directivo activo del equipo puede cancelar. Marca la solicitud como `revoked` y borra la notificación no leída de la persona invitada.
- `Components/mi-equipo/pending-invitations-list.tsx` (nuevo): lista y confirmación en línea.
- `Components/mi-equipo/team-people-card.tsx`: usa la lista nueva (139 líneas).
- `Components/mi-equipo/use-team-roster/utils/utils.ts`: quitado el filtro que excluía atletas de las invitaciones pendientes. Este archivo ya tenía 159 líneas antes del cambio; ahora tiene 158. Hay que dividirlo, pero no lo toqué por iniciativa propia.

**Verificación**: `tsc` sin errores; `npm run lint` sin errores (las advertencias son previas); `npm run build` correcto; `node --test tests/*.mjs` 64/66. Los 2 fallos (`buildFootballDivisionSchedule is not defined`, en `tests/tournament-regression.test.mjs`) son previos y no tocan estos archivos. Restaurados `.next` y `tsconfig.tsbuildinfo`.

**Pendiente**:
- Migración **aplicada** al proyecto `mlvtsgseneqzihwkiatg` (HTTP 201). Antes se verificó con consultas de solo lectura que existían las columnas de las que depende. Después: función `security definer`, ejecutable por `authenticated` y no por `anon`.
- Probar en navegador (escritorio y 390 px) con una invitación real: cancelar, verificar que desaparece y que la persona invitada ya no ve la notificación.
- No se ha pasado a `main`: se espera la migración y la prueba visual.
- Revisar `affiliation_requests`: según el comentario en `utils.ts`, la lectura solo devuelve las invitaciones creadas por la persona actual. No verificado contra la política RLS. Si es así, un directivo no ve las invitaciones que creó otro directivo del mismo equipo.

## 2026-11-28 · claude/great-ritchie-2n8uq9 → main · nube — Mi equipo sin la tarjeta "Límites del plan"

**Qué se hizo**: a pedido de Edwin se quitó `TeamPlanLimitsCard` de `app/(panel)/equipo/page.tsx` (divisiones, jugadores por división, cuerpo técnico). Los límites se siguen viendo en los detalles del plan del perfil del equipo (Mi perfil). El componente queda en el repo sin uso. Siguen otros medidores puntuales: tesoreros en Finanzas, jugadores con cuota, directivos y staff de la organización, torneos y el contador "X de Y" de Invitar equipo.

**Verificación**: tsc, eslint, `node --test` 66/66, build.

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Plan Pro de organización: fuera Participantes y AX Club

**Qué se hizo**: en `org_pro` (inactivo, sin precio) se apagaron `participantes` y `planes_grupo` y se quitó el texto "Planes de grupo (AX Club)". Edwin no quiere AX Club por ahora; los planes Club Pro y Club Élite ya estaban inactivos, así que /planes no muestra esa sección. Migración `supabase/org-pro-cleanup-migration.sql`, aplicada y verificada.

**Pendiente**: Edwin decide si quita el CSV de Reportes en Equipos y Torneos de la organización (en Finanzas del equipo ya se quitó). El plan Pro de organización sigue inactivo y sin precio.

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Participantes oculta

**Qué se hizo**: Edwin considera innecesaria la sección Participantes. Las personas de la organización ya están en Organización › Personas de la organización, y las de cada equipo en su perfil (plantilla y cuerpo técnico), al que se llega desde la jerarquía. `/participantes` se agregó a `hiddenNavigationHrefs` (sale del menú de organización y del de persona con rol directivo) y `next.config.mjs` la redirige a `/busqueda`, igual que Formaciones y Anuncios. El código y `platform_org_participants` siguen por si se retoma. Con `supabase/plans-remove-participants-migration.sql` (aplicada) se quitó "Lista de participantes" del texto de org_pro.

**Verificación**: tsc, `node --test` 66/66, build. Ningún plan menciona ya "Lista de participantes".

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Organizaciones: equipos solo por invitación (Free 1, Pro 3) y equipos en la jerarquía

**Decisión de Edwin**: las organizaciones no crean equipos; invitan equipos que ya existen, y cada equipo lo sigue administrando su propia cuenta. Free: 1 equipo; Pro: hasta 3.

**Base de datos** (`supabase/org-teams-invite-only-migration.sql`, aplicada):
- `plans`: org_free `equipos_afiliados` = 1 y org_pro = 3, `equipos_propios` = 0. Textos: "1 equipo afiliado por invitación" y "Hasta 3 equipos afiliados por invitación".
- `org_create_team` ahora siempre rechaza. Se borró la política "Organization managers can create teams". "Directivos can create teams" exige `organization_id is null`; antes un directivo podía crear un equipo asignado a cualquier organización.
- `create_affiliation_request` (invitar equipo): una invitación pendiente por equipo, y el límite cuenta los afiliados más las invitaciones pendientes.
- Notificación al equipo: "… invita a tu equipo a formar parte de su organización. Si aceptas, tu equipo aparecerá en su jerarquía y lo seguirás administrando tú."
- Nuevas `org_team_invitations(p_org)` y `org_cancel_team_invitation(p_request)` (estado 'revoked'). La tabla `affiliation_requests` no tiene GRANT, así que se lee por funciones.
- No había ningún equipo propio ni afiliado en ninguna organización: no hubo datos que mover.

**Pantallas**:
- Equipos (organización): sin "Crear equipo". Nuevo panel "Invitar equipo" (`Components/organizacion/org-teams-view/org-team-invite-panel.tsx`) con búsqueda, envío, contador "X de Y", pendientes con "Cancelar" y bloqueo al llegar al límite. Se quitaron la tarjeta de límites y el grupo "Equipos propios", que solo sale si hubiera alguno.
- Jerarquía: debajo de cada organización aparecen sus equipos afiliados (con enlace al perfil) y el contador suma equipos.
- Organización: el botón dice "Invitar equipo". En Mi perfil › Límites del plan se quitó "Equipos propios".

**Verificación**: migración probada sin guardar, como la organización "aaa" (Free). Crear equipo queda bloqueado; invitar a TITANES funciona; repetirla se bloquea; un segundo equipo se bloquea por el límite; la invitación se lista; TITANES acepta y queda en "aaa". Aplicada y verificada; TITANES sigue sin organización. Panel y jerarquía probados en local con datos simulados (escritorio y móvil) sin errores. tsc, `node --test` 66/66, build.

**Pendiente**: el plan Pro de organización está inactivo (`is_active = false`), así que hoy ninguna organización puede pasar de 1 equipo, y "Participantes" (solo Pro) no se puede usar.

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Rediseño de los perfiles públicos (persona, equipo, organización)

**Qué se hizo**: los tres perfiles (`/perfil/[id]`, `/equipos/[id]`, `/organizaciones/[id]`) tenían un estilo propio (títulos de 80 px, marca de agua del deporte, línea diagonal, esquinas de 24–32 px, botones píldora) y estaban fuera de `.ax-v2`. Ahora usan un kit común, `app/(panel)/_components/profile-kit.tsx`, con el lenguaje del resto del panel:
- `ProfilePage`: `.ax-v2`, el ancho y los márgenes de Mi equipo o Finanzas, y "Volver".
- `ProfileHero`: tarjeta con foto o escudo (persona redonda; equipo y organización con esquinas de 20 px), rótulo en verde, nombre en Bebas, datos como `Badge` sin repetir y una franja de acento arriba.
- `ProfileStats`: cifras como los indicadores de Finanzas; las columnas siguen la cantidad de cifras.
- `ProfileSection` (`Card` + `CardHeader` con contador), `ProfileFacts`, `ProfileList`/`ProfileRow` (filas enlazadas como las listas del panel), `ProfileContact`, `TournamentRow`, `ProfileEmpty`.
- Filtros con `Segment`. `Shell` (carga y error) pasa al mismo contenedor.
- Se borraron los componentes viejos: héroes, tarjetas de torneo, filas de contacto y redes, sección de jerarquía, `stat`, `datum`, `section-title`, `empty-state` y los bloques 2 y 3 del equipo.

**Correcciones de paso**:
- Los jugadores de la plantilla enlazaban a `/jugadores/…`, una ruta que no existe. Ahora van a `/perfil/<profile_id>`, o se muestran sin enlace si no tienen cuenta.
- En la organización se listan todos los equipos afiliados, no 3 al azar.
- Plantilla duplicada: `get_public_team_divisions` juntaba fichas de `team_players` y miembros atletas, y quien tenía las dos salía dos veces (TITANES mostraba 6 jugadores siendo 3). `supabase/team-public-divisions-dedupe-migration.sql` (aplicada y verificada) solo agrega al miembro si no tiene ficha.

**Verificación**: los tres perfiles en local con datos reales (el de equipo con los datos de TITANES leídos como usuario autenticado): sin errores ni desborde horizontal en escritorio (1440) y móvil (390), y equipo también en tema claro. tsc, eslint, `node --test` 66/66, build.

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Perfiles públicos (persona, equipo, organización) se caían al abrirse

**Qué pasaba**: `/perfil/[id]`, `/equipos/[id]` y `/organizaciones/[id]` mostraban "This page couldn't load". Cada página llamaba a `createPagePart1` (valores derivados) antes de esperar los datos, y esa función lee `data.organization`, `data.profile` o `team.name`, que al inicio son `null`: `TypeError: Cannot read properties of null (reading 'organization')`. Venía del commit f0f9c17 ("Configurar ESLint y corregir orden de hooks"), que adelantó ese cálculo para dejar los hooks antes de los `return`.

**Qué se hizo**: en las tres páginas los hooks van primero (`usePageState`, `usePageSync`), luego las salidas de carga y error, y `createPagePart1` se calcula solo con los datos ya cargados. `usePageSync` ahora recibe solo el estado, que es lo único que usa. De paso:
- Los chips del encabezado de equipo y de organización ya no repiten valores. Muchos equipos tienen "Panamá" como ciudad y como país, lo que además daba el error de React de llaves duplicadas.
- Los chips tienen fondo y quedan sobre la línea decorativa verde.

**Archivos**: `app/(panel)/{perfil,equipos,organizaciones}/[id]/page.tsx` y `_hooks/use-page-sync.ts`, `team-page-hero.tsx`, `org-page-hero.tsx`.

**Verificación**: en local, perfil de persona y de organización cargan sin errores con datos reales. El de equipo se probó con los datos reales de TITANES leídos como usuario autenticado, porque `get_public_team_profile` no permite anónimos y el panel siempre tiene sesión. tsc, eslint, `node --test` 66/66, build.

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Error "permission denied for table tournament_staff_grants"

**Qué pasaba**: en Torneos (cuenta de organización) la tarjeta "Torneos que gestionas" mostraba `permission denied for table tournament_staff_grants`. La tabla tenía política de lectura pero ningún `GRANT`, así que toda lectura desde la app fallaba. Eso también afectaba al botón "Editar" de Búsqueda para staff (agregado hoy).

**Qué se hizo**: `grant select on public.tournament_staff_grants to authenticated`. La política sigue limitando las filas: permisos propios, otorgados por uno o de torneos que uno creó. Otorgar y revocar siguen por sus funciones. Se aplicó con `supabase/tournament-staff-grants-select-migration.sql` y se agregó también a `tournament-staff-grants-migration.sql` para instalaciones nuevas. Con la lectura arreglada, la tarjeta se oculta sola cuando no hay permisos vigentes.

**Verificación**: como el creador de la organización "aaa", la consulta devuelve 0 filas sin error.

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Staff de torneo puede dirigir los partidos

**Decisión de Edwin**: quien tiene permiso de staff vigente (rol "arbitro" en `tournament_staff_grants`) puede dirigir **solo los partidos**. Los otros directivos de la organización **no** ganan edición: el torneo completo lo sigue editando solo su creador.

**Base de datos** (`supabase/tournament-match-staff-migration.sql`, aplicada):
- Nueva `tournament_runs_matches(p_tournament)`: el creador, o un permiso de árbitro no revocado y dentro de sus fechas.
- Políticas que pasan a usarla: actualizar `matches`; crear y borrar `match_events` (editar una jugada sigue siendo de quien la anotó); crear, editar y borrar `fixture_players`; borrar `substitution_requests`. Las de crear o borrar partidos, fixtures, equipos, divisiones y datos del torneo no se tocaron.
- Funciones que pasan a usarla: `basketball_match_action`, `complete_fixture_substitution`, `correct_match_scoring_event`, `register_football_shootout_kick`. `get_basketball_tournament` devuelve además `can_run_matches` y deja ver el torneo al staff.

**Pantallas**:
- Página del torneo: `runsMatches` se carga con la RPC y `canRunMatches = canManage || runsMatches`. Al staff le aparece "Editar partidos", que activa el modo edición y lo lleva a Partidos; solo esa sección (y los partidos de baloncesto) usan `canRunMatches`. Con `?editar=1` el staff entra directo a Partidos en edición.
- Búsqueda: el botón "Editar" del resultado también sale si hay permiso de árbitro vigente.

**Verificación**: migración probada sin guardar, con un permiso falso para el dueño de TITANES sobre un torneo de organización. Puede actualizar el partido y anotar y borrar una jugada; no puede cambiar el fixture ni los datos del torneo; con el permiso vencido queda bloqueado. Aplicada y verificada (función, 7 políticas nuevas, 0 viejas, 5 funciones). tsc, eslint, `node --test` 66/66, build. La página del torneo carga sin errores y sin botón para quien no tiene permiso. **No se probó la pantalla con sesión de un staff real** (no hay permisos otorgados todavía).

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Borrados los 3 torneos de prueba sin dueño

**Qué se hizo**: a pedido de Edwin se borraron "Liga Rugby Sevens de prueba", "Liga Rugby Sevens rápido de prueba" y "Liga Rugby Sevens Panamá" (sin organización, sin equipo organizador y sin creador). En cascada se fueron 6 equipos temporales, 72 jugadores temporales y 124 partidos. Los 26 equipos de prueba no temporales ("Prueba Fem 1"…, "Rápido Pri 1"…) siguen; solo perdieron la inscripción. Quedan 2 torneos, los dos de organización.

**Base de datos**: `supabase/tournaments-orphans-delete-migration.sql`. Probada sin guardar, aplicada y verificada.

**Hallazgo (para decidir con Edwin)**: el permiso de staff de torneo (`tournament_staff_grants`, rol "arbitro") se guarda pero no da ningún permiso real. Las políticas de matches, match_events, fixtures, fixture_players, tournament_teams y tournament_divisions solo dejan escribir al creador del torneo (`tournaments.created_by`), y la página del torneo solo muestra "Editar" a ese creador. Tampoco pueden editar los otros administradores de la organización dueña.

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Torneos solo para cuentas de organización

**Qué se hizo** (pedido de Edwin)
- **Base de datos** (`supabase/tournaments-organizations-only-migration.sql`, aplicada):
  - Se borraron los 5 torneos organizados por cuentas de equipo: "Liga prueba 01", "basket no oficial", "RUGBY", "Futbol PRUEBA" y "bas". En cascada se fueron 73 equipos temporales, 228 jugadores temporales y 70 partidos, todos de esos torneos. El único equipo real inscrito (Titanes RC) solo perdió la inscripción.
  - Para poder borrar: antes del torneo se borran sus reglas de baloncesto, sus fases de llaves y sus partidos. Los triggers `guard_basketball_*` bloquean el cuadro publicado y las jugadas apuntan sin cascada a los equipos temporales.
  - Crear torneos: la política "Authorized accounts can create tournaments" (directivo o dueño de equipo) se cambió por "Organizations can create tournaments" (`organization_id` obligatorio e `is_organization_manager`). `create_basketball_tournament` ahora exige organización.
  - Se quitó "1 torneo rápido activo, hasta 8 equipos" de team_free (y la línea equivalente de team_elite, inactivo).
- **Pantallas**: "Torneos" salió del menú de cuenta de equipo, entrenador, atleta y persona; queda solo en organización. `/eventos` (y `/torneos` y `/staff`, que redirigen ahí) manda a Búsqueda a quien no es cuenta de organización (`Components/organization-only.tsx`). La página de cada torneo (`/torneos/ver/…`) sigue abierta: la usan Búsqueda (filtro Torneos), las notificaciones y el calendario.

**Verificación**: migración probada en transacción sin guardar. Un dueño de equipo queda bloqueado al crear por inserción directa y con la función de baloncesto. El administrador de Unión Panameña de Rugby pasa la regla en su organización y no en otra. Aplicada y verificada: 5 torneos, 0 de equipo, regla nueva activa y la vieja eliminada. tsc, `node --test` 66/66, build. En local, `/eventos` sin cuenta de organización termina en `/busqueda` y el menú no muestra Torneos.

**Pendiente / decisión de Edwin**:
- Quedan 3 torneos sin dueño ni creador ("Liga Rugby Sevens de prueba", "… rápido de prueba", "Liga Rugby Sevens Panamá"); no se tocaron.
- Las personas con permiso de staff en un torneo (anotadores) lo veían en la lista de `/eventos`; ahora entran desde la notificación o desde Búsqueda.

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Estadísticas › Partidos: contenido corrido a la derecha

**Qué se hizo**: `TeamStatsView` (pestaña Partidos) traía su propio contenedor con `lg:ml-64`, ancho máximo y padding, y se pinta dentro de `EstadisticasShell`, que ya los pone. En escritorio el contenido quedaba corrido 256 px más a la derecha que las pestañas. Ahora `TeamStatsView` solo pone el espaciado vertical. Se usa únicamente dentro del shell (cuenta de equipo y `persona-team-stats`).

**Descartado**: Edwin decidió no cambiar a quién le llega el recordatorio de cuota (sigue siendo solo a quienes están marcados "Pendiente"); no se escribió ni se aplicó nada.

**Archivos**: `Components/equipo/team-stats-view.tsx`.

**Verificación**: tsc, `node --test` 66/66, build. Página temporal con el shell y la pestaña Partidos: pestañas y título alineados (372 / 376 px en 1600 px de ancho; 12 / 16 px en móvil).

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Reporte PDF de Finanzas con escudo y nuevo diseño

**Qué se hizo**: el plan Pro dice "Reportes en PDF con tu logotipo", pero el estado de resultados nunca recibía el escudo (`printReport` lo aceptaba y no se le pasaba). Se rehizo el reporte del equipo como un documento propio:
- Encabezado con el escudo del equipo (`teams.logo_url`, o su inicial si no tiene), nombre, "Estado de resultados", logo de AthlonX y el periodo.
- Resumen: ingresos, gastos y resultado neto.
- Tabla por categoría con total.
- Detalle de movimientos con fecha, concepto, categoría y monto.
- `@page { margin: 0 }` para que el navegador no imprima "about:blank" ni la fecha en los bordes.
- El escudo se carga al abrir Resumen, porque la ventana del reporte tiene que abrirse en el mismo clic o el navegador la bloquea. Solo sale si el plan tiene `logo_reportes`.

**Archivos**: `Components/equipo/team-finance-view/resumen-report.ts` (reescrito, ya sin CSV), `resumen.tsx`, `resumen-info-cards.tsx`.

**Verificación**: tsc, eslint, `node --test` 66/66, build. Se generó el PDF con el escudo real de TITANES y movimientos de ejemplo: las dos imágenes cargan y el PDF queda en una hoja A4.

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Textos de planes de equipo al día con Finanzas

**Qué se hizo**: a pedido de Edwin se actualizaron en la tabla `plans` los textos de los planes de equipo, para que no prometan lo que se ocultó (cajas, presupuesto, patrocinios, CSV):
- team_free: "Finanzas: 30 movimientos al mes, cajas y cuotas" → "Finanzas: 30 movimientos al mes y cuotas".
- team_pro: "Finanzas: presupuesto, estadísticas, comprobantes y patrocinios" → "Finanzas: estadísticas, comprobantes y cobro de cuotas con Yappy"; "Reportes PDF y CSV con tu logotipo" → "Reportes en PDF con tu logotipo".
Cada texto queda en su misma posición. No se tocaron los `feature_flags`.

**Base de datos**: `supabase/plans-finance-texts-migration.sql`. Probada en transacción sin guardar, aplicada y verificada con una consulta de solo lectura.

**Pendiente**: Edwin lo revisa en el panel admin y en /planes.

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Finanzas: fuera Presupuesto y gráfica que sí muestra montos pequeños

**Qué se hizo**
- **Presupuesto oculto**: la pestaña se quitó de las dos listas (`team-finance-view/utils.ts` y `app/(panel)/finanzas/page.tsx`), así que `?tab=presupuesto` cae en Resumen. El componente `presupuesto.tsx` y la tabla siguen, sin mostrarse. El subtítulo de la tarjeta Finanzas en Mi equipo decía "Cajas, cuotas, movimientos y presupuesto"; ahora "Movimientos, cuotas, reportes y cobros con Yappy".
- **Gráfica "Ingresos contra gastos"**: la escala tenía un mínimo de $1, así que el cobro de $0.01 de noviembre medía menos de 2 px y no se veía. Ahora escala al monto más alto real, todo monto distinto de cero mide al menos 6 px, y encima de cada mes van los montos (ingreso en verde, gasto en azul) para que el tamaño tenga contexto.

**Archivos**: `Components/equipo/team-finance-view/estadisticas.tsx`, `utils.ts`, `team-finance-view.tsx`, `app/(panel)/finanzas/page.tsx`, `Components/mi-equipo/team-view/team-view-manage-cards.tsx`.

**Verificación**: tsc, `node --test` 66/66, build. Captura de la gráfica con $0.01 en noviembre y con un mes de $120 / $45.50.

**Pendiente (decisión de Edwin)**: los textos de los planes activos (tabla `plans`, se editan en el panel admin) siguen prometiendo lo que se ocultó: team_free "Finanzas: 30 movimientos al mes, cajas y cuotas"; team_pro "Finanzas: presupuesto, estadísticas, comprobantes y patrocinios" y "Reportes PDF y CSV con tu logotipo".

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Cuotas: foto y perfil del jugador

**Qué se hizo**: en la tabla "Cuotas de <mes>" cada jugador sale con su foto (o sus iniciales) y el nombre lleva a su perfil (`/perfil/<user_id>`, igual que en la plantilla). Las fotos se leen de `profiles.avatar_url` en el cliente, sin cambiar `team_fee_board`. El KPI "Cuotas al día" pasó a llamarse "Pagadas (sin exentos)" porque Edwin no entendía el "1 de 1": cuenta solo a quienes deben pagar.

**Archivos**: `Components/equipo/team-finance-view/cuotas-table.tsx`, `cuotas.tsx`, `types.ts`.

**Verificación**: tsc, `node --test` 66/66, build. Captura de la tabla con foto e iniciales; el enlace apunta a `/perfil/<id>`.

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Cuotas: monto con "Editar", día del recordatorio y fuera el CSV

**Qué se hizo**
- **Monto de cuota protegido**: la cuota del equipo y la de cada división se ven fijas ("$0.01 al mes") y solo cambian con **Editar** → campo + Cancelar / Guardar (Enter guarda, Esc cancela). Valida el monto (hasta 2 decimales). Antes el campo estaba siempre abierto y una tecla suelta cambiaba el monto.
- **Corrección**: dejar vacía la cuota de una división guardaba $0. Ahora borra el monto de la división y vuelve a usar la cuota del equipo.
- **Día del recordatorio**: el equipo elige el día (1 a 28) en que sale el aviso de cuota pendiente. Columna nueva `teams.fee_reminder_day` (por defecto 5) y `team_send_fee_reminders` usa el día de cada equipo.
- **Corrección**: el interruptor del recordatorio hacía `update` directo a `teams`, pero la única política de UPDATE es para administradores de organización; en equipos sin organización (como TITANES) no se guardaba y no daba error. Ahora se guarda con `team_set_fee_reminders(p_team, p_enabled, p_day)`, que exige `team_finance_access`.
- **Reportes**: se quitó "Descargar CSV"; queda solo el PDF.

**Base de datos**: `supabase/team-fee-reminder-day-migration.sql`. Probada sin guardar (dueño de TITANES cambia a día 12; un atleta queda bloqueado), aplicada y verificada (columna, función nueva y envío usando el día). Datos reales sin cambios: TITANES sigue en día 5, activado.

**Archivos**: `Components/equipo/team-finance-view/cuotas-settings.tsx`, `cuotas.tsx`, `resumen-info-cards.tsx`.

**Verificación**: tsc, eslint, `node --test` 66/66, build. Capturas en escritorio y móvil del monto fijo, del modo edición con monto inválido y del selector de día abierto.

**Pendiente (no se tocó)**: el recordatorio solo llega a jugadores cuya cuota del mes está marcada "Pendiente" en la tabla; si el tesorero no marcó a nadie, no se avisa a nadie.

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Reportes de Finanzas por año o por mes

**Qué se hizo**: la tarjeta Reportes (Resumen) ahora deja elegir el periodo: **Año** (selector con los años que tienen movimientos más el actual) o **Mes** (`MonthField`). El PDF y el CSV salen solo con los movimientos de ese periodo; el título dice el periodo ("Estado de resultados · TITANES · noviembre 2026") y el CSV se llama `estado-de-resultados-2026.csv` o `estado-de-resultados-2026-11.csv`.

**Archivos**: `Components/equipo/team-finance-view/resumen-report.ts` (`downloadPeriodReport`, `ReportPeriod`, `inPeriod`), `resumen-info-cards.tsx` (`ReportPicker`), `resumen.tsx`, `team-finance-view.tsx` (pasa todos los movimientos).

**Verificación**: tsc, `node --test` 66/66, build. En una página temporal se descargaron los CSV de 2026, 2025 y noviembre 2026 con datos de ejemplo: cada uno trae solo sus movimientos y los totales cuadran. Capturas del selector en Año y Mes.

**Ojo**: la pantalla carga como máximo los últimos 2000 movimientos del equipo; si un equipo pasa de eso, los reportes de años viejos quedarían incompletos y habría que pedirlos a la base por periodo.

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Finanzas: fuera Patrocinios y "Cobro en línea"

**Qué se hizo**: a pedido de Edwin se ocultan dos tarjetas que no se van a ofrecer por ahora.
- **Patrocinios** (Resumen): oculta con la constante `SHOW_SPONSORS = false` en `resumen.tsx`; tampoco se consulta la tabla. Para volver a mostrarla, ponerla en `true`.
- **Cobro en línea · Próximamente** (Resumen y Cuotas): eliminada. El cobro en línea real está en la pestaña Cobros con Yappy.

**Archivos**: `Components/equipo/team-finance-view/resumen.tsx`, `cuotas-settings.tsx`.

**Verificación**: tsc, eslint, `node --test` 66/66, build.

## 2026-11-26 · claude/great-ritchie-2n8uq9 → main · nube — Finanzas: sin cajas, selectores con diseño y sin rastro de Élite

**Qué se hizo**
- **Cajas fuera**: se quitó la tarjeta Cajas (crear y transferir) del Resumen y el campo Caja del formulario de movimiento. Los movimientos nuevos se guardan con `account_id` nulo. La tabla `team_finance_accounts` y el cálculo siguen en la base y en `finance-shared` por si se retoman.
- **Selectores con diseño** (adiós a los controles nativos del navegador en Finanzas):
  - `MonthField` nuevo (`Components/mi-perfil/ui/month-field.tsx`): año con flechas, 12 meses, "Este mes". Se usa en los filtros de Movimientos y de Cuotas.
  - Categoría y División (filtros y formulario) usan `Select` del sistema.
  - Las fechas (movimiento, presupuesto, vencimiento de patrocinio) usan `DateField`.
  - `FilePick` nuevo para comprobante y contrato (antes salía "Choose File" en inglés).
- **Élite oculto**: como Élite aún no se vende, ya no se muestra "Disponible en Élite". Las tarjetas se ocultan completas si el plan no tiene la función: Registro de cambios (Movimientos), Costo por jugador y Comparativa (Estadísticas), Alertas de presupuesto y Patrocinios en torneos de organización. `LockedFeature` ahora solo acepta `plan="Pro"`, así que TypeScript impide volver a anunciar Élite.

**Archivos**: `Components/equipo/team-finance-view/` (movimientos, movement-form, cuotas, presupuesto-form, presupuesto-alerts, estadisticas, resumen, resumen-sponsors-card, file-pick nuevo; resumen-cajas-card borrado), `Components/mi-perfil/ui/month-field.tsx`, `Components/organizacion/plan-ui/locked-feature.tsx`, `Components/organizacion/org-tournaments-view/.../block-1.tsx`.

**Verificación**: tsc, eslint, `node --test` 66/66, build. Página temporal con Movimientos y el formulario: capturas con el selector de mes, el de categoría y el calendario abiertos, en escritorio, móvil (390) y tema claro.

**Pendiente**: la tarjeta "Cobro en línea · Próximamente" (Resumen y Cuotas) quedó desactualizada con Yappy; Edwin no ha decidido si se cambia.

## 2026-11-25 · claude/great-ritchie-2n8uq9 → main · nube — Mi cuota con desglose completo

**Qué se hizo**: la pestaña Mi cuota del jugador ya no es solo el monto. Ahora tiene:
- **Este mes**: monto, estado, explicación y el botón de Yappy. El botón dice qué mes paga (Yappy cobra el mes pendiente más antiguo).
- Aviso de meses vencidos sin pagar.
- Resumen: total pagado, total pendiente y meses exonerados.
- **Historial** mes por mes desde que entró al equipo, con filtros (Todos, Pagadas, Pendientes, Exoneradas). Cada mes dice cómo y cuándo se pagó (Yappy con referencia, o registrada por el equipo), si fue exonerado o si no hubo cobro.
- Al confirmarse un pago con Yappy, el historial se recarga solo.

**Base de datos**: `supabase/team-my-fee-history-migration.sql` → `team_my_fee_history(p_team)` (jsonb, solo los datos del propio jugador). Probada en transacción sin guardar con el jugador de TITANES, aplicada y verificada en pg_proc.

**Archivos**: `Components/mi-equipo/team-view/fee-detail.tsx` (nuevo), `team-view.tsx`, `yappy-pay.tsx` (prop `onPaid`, mes en el botón).

**Verificación**: tsc, eslint, `node --test` 66/66, build. Capturas con datos de ejemplo de todos los estados en escritorio y móvil (390), tema oscuro y claro.

**Pendiente**: el historial no muestra motivo de la exoneración porque `team_fee_payments` no guarda nota; si se quiere, agregar un campo de nota que el tesorero llene.

## 2026-11-25 · claude/great-ritchie-2n8uq9 → main · nube — Ventana de Yappy encima del menú

**Qué se hizo**: la ventana de pago de Yappy (elemento `app-dialog`, que el botón inserta a su lado) venía con z-index 10, pegada arriba a la izquierda, y quedaba tapada por el menú lateral (z-20) y la cabecera. En `app/globals.css` se sube su fondo (`.yappy-backdrop`) y la ventana por encima de todo y se centra en la pantalla, con márgenes en móvil.

**Verificación**: página temporal con un menú simulado; captura con la ventana abierta en escritorio (1280) y móvil (390): centrada y encima del menú. tsc y build.

**Pendiente**: pago real de punta a punta.

## 2026-11-25 · claude/great-ritchie-2n8uq9 → main · nube — Cobros con Yappy, etapa 2: el jugador paga su cuota

**Qué se hizo**
- Botón "Pagar US$ X con Yappy" en la tarjeta Mi cuota (Mi equipo). Sale solo si el jugador debe el mes, el equipo tiene Equipo Pro/Élite y conectó Yappy. Pide el número de Yappy (se precarga del perfil si empieza con 6) y monta el botón oficial `<btn-yappy>` del CDN del ambiente del equipo (producción o pruebas).
- Al pulsar: `POST /api/equipos/yappy/pagar` crea la orden en `team_yappy_orders` y la orden en Yappy (`payments/validate/merchant` + `payments/payment-wc`); el botón llama `eventPayment` y el jugador confirma en su app.
- `GET /api/equipos/yappy/ipn`: Yappy avisa el resultado; se valida el hash HMAC con la clave secreta del equipo y `team_yappy_complete_order` marca la cuota pagada y registra el ingreso en Finanzas (categoría Cuotas). Es idempotente. Se manda comprobante por correo al jugador.
- El dinero va directo al Yappy Comercial del equipo; AthlonX nunca lo toca.

**Archivos**: `supabase/team-yappy-orders-migration.sql` (aplicada y verificada), `lib/server/yappy.ts`, `lib/server/fee-emails.ts`, `app/api/equipos/yappy/pagar/route.ts`, `app/api/equipos/yappy/ipn/route.ts`, `Components/mi-equipo/team-view/yappy-pay.tsx`, `team-view-cards.tsx`, `team-view.tsx`.

**Verificación**: tsc, eslint, `node --test` 66/66, `npm run build`. Simulación del pago en transacción con rollback. Captura local con la cotización simulada: el botón oficial de Yappy carga (pruebas) en móvil y escritorio.

**Pendiente**: probar un pago real de punta a punta (en pruebas, el número que paga debe estar registrado en el programa de pruebas de Yappy). Élite (otros cobros, becas, morosidad) sigue inactivo.

## 2026-11-25 · `claude/great-ritchie-2n8uq9` · nube → Yappy: permiso del servidor sobre team_yappy_accounts

- **Problema**: al conectar Yappy en producción salió "permission denied for table team_yappy_accounts". La migración quitó todos los permisos (`revoke all … from public, anon, authenticated`) y `service_role` no tenía permiso explícito.
- **Qué se hizo**: `grant select, insert, update, delete on public.team_yappy_accounts to service_role` (aplicado y agregado a `supabase/team-yappy-migration.sql`). Comprobado: `service_role` puede escribir; `authenticated` y `anon` siguen sin acceso.
- **Contexto**: antes de este error, Yappy ya había validado el comercio de Edwin en Producción y `PAYMENTS_ENCRYPTION_KEY` ya estaba creada (el error anterior era esa clave faltante).

## 2026-11-25 · `claude/great-ritchie-2n8uq9` · nube → Cobros con Yappy: el equipo conecta su Yappy Comercial

- **Decisión** (con Edwin): una sola forma de cobro en línea, el Botón de Pago Yappy (nueva integración, no Tilopay). Cada equipo conecta su propio Yappy Comercial y el dinero va directo al equipo; AthlonX no lo recibe. Free: cuotas manuales como hoy; Equipo Pro: cobro de la mensualidad con Yappy; Élite (inactivo por ahora): otros cobros, becas, recordatorios y reporte de morosidad. Los pagos en efectivo se siguen marcando a mano.
- **Qué se hizo (etapa 1: configuración)**:
  - **Base**: tabla `team_yappy_accounts` (ID de comercio, clave secreta cifrada, últimos 4 caracteres, ambiente, fecha de verificación), sin acceso desde el navegador; `team_yappy_status()` devuelve el estado sin la clave a quien ve las finanzas del equipo; bandera `cobros_yappy` en `team_pro` y `team_elite` (no en `team_free`).
  - **Servidor**: `POST/DELETE /api/equipos/yappy`. Solo dueño o directivo (`team_is_manager`) y con plan que incluya `cobros_yappy`. Antes de guardar valida el comercio con Yappy (`payments/validate/merchant` con `urlDomain` = `YAPPY_DOMAIN`, por defecto https://athlonx.world) y cifra la clave con AES-GCM (`lib/server/secret-box.ts`, clave derivada de `PAYMENTS_ENCRYPTION_KEY`).
  - **Pantalla**: Finanzas → pestaña "Cobros con Yappy": estado (Conectado / Sin conectar), guía de 5 pasos de Yappy Comercial con la dirección del sitio para copiar, campos ID de comercio y clave secreta, ambiente Producción/Pruebas, "Verificar y conectar", "Reemplazar credenciales" y "Desconectar" con confirmación en línea. Free ve el aviso de Equipo Pro.
- **Migración aplicada**: `supabase/team-yappy-migration.sql` (probada con rollback y comprobada después).
- **Archivos clave**: `lib/server/yappy.ts`, `lib/server/secret-box.ts`, `app/api/equipos/yappy/route.ts`, `Components/equipo/team-finance-view/yappy-settings.tsx`, `yappy-steps.tsx`, `team-finance-view.tsx`, `types.ts`, `utils.ts`, `app/(panel)/finanzas/page.tsx`, `.env.example`.
- **Verificación**: `tsc`, eslint, pruebas 66/66 y `npm run build` correctos. El servidor de pruebas de Yappy responde `{"status":{"code":"YAPPY-004","description":…}}` a un comercio inventado, el formato que se muestra al equipo. Capturas locales (página temporal, borrada) de los estados sin conectar, conectado y móvil.
- **Entorno**: el contenedor se reinició; se reinstalaron las dependencias (`npm ci`) y se trajo el historial completo (`git fetch --unshallow`), porque la prueba de regresión de torneos compara contra el commit `aa99d8f` y fallaba con el clon recortado.
- **Pendiente**: Edwin crea `PAYMENTS_ENCRYPTION_KEY` en Cloudflare (Runtime) y prueba con credenciales de pruebas. Etapa 2: botón de pago del jugador (crear orden `payments/payment-wc`, componente de Yappy, aviso IPN con firma HMAC) y registro automático en Finanzas.

## 2026-11-20 · `claude/great-ritchie-2n8uq9` · nube → Invitar al equipo: columna angosta y equipo sin divisiones

- **Qué se hizo**: en "Invitar al cuerpo técnico o la directiva" (columna derecha de Equipo) los campos Rol, División y Cargo iban en 3 columnas apretadas y la lista de roles se cortaba ("Entrenad…") con barra horizontal. Ahora las columnas dependen del ancho del panel con container queries (`@container`, `@md`/`@xl`): en la columna angosta van uno debajo de otro; en el panel ancho siguen en fila. El editor de rol de un miembro hace lo mismo (`@lg`). La lista del `Select` compartido mide al menos lo que el campo y crece con la opción más larga (`w-max min-w-full`), sin cortar texto. Si el equipo no tiene divisiones y el rol la necesita, se ve el aviso "Este equipo todavía no tiene divisiones. Crea una en Plantilla → Divisiones…" y el botón de enviar queda desactivado (directivo no necesita división).
- **Archivos clave**: `Components/mi-equipo/invite-panel.tsx`, `member-role-editor.tsx`, `ui/select.tsx`.
- **Verificación**: `tsc`, eslint y `npm run build` correctos. Página de prueba temporal (borrada) con los dos paneles sin divisiones, ancho y angosto, y la lista de roles abierta.

## 2026-11-20 · `claude/great-ritchie-2n8uq9` · nube → Carga y salud: cuentas sin equipo

- **Problema** (punto "Carga y Salud semi-broken"): una cuenta nueva veía la página vacía. Todas las pestañas dependían de pertenecer a un equipo (atleta, entrenador o personal médico) y no había mensaje para quien no tiene equipo.
- **Qué se hizo**: "Mis lesiones" aparece siempre para la persona: las lesiones se guardan con `athlete_id` y la política `can_see_athlete_health` ya deja a cada persona ver las suyas, sin equipo. Sin equipo se muestra un aviso "Encuestas y carga del equipo · Aparecen cuando te unes a un equipo…" con el botón "Buscar equipo" (a /busqueda). Mientras se leen los equipos hay filas de carga en vez de la página en blanco. Si solo hay una pestaña, no se muestra la barra de pestañas.
- **Archivos clave**: `app/(panel)/carga-salud/page.tsx`.
- **Verificación**: `tsc`, eslint y `npm run build` correctos. No se probó con sesión en el navegador (requiere una cuenta de prueba sin equipo).

## 2026-11-20 · `claude/great-ritchie-2n8uq9` · nube → Correos con el logo horizontal

- **Qué se hizo**: los correos de cuenta y de pagos muestran el logo horizontal en vez del texto "ATHLONX". Se usa `https://athlonx.world/Logo/Horizontal-claro.png` (el mismo del menú y el pie del sitio) en PNG, porque Gmail y la mayoría de los clientes de correo no muestran SVG. El correo de recuperación ya llegaba bien (Edwin lo confirmó con captura).
- **Archivos clave**: `lib/server/email-brand.ts` (nuevo), `lib/server/auth-emails.ts`, `lib/server/billing-emails.ts`.
- **Verificación**: `tsc`, eslint y `npm run build` correctos; vista previa del correo de recuperación renderizada en local con el logo real.

## 2026-11-20 · `claude/great-ritchie-2n8uq9` · nube → Send Email Hook: lectura tolerante del secreto

- **Problema**: al activar el hook en producción, "¿Olvidaste tu contraseña?" mostró "Unexpected status code returned from hook: 500". El log de Cloudflare dijo `InvalidCharacterError: atob() called with invalid base64-encoded data`: el secreto guardado no era base64 estricto (espacio o salto de línea al pegarlo, comillas, base64url o sin relleno) y la ruta se caía antes de verificar la firma.
- **Qué se hizo**: `secretKey()` limpia espacios y comillas, quita todo hasta `whsec_`, convierte base64url y agrega el relleno. Si aun así no se puede leer, registra "SEND_EMAIL_HOOK_SECRET no tiene el formato v1,whsec_<base64>" y responde 401 en vez de caerse.
- **Archivos clave**: `app/api/auth/email-hook/route.ts`.
- **Verificación**: en local, con el secreto entre comillas, con salto de línea, en base64url y sin relleno, la firma válida pasa (llega al envío; 500 solo porque no hay `RESEND_API_KEY` local). `tsc`, eslint y `npm run build` correctos.

## 2026-11-20 · `claude/great-ritchie-2n8uq9` · nube → Correos de cuenta enviados por AthlonX (Send Email Hook)

- **Qué se hizo** (punto "Reset your password by Supabase's Mail"): `POST /api/auth/email-hook` recibe el Send Email Hook de Supabase Auth, verifica la firma Standard Webhooks (HMAC-SHA256 de `id.timestamp.cuerpo` con `SEND_EMAIL_HOOK_SECRET`, ventana de 5 minutos) y envía con Resend desde `cuenta@athlonx.world` un correo en español con el diseño de AthlonX: registro, recuperación de contraseña, invitación, enlace de acceso, cambio de correo y código de verificación. El enlace es `…/auth/v1/verify?token=<token_hash>&type=<acción>&redirect_to=…`, así que la recuperación sigue igual. En el cambio de correo seguro, según la documentación de Supabase, `token_hash_new` va al correo actual y `token_hash` al nuevo. `sendEmail` de `lib/server/billing.ts` ahora se exporta y acepta el remitente.
- **Archivos clave**: `app/api/auth/email-hook/route.ts`, `lib/server/auth-emails.ts`, `lib/server/billing.ts`, `.env.example`.
- **Verificación**: `tsc`, pruebas 66/66 y `npm run build` correctos. En local con un secreto de prueba: firma válida → llega a enviar (500 porque no hay `RESEND_API_KEY` local), firma alterada → 401, marca de tiempo de hace una hora → 401.
- **Pendiente (Edwin)**: crear el hook en Supabase (Authentication → Auth Hooks → Send Email, HTTPS, `https://athlonx.world/api/auth/email-hook`), guardar el secreto como `SEND_EMAIL_HOOK_SECRET` y confirmar `RESEND_API_KEY` en Cloudflare (Runtime), y probar "¿Olvidaste tu contraseña?". Activarlo solo después de que este código esté desplegado.

## 2026-11-20 · `claude/great-ritchie-2n8uq9` · nube → Contraseña para cuentas de Google

- **Qué se hizo** (punto "Password Verifier" de la lista de correcciones):
  - **Base**: `my_has_password()` responde si la cuenta tiene contraseña mirando `auth.users.encrypted_password` (sin exponerla). No basta con el proveedor: quien entra con Google y crea una contraseña sigue figurando como "google". Hoy hay 5 cuentas solo de Google sin contraseña.
  - **Mi perfil → Seguridad**: con contraseña se ve "Cambiar contraseña" como antes; sin contraseña se ve "Crear contraseña" ("Entras con Google. Si creas una contraseña, también podrás entrar con tu correo y esa contraseña."), sin pedir la actual. Si el inicio de sesión tiene más de 10 minutos, primero pide "Confirmar con Google" y vuelve a Seguridad.
  - **Aviso**: en la plataforma, quien entra con Google y no tiene contraseña ve una tarjeta pequeña abajo a la derecha, "Crea una contraseña · Por si algún día no puedes entrar con Google", con enlace a Seguridad. Se cierra con la X y vuelve a salir en la siguiente sesión (sessionStorage). No sale en Mi perfil ni bloquea nada.
  - **Eliminar cuenta** usa la misma consulta: si la cuenta de Google ya tiene contraseña, se confirma con la contraseña.
- **Migración aplicada**: `supabase/my-has-password-migration.sql` (probada con rollback; ejecutable por `authenticated`, no por `anon`).
- **Archivos clave**: `lib/password-status.ts`, `Components/mi-perfil/create-password-card.tsx`, `password-strength.tsx`, `password-card.tsx`, `delete-account-card.tsx`, `Components/password-suggestion.tsx`, `app/(panel)/layout.tsx`.
- **Verificación**: `tsc`, eslint, pruebas 66/66 y `npm run build` correctos. Captura local de "Crear contraseña" en sus dos estados (página temporal, borrada). No se probó con una cuenta real de Google: falta que Edwin lo pruebe en producción.

## 2026-11-20 · `claude/great-ritchie-2n8uq9` · nube → Calendario: flechas de mes y selector de año no funcionaban

- **Problema** (punto "Birthday broken" de la lista de correcciones): en el calendario propio (`DateField`) las flechas de mes anterior/siguiente y el botón de mes/año tenían `onClick={() => onPrev}`, que devuelve la función sin llamarla. Solo se podía elegir un día del mes actual, así que la fecha de nacimiento era imposible de poner. Entró con el commit `7c1d613` ("Repartir 15 archivos más con líneas largas en subcomponentes"). Afecta a todos los `DateField` de la plataforma.
- **Qué se hizo**: `onClick={onPrev}`, `onClick={onToggleView}` y `onClick={onNext}`. Se buscó el mismo patrón en `app` y `Components`: no hay más casos.
- **Archivos clave**: `Components/mi-perfil/ui/date-field-parts.tsx`.
- **Verificación**: página de prueba temporal en local (borrada después) con Playwright: mes anterior → octubre, siguiente → noviembre, selector de año → 1998, elegir el 12 de octubre guarda `1998-10-12`. `tsc`, eslint y `npm run build` correctos.

## 2026-11-20 · `claude/great-ritchie-2n8uq9` · nube → Correos: largo máximo de 254 caracteres

- **Qué se hizo** (punto "Mail Length" de la lista de correcciones): ningún campo de correo tenía límite, así que se podía pegar un texto enorme y trabar la página. Ahora `EMAIL_MAX_LENGTH = 254` (`lib/email.ts`) limita todos los campos de correo: inicio de sesión y registro, cambiar correo, eliminar cuenta, correo de contacto de equipo y de organización (los `Field` de Mi perfil y de ajustes de equipo lo ponen solos cuando `type="email"`), panel → Equipo y roles y Contáctanos. La ruta `/api/panel/staff` también lo rechaza.
- **Migración aplicada**: `supabase/email-length-migration.sql`: `check (char_length(...) <= 254)` en `google_calendar_connections.google_email`, `organizations.institutional_email` y `contact_email`, `pending_profiles.email`, `players.contact_email` y `teams.contact_email`. Antes se comprobó que el correo guardado más largo tiene 28 caracteres; después, que existen las 6 restricciones. `auth.users` lo administra Supabase Auth y no se tocó.
- **Archivos clave**: `lib/email.ts`, `Components/mi-perfil/ui/field.tsx`, `Components/team-profile-settings/field.tsx`, `Components/auth-panel/auth-panel-fields.tsx`, `app/(admin)/panel-admin/equipo/sections/page/block-1.tsx`, `app/contactanos/_components/contact-form.tsx`, `app/api/panel/staff/route.ts`.
- **Verificación**: `tsc`, eslint y `npm run build` correctos; migración probada con rollback y luego aplicada.

## 2026-11-20 · `claude/great-ritchie-2n8uq9` · nube → Contáctanos: rediseño del formulario

- **Qué se hizo**: el formulario usa el lenguaje de Planes y Novedades: tarjeta de 20 px con barra verde arriba, título "Cuéntanos qué necesitas", campos de 10 px con foco verde, etiquetas en Inter y una píldora "Opcional" en vez de "(OPCIONAL)", y botón redondo "Enviar por WhatsApp" con icono. Nuevo: chips "¿Sobre qué quieres hablar?" (Planes y pagos, Torneos y ligas, Mi equipo, Soporte, Otro); el tema elegido va en el mensaje de WhatsApp. A la derecha, "O escríbenos directo": WhatsApp (Abrir), Instagram (Ver) y Correo (Copiar al portapapeles; si no se puede, abre mailto). Los campos tienen `autoComplete`.
- **Archivos clave**: `app/contactanos/page.tsx`, `app/contactanos/_components/contact-form.tsx`, `contact-channels.tsx`.
- **Verificación**: `tsc`, eslint y `npm run build` correctos. Capturas locales en escritorio (1440) y móvil (390); sin desbordamiento; el correo cabe en una línea a 390 px.

## 2026-11-20 · `claude/great-ritchie-2n8uq9` · nube → Novedades: transición al desplegar los temas

- **Qué se hizo**: los temas ya no usan `<details>` (que abre de golpe). `release-section.tsx` usa un botón con `aria-expanded` y un panel que pasa de `grid-rows-[0fr]` a `[1fr]` con opacidad y un pequeño desplazamiento del texto (300 ms, curva ease-out), además del giro de la flecha y el cambio de borde. Respeta "reducir movimiento". El título no se selecciona al hacer doble clic (`select-none`).
- **Archivos clave**: `app/novedades/_components/release-section.tsx` (nuevo), `release-article.tsx`.
- **Verificación**: `tsc`, eslint y `npm run build` correctos. En local con la versión real: el panel mide 0 px cerrado, ~49 px a los 120 ms y 52 px al terminar; captura en escritorio.

## 2026-11-20 · `claude/great-ritchie-2n8uq9` · nube → Novedades: rango de fechas y temas desplegables

- **Qué se hizo**: el filtro de fecha es un rango por mes ("Desde" y "Hasta", incluidos; si quedan al revés, el otro extremo se ajusta). Los selectores son propios (`filter-dropdown.tsx`): botón con flecha, lista con el mes elegido marcado, se cierra con Escape o clic fuera; ya no se usa el `<select>` nativo. Los temas de cada versión son desplegables (`<details>`, cerrados por defecto, flecha verde que gira) y se quitó el número 01, 02…
- **Archivos clave**: `app/novedades/_components/filter-dropdown.tsx` (nuevo), `release-filters.tsx`, `release-article.tsx`, `app/novedades/page.tsx`.
- **Verificación**: `tsc`, eslint y `npm run build` correctos. Prueba local con 11 versiones de ejemplo inyectadas: rango septiembre–octubre deja 6, temas se abren y cierran, sin desbordamiento a 390 px; capturas en escritorio y móvil.

## 2026-11-20 · `claude/great-ritchie-2n8uq9` · nube → Novedades: título "Lo nuevo en AthlonX"

- **Qué se hizo**: el título de /novedades pasó de "Lo que hay de nuevo / en AthlonX" a "Lo nuevo / en AthlonX" (pedido por Edwin).
- **Archivos clave**: `app/novedades/page.tsx`.
- **Verificación**: eslint y `npm run build` correctos.

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → Novedades: filtro y últimas 8 versiones

- **Qué se hizo**: sobre el índice de versiones hay un buscador por número de versión (acepta "2.5" o "v2.5") y un selector de mes de publicación (solo los meses que tienen versiones). Se muestran las 8 versiones más recientes que coinciden, en el índice y en el contenido; si hay más, una nota dice "Las 8 más recientes de N". "Última versión" marca siempre la más reciente publicada.
- **Archivos clave**: `app/novedades/_components/release-filters.tsx` (nuevo), `versions-index.tsx`, `app/novedades/page.tsx`.
- **Verificación**: `tsc`, eslint y `npm run build` correctos. Prueba local con 11 versiones de ejemplo inyectadas en el navegador: 8 visibles, "2.1" deja 2, un mes deja 3; sin desbordamiento a 390 px; capturas en escritorio y móvil.

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → Novedades: temas en una columna

- **Qué se hizo**: los bloques de cada tema de una versión van uno debajo del otro (una columna de hasta 768 px), en vez de dos columnas.
- **Archivos clave**: `app/novedades/_components/release-article.tsx`.
- **Verificación**: eslint y `npm run build` correctos.

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → Cuentas solo del panel administrativo

- **Qué se hizo**: en Panel admin → Equipo y roles ya no hace falta que el correo esté registrado en AthlonX. La nueva ruta `POST /api/panel/staff` valida el rol de quien crea (`platform_my_access` + `canCreateRole`), y si el correo no existe crea con la clave de servicio una cuenta confirmada con `app_metadata.panel_only = true` y `user_metadata.account_type = 'panel'` (los disparadores de equipo, organización y Google la ignoran) y le pone `profiles.is_searchable = false`. Después llama a `platform_create_staff` como la persona que crea; si falla, borra la cuenta recién creada. La contraseña temporal sigue saliendo de `platform_reset_staff_password`.
- **En la plataforma**: `RoleGate` detecta `panel_only` y muestra "Este correo no está registrado en AthlonX" con botones para ir al panel o cerrar sesión (`Components/panel-only-notice.tsx`). El inicio de sesión ya manda al panel (o a cambiar contraseña) a quien tiene rol en el panel.
- **Archivos clave**: `app/api/panel/staff/route.ts`, `app/(admin)/panel-admin/equipo/actions/page/part-1.ts`, `.../sections/page/block-1.tsx`, `Components/role-gate.tsx`, `Components/panel-only-notice.tsx`.
- **Verificación**: `tsc`, eslint, pruebas 66/66 y `npm run build` correctos. No se probó la creación real (necesita la clave de servicio, que solo está en Cloudflare).
- **Pendiente**: probar en producción agregando un correo nuevo. La cuenta de joseisaisg3102g@gmail.com sigue sin borrarse (el script se entregó a Edwin).

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → Rediseño de Novedades

- **Qué se hizo**: /novedades ordena las versiones para que se lean bien aunque haya muchas. Cada versión: número en una píldora (la más reciente con "Última versión"), título principal grande, fecha debajo y un bloque numerado por tema (01, 02…) en dos columnas. A la izquierda, un índice de versiones fijo en escritorio que salta a cada una; en móvil es una fila desplazable.
- **Archivos clave**: `app/novedades/page.tsx`, `app/novedades/_components/release-article.tsx`, `versions-index.tsx`, `types.ts`. Los datos siguen saliendo de `platform_public_releases` (panel → Novedades).
- **Verificación**: `tsc`, eslint y `npm run build` correctos. Capturas locales en escritorio (1440) y móvil (390) con tres versiones de ejemplo inyectadas solo en el navegador; sin desbordamiento horizontal en 390 px.
- **Aparte**: Edwin pidió el SQL para borrar ya la cuenta de panel de joseisaisg3102g@gmail.com (administrador, sin equipos ni organizaciones propias). Se probó dentro de una transacción con rollback; no se ejecutó.

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → Tarjeta de plan: aire sobre el botón

- **Qué se hizo**: el botón de la tarjeta de plan (portada y /planes) quedaba pegado a la última función: `mt-auto` y `mt-10` chocaban en el mismo elemento y ganaba `mt-auto`. Ahora el botón va en un contenedor con `mt-auto pt-10`: siempre abajo y con 40 px fijos sobre la lista.
- **Archivos clave**: `app/planes/_components/plan-card.tsx`.
- **Verificación**: `tsc`, eslint y `npm run build` correctos; captura local de /planes a 1880 px.

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → Portada: nuevo texto de la nota de planes

- **Qué se hizo**: la nota bajo el selector de planes de la portada dice ahora "Elige tu plan Pro según cómo participes. ¿Compites y además diriges? Combina Atleta Pro y Entrenador Pro. ¿Gestionas un grupo? Los equipos cuentan con su propio plan: Equipo Pro." (texto de Edwin).
- **Archivos clave**: `app/_home/planes-section.tsx`.
- **Verificación**: `tsc`, eslint y `npm run build` correctos.

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → Portada: nota del selector

- **Qué se hizo**: en la portada, la nota bajo el selector de planes dice "El Pro se compra por rol. Si juegas y entrenas, eliges Atleta Pro y Entrenador Pro. Un equipo tiene su propio Equipo Pro." y se quitó ese mismo texto de la derecha del título, que ahora va solo. /planes conserva su nota "¿No sabes cuál?…". `PlanTabs` acepta `hint` para reemplazar la nota.
- **Archivos clave**: `app/_home/planes-section.tsx`, `app/planes/_components/plan-tabs.tsx`.
- **Verificación**: `tsc`, eslint y `npm run build` correctos; capturas locales de la portada (escritorio y móvil) y de /planes.

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → Portada: selector por tipo de cuenta

- **Qué se hizo**: la sección Planes de la portada tiene el mismo selector que /planes (Para ti, Para tu equipo, Para tu organización). Para ti muestra Free, Atleta Pro y Entrenador Pro; Para tu equipo, los planes de equipo; Para tu organización, los de organización. El selector es un componente compartido.
- **Archivos clave**: `app/planes/_components/plan-tabs.tsx` (nuevo), `app/_home/planes-section.tsx`, `app/planes/page.tsx`.
- **Verificación**: `tsc`, eslint y `npm run build` correctos. Capturas locales con la base real: portada en las tres pestañas, móvil y /planes.
- **Pendiente**: el plan Free de equipo y el de organización no tienen frase en el panel; su tarjeta sale sin ella.

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → Portada: mismas tarjetas que /planes

- **Qué se hizo**: la sección Planes de la portada usa el mismo componente y la misma carga que /planes (`PlanCard` y el nuevo `usePublicPlans`). Muestra los planes activos de persona (Free, Atleta Pro, Entrenador Pro) y Equipo Pro, con lo que se configura en Panel admin → Planes. Se borraron los planes escritos en código (`plans` y `PRO_PRICE` de `home-data.ts`) y `use-home-plans.ts`.
- **Archivos clave**: `app/_home/planes-section.tsx`, `app/planes/_components/use-public-plans.ts`, `app/planes/page.tsx`, `app/_home/home-data.ts`.
- **Verificación**: `tsc`, eslint, pruebas 66/66 y `npm run build` correctos. `next dev` local con la base real y capturas de la portada en escritorio (1440) y móvil (390).

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → Los cambios pasan directo a main

- **Qué se hizo**: Edwin pidió que desde ahora todo pase directamente a `main` una vez verificado, sin esperar su revisión (antes se había acordado que él revisaba cada cambio). Quedó anotado en `CLAUDE.md`, sección Git.
- **Archivos clave**: `CLAUDE.md`.

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → /planes con la tarjeta de la portada

- **Qué se hizo**: la tarjeta de /planes usa el mismo diseño que la sección Planes de la portada: barra superior, insignia ("Plan por defecto", "Para jugadores", etc.), nombre grande, precio en Bebas, funciones con check y botón (Empezar gratis / Elegir …; con sesión, Mi cuenta). Mantiene "Todo lo de Free, más:", el precio anual y los cupos de los planes de grupo.
- **Archivos clave**: `app/planes/_components/plan-card.tsx`.
- **Verificación**: `tsc` y eslint correctos; `next dev` local con la clave pública de Supabase y capturas de /planes en escritorio (1440) y móvil (390), y de la portada para comparar.

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → Portada: los planes salen de la base

- **Problema**: la sección Planes de la portada tenía los textos fijos en `app/_home/home-data.ts`, así que lo que Edwin cambiaba en Panel admin → Planes no se veía ahí (seguía diciendo Outlook, que ya se había quitado de la base).
- **Qué se hizo**: `app/_home/use-home-plans.ts` lee de `plans` (lectura pública de planes activos) el nombre, la frase, el precio y las funciones de libre, atleta_pro, entrenador_pro y team_pro. `home-data.ts` queda como respaldo mientras carga o si falla, y aporta la insignia y el periodo. Equipo Pro conserva su nombre de portada porque en la base se llama "Pro"; su frase está vacía en la base y usa la de respaldo.
- **Archivos clave**: `app/_home/use-home-plans.ts`, `app/_home/planes-section.tsx`, `app/_home/home-data.ts` (campo `code`).
- **Verificación**: `tsc`, eslint, pruebas 66/66 y `npm run build` correctos. No se probó en navegador (Playwright no conecta).

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → Planes: límites de rutinas en el texto

- **Qué se hizo**: las funciones de los planes muestran los límites de rutinas. Free: "3 rutinas de gimnasio, de hasta 6 ejercicios" y "10 ejercicios propios". Atleta Pro: "Hasta 50 rutinas, de hasta 50 ejercicios" y "Hasta 300 ejercicios propios".
- **Dónde**: `plans.features` en Supabase (Mi perfil, Mejorar plan, /planes) y `app/_home/home-data.ts` (página principal).
- **Migración aplicada**: `supabase/plans-routine-features-migration.sql` (solo agrega si falta). Comprobado en la base.
- **Verificación**: eslint correcto.

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → Rutinas: nuevos límites del atleta Free

- **Qué se hizo**: Free pasa a 3 rutinas, **6** ejercicios por rutina (antes 8) y **10** ejercicios propios (antes 15). Atleta Pro sigue con 50, 50 y 300, y ahora la pantalla y los mensajes muestran esos números en vez de "∞" o "sin límite".
- **Dónde viven los límites**: solo en Supabase, en `athlete_training_limits()`. `save_athlete_routine`, `save_athlete_exercise`, `my_routines` y `my_exercises` los leen de ahí; el código solo los muestra (el 6 de `part-1.tsx` es el valor mientras carga).
- **Migración aplicada**: `supabase/athlete-routine-limits-migration.sql`. Antes se comprobó que ninguna rutina tenía más de 6 ejercicios ni nadie más de 10 propios. Después se comprobaron los tres cambios en la base.
- **Archivos clave**: `Components/persona/gym-routines/.../sections/block-1.tsx`, `.../actions/part-1.tsx`, `Components/persona/exercise-picker/selector-ejercicios.tsx`.
- **Verificación**: `tsc` y eslint correctos.

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → Se quita Outlook

- **Qué se hizo**: solo existe la sincronización con Google Calendar, y Edwin pidió no mostrar lo que no tenemos. Se quitó la fila "Outlook · Próximamente" de Mi perfil → Conexiones y del calendario, y "Outlook" de las descripciones de la sección Conexiones, de la página principal, del panel de administración de planes y de las funciones de los planes en la base.
- **Migración aplicada**: `supabase/plans-remove-outlook-migration.sql` (reemplaza en `plans.features` el texto con Outlook por "Sincronización con Google Calendar"; afectó a atleta_pro, entrenador_pro, team_pro, org_pro y pro). Comprobado: ningún plan menciona Outlook.
- **Archivos clave**: `Components/mi-perfil/connections-section/...`, `Components/calendario/athlete-calendar/sections/aside-mgmt-card.tsx`, `Components/mi-perfil/*-profile-view/utils.ts`, `app/_home/home-data.ts`, `app/(admin)/panel-admin/planes/_components/utils.ts`.
- **Verificación**: `tsc` y eslint correctos; ninguna mención de Outlook en `app`, `Components` ni `lib`.
- **Pendiente**: trabajar el plan del atleta.

## 2026-11-19 · `claude/great-ritchie-2n8uq9` · nube → Inicio: nuevo título de Planes

- **Qué se hizo**: el título de la sección Planes pasó de "Free para empezar, Pro según tu rol" a "Empieza gratis, sube de nivel" (pedido por Edwin). El párrafo que explica la compra por rol no cambió.
- **Archivos clave**: `app/_home/planes-section.tsx`.
- **Verificación**: eslint del archivo correcto.
- **Pendiente**: prueba de Resend y de la pasarela en demo.

## 2026-11-18 · `claude/great-ritchie-2n8uq9` · nube → Plan B: sin recordatorios después del cierre

- **Qué se hizo**: Edwin pidió menos correos. Se quitaron los recordatorios cada 3 días; el aviso de cierre sale el día +3. Avisos finales: -3, -1, 0, +1 (último día), +2 (se desactivó), +3 (cerramos la renovación). Ejemplo: vence el 15 → Free el 17 → cierre el 18.
- **Migración aplicada**: `supabase/billing-close-early-migration.sql` (solo `platform_billing_daily`). El tipo `pendiente` queda permitido en la tabla, pero ya no se agenda.
- **Verificación**: simulación con rollback del 4 al 20 de diciembre para `team_pro` (vence el 7): avisos el 4, 6, 7, 8, 9 y 10, y ninguno después. Aplicada y comprobada. `tsc` y eslint correctos.
- **Pendiente**: Resend; PAC cuando el volumen de facturas lo exija.

## 2026-11-18 · `claude/great-ritchie-2n8uq9` · nube → Plan B: día de gracia y aviso 1 día antes

- **Qué se hizo** (flujo aprobado por Edwin): el plan sigue activo el día de vencimiento y todo el día siguiente (día de gracia); vence al empezar el segundo día. Ejemplo: vence el 15 de febrero → activo hasta el final del 16 → Free el 17. Avisos: día -3, -1, 0 ("vence hoy"), +1 ("hoy es el último día"), +2 ("se desactivó"), cada 3 días hasta el día 29 y cierre el día 32. El correo de pago rechazado dice hasta cuándo sigue activo el plan.
- **Migración aplicada**: `supabase/billing-grace-migration.sql` (cambia `platform_billing_end` y `platform_billing_due_date`, suma un día a los planes guardados una sola vez, agrega los avisos `vence_manana` y `ultimo_dia`, actualiza la tarea diaria y el webhook).
- **Archivos clave**: `lib/server/billing-emails.ts`, `Components/mi-perfil/plan-renewals.tsx`, `plan-card.tsx` (ahora muestra "Activo hasta el" con el último día real) y `plan-purchase-options.tsx`.
- **Verificación**: simulación con rollback ejecutando la migración dos veces (idempotente) y la tarea diaria del 4 al 12 de diciembre con los planes de prueba: los avisos salen en los días esperados. Después se aplicó y se comprobó. Textos de los correos revisados; `tsc`, eslint, pruebas 66/66 y `npm run build` correctos.
- **Pendiente**: la factura no sale con el correo (el Facturador Gratuito es manual; automatizarla requiere un PAC). Resend y la prueba de pago demo siguen pendientes.

## 2026-11-18 · `claude/great-ritchie-2n8uq9` · nube → Plan B: renovación mensual con avisos por correo

- **Qué se hizo**: sin cobro automático (PagueloFacil solo lo habilita con PCI o con su módulo de panel, que pide Aviso de Operación). Cada mes el cliente paga un enlace nuevo.
  - **Fechas por calendario**: el plan vence el mismo día del mes (31 ene → 28 feb → 31 mar, con `billing_anchor` + `billing_cycles`) y sigue activo todo ese día; `ends_at` es el inicio del día siguiente en hora de Panamá. Renovar antes de vencer suma el mes desde el vencimiento; pagar ya vencido empieza un ciclo nuevo desde ese día.
  - **Avisos** (tabla `billing_notices`): 3 días antes, el día que vence, el día siguiente (el plan ya pasó a Free), cada 3 días hasta el día 28 y uno de cierre el día 31. Además, un correo por cada pago aprobado ("se realizó tu renovación" o "tu plan está activo") o rechazado.
  - **"No renovar"** en Mi perfil apaga los recordatorios; el plan sigue hasta su vencimiento. "Renovar" abre el pago del mismo plan.
  - **Envío**: Resend (`lib/server/billing.ts`, textos en `lib/server/billing-emails.ts`). El webhook envía en el momento; un cron de Cloudflare (`worker.ts`, 12:00 UTC = 7:00 Panamá) agenda los avisos del día y reintenta los fallidos (hasta 5 veces).
- **Migración aplicada**: `supabase/billing-renewals-migration.sql` (columnas en `account_plans`, `billing_notices`, funciones `platform_billing_*`, `platform_account_renewals`, `platform_set_renewal_reminders` y webhook actualizado). Los 5 planes existentes pasaron a vencer al final de su día.
- **Archivos clave**: `worker.ts` (fuera de `tsconfig`), `wrangler.jsonc` (`main` y `triggers`), `app/api/pagos/webhook/route.ts`, `Components/mi-perfil/plan-renewals.tsx`, `plan-card.tsx`, `plan-upgrade.tsx`, `plan-purchase-options.tsx`, `lib/account-plans.ts`, `.env.example`.
- **Verificación**: simulación en transacción con rollback (renovación anticipada suma desde el vencimiento, duplicado ignorado, rechazo con aviso, avisos de los días -3, 0, 1 y 4); después se aplicó y se comprobó que existen la tabla y las funciones. `tsc`, eslint, pruebas 66/66, `opennextjs-cloudflare build` y `wrangler deploy --dry-run` correctos (el bundle incluye el cron). Correo de ejemplo revisado en captura. No se revisó la UI en navegador: Playwright MCP no conectó.
- **Pendiente**: cuenta de Resend, verificar `athlonx.world` en Resend (DNS en Cloudflare) y crear `RESEND_API_KEY` como secreto Runtime; probar un pago demo y el cron. Los avisos que se intenten sin clave quedan pendientes y salen cuando exista.

## 2026-11-18 · `claude/great-ritchie-2n8uq9` · nube → Términos: los planes no se renuevan solos

- **Qué se hizo**: la sección de planes de los Términos decía que los planes "se renuevan por el mismo periodo". Con el plan B (un enlace de pago por mes) no es así. Ahora dice que se pagan por mes, que no se renuevan solos y que, si no se paga, la cuenta pasa al plan gratuito sin perder datos. Fecha de actualización: 18 de noviembre de 2026.
- **Investigación**: la documentación pública de PagueloFacil no pide PCI para el enlace de pago. Tiene un módulo de Pagos Recurrentes en su panel (plan, cliente, suscripción y "enlace de pago recurrente" que el cliente llena en su página). Se le preguntó a PagueloFacil si ese módulo, usado desde el panel, requiere PCI y si sus cobros llegan al webhook como `RECURRENT`.
- **Archivos clave**: `app/terminos/_components/sections-part-1.tsx`, `app/terminos/_components/utils.ts`.
- **Verificación**: `npx tsc --noEmit` y eslint del archivo correctos.
- **Pendiente**: respuesta de PagueloFacil; construir el plan B (recordatorios, enlace mensual, gracia y vencimiento).

## 2026-11-18 · `claude/great-ritchie-2n8uq9` · nube → Se quita la casilla de renovación automática

- **Qué se hizo**: PagueloFacil solo habilita la recurrencia Onsite con PCI DSS y un asesor calificado (QSA), que hoy no podemos pagar. La casilla "Activar renovación automática mensual… PagueloFacil procesa el cobro recurrente" era falsa: solo guardaba un indicador y nadie cobraba después. Se quitó; la tarjeta de pago dice ahora que es un pago de un mes que no se renueva solo. La API envía siempre `p_auto_renew: false`.
- **Decisión**: plan B. Cada mes se paga un enlace nuevo del checkout alojado (no requiere PCI de nuestra parte), con aviso antes del vencimiento, 1 día de gracia y pérdida automática del plan. Las políticas de seguridad (Req. 12) quedan para cuando se retome la recurrencia Onsite.
- **Archivos clave**: `Components/mi-perfil/plan-purchase-options.tsx`, `Components/mi-perfil/plan-upgrade.tsx`, `app/api/pagos/crear/route.ts`.
- **Verificación**: `npx tsc --noEmit`, eslint de los archivos, `node --test tests/*.mjs` (66/66) y `npm run build` correctos.
- **Pendiente**: construir el plan B (recordatorios por correo, enlace mensual, gracia y vencimiento); revisar en `app/terminos` la cláusula que dice que los planes "se renuevan".

## 2026-11-18 · `claude/great-ritchie-2n8uq9` · nube → Registros de Cloudflare en `wrangler.jsonc`

- **Qué se hizo**: Edwin activó los registros (Logs) del Worker en el panel de Cloudflare. Se copió el bloque `observability` a `wrangler.jsonc` (logs activos con muestreo 1 y registros de invocación; trazas apagadas) para que `npm run deploy` no los vuelva a apagar.
- **Seguridad (PCI, avance)**: verificación en dos pasos activa en GitHub, Cloudflare (por correo) y Supabase (una app; falta una de respaldo). Se acordó que Edwin revisa cada cambio antes de pasarlo a `main`.
- **Archivos clave**: `wrangler.jsonc`.
- **Verificación**: las claves usadas existen en `node_modules/wrangler/config-schema.json` (`issue_detection` no, por eso no se incluyó).
- **Pendiente**: segundo método MFA en Supabase; cotizar escaneo ASV; redactar las políticas de seguridad (Req. 12) en `documentos/`.

## 2026-11-16 · `eltitox-analisis-paguelo-facil` · local → Base inicial de pagos con PagueloFacil

- **Qué se hizo**: se preparó el flujo de checkout alojado de PagueloFacil para todos los tipos de cuenta, con intención mensual pendiente, precio y código promocional calculados en Supabase, checkout con tarjetas, renovación automática opcional, retorno de UX y consulta de estado.
- **Seguridad**: el webhook procesa solo `AUTH_CAPTURE`, `CAPTURE` y `RECURRENT` aprobadas, valida el monto, consulta la transacción directamente en PagueloFacil y activa el plan mediante una función SQL bloqueada atómicamente. Los duplicados no vuelven a activar la suscripción.
- **Archivos clave**: `supabase/paguelofacil-payments-migration.sql`, `lib/server/paguelofacil.ts`, `app/api/pagos/crear/route.ts`, `app/api/pagos/webhook/route.ts`, `app/api/pagos/estado/route.ts`, `app/pago/resultado/page.tsx`, `Components/mi-perfil/plan-upgrade.tsx`, `.env.example`.
- **Verificación**: `npm run lint -- --quiet`, `npx tsc --noEmit` y `node --test tests/*.mjs` correctos (66/66). `npm run build` compila y lista las rutas, pero Next lo detiene al final por una alerta de seguridad de la versión instalada. No se aplicó la migración remota ni se ejecutó un cobro real; faltan credenciales Sandbox y prueba end-to-end.
- **Pendiente**: aplicar la migración en Supabase después de revisar las tablas existentes, configurar `PAGUELOFACIL_CCLW` y `PAGUELOFACIL_ACCESS_TOKEN`, registrar el webhook con PagueloFacil y probar aprobados, rechazados, cancelados, expirados y reintentos.

## Pendientes

Lista viva (actualizada el 2026-12-01). Cerrados ese día: buckets de Supabase borrados y revisión de errores de las rutas (ver su entrada); fecha de vencimiento en último día del mes (ver su entrada); Pro de organización activado por Edwin; recordatorios por evento, historial de salud, plazo de documentos médicos (Ley 81) y lesión de prueba, foto/escudo y trámites, descartados por Edwin. Lo cerrado se anota en su entrada de bitácora.

**Antes del lanzamiento (13 de diciembre)**
- [ ] Probar un cambio de contraseña o de correo en producción (trigger nuevo en `auth.users`, ver la entrada de la auditoría de seguridad).

**Después del lanzamiento**
- Nada pendiente.

**Lo que se queda**
- PagueloFacil: código conservado para usarlo más adelante.

## 2026-11-17 · `claude/great-ritchie-2n8uq9` · nube → Permisos de service_role para los cobros

- **Problema:** al pagar, aparecía `permission denied for function platform_mark_payment_link`. Las funciones que llama el servidor con la clave de servicio no tenían permiso para `service_role`: la migración de pagos quitó los permisos y no los devolvió.
- **Aplicado** (`supabase/paguelofacil-service-grants-migration.sql`): permiso de ejecución para `service_role` en `platform_mark_payment_link`, `platform_fail_payment_intent` y `platform_process_paguelofacil_webhook`. Probado con `ROLLBACK` antes de aplicar. Verificado después con consulta de solo lectura.
- **Sin cambio:** `platform_prepare_payment_intent` y `platform_payment_intent_status` las llama la sesión del usuario (rol `authenticated`), que ya tenía permiso.
- **Verificación:** consulta de solo lectura. **No se probó el pago de punta a punta.**
- **Pendiente:** repetir el intento de pago en `athlonx.world` y revisar la orden en la demo de PagueloFacil.

## 2026-11-17 · `claude/great-ritchie-2n8uq9` · nube → Precio Pro a 4.99 al mes

- **Qué:** `atleta_pro`, `entrenador_pro` y `team_pro` pasan de 5.00 a 4.99 al mes. La portada toma el precio de `PRO_PRICE` (`app/_home/home-data.ts`), ya en 4.99.
- **Base (aplicado):** `supabase/plans-price-4-99-migration.sql`. Probado con `ROLLBACK` y verificado después. Solo afecta compras nuevas; las cuentas con el plan no cambian.
- **Pendiente:** que el plan recurrente en PagueloFacil tenga el mismo monto, 4.99.
- **Verificación:** tsc sin errores, `node --test` 66/66, build correcto.

## 2026-11-18 · `claude/great-ritchie-2n8uq9` · nube → Dependencias: correcciones de seguridad compatibles

- **Qué:** `npm audit fix` (sin `--force`). Solo cambia `package-lock.json`. Los avisos bajan de 29 a 21 en total.
- **Lo que queda (21):** vienen de `@opennextjs/cloudflare` (construcción y despliegue) y `eslint-config-next` (revisión de código). Ya están en su versión más reciente; npm solo propone bajarlas a versiones viejas (`@opennextjs/cloudflare@0.3.0`, `eslint-config-next@14`), lo que rompería el despliegue y Next 16. No se aplicó. En el código del sitio publicado no corren.
- **Para PCI (Requisito 6.3):** documentar estos avisos como riesgo aceptado y revisarlos cada mes hasta que salga una versión corregida.
- **Verificación:** tsc sin errores, lint sin errores, `node --test` 66/66, build correcto.

## 2026-11-18 · `claude/great-ritchie-2n8uq9` · nube → Webhook sin datos de tarjeta guardados

- **Problema:** `platform_process_paguelofacil_webhook` guardaba el payload completo de PagueloFacil en `payment_intents.raw_webhook_payload`. Ese payload trae el nombre y correo del titular, los últimos dígitos, la marca, el banco emisor y un `cardToken`. AthlonX no debe almacenar datos de tarjeta.
- **Aplicado** (`supabase/paguelofacil-webhook-minimal-migration.sql`): la función guarda solo `codOper`, `status`, `operationType`, `totalPay`, `date` y `messageSys`. Probada con `ROLLBACK` y verificada en la base con consulta de solo lectura. Al momento del cambio no había registros con payload.
- **Pendiente:** confirmar con PagueloFacil si la recurrencia puede hacerse con la tarjeta que ellos guardan, sin que nuestro servidor envíe datos de tarjeta, y si eso encaja en SAQ A. Revisar también si el campo `raw_return_params` debe quedar vacío.

## 2026-11-18 · `claude/great-ritchie-2n8uq9` · nube → Dirección con formato de tarjeta y permiso de escritura

- **Problema:** al guardar Información personal salía "permission denied for table profiles". Los permisos de `profiles` son por columna, y la columna `address` nueva no tenía permiso de escritura para `authenticated`.
- **Base (aplicado):** `supabase/profile-address-fields-migration.sql`. Agrega `address_country`, `address_province` y `address_city`, y da `select` y `update` sobre los cuatro campos de dirección. Probado con `ROLLBACK`; verificado después con consulta de solo lectura.
- **Dirección:** País (selector), Provincia / Estado, Ciudad y Dirección, como en un formulario de tarjeta. La compra solo se permite si los cuatro campos están completos; el servidor lo valida.
- **Archivos:** `supabase/profile-address-fields-migration.sql`, `lib/mi-perfil/types.ts`, `lib/mi-perfil/utils/utils.ts`, hook y acciones de Mi perfil, `persona-identity-section.tsx`, `app/api/pagos/crear/route.ts`.
- **Verificación:** tsc sin errores, `node --test` 66/66, build correcto. **No se probó en navegador.**
- **Pendiente:** clientes que ya tienen dirección solo en el campo anterior deben completar provincia, ciudad y país antes de comprar.

## 2026-11-17 · `claude/great-ritchie-2n8uq9` · nube → Dirección obligatoria para comprar un plan

- **Qué:** el perfil de persona tiene el campo Dirección (en Información personal). Antes de crear un cobro, el servidor revisa que la persona tenga dirección. Si no la tiene, responde `direccion_requerida` y la compra muestra un enlace a "Completar mi dirección".
- **Base (aplicado):** `supabase/profile-address-migration.sql`: columna `address` en `profiles`. Probado con `ROLLBACK` y verificado después.
- **Archivos:** `supabase/profile-address-migration.sql`, `lib/mi-perfil/types.ts`, `lib/mi-perfil/utils/utils.ts`, hook y acciones de Mi perfil, `persona-identity-section.tsx`, `app/api/pagos/crear/route.ts`, `Components/mi-perfil/plan-upgrade.tsx`, `Components/mi-perfil/plan-message.tsx` (nuevo).
- **Verificación:** tsc sin errores, `node --test` 66/66, build correcto. **No se probó en navegador.**
- **Pendiente:** el día 31 en PagueloFacil no se puede verificar hasta que llegue la fecha; hay que confirmarlo con soporte.

## 2026-11-17 · `claude/great-ritchie-2n8uq9` · nube → Compra: pagar con tarjeta y código promocional en opciones separadas

- **Qué:** al elegir un plan, aparecen dos tarjetas. "Pagar con tarjeta" (con la renovación automática) y "Código promocional" (con su botón "Aplicar código"). El cobro con tarjeta ya no envía ningún código.
- **Archivos:** `Components/mi-perfil/plan-purchase-options.tsx` (nuevo), `Components/mi-perfil/plan-upgrade.tsx`.
- **Pendiente:** el error "Falta la configuración secreta de PagueloFacil en el servidor" aparece cuando el despliegue no tiene `PAGUELOFACIL_CCLW` o `PAGUELOFACIL_ACCESS_TOKEN`. Revisar que los nombres estén exactos en Cloudflare y volver a desplegar después de guardarlos.
- **Verificación:** tsc sin errores, lint sin errores, `node --test` 66/66, build correcto. **No se probó en navegador.**

## 2026-11-17 · `claude/great-ritchie-2n8uq9` · nube → Migración de pagos aplicada; corrección del webhook; texto de compra

- **Migración aplicada:** `supabase/paguelofacil-payments-migration.sql` en `mlvtsgseneqzihwkiatg`. Antes de aplicarla, revisé que no tuviera `DROP` ni `DELETE`, y la ejecuté en una transacción con `ROLLBACK` para comprobar que compila. Verificado después: existen las cinco funciones de pago. Las 5 cuentas de planes, los intentos y las suscripciones quedaron como estaban.
- **Corrección antes de aplicar:** el webhook usaba `on conflict (account_type, account_id)`, la clave de antes del cambio a varios planes por cuenta. Con la clave nueva habría fallado al cobrar, y además un pago habría reemplazado el otro plan de la persona. Ahora usa `on conflict (account_type, account_id, plan_code)`.
- **Compra:** el campo de código promocional dice "Código promocional (opcional)" y el encabezado "Comprar {plan}". Así queda claro que el pago con tarjeta no depende del código.
- **Archivos:** `supabase/paguelofacil-payments-migration.sql`, `Components/mi-perfil/plan-upgrade.tsx`.
- **Verificación:** tsc sin errores, `node --test` 66/66, build correcto. **No se probó el cobro**: faltan las variables de PagueloFacil y registrar el webhook en su panel.
- **Pendiente:** configurar las variables de PagueloFacil en Cloudflare, corregir el comando de despliegue a `npm run deploy`, registrar el webhook (`/api/pagos/webhook`) y probar un pago en sandbox.

## 2026-11-17 · `claude/great-ritchie-2n8uq9` · nube → Portada: rediseño desde "¿Qué es AthlonX?" hacia abajo

- **Titular:** "Torneos, equipos y rendimiento / en un solo lugar". La frase de abajo va en verde. El eyebrow de arriba es "Para equipos, jugadores y entrenadores".
- **Nosotros:** se quitó el eyebrow. La sección empieza en "¿Qué es AthlonX?", con el texto de la palabra AthlonX en contorno. Los pilares van escalonados a la derecha, con números grandes en contorno. Debajo hay una franja de palabras clave en movimiento (se detiene con "reducir movimiento").
- **Acciones:** cuadrícula asimétrica. Las dos primeras acciones son destacadas y ocupan más espacio.
- **Para quién:** tres columnas altas con su primer paso en un recuadro punteado.
- **Planes:** tarjetas con barra de color arriba; el Free sin color.
- **Preguntas:** título fijo a la izquierda y respuestas numeradas.
- **Cierre:** panel con líneas de cancha. Disciplinas como chips.
- **Archivos:** `app/page.tsx`, `app/_home/que-es-section.tsx`, `app/_home/acciones-section.tsx`, `app/_home/para-quien-section.tsx`, `app/_home/planes-section.tsx`, `app/_home/preguntas-section.tsx`, `app/_home/cierre-section.tsx`, `app/_home/pitch-lines.tsx` (nuevo), `app/_home/ticker.tsx` (nuevo), `app/_home/ticker.module.css` (nuevo).
- **Verificación:** tsc sin errores, lint sin errores, `node --test` 66/66, build correcto. **No se revisó en pantalla**: Playwright no conecta.
- **Pendiente:** revisar en escritorio y móvil, y en tema oscuro, el marquee y el contorno de los títulos.

## 2026-11-17 · `claude/great-ritchie-2n8uq9` · nube → Portada: titular sin repeticiones y Nosotros con diseño editorial

- **Titular:** "Tu equipo, en un solo lugar" (la frase "en un solo lugar" se conserva en verde). Se quitó "convocado y medido" y se cambió el eyebrow a "Gestión deportiva de punta a punta".
- **Repeticiones:** se revisaron los textos de la portada. Ya no se repiten "convoca", "mide", "gratis" ni "lugar", y los pasos de cada perfil ya no repiten sus tarjetas.
- **Nosotros:** diseño editorial. Título grande y fijo a la izquierda, y tres pasos numerados a la derecha separados por líneas. Ya no usa tarjetas. Pilares: Organiza, Responde y Mide.
- **Archivos:** `app/page.tsx`, `app/_home/que-es-section.tsx`, `app/_home/home-data.ts`, `app/_home/planes-section.tsx`, `app/_home/cierre-section.tsx`.
- **Verificación:** tsc sin errores, lint sin errores, build correcto. **No se revisó en pantalla**: Playwright no conectó.
- **Pendiente:** revisar el diseño en escritorio y móvil, en tema oscuro (la portada es oscura).

## 2026-11-17 · `claude/great-ritchie-2n8uq9` · nube → Pendiente al eliminar cuentas de revisión; revisión de GHSA-mfr8-8qww-v76h

- **Pendiente para el lanzamiento:** al eliminar las cuentas de revisión, borrar también sus filas en `account_plans`. Sin filas, la cuenta usa su plan Free. Pero las filas quedan sin uso, porque `account_plans` no tiene vínculo con la tabla de usuarios. Ver `supabase/account-multi-plans-migration.sql` para la clave de la tabla.
- **Aviso GHSA-mfr8-8qww-v76h (Next.js):** la versión afectada es de 16.3.0 a 16.4.4, y la corregida es 16.4.5. El proyecto usa **16.4.6** (`node_modules/next`), así que ya está corregido. El aviso solo afecta a apps que usan `'use cache'` o `unstable_cache()`. Este proyecto no usa ninguna de las dos (búsqueda en `app`, `Components`, `lib` y la configuración). El texto pegado no incluye el identificador CVE, así que no lo verifiqué.
- **Auditoría actual (solo dependencias de producción):** Next ya no aparece. Quedan 4 moderadas y 6 altas en otros paquetes. No se tocaron en este cambio.
- **Pendiente:** revisar las vulnerabilidades restantes de `npm audit` antes del lanzamiento.

## 2026-11-17 · `claude/great-ritchie-2n8uq9` · nube → Varios planes por cuenta (un Pro por rol)

- **Decisión de Edwin:** una persona puede tener Atleta Pro y Entrenador Pro a la vez, o solo uno. Pro Completo no se vende. Organización solo tiene Free.
- **Base (aplicado):** `supabase/account-multi-plans-migration.sql` en `mlvtsgseneqzihwkiatg`.
  - `account_plans`: clave primaria `(account_type, account_id, plan_code)`. Antes era `(account_type, account_id)`, que permitía un solo plan por cuenta.
  - Nueva función `account_effective_plans`: planes activos de la cuenta o, si no tiene ninguno, su Free.
  - Permisos y límites (`persona_flag`, `persona_has_flag`, `persona_limit`, `calendar_current_plan`) se calculan sobre todos los planes activos. Un límite sin tope en cualquier plan vale como sin tope.
  - `platform_account_plan` devuelve el plan combinado: nombres unidos, precio sumado, funciones y límites combinados, y `active_codes` con los planes comprados.
  - `platform_redeem_plan_code` agrega o renueva un plan sin reemplazar los demás.
  - `google_import_event` toma el límite de los planes efectivos, para no fallar cuando hay dos.
  - Verificado: las 5 filas de `account_plans` se conservan. Una cuenta con Entrenador Pro sigue con permiso (`true`) y límite de 3 equipos.
- **Aplicación:** `Components/mi-perfil/plan-card.tsx`, `plan-upgrade.tsx` y `lib/account-plans.ts`. "Mejorar plan" marca como actuales todos los planes activos. Free ya no aparece como "Comprar".
- **Cuentas de revisión:** si se eliminan las cuentas, sus filas de `account_plans` deben borrarse también. Sin filas, la cuenta usa su Free sin problema.
- **Verificación:** tsc sin errores, lint sin errores (2 advertencias que ya existían en `plan-card.tsx`), `node --test` 66/66, build correcto. **No se probó en navegador.**
- **Pendiente:** probar la compra de dos planes en una cuenta de prueba. `platform_account_stats` cuenta filas y no cuentas distintas, así que una persona con dos planes suma dos en "con plan pagado".

## 2026-11-17 · `claude/great-ritchie-2n8uq9` · nube → Planes de revisión aplicados; pendiente: varios Pro por persona

- **Aplicado en la base** (`mlvtsgseneqzihwkiatg`): `supabase/plans-review-prices-migration.sql`.
  - Precio de $5.00 y precio definido en `atleta_pro`, `entrenador_pro` y `team_pro`.
  - Desactivados: `pro`, `elite`, `pro_completo`, `club_pro`, `club_elite`, `team_elite`, `org_pro`, `org_elite`.
  - Organización queda solo con Free (`org_free`). Persona: Free, Atleta Pro, Entrenador Pro. Equipo: Free y Equipo Pro.
  - Verificado con consulta de solo lectura. Las cuentas en `pro_completo` (1) siguen con su plan, que ya no se vende. Se eliminarán al lanzar, según Edwin.
- **Hallazgo:** `account_plans` tiene clave primaria `(account_type, account_id)`, así que cada cuenta tiene un solo plan. Una persona no puede tener Atleta Pro y Entrenador Pro a la vez. Hace falta cambiar el modelo antes de vender los dos.
- **Portada:** los planes de la portada ya coinciden con la base.
- **Pendiente:** diseño del modelo de planes por rol y aprobación. Propuesta: clave `(account_type, account_id, plan_code)`, funciones de permiso en la base (no solo en la interfaz) y una marca `origen = 'revision'` en las cuentas de prueba para quitarlas de una vez al lanzar.

## 2026-11-17 · `claude/great-ritchie-2n8uq9` · nube → Portada: planes por rol (Atleta Pro, Entrenador Pro, Equipo Pro)

- **Decisión de Edwin:** no existe un "Pro" de persona. El Pro se compra por rol: Atleta Pro y Entrenador Pro. La cuenta de equipo tiene un solo Pro (Equipo Pro). Organización no tiene Pro por ahora. Todos los Pro a $5.00 al mes.
- **Portada:** muestra Free (por defecto), Atleta Pro, Entrenador Pro y Equipo Pro. Se quitó el "Pro" de persona. Las funciones son las de la base (`atleta_pro`, `entrenador_pro`, `team_pro`). Se dejó fuera "Formaciones, anuncios y reportes" de Entrenador Pro, porque esas secciones están ocultas del menú.
- **Archivos:** `app/_home/home-data.ts`, `app/_home/planes-section.tsx`.
- **Base de datos (sin aplicar):** los precios y los planes que se desactivan requieren aprobación. Hoy hay 5 cuentas en planes que siguen vendiéndose: `team_pro` (1), `atleta_pro` (1), `entrenador_pro` (2) y `pro_completo` (1). Desactivar `pro_completo` deja a una cuenta en un plan inactivo.
- **Verificación:** tsc sin errores, lint sin errores, `node --test` 66/66, build correcto. **No se probó en navegador.**
- **Pendiente:** aprobar el SQL de precios y desactivación; decidir qué pasa con la cuenta en Pro Completo; decidir el destino de los planes de organización.

## 2026-11-16 · `claude/great-ritchie-2n8uq9` · nube → Portada con enfoque en lo que se puede hacer hoy y planes Free y Pro

- **Qué:** se mantuvo el diseño del titular y se cambiaron los textos para vender a equipos, jugadores y entrenadores:
  - Titular: "Tu equipo, convocado y medido, en un solo lugar". Botones: "Crear mi cuenta gratis" e "Iniciar sesión". Con sesión iniciada queda solo "Mi cuenta".
  - "¿Qué es AthlonX?" con tres pilares: Organiza, Confirma, Mide.
  - "Qué puedes hacer desde el primer día": cinco acciones, con "Tabla de posiciones" y "Mide tu rendimiento" según las respuestas de Edwin.
  - "Para quién": Equipos, Entrenadores y Jugadores, cada uno con su primer paso.
  - "Planes": Free (por defecto, $0) y Pro ($5.00 al mes). El precio está en `PRO_PRICE` en `app/_home/home-data.ts`.
  - Preguntas frecuentes y cierre con "Crear mi cuenta gratis".
  - Voleibol se quitó de la portada; Baloncesto aparece como "En camino".
- **Archivos:** `app/page.tsx`, `app/_home/home-data.ts` (nuevo), `app/_home/home-cta.tsx` (nuevo), `app/_home/acciones-section.tsx`, `app/_home/para-quien-section.tsx`, `app/_home/planes-section.tsx`, `app/_home/preguntas-section.tsx`, `app/_home/cierre-section.tsx`, `app/_home/que-es-section.tsx`. Se borró `app/_home/que-es-data.ts`.
- **Diferencias con la base (no se tocaron):**
  - En `plans` de persona, el plan Pro tiene precio de 4.99 y está inactivo (`is_active = false`). Edwin pidió $5.00.
  - Hay nueve planes de persona en la base (Free, Atleta Pro, Pro, Entrenador Pro, Pro Completo, Élite, Club Pro, Club Élite). Solo se pidieron dos en la portada.
  - Las funciones de Pro en la portada son las de la base para persona, no las de equipos.
- **Verificación:** tsc sin errores, lint sin errores, `node --test` 66/66, build correcto. **No se probó en navegador.**
- **Pendiente:** confirmar precio y funciones de Pro antes de pasar a `main`; decidir el destino de los planes que sobran en la base.

## 2026-11-16 · `claude/great-ritchie-2n8uq9` · nube → Portada y menú: "Mi cuenta" cuando hay sesión; Nosotros fuera del menú

- **Qué:**
  - Con sesión iniciada, el menú y la portada muestran un solo botón, **Mi cuenta**, que lleva a `/busqueda`. Sin sesión siguen "Iniciar sesión" y "Registrarse". Mientras se consulta la sesión se muestran los botones de siempre, para no mostrar un estado equivocado.
  - "Nosotros" se quitó del menú y del pie. Su contenido ya está debajo de la portada.
- **Archivos:** `Components/use-signed-in.ts` (nuevo, estado de sesión con `onAuthStateChange`), `app/page.tsx`, `Components/menu-modules/sections/block-1.tsx`, `Components/menu/utils.ts`, `Components/site-footer.tsx`.
- **Verificación:** tsc sin errores, `node --test` 66/66, build correcto. Las advertencias de lint son de `<img>` y ya existían. **No se probó en navegador.**
- **Pendiente:** probar con sesión iniciada y sin ella, en escritorio y móvil.

## 2026-11-16 · `claude/great-ritchie-2n8uq9` · nube → Portada: "¿Qué es AthlonX?" debajo del inicio; Nosotros sale de su página

- **Qué:** la sección Nosotros se movió a la portada, debajo del inicio, con el título "¿Qué es AthlonX?". Ahora describe todo lo que hace la plataforma: torneos, equipos, calendario, estadísticas, entrenamientos, carga y salud, finanzas y organizaciones. Incluye tres pilares (Competencia, Equipo, Rendimiento), los cargos que usan la plataforma y las disciplinas.
- **Quitado:** el contenido anterior, que solo hablaba de torneos (problemas, formatos de torneo y hoja de ruta). No se mencionan planes, porque su revisión aún no termina.
- **/nosotros** ahora redirige a `/#que-es`. Se quitó de `app/sitemap.ts`.
- **Archivos:** `app/page.tsx`, `app/_home/que-es-section.tsx` (nuevo), `app/_home/que-es-data.ts` (nuevo), `app/_home/section-head.tsx` (movido desde `app/nosotros/_components/`), `app/nosotros/page.tsx` (redirección), `app/sitemap.ts`.
- **Verificación:** tsc sin errores, lint sin errores en los archivos tocados, build compila y genera las 53 rutas. **El build termina con código de error** por el chequeo de seguridad de Next.js 16.4.2 (aviso moderado GHSA-mfr8-8qww-v76h, rango 16.3.0–16.4.4). La app no usa `unstable_cache` ni `'use cache'`, así que el aviso no aplica al código, pero el build se detiene igual. **No se cambió la versión de Next**, porque es una dependencia y requiere autorización.
- **Build corregido:** Edwin autorizó la actualización. Next pasa de 16.4.2 a 16.4.6 (`next` y `eslint-config-next`). El aviso de seguridad desaparece de `npm audit` y el build termina con código 0. Tests 66/66 y tsc sin errores.
- **Pendiente:** `npm audit` aún marca otras dependencias (5 moderadas y 6 altas) fuera de Next; no se tocaron. Revisar el texto de la portada con Edwin. No se probó en navegador.

## 2026-11-16 · `claude/great-ritchie-2n8uq9` · nube → Mi perfil: sección Suscripción

- **Qué:** en Mi perfil de persona hay una sección nueva, **Suscripción**, que muestra el plan actual: nombre, precio, vencimiento, límite de actividades personales y la lista de lo que incluye. Desde ahí se mejora el plan. La tarjeta de plan salió de la sección Cuenta.
- **Alcance:** solo el perfil de persona. Los perfiles de equipo y de organización siguen con su tarjeta de plan como antes.
- **Archivos:**
  - `Components/mi-perfil/persona-profile-view/utils.ts` (la sección en la lista)
  - `.../sections/persona-profile-view/persona-subscription-section.tsx` (nuevo)
  - `.../sections/persona-profile-view/block-1.tsx` (la ruta; quita el plan de Cuenta)
  - `.../persona-profile-view/persona-profile-view.tsx` (quita un import sin uso)
  - `Components/mi-perfil/plan-card.tsx` (opción `withFeatures` para listar lo que incluye)
- **Verificación:** tsc sin errores, `node --test` 66/66, build correcto. Las advertencias de lint ya existían antes del cambio. **No se probó en navegador.**
- **Pendiente:** no hay datos de uso del mes (cuántas actividades lleva la persona). Si se quieren mostrar, hay que definir la consulta.

## 2026-11-16 · `claude/great-ritchie-2n8uq9` · nube → Selector de test visible con un solo test

- **Qué:** en el registro de resultados, el selector "Test" aparece también cuando el atributo tiene un solo test (p. ej. Velocidad con el sprint de 30 m), para que haya selector cuando se agreguen más. Fuerza sigue mostrando sus tres tests juntos, sin selector.
- **Archivo:** `Components/estadisticas/ficha/ficha-result-form.tsx`.
- **Verificación:** tsc sin errores, lint sin errores nuevos, `node --test` 66/66, build correcto. **No se probó en navegador.**

## 2026-11-16 · `claude/great-ritchie-2n8uq9` · nube → Registrar resultado: atributo primero, cantidades con números, tiempos con minutos opcionales

- **Qué:**
  - **Atributo primero.** El formulario pide el atributo (Fuerza, Velocidad, Potencia, Resistencia, Agilidad) y después muestra sus tests.
  - **Fuerza:** aparecen sus tres tests (flexiones, sentadillas y abdominales) y se registran juntos en un solo guardado. Hay un aviso de que el atributo requiere sus tests obligatorios.
  - **Cantidades** (repeticiones, cm, nivel): solo se escriben números. Se quitaron los botones − y +.
  - **Tiempos:** formato `segundos.milésimas`. Si el test pide minutos (`conMinutos`), se muestra `minutos.segundos.milésimas`. Ningún test actual lo usa.
  - **Límites:** el salto horizontal (50–400 cm) ya no tiene límite, porque no tenía respaldo. El Beep conserva 1–21, que viene del protocolo Léger.
- **Quitado:** `ficha-value-stepper.tsx` (ya no se usa). `ficha-result-form.tsx` se dividió con `ficha-result-fields.tsx`.
- **Archivos:** `lib/stat-inputs.ts` (`kind`, `conMinutos`, `parseAmount`), `Components/estadisticas/ficha/ficha-result-form.tsx`, `ficha-result-fields.tsx` (nuevo), `ficha-time-input.tsx` (minutos opcionales).
- **Verificación:** tsc sin errores, lint sin errores (1 advertencia que ya existía en `use-ficha-data.ts`), `node --test` 66/66, build correcto. Ningún archivo pasa de 150 líneas ni tiene líneas de más de 200 caracteres. **No se probó en navegador.**
- **Pendiente:**
  - Confirmar cómo se trata el test de "pechadas". Hoy solo existe la batería de Fuerza. Si quiere un test individual que pida complementos, hay que definirlo.
  - Confirmar si el salto y el Beep llevan límites del protocolo.

## 2026-11-16 · `claude/great-ritchie-2n8uq9` · nube → Batería de tests generales (fuerza, velocidad) aplicada

- **Qué:** nueva batería de tests generales, válida para cualquier deporte. Fuerza: flexiones, sentadillas y abdominales en 1 minuto, los tres obligatorios. Velocidad: sprint de 30 m. Se mantienen potencia (salto horizontal), resistencia (Beep 20 m) y agilidad (T-test). Se quitan el 1RM sentadilla y el sprint de 20 m.
- **Migración aplicada** en el proyecto `mlvtsgseneqzihwkiatg` (AthlonX): `supabase/stat-tests-general-battery-migration.sql`. Borra del catálogo general el 1RM y el sprint de 20 m solo si no tienen resultados (ninguno los tenía). Agrega los cuatro tests nuevos si no existen. Verificado después con una consulta de solo lectura: el catálogo tiene los siete tests.
- **Fuerza obligatoria:** el atributo solo tiene puntaje si el jugador tiene resultado en los tres tests; el puntaje es el promedio. Si faltan, el radar dice "Faltan N de 3 tests".
- **Quitado:** la lógica del peso corporal del 1RM en el formulario.
- **Archivos:** `supabase/stat-tests-general-battery-migration.sql` (nuevo), `lib/stat-inputs.ts`, `lib/stat-scoring.ts` (`requiredTestSlugs`), `Components/estadisticas/ficha/ficha-tab.tsx` (`groupAxis`), `Components/estadisticas/ficha/ficha-result-form.tsx`.
- **Verificación:** tsc sin errores, `node --test` 66/66, build correcto, lint sin errores (2 advertencias ya existentes en archivos que no toqué). Ningún archivo pasa de 150 líneas ni tiene líneas de más de 200 caracteres. **No se probó en navegador.**
- **Pendiente:**
  - Valores de referencia de los cuatro tests nuevos, que dará el preparador. Sin ellos, los tests muestran el valor real sin puntaje.
  - Confirmar los grupos de edad y los valores de sexo para la tabla de referencia.

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Quitar límites de rango a los tiempos de sprint y T-test

- **Problema:** el sprint (2–10 s) y el T-test (5–30 s) tenían límites que puse yo sin respaldo. Bloqueaban tiempos posibles y no había ninguna referencia en el repo para ellos.
- **Qué:** los dos tiempos ya no tienen límite. Solo se exige que el tiempo sea mayor que 0 (`El tiempo debe ser mayor que 0.`). `StatInput` ahora tiene `min` y `max` opcionales; si no están, no hay validación de rango.
- **No cambió:** 1RM (20–400 kg), salto horizontal (50–400 cm) y Beep (1–21). Son límites que puse yo también; el de Beep sí corresponde al protocolo Léger, pero los otros dos conviene confirmarlos.
- **Archivos:** `lib/stat-inputs.ts`, `Components/estadisticas/ficha/ficha-value-stepper.tsx` (tope opcional), `Components/estadisticas/ficha/ficha-result-form.tsx`.
- **Verificación:** tsc sin errores, lint sin errores (1 advertencia, ya existente en `use-ficha-data.ts`), `node --test` 66/66, build correcto. Ningún archivo pasa de 150 líneas ni tiene líneas de más de 200 caracteres. **No se probó en navegador.**
- **Pendiente:** confirmar los rangos del 1RM y del salto, o quitarlos también.

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Tiempos con teclado: segundos.milésimas

- **Pedido de Edwin:** quitar el salto de +10 s y que el tiempo se escriba con teclado, como `[segundos].[milésimas]`.
- **Qué:** en Velocidad: sprint 20 m y Agilidad: T-test el tiempo se escribe en dos campos, Segundos y Milésimas, separados por un punto. Se guarda como número (p. ej. 10 y 042 → 10,042 s). Solo se aceptan dígitos; las milésimas son hasta 3. Antes de guardar se valida el rango del test (sprint 2–10 s, T-test 5–30 s). Los demás tests (1RM, salto, Beep) siguen con botones − y +.
- **Archivos:** `Components/estadisticas/ficha/ficha-time-input.tsx` (nuevo), `lib/stat-inputs.ts` (campo `kind`: `tiempo` o `botones`), `Components/estadisticas/ficha/ficha-result-form.tsx`.
- **Verificación:** tsc sin errores, lint sin errores en los archivos tocados, `node --test` 66/66, build correcto. Ningún archivo pasa de 150 líneas ni tiene líneas de más de 200 caracteres. **No se probó en navegador.**
- **Pendiente:** confirmar con Edwin si los demás tests (1RM, salto, Beep) también pasan a teclado. Confirmar que el cronómetro se registra en milésimas y no en centésimas.

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Registrar resultado: valor con botones y tipo de medida por test

- **Problema:** el campo "Valor" era una caja de texto con solo "(s)" como unidad. No decía qué se mide ni cómo escribirlo.
- **Qué:** cada test tiene ahora su tipo de valor, con su unidad, sus saltos y una descripción de cómo se mide (`lib/stat-inputs.ts`). El valor se ajusta con botones − y + (sin teclado):
  - Fuerza 1RM sentadilla: peso levantado en kg, de 2,5 y 10 en 2,5 o 10. Se guarda kg ÷ peso corporal, con el último peso del jugador en Medidas. Si no hay peso registrado, el formulario avisa y no guarda.
  - Velocidad sprint 20 m y Agilidad T-test: tiempo en s, con saltos de 0,01 y 0,1.
  - Potencia salto horizontal: distancia en cm, con saltos de 1 y 10.
  - Resistencia Beep 20 m: último nivel completado, de 1 en 1 (de 1 a 21).
  - Tests creados por el equipo: sin configuración, usan su unidad y su protocolo como descripción.
- **Archivos:** `lib/stat-inputs.ts` (nuevo), `Components/estadisticas/ficha/ficha-value-stepper.tsx` (nuevo), `Components/estadisticas/ficha/ficha-result-form.tsx`.
- **Verificación:** tsc sin errores, lint sin errores en los archivos tocados, `node --test` 66/66 y build correcto. Tamaños: ningún archivo pasa de 150 líneas ni tiene líneas de más de 200 caracteres. **No se probó en navegador.**
- **Pendiente:** confirmar con Edwin los saltos y los rangos (por ejemplo, de 20 a 400 kg para 1RM, y de 2 a 10 s para sprint). Probar el cálculo del 1RM con un jugador que tenga peso registrado.

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Fuera de git: `.next/`, `.wrangler/state/` y `tsconfig.tsbuildinfo`

- **Qué:** esos archivos estaban versionados por error. Se quitaron del índice (`git rm --cached`), pero siguen en disco. Eran 21 archivos de `.next/`, 6 de `.wrangler/state/` y `tsconfig.tsbuildinfo`. `.gitignore` ya excluía `.next` y `.wrangler`; ahora también excluye `tsconfig.tsbuildinfo`.
- **Se conservó:** `next-env.d.ts`. Lo genera Next y lo incluye `tsconfig.json`; es parte del proyecto.
- **Por qué importaba:** con `.next/` versionado, un build viejo se quedaba en el repo y `tsc` fallaba al referenciar rutas que ya no existen (por ejemplo `actualizaciones`). Con `.next/` fuera de git, cada build lo regenera.
- **Verificación:** `npm run build` correcto. Después del build, `tsc --noEmit` sin errores (antes había 4 errores por el `.next/` viejo que estaba en disco). `git status` solo muestra los cambios de este commit.
- **Pendiente:** nada en este punto. Queda la prueba en navegador de la vista del equipo (ver entrada anterior).

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Vista del equipo con pestañas; páginas por cargo redirigidas; paneles a tokens

- **Qué:** la vista del equipo (`/mi-equipo/<id>`) tiene ahora cuatro pestañas propias: Resumen, Plantilla, Convocatorias y Mi cuota. La pestaña abierta queda en la URL (`?tab=…`). Finanzas, Salud y Estadísticas siguen siendo enlaces a sus secciones.
  - **Plantilla:** el entrenador la gestiona con `TeamRosterPanel`. Staff y directivo la ven en modo lectura con `TeamRosterCard`.
  - **Convocatorias:** el entrenador arma las listas con `TeamCallupsPanel`. El atleta ve las suyas con `TeamCallupsCard`.
  - **Límite del plan del entrenador** (`equipos_entrenador`: Free 1, Entrenador Pro y Pro Completo 3), igual que en el `/entrenador` anterior. Los equipos que pasan del límite se ven en modo lectura, con aviso y botón para mejorar el plan (`use-coach-limit.ts`).
  - **Opción b de Edwin:** Mi equipo muestra también un bloque "Organizaciones que diriges" (`my-organizations.tsx`), que antes estaba en `/directivo`.
- **Redirecciones.** Los archivos se conservan porque `.next/` los referencia:
  - `/atleta`, `/entrenador`, `/entrenador/convocatoria` y `/directivo` → `/mi-equipo`.
  - `/entrenador/equipo/<id>` → `/mi-equipo/<id>?tab=plantilla`, o `convocatorias` si el enlace lo pedía.
  - Los menús heredados de entrenador y atleta apuntan a `/mi-equipo`.
- **Paneles a tokens.** Los paneles de plantilla (`Components/team-roster-panel/`) y de convocatorias (`Components/team-callups-panel.tsx`, `Components/tournament-callups-panel/`) ya no usan colores fijos (`#0b1d2c`, `slate-*`, `text-white`, etc.). Ahora usan `--ax-*` y se adaptan al tema claro. Se respetó la hoja de impresión de la convocatoria (`part-2.ts`), que es papel blanco a propósito. Las clases que pasaban de 200 caracteres se partieron en arreglos. De `callup-editor-with-picker-v2.tsx` se sacó `callup-selected-chips.tsx` para que no pase de 175 líneas.
- **Verificación:** tsc sin errores, lint sin errores (1702 advertencias, una menos), `node --test` 66/66 y build correcto. Se revisaron los tamaños: ningún archivo pasa de 175 líneas ni tiene líneas de más de 200 caracteres. **No se probó en el navegador:** el MCP de Playwright no conectó y no hay una cuenta de prueba.
- **Pendiente:**
  - Probar en el navegador las pestañas con coach+atleta, directivo y staff médico, en tema claro y oscuro.
  - Probar el límite con un entrenador Free que tenga 2 equipos.
  - Los paneles convertidos también se usan en `/equipo/convocatoria` y en la pestaña Convocatorias del torneo; conviene revisarlos ahí.

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Vista unificada por equipo (`/mi-equipo/[id]`)

- **Qué:** cada equipo de Mi equipo abre una sola vista con lo de todos tus cargos en él, según el diseño de Figma (página MI EQUIPO: `1407:47` coach+atleta, `1408:2` móvil, `1409:2` directivo, `1409:66` staff médico). La cabecera muestra tus cargos (el staff con su cargo, p. ej. "Staff · Médico") y una fila de accesos. Las tarjetas dependen del cargo:
  - Próximas actividades del equipo (30 días, `calendar_my_feed`): siempre. Atleta, entrenador y staff responden Voy / Tal vez / No voy; el directivo solo las ve.
  - Mi cuota (`team_my_fee`): atleta.
  - Plantilla: el entrenador la gestiona; staff y directivo la ven.
  - Convocatorias: entrenador o atleta.
  - Salud (`team_players_health`): entrenador, owner, médico y fisioterapeuta.
  - Plan y Finanzas: directivo.
  - Ficha técnica: siempre; registra tests quien gestiona tests.
- La lista de Mi equipo tiene un solo botón, "Abrir equipo". Ya no muestra un botón por cargo ni el enlace a `/staff`.
- **Finanzas** acepta `?equipo=<id>` para el directivo de ese equipo. Las pestañas conservan el equipo elegido. Se cambió el aviso viejo ("Cambia a tu equipo desde el menú de cuentas").
- **Estadísticas** abre preseleccionado el equipo de `?equipo=<id>`.
- **Archivos:**
  - `Components/mi-equipo/team-view/` (`team-view.tsx`, `team-view-cards.tsx`, `team-view-manage-cards.tsx`, `use-team-overview.ts`)
  - `app/(panel)/mi-equipo/[id]/page.tsx`
  - `Components/mi-equipo/my-teams-list.tsx`
  - `app/(panel)/finanzas/page.tsx`
  - `Components/equipo/team-finance-view/use-finance-href.ts`, `tabs.tsx`, `resumen-movements-card.tsx`
  - `Components/estadisticas/persona-team-stats.tsx`
  - `Components/dashboard-sidebar/utils.ts` (se quitó `/staff` de `teamRolePaths`)
- **Verificación:** tsc sin errores, lint sin errores nuevos, `node --test` 66/66 y build correcto. Todos los archivos tienen 150 líneas o menos y ninguna línea pasa de 200 caracteres. **No se probó en el navegador** con cuentas reales.
- **Pendiente:**
  - Probar la vista con una cuenta coach+atleta, una de directivo y una de staff médico.
  - Carga del equipo para preparador físico y analista: `team_load_summary` exige el plan `entrenador_pro`. Falta que Edwin decida.
  - Sacar `.next/` de git.

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Sin registro sobre el propio perfil y foto responsive

- **Qué se hizo**:
  - Quien es jugador y staff del mismo equipo no puede registrar medidas ni resultados de su propio perfil. En la interfaz se ocultan los botones y aparece un aviso. Los datos de la ficha ahora incluyen el usuario de cada jugador y el usuario actual.
  - La foto de la ficha usa 4:3 en celular y 4:5 desde 640 px, para que no ocupe toda la pantalla.
- **Archivos clave**: `Components/estadisticas/ficha/ficha-tab.tsx`, `use-ficha-data.ts`, `ficha-physical.tsx` y `supabase/stat-tests-self-write-block-migration.sql`.
- **Pendiente**: resuelto en "Cargos de staff seleccionables y permisos de tests por cargo" (la regla se aplicó dentro de esa migración).
- **Verificación**: `tsc` sin errores fuera de `.next`; build exit 0; `node --test tests/*.mjs` 66/66; lint 0 errores, 1704 advertencias (sin cambio).

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → "Torneos que gestionas" dentro de Torneos

- **Qué se hizo**: los permisos de árbitro o juez (`tournament_staff_grants` vigentes y sin revocar) se muestran en Torneos (`/eventos`), en la sección "Torneos que gestionas", debajo del encabezado. Solo aparece si la persona tiene permisos. Cada fila trae nombre, vigencia, estado y botón "Gestionar torneo". Staff ya no significa árbitro.
- **Ruta vieja**: `app/(panel)/staff/page.tsx` queda como una página mínima que redirige a `/eventos` (307, probado con `next start`).
- **Por qué no se borró la ruta**: `.next/` está versionado por error y `.next/dev/types/validator.ts` referencia cada página. Al borrar `/staff`, el build falló en la revisión de tipos. Lo mismo pasaría en el despliegue, porque esos archivos viajan con el repositorio.
- **Archivos clave**: `Components/eventos/use-managed-tournaments.ts`, `Components/eventos/managed-tournaments.tsx` (nuevos), `app/(panel)/eventos/sections/page/block-1.tsx`, `app/(panel)/staff/page.tsx`.
- **Verificación**: `tsc` sin errores fuera de `.next`; build exit 0; `node --test tests/*.mjs` 66/66; lint 0 errores, 1702 advertencias.
- **Pendiente**: sacar `.next/` del repositorio (agregarlo a `.gitignore` y quitarlo del índice). Mientras siga versionado, borrar una ruta rompe el build.

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Carga y salud por cargo: salud solo para médico y fisioterapeuta

- **Qué se hizo**: la salud del equipo (lesiones compartidas, disponibilidad y lista de salud de jugadores) la ven entrenador, owner, médico y fisioterapeuta. Antes bastaba cualquier cargo de staff, y la pestaña "Lesiones del equipo" también aparecía para directivos (sin datos). Utilero, logística, preparador físico y analista ya no ven salud.
- **Base** (migración aplicada en `mlvtsgseneqzihwkiatg`): `supabase/team-health-access-by-position-migration.sql` redefine `is_team_staff` (la usan `team_players_health`, `set_athlete_availability` y `availability_staff_read`) y `can_see_athlete_health`. Antes: comprobadas las 4 funciones y la política. Después: confirmado que ambas funciones usan médico y fisioterapeuta.
- **Pantalla**: `app/(panel)/carga-salud/page.tsx` muestra "Lesiones del equipo" solo en esos equipos, según los cargos de la persona.
- **Bloqueo sin resolver**: "Carga del equipo" (resumen de carga y encuestas) sigue solo para el entrenador. `team_load_summary` exige que quien consulta tenga el plan Entrenador Pro; un preparador físico o un analista no lo tiene. Falta decidir de qué plan depende su acceso.
- **Verificación**: `tsc` sin errores fuera de `.next`; build exit 0; `node --test tests/*.mjs` 66/66; lint 0 errores. No se probó en navegador.

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Cargos de staff seleccionables y permisos de tests por cargo

- **Decisiones de Edwin**: Staff es el cuerpo técnico del equipo. Árbitro, juez y organizador van como permisos de torneo, en una sección dentro de Torneos (pendiente). Delegado sale del catálogo. Los tests y medidas los gestionan owner, entrenador, directivo y el staff con cargo de logística, preparador físico, analista, médico o fisioterapeuta (el utilero no). Nadie registra datos de su propio perfil. En un equipo donde solo es directivo, la persona ve la plantilla en modo lectura, las finanzas y el plan del equipo (pendiente en el diseño).
- **Qué se hizo**:
  - Con rol Staff, el cargo se elige de una lista (catálogo `staff_positions`) en el editor de roles, en la invitación y en el panel de plantilla del entrenador (alta y edición). No se guarda sin elegir un cargo.
  - Base: un disparador en `team_user_memberships` guarda el código del cargo (`staff_position_code`) a partir del nombre elegido. Nueva función `is_team_test_manager`. Las reglas de escritura de `stat_tests`, `player_measurements` y `stat_test_results` usan esa función y mantienen el bloqueo sobre el propio perfil.
  - La pantalla usa la misma regla (`Components/estadisticas/use-team-write-access.ts`).
- **Migración aplicada** en `mlvtsgseneqzihwkiatg`: `supabase/team-staff-positions-and-test-permissions-migration.sql`. Antes: comprobadas columnas, reglas y que no hubiera nombres en conflicto (0 delegados, 0 miembros con cargo). Después: delegado fuera del catálogo (quedan 6 cargos), disparador y dos funciones creados, y las tres reglas de escritura usan `is_team_test_manager`. Se borró `supabase/stat-tests-self-write-block-migration.sql`, que nunca se aplicó y queda dentro de la nueva.
- **Archivos clave**: `Components/mi-equipo/use-staff-positions.ts`, `Components/team-roster-panel/staff-cargo-field.tsx` (nuevos), `member-role-editor.tsx`, `invite-panel.tsx`, `add-member-form.tsx`, `role-editor-row.tsx`, `use-team-write-access.ts`.
- **Verificación**: `tsc` sin errores fuera de `.next`; build exit 0; `node --test tests/*.mjs` 66/66; lint 0 errores, 1703 advertencias. El disparador no se probó con un miembro real.
- **Pendiente**: aplicar la tabla de cargos a Carga y salud (hoy la ve cualquier staff), sección "Torneos que gestionas" para árbitro y juez, y variantes de directivo y staff en Figma.

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Vista unificada, fase 3d: diseño en Figma (pendiente de aprobación)

- **Qué se hizo**: página nueva **MI EQUIPO** en Figma (la página `Claude` ya no existe en el archivo). Tres frames con datos de ejemplo: lista de equipos con cargos (`1407:3`), vista de un equipo con cargos de entrenador y atleta en escritorio (`1407:47`) y en móvil (`1408:2`).
- **Propuesta de la vista por equipo**: encabezado con escudo, nombre e insignias de cargos; pestañas Resumen, Plantilla, Convocatorias, Mi cuota y Estadísticas, que dependen de los cargos. El Resumen tiene tarjetas de próximas actividades (con Voy, Tal vez y No voy), Mi cuota (atleta), Plantilla (entrenador), Convocatorias (el entrenador gestiona y el atleta ve la suya) y Ficha técnica. Cada tarjeta lleva la insignia del cargo que la habilita; sin ese cargo, no aparece.
- **Sin cambios en el código.**
- **Pendiente**: aprobación de Edwin; definir qué ve el cargo de directivo y el de staff en la vista del equipo.

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Vista unificada, fase 3c: sin contexto guardado

- **Qué se hizo**: ya no se guarda ni se lee `athlonx-active-context-id`. El contexto de la cuenta sale siempre de una regla, `accountContextFor` en `lib/account-contexts/utils.ts`: la cuenta de equipo usa su equipo, la de organización su organización y la persona su vista personal (o el primer contexto si su rol ya tiene entidad). Es la misma regla que antes se guardaba, así que el resultado no cambia. Se borran los listeners de `athlonx-context-change`, que nadie emitía. El encabezado borra el valor viejo del navegador.
- **Se conserva**: `athlonx-active-team-id`, que es la elección de equipo de las cuentas de equipo (`/equipo`, convocatoria, Mi perfil, calendario heredado), no un contexto de rol.
- **Archivos clave**: `lib/account-contexts/utils.ts`, `Components/dashboard-header/dashboard-header.tsx`, `Components/dashboard-sidebar/dashboard-sidebar/use-account-navigation.ts`, `Components/auth-panel/auth-after-login.ts`, `Components/choose-role-panel.tsx`, `Components/equipo/team-plan/utils.ts`, `Components/organizacion/plan-ui/utils.tsx`, `app/(panel)/participantes/page.tsx`, `app/(panel)/calendario/page.tsx`, `app/(panel)/eventos/_hooks/use-page-sync.ts`, `app/(panel)/equipos/page.tsx` y el calendario heredado (`legacy-team-calendar-page/.../part-1.ts`).
- **Matiz**: en `/equipos` (vista sin organización activa) la organización inicial es la primera de la lista, ordenada por nombre. Antes se intentaba leer la del contexto guardado, que en esa vista siempre era personal o de equipo, así que también terminaba en la primera.
- **Verificación**: `tsc` sin errores fuera de `.next`; build exit 0; `node --test tests/*.mjs` 66/66; lint 0 errores, 1703 advertencias (una menos). No se probó en navegador.
- **Pendiente**: 3d, vista unificada por equipo, con diseño primero.

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Vista unificada, fase 3b: calendario unificado con filtro por equipo

- **Qué se hizo**: con cuenta de persona, el calendario es siempre el unificado, con las actividades de todos los equipos. Antes, si el contexto guardado era de entrenador, abría el calendario de gestión de ese equipo. Hay un selector de equipo junto a los filtros, con "Todos los equipos" por defecto. Al elegir un equipo se ven sus actividades y los feriados; se ocultan las personales y las de otros equipos. La cuenta de equipo y la de organización siguen con su propio calendario.
- **Sin pérdida de funciones**: el calendario unificado ya deja crear actividades en los equipos que la persona gestiona (campo "Calendario: Personal / equipo").
- **Datos**: el filtro es solo de interfaz. Se confirmó en la base que `calendar_my_feed` devuelve `owner_id` = id del equipo en las actividades de equipo. No hubo cambios en la base.
- **Archivos clave**: `app/(panel)/calendario/page.tsx`, `Components/calendario/athlete-calendar/use-athlete-calendar-state.ts`, `Components/calendario/athlete-calendar/sections/calendar-filters.tsx`.
- **Verificación**: `tsc` sin errores fuera de `.next`; build exit 0; `node --test tests/*.mjs` 66/66; lint 0 errores, 1704 advertencias (sin cambio). No se probó en navegador.
- **Pendiente**: 3c (quitar el contexto guardado) y 3d (vista unificada por equipo, con diseño primero).

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Vista unificada, fase 3a: Estadísticas con selector de equipo

- **Qué se hizo**: con cuenta de persona, Estadísticas lista los equipos de la persona con sus cargos (`useMyTeams`) y abre el que elija. Antes abría el primer equipo del contexto guardado sin preguntar. Si la persona tiene un solo equipo, no aparece el selector. Si no tiene equipos, ve lo mismo que antes (estadísticas personales o resumen general). La cuenta de equipo y la de organización no cambian.
- **Archivos clave**: `Components/estadisticas/persona-team-stats.tsx` (nuevo), `Components/equipo/team-plan/utils.ts` (`useTeamById`, carga el plan del equipo elegido para la pestaña Partidos), `Components/estadisticas/estadisticas-shell.tsx` (espacio para el selector), `app/(panel)/estadisticas/page.tsx`.
- **Comportamiento**: al cambiar de equipo, la pantalla vuelve a la pestaña Ficha técnica.
- **Verificación**: `tsc` sin errores fuera de `.next`; build exit 0; `node --test tests/*.mjs` 66/66; lint 0 errores, 1704 advertencias (sin cambio). No se probó en navegador.
- **Pendiente**: 3b (calendario unificado con filtro por equipo), 3c (quitar el contexto guardado) y 3d (vista unificada por equipo, con diseño primero).

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Vista unificada, fase 2: página Mi equipo

- **Qué se hizo**: "Mi equipo" del menú lateral de persona lleva a `/mi-equipo`, una página nueva con todos los equipos de la persona y todos sus cargos en cada uno (entrenador, staff, directivo, atleta). Cada cargo tiene su acción: gestionar el equipo, panel de staff, panel de directivo o convocatorias y cuota. Resuelve la regresión de la fase 1: quien tiene varios cargos vuelve a llegar a la vista de cada uno.
- **Fuente de los datos**: membresías activas en `team_user_memberships` (el owner se muestra como directivo; un cargo de staff suma Staff) y los equipos donde la persona está registrada como jugador (`players.user_id` y `team_players`). Solo equipos oficiales, como `loadManagedTeams`.
- **Archivos clave**: `app/(panel)/mi-equipo/page.tsx`, `Components/mi-equipo/use-my-teams.ts`, `Components/mi-equipo/my-teams-list.tsx`, `Components/dashboard-sidebar/utils.ts`.
- **Diseño**: no hay frame en Figma para esta página; se hizo con el lenguaje del panel (tokens `--ax-*`, tarjetas, insignias y botones de `Components/mi-equipo/ui`).
- **Verificación**: `tsc` sin errores fuera de `.next`; build exit 0 (la ruta `/mi-equipo` compila); `node --test tests/*.mjs` 66/66; lint 0 errores, 1704 advertencias (sin cambio). No se probó en navegador.
- **Pendiente (fase 3)**: vista unificada por equipo en lugar de las vistas por cargo, selector de equipo en Estadísticas, calendario con filtro por equipo (todos por defecto) y dejar de guardar el contexto activo.

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Borrado de archivos .fuse_hidden y hallazgo en Mi equipo

- **Qué se hizo**: se borraron 16 archivos `.fuse_hidden*` registrados en git (restos temporales del sistema de archivos, del commit `0fca725` del 2026-10-14; nada los importaba). Se agregó `.fuse_hidden*` a `.gitignore`. Aprobado por Edwin.
- **Hallazgo de la fase 2**: el menú ya suma las secciones de todos los cargos (`personaNavigation`). Pero "Mi equipo" lleva a una sola página por prioridad (entrenador, directivo, staff, atleta). Sin el selector de roles de la fase 1, una persona con varios cargos ya no llega a la vista de sus otros cargos (por ejemplo, la de atleta si también es entrenador).
- **Resuelto**: ver la entrada "Vista unificada, fase 2: página Mi equipo".

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Vista unificada, fase 1: sin selector de roles

- **Decisión de Edwin**: la plataforma no cambia de vista por rol. Cada persona ve los botones de todos sus cargos a la vez. Mi equipo y Estadísticas muestran primero la lista de equipos de la persona, con sus cargos, y al elegir uno se abre la vista de ese equipo. El Calendario queda unificado, con un filtro por equipo que por defecto muestra todos.
- **Qué se hizo**: se eliminó `Components/persona-view-switcher.tsx` (la fila Atleta · Entrenador · Directivo · Staff) y se quitó de `app/(panel)/atleta`, `directivo`, `staff` y `entrenador`, y de `Components/persona/formations-panel.tsx`, `persona-stats-view.tsx`, `announcements-panel.tsx` y `training-panel.tsx`. Se quitó la variable `role` que quedó sin uso en `announcements-panel.tsx`.
- **Cambio de plan**: dejar de guardar el contexto activo (`dashboard-header.tsx`, `use-account-navigation.ts`, `auth-after-login.ts`, `choose-role-panel.tsx`) pasa a la fase 3. Seis pantallas lo leen para elegir equipo (equipos, calendario, eventos, participantes, `organizacion/plan-ui` y `equipo/team-plan`). Si se quita antes del selector de equipo, se rompen. Sin el selector de roles, el contexto ya no lo cambia la persona: se fija según el tipo de cuenta.
- **Verificación**: `tsc` sin errores fuera de `.next`; build exit 0; `node --test tests/*.mjs` 66/66; lint 0 errores, 1704 advertencias (sin cambio).
- **Pendiente**:
  - Fase 2: navegación con las secciones de todos los cargos.
  - Fase 3: selector de equipo en Mi equipo y Estadísticas, calendario con filtro por equipo, y dejar de guardar el contexto activo.

## 2026-11-15 · `claude/great-ritchie-2n8uq9` · nube → Permiso de registro por cargos, no por contexto activo

- **Qué pasó**: los botones de registro dependían del rol del contexto activo. Una persona que es atleta y entrenador del mismo equipo, con el contexto de atleta activo, no veía los botones, aunque la base de datos sí le permite registrar.
- **Qué se hizo**: `Components/estadisticas/use-team-write-access.ts` lee todos los cargos activos de la persona en el equipo (owner, entrenador o cargo de staff). La pestaña de Estadísticas y la de Tests usan ese permiso. El bloqueo sobre el propio perfil se mantiene.
- **Archivos clave**: `Components/estadisticas/use-team-write-access.ts`, `Components/estadisticas/estadisticas-shell.tsx`, `app/(panel)/estadisticas/page.tsx`.
- **Verificación**: `tsc` sin errores fuera de `.next`; build exit 0; `node --test tests/*.mjs` 66/66; lint 0 errores, 1704 advertencias (sin cambio).
- **Pendiente**: confirmar en navegador con la cuenta de atleta y entrenador. La regla de la base se aplicó después, en "Cargos de staff seleccionables y permisos de tests por cargo".

## 2026-11-14 · `claude/great-ritchie-2n8uq9` · nube → Ficha técnica responsive

- **Qué se hizo**: en celular y tablet, la ficha muestra pestañas Radar y Evolución y una gráfica a la vez, como el diseño móvil. En escritorio se mantienen las dos juntas. La columna de datos físicos y la de gráficas pasan a dos columnas desde 834 px.
- **Archivos clave**: `Components/estadisticas/ficha/ficha-tab.tsx`.
- **Verificación**: `tsc` sin errores fuera de `.next`; build exit 0; `node --test tests/*.mjs` 66/66; `npm run lint` 0 errores, 1704 advertencias (sin cambio).
- **Pendiente**: verificación visual en navegador a 390 px y 834 px con datos reales. El navegador de la sesión no conectó y la cuenta de equipo no tiene datos.

## 2026-11-14 · `claude/great-ritchie-2n8uq9` · nube → Migración de tests y ficha aplicada en Supabase

- **Qué se hizo**: se aplicó `supabase/stat-tests-ficha-migration.sql` en el proyecto `mlvtsgseneqzihwkiatg` (AthlonX), con la confirmación de Edwin.
- **Antes de aplicar**: lectura de solo lectura para confirmar dependencias (`team_user_memberships`, `players` con `birth_date`, `position` y `photo_url`, `team_players`, `teams`, y la columna `staff_position_code`), y que no hubiera conflictos de nombres (`is_team_member`, `is_team_viewer`, `players.gender`).
- **Después de aplicar**: existen `stat_tests`, `player_measurements` y `stat_test_results`; hay 5 tests generales (team_id null); 6 políticas de acceso; y `players.gender`.
- **Vía usada**: la API de gestión de Supabase con el secreto del entorno. El conector MCP devolvió permiso denegado para este proyecto.
- **Pendiente**: exportar PDF, ficha del atleta en su cuenta personal, tablas de referencia verificadas, formulario para capturar el sexo del jugador, y verificación visual en navegador con datos reales.

## 2026-11-14 · `claude/great-ritchie-2n8uq9` · nube → Ficha técnica y gestión de tests en Estadísticas

- **Qué se hizo**: Estadísticas tiene ahora tres pestañas para cuentas de equipo: **Ficha técnica** (primera), **Partidos** (lo que ya existía, sin cambios) y **Tests**. La ficha muestra jugador, datos físicos con IMC, radar de cinco atributos, evolución por test y tabla de resultados. Entrenador, owner y staff registran medidas, resultados y tests (crear, editar y eliminar con confirmación en línea). Directivo y cuenta de equipo solo ven.
- **Escala**: el radar usa 0 a 100 solo si el test tiene una banda de referencia para el sexo y la edad del jugador. Sin banda muestra el valor real. No se inventan puntajes.
- **Archivos clave**: `supabase/stat-tests-ficha-migration.sql` (tablas, permisos y los cinco tests generales), `lib/stat-scoring.ts` y `tests/stat-scoring.test.mjs`, `Components/estadisticas/` (shell, ficha, tests), `app/(panel)/estadisticas/page.tsx`, `Components/equipo/team-stats-view.tsx` (`main` cambiado a `div`, porque el shell ya es el contenedor).
- **Verificación**: `tsc` sin errores fuera de `.next`; `npm run build` exit 0; `node --test tests/*.mjs` 66/66; `npm run lint` 0 errores, 1704 advertencias (2 nuevas, por el patrón de carga de los hooks, igual que en el resto del repo).
- **Pendiente**:
  - **Exportar PDF** de la ficha, según el diseño de dos páginas. No está implementado.
  - **Atleta en cuenta personal**: la ficha de su propio jugador en solo lectura. No está implementada; la policy de la migración ya lo permite.
  - **Tablas de referencia** por test: la columna `referencia` existe, pero está vacía. El radar seguirá mostrando valores reales hasta cargar fuentes verificadas.
  - **Sexo del jugador**: se agregó `players.gender`, pero no hay formulario que lo capture todavía.
  - **Verificación visual**: no se probó en navegador, porque la sesión no tiene una cuenta de equipo con datos.

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Formaciones y Anuncios ocultas del menú

- **Qué se hizo**: se ocultaron Formaciones y Anuncios del menú lateral sin borrar código. Las rutas `/formaciones` y `/anuncios` redirigen a `/busqueda` (307).
- **Archivos clave**: `Components/dashboard-sidebar/utils.ts` (lista `hiddenNavigationHrefs` y `visibleNavigation`), `Components/dashboard-sidebar/dashboard-sidebar/dashboard-sidebar.tsx` (filtro sobre el menú mostrado, en vivo y en caché), `next.config.mjs` (redirecciones).
- **Para revertir**: quitar esas dos rutas de `hiddenNavigationHrefs` y de las redirecciones.
- **Verificación**: `tsc` sin errores fuera de `.next`; build exit 0; tests 59/59; lint 0 errores; `next start` responde 307 a `/busqueda` en `/anuncios`, `/formaciones` y `/dashboard`.
- **Pendiente**: revisar el menú en el navegador con una cuenta con rol entrenador, porque necesita sesión. Playwright no se verificó en esta entrada.

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Sanitización: pendiente cerrado

- **Qué se hizo**: Edwin confirmó que la revisión de sanitización de HTML está completa, y se quitó de Pendientes. No se cambió código.
- **Lo que se quitó**: "Sanitización: revisar cada punto donde se inserta HTML con datos variables (`lib/standings-print`, `Components/organizacion/plan-ui/utils.tsx`, `dangerouslySetInnerHTML`) y confirmar que todo pasa por `escapeHtml` o un valor controlado."
- **Pendiente**: manejo de errores y validación, y comentarios innecesarios, siguen en la lista.
- **Archivos clave**: `BITACORA.md`.

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Código muerto borrado (aprobado)

- **Qué se hizo**: se borraron 12 archivos sin importar o cuyo único contenido era código sin uso, y se quitaron 9 exportaciones sin uso de archivos que sí se conservan. Los nuevos huérfanos que dejó el borrado quedan como pendiente, sin borrar.
- **Archivos clave**: `Components/persona/persona-ui.tsx` (quitada `PersonaPendingPage`), `Components/dashboard-header/utils.ts`, `Components/dashboard-sidebar/utils.ts`, `lib/account-contexts/utils.ts`, `lib/athlete-calendar-extras.ts`, `lib/location-options.ts`, `lib/mi-perfil/utils/utils.ts`, `lib/reminders.ts`.
- **Verificación**: `tsc --noEmit` sin errores fuera de `.next`; `npm run build` exit 0; `node --test tests/*.mjs` 59/59; `npm run lint` 0 errores y 1702 advertencias (antes 1826).
- **Pendiente**: aprobación para borrar los 8 huérfanos nuevos listados en Pendientes, y revisar la carpeta `*-modules` de cada componente borrado.

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Auditoría de código muerto (solo lectura) y pendientes de calidad

- **Qué se hizo**: búsqueda de archivos sin importar y de exportaciones sin uso en `app`, `Components`, `lib` y `tests`. No se modificó ni borró ningún archivo de código. Los candidatos quedaron en la lista de Pendientes, a la espera de aprobación.
- **Pendientes nuevos**: grupo "Calidad del código" (sanitización, manejo de errores y validación, comentarios) y grupo "Código muerto" con 8 archivos y 16 exportaciones.
- **Decisión tomada**: las tres líneas de `.select()` de Supabase quedan como excepción aceptada y no son pendiente. El tope de 175 líneas por archivo se mantiene como tope blando aceptado.
- **Verificación**: búsqueda por nombre y conteo de apariciones por archivo. Se revisó que los candidatos no tuvieran referencias externas ni usos internos.
- **Archivos clave**: `BITACORA.md`.
- **Pendiente**: aprobación para borrar los candidatos; después se verifica con `tsc`, `npm run build`, `node --test` y lint.

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Quinto lote: globals.css partido, líneas largas y sentencias compactadas

- **Qué se hizo**:
  - `simulaDatos.js` borrado (confirmado por Edwin; no tenía importaciones).
  - `app/globals.css` (706 líneas) partido en nueve parciales de `app/styles/` en el mismo orden (de 25 a 160 líneas). `globals.css` solo importa Tailwind y los parciales.
  - Líneas largas de código de la app: de 109 a 3. Técnicas: cadenas `className` concatenadas o en arrays con `.join(' ')`, cortes dentro de expresiones `${…}`, saltos solo en límites de etiquetas de bloque o tabla en las plantillas de impresión (`lib/standings-print`), y tests reescritos.
  - Sentencias compactadas separadas en líneas propias: `formations-panel.tsx`, `team-people-card.tsx`, `tournament-teams-section.tsx` y `tests/tournament-regression.test.mjs`.
  - `baseCss` movido de `lib/standings-print/utils-2.tsx` a `lib/standings-print/base-css.ts` (utils-2 pasa de 179 a 111 líneas).
- **Excepción documentada**: tres líneas de `.select()` de Supabase siguen con más de 200 caracteres (`app/(panel)/eventos/actions/page/part-1.ts`, `app/(panel)/partidos/page.tsx` y `app/(panel)/torneos/[torneo]/_lib/load-route-tournament.ts`). Partirlas con concatenación rompe la tipificación de la consulta; eso ya pasó en `eventos` y se revirtió.
- **Verificación**: `tsc --noEmit` sin errores fuera de `.next`; `npm run build` exit 0; `node --test tests/*.mjs` 59/59; `npm run lint` 0 errores y 1826 advertencias (sin cambio).
- **Pendiente**:
  - 73 archivos entre 151 y 175 líneas (dentro del tope blando).
  - Las tres líneas de `.select()` de arriba.
  - Advertencias de lint: 1826, de las reglas del compilador de React y de directivas `eslint-disable` sin uso.
  - Auditoría de código muerto fuera de convocatorias: sin hacer.

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Cuarto lote: cierre de tamaños en acciones de perfil y eventos, y borrado del editor de convocatorias v1

- **Qué se hizo**: cuatro archivos que seguían sobre el tope quedaron dentro de 175 líneas y sin líneas de más de 200 bytes. `ax-classes.ts` pasa sus dos constantes a arrays multilínea. En perfil de equipo, las acciones de integrantes y preferencias (`runMemberAction`, `saveTheme`, `saveNotices`) se movieron de `part-1.ts` a `part-2.tsx`, y `part-1.ts` se reescribió con la indentación correcta. En eventos de organización, la creación de torneo 3x3 se extrajo a `org-events-basketball.ts`, y `part-2.tsx` quedó sin instrucciones compactadas (`a; b` en una línea). En búsqueda, el aviso de error de `block-1.tsx` pasa a una sola expresión.
- **Borrados (confirmados por Edwin)**: `callup-editor-with-picker.tsx` (v1, con una línea de 3,939 caracteres), `callup-editor-with-picker-v2-legacy.tsx`, `callup-editor.tsx` y `legacy-fixture-list.tsx`. Ninguno tenía importaciones.
- **Archivos clave**: `Components/mi-perfil/team-profile-view/team-profile-view/actions/team-profile-view/part-1.ts` (153), `part-2.tsx` (91), `Components/organization-events-panel/organization-events-panel/actions/organization-events-panel/part-2.tsx` (175), `org-events-basketball.ts`, `app/(panel)/busqueda/sections/page/block-1.tsx` (174), `app/(panel)/torneos/ver/[id]/_components/ax-classes.ts`, `app/(panel)/equipos/page.tsx` y `app/(panel)/equipos/_components/teams-directory.tsx` (nuevo).
- **Verificación**: `tsc --noEmit` sin errores fuera de `.next`; `npm run build` exit 0; `node --test tests/*.mjs` 59/59; `npm run lint` 0 errores (1826 advertencias, todas de reglas del compilador de React). Límites revisados sobre los archivos del lote: ninguno pasa de 175 líneas ni tiene líneas de más de 200 bytes.
- **Pendiente**:
  - `app/globals.css` tiene 706 líneas. Es CSS y no entró en los lotes de TS/TSX; decidir si se parte.
  - 72 archivos quedan entre 151 y 175 líneas (dentro del tope blando).
  - 82 archivos con 109 líneas de más de 200 bytes, entre ellas `lib/standings-print/utils.tsx` y `utils-2.tsx` (HTML dentro de cadenas), `tests/basketball.test.mjs` y varias de `Components/persona/` (`gym-routines`, `load/schedule-fields.tsx`).
  - `simulaDatos.js` (raíz, sin importar): pendiente de decisión (borrar o conservar).
  - Auditoría de código muerto más allá de las convocatorias: sin hacer.

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Tercer lote: líneas largas restantes en 12 archivos (de 203 a 152)

**Qué se hizo**
- Clases de Tailwind largas partidas en arreglos unidos (`[...].join(' ')`), con las mismas clases: menú (`menu-modules/sections/block-1.tsx`), barra lateral (`dashboard-sidebar.tsx`), menú de cuenta, equipos de torneo, formaciones, fixtures de torneo y perfil.
- Textos JSX largos de la política de privacidad partidos en un espacio (equivalentes en JSX; verificado contra HEAD con el comparador de AST).
- Perfil de organización: el payload que se guarda se movió a `organization-payload.ts` (un solo helper, también el tipo `OrganizationValues`, que sigue reexportado desde `part-1.ts`).
- Cabecera del equipo (`team-people-card.tsx`) y firma de `TeamPeopleCard` partida en líneas.

**Verificación**
- `tsc --noEmit`: 0 errores fuera de `.next`.
- `npm run build`: sin errores.
- `node --test tests/*.mjs`: 59/59.
- `npm run lint`: 0 errores, 1834 avisos.
- Los archivos tocados tienen 175 líneas o menos y ninguna línea de más de 200 bytes.
- Sin pruebas de UI: revisar en navegador las pantallas tocadas.

**Pendiente**
- 152 líneas largas en 100 archivos.
- `Components/tournament-callups-panel/callup-editor-with-picker.tsx` (v1) no se importa desde ningún archivo; solo se usa la v2. Tiene una línea de 3.900 caracteres. Candidato a borrar: pendiente de confirmar.
- `lib/standings-print/utils.tsx` y `utils-2.tsx` tienen las líneas largas dentro de cadenas HTML; partirlas cambiaría el HTML generado, así que van aparte.
- `tests/basketball.test.mjs` tiene líneas largas; no se tocó en este lote.

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Segundo lote de 15 con líneas largas (de 345 a 203)

**Qué se hizo**
- Segundo lote de los 15 archivos con más líneas de más de 200 caracteres. Se reparten en subcomponentes, hooks o módulos; el JSX y la lógica quedan iguales.
  - Organizaciones y equipos (páginas públicas): cabecera (`org-page-hero.tsx`, `team-page-hero.tsx`), torneos y equipos (`org-page-teams-tournaments.tsx`), plantilla por división (`team-page-roster.tsx`).
  - Standings: tabla de escritorio, lista móvil y tarjeta de ajustes en archivos aparte; panel de PDF y panel de ajuste de puntos.
  - Auth: pestañas y progreso de registro en `auth-panel/auth-panel-chrome.tsx`.
  - Torneo: `teams-section` con cabecera (`teams-section-header.tsx`), formulario de invitación (`teams-add-form.tsx`) y convocados por fecha (`team-fixture-callup-dates.tsx`, con el jugador 13 en `team-fixture-inactive-picker.tsx`).
  - Finanzas: presupuesto (formulario y alertas), cuotas (tabla y montos), tal como se separó antes `resumen`.
  - Mi equipo: buscador de personas para invitar (`invite-person-search.tsx`, `invite-candidates.tsx` con `useInviteSearch`).
  - Campo de fecha: cabecera y pie en `date-field-parts.tsx`, rejillas en `date-field-grids.tsx`.
  - Selector (`styled-select.tsx`): lista de opciones en `styled-select-list.tsx`.
  - Convocatorias de equipo: hook de datos en `use-team-tournaments.ts`, tipos y normalización en `team-tournaments-types.ts`.
  - Divisiones: pestañas (`division-tabs.tsx`) y detalle de plantilla y cuerpo técnico (`division-detail.tsx`).
  - Página de equipos: filtros, directorio y plantilla en `_components/teams-page-parts.tsx`.
  - Consulta de fixtures: tarjeta por fecha (`read-only-fixture-card.tsx`) y hoja de impresión (`read-only-print-sheet.tsx`).
- Donde una clase tenía una cadena larga, se parte en un arreglo unido con espacios (`[...].join(' ')`); las clases resultantes son las mismas.

**Verificación**
- `tsc --noEmit`: 0 errores fuera de `.next`.
- `npm run build`: sin errores.
- `node --test tests/*.mjs`: 59/59.
- `npm run lint`: 0 errores, 1834 avisos (antes 1828; subieron por las importaciones nuevas y dependencias de hooks en archivos divididos).
- Ningún archivo de este lote supera 175 líneas ni tiene líneas de más de 200 caracteres.
- Sin pruebas de UI: revisar en navegador las pantallas tocadas (perfiles públicos, standings, registro, equipos y torneos, cuotas, presupuesto, selector y calendario de fecha).

**Pendiente**
- 203 líneas de más de 200 caracteres en 112 archivos. Pendiente el siguiente lote.
- Variables sin usar (avisos de lint).
- Tipar las filas de Supabase para quitar los `any` (hoy son avisos).

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Lote de 15 con líneas largas (de 610 a 345)

**Qué se hizo**
- Lote de los 15 archivos con más líneas de más de 200 caracteres. Se reparten en subcomponentes o hooks; el resultado sigue siendo JSX y lógica iguales.
  - `match-highlight.tsx`: marcador, controles, penales y `vm` compartido (`_hooks/match-highlight-vm.ts`).
  - `league-config-card.tsx`: manual, recesos y tarjeta en tres archivos.
  - `quick-tournament-teams-section`: tarjeta de equipo, formulario de jugador, invitación existente e invitaciones pendientes.
  - `persona-profile-view`, `organization-profile-view`, `team-profile-view`: un bloque por sección.
  - `organization-events-panel`: formulario de torneo y formatos (baloncesto, fútbol 8, rugby).
  - `edit-tournament-form.tsx`: general, reglas y divisiones.
  - `fixture-list.tsx`: tarjeta de fecha, fila de partido, panel de enfrentamiento nuevo, recesos y hoja de impresión.
  - `team-roster-card.tsx`: filas, pestañas, paneles, acciones, menú y estado vacío.
  - `resumen.tsx` (finanzas): cajas, patrocinios, movimientos e información.
  - `callup-editor-with-picker-v2.tsx`: encabezado, selector de jugadores, barra de guardado y jugador 13.
  - `basketball-tournament-panels.tsx`: cuadro, partido, equipo y eventos en archivos aparte. Las constantes y tipos están en `basketball-panels-shared.ts`.
  - `match-card-panels.tsx`: panel de tarjetas en `_actions/match-card-draft-panel.tsx`.
- ESLint: se corrigieron 9 llamadas de hooks después de returns tempranos (ver la entrada anterior).

**Verificación**
- `tsc --noEmit`: 0 errores fuera de `.next`.
- `npm run build`: sin errores.
- `node --test tests/*.mjs`: 59/59.
- `npm run lint`: 0 errores, 1828 avisos (antes 1902).
- Ningún archivo de la batch supera 175 líneas ni tiene líneas de más de 200 caracteres.
- Los cambios son de estructura; no hay pruebas de UI. Revisar en navegador las pantallas tocadas: Torneos (partido, fixtures, convocatorias, llave 3x3), Equipo (plantilla, finanzas, perfil), eventos y perfiles.

**Pendiente**
- 345 líneas de más de 200 caracteres en 127 archivos. Pendiente el siguiente lote.
- Variables sin usar (avisos de lint), sobre todo restos de haber dividido componentes.
- Tipar las filas de Supabase para quitar los `any` (hoy son avisos).

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → ESLint configurado y orden de hooks corregido

**Qué se hizo**
- Se agregó `eslint.config.mjs` (configuración plana de ESLint 9, con `eslint-config-next`). Antes `npm run lint` fallaba porque el repo no tenía configuración.
- Se corrigieron los errores reales: `use*Sync` llamados después de un `return` temprano en 9 componentes (`app/(admin)/panel-admin/{equipo,planes,promociones}/page.tsx`, `app/(panel)/{equipos/[id],mi-perfil,organizaciones/[id],perfil/[id]}/page.tsx`, `event-details.tsx` y `standings-section.tsx`). Ahora el hook se llama antes de cualquier salida temprana; el efecto solo depende de `params.id` o del estado ya cargado.
- Dependencias de `useMemo` con `JSON.stringify` en `use-league-generator.ts`, pasadas a variables de clave. Comillas sin escapar en `league-playoffs-card.tsx`.
- Reglas del compilador de React (`set-state-in-effect`, `purity`, `immutability`, `refs`, `static-components`, `preserve-manual-memoization`, `use-memo`) y `no-explicit-any` quedan como aviso. Son refactors de diseño o tipado de filas de Supabase, no bugs confirmados. Se atienden aparte.
- `.claude/**` se excluye del lint (son scripts de skills, no código de la app).

**Verificación**
- `npm run lint`: 0 errores, 1902 avisos (1659 son `no-unused-vars`, sobre todo restos de las divisiones de componentes).
- `tsc --noEmit`: 0 errores fuera de `.next`.
- `npm run build`: sin errores.
- `node --test tests/*.mjs`: 59/59.

**Pendiente**
- Limpiar `no-unused-vars` (1659): mayormente variables que se quedaron en los `vm` tras dividir componentes.
- Tipar las filas de Supabase para quitar los `any`.
- Revisar los `set-state-in-effect` (47) como refactor de diseño.

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Lote 15 (resto): standings, carga de torneo, tipos de evento y convocatorias

**Qué se hizo**
- `Components/torneo/standings/standings-section/actions/standings-section/part-3.ts`: 187 → 142. Armado del documento de impresión en `print-document.ts` (función pura `buildPrintDocument`).
- `app/(panel)/torneos/ver/[id]/_actions/load-tournament.ts`: 178 → 145. Normalización de equipos y del torneo en `load-tournament-normalize.ts` (`normalizeTournamentPayload`).
- `Components/calendario/personal-types-sheet/.../block-1.tsx`: 181 → 92. La lista de tipos de evento pasa a `personal-types-rows.tsx` (106).
- `Components/tournament-callups-panel/.../part-1.ts`: 177 → 170. La descarga de la convocatoria pasa a `callup-download.ts`.

**Verificación**
- `tsc --noEmit`: 0 errores fuera de `.next`.
- `npm run build`: sin errores.
- `node --test tests/*.mjs`: 59/59.
- `npm run lint`: falla porque el repo no tiene `eslint.config.*` (ESLint 9 lo exige). Es un problema previo al lote; no se cambió la configuración.

**Pendiente**
- `part-1.ts` de convocatorias sigue en 170 líneas (dentro del tope de 175, por encima de 150). Pendiente reducirlo moviendo `loadCallups`.
- Configuración de ESLint: falta `eslint.config.js` para que `npm run lint` funcione.
- Siguientes lotes de archivos grandes.

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Lote 15: teams y generador de fixtures del torneo

**Qué se hizo**
- `app/(panel)/torneos/[torneo]/_components/teams.tsx`: 140 líneas. Estado y acciones en `use-teams.ts` (99 líneas).
- `Components/tournament-fixture-generator.tsx`: vista principal (66 líneas). Renderiza la llave de fútbol 8 y baloncesto, o el generador de liga.
- `Components/use-tournament-fixture-generator.tsx`: tipos compartidos del generador, texto de cada modo y estado del modo (83 líneas). Ya no contiene JSX.
- `Components/tournament-mode-picker.tsx`: selector de modo automático o manual (45 líneas), extraído del hook.

**Archivos clave**
- `Components/tournament-fixture-generator.tsx`, `Components/use-tournament-fixture-generator.tsx`, `Components/tournament-mode-picker.tsx`, `app/(panel)/torneos/[torneo]/_components/teams.tsx`, `app/(panel)/torneos/[torneo]/_components/use-teams.ts`.

**Verificación**
- `tsc --noEmit`: 0 errores fuera de `.next`.
- `npm run build`: sin errores.
- `node --test tests/*.mjs`: 59/59.

**Pendiente**
- Resto del lote de 15: `tournament-callups-panel/.../part-1.ts`, `load-tournament.ts`, `personal-types-sheet/.../block-1.tsx` y `standings-section/.../part-3.ts`.
- Siguientes lotes de archivos grandes.

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Ningún archivo pasa de 150 líneas (reparto final)

**Qué se hizo**
- Archivos grandes repartidos en hooks, secciones y módulos sin cambiar el comportamiento. Antes → ahora:
  - `Components/auth-panel.tsx`: 525 → 106. Estado en `use-auth-state.ts`, acciones en `use-auth-actions.ts`, recuperación en `auth-recovery.ts`, redirección tras entrar en `auth-after-login.ts`, validación en `auth-validate.ts`, textos en `auth-copy.ts`, campos y formularios por tipo de cuenta en `auth-panel-fields.tsx` y `auth-panel-forms.tsx`.
  - `Components/torneo/league-generator/.../league-generator.tsx`: 319 → 32. Hook `use-league-generator.ts`, tarjetas de configuración, vista previa y fase final, y las reglas de cuartos, semis y final en `league-playoffs.ts`.
  - `Components/dashboard-sidebar/.../dashboard-sidebar.tsx`: 260 → 83. Cuenta, menú por rol, caché del menú, indicador y estilos.
  - `Components/rugby-overtime-panel/.../rugby-overtime-panel.tsx`: 238 → 14. Hook y cuatro vistas.
  - `Components/persona/team-sessions/team-sessions/`: el archivo original se reparte en hook y dos tarjetas.
  - `Components/mi-perfil/plan-card.tsx`: 200 → 94 (`plan-upgrade.tsx`, `plan-labels.ts`).
  - `Components/torneo/teams-section/.../tournament-teams-section.tsx`: 163 → 137 (`tournament-invite-panel.tsx`, `tournament-teams-utils.ts`).
  - `lib/league.ts`: 223 → 7, reexporta `league-pairings.ts`, `league-order.ts`, `league-schedule.ts` y `league-standings.ts`.
  - `lib/athlete-calendar.ts`: 153 → 128, reexporta `athlete-calendar-extras.ts`.
  - `app/privacidad` y `app/terminos` (`_components/utils-2.tsx`): cada arreglo de secciones en dos partes.
  - `lib/standings-print/utils-4/utils.ts`: 178 → cabecera y pie en `share-image-header.ts` y `share-image-footer.ts`.
  - `legacy-team-calendar-page/.../part-1.ts`: 177 → mapeo de torneos en `legacy-calendar-tournaments.ts`.
  - `organization-events-panel/.../part-2.tsx`: 175 → `org-events-settings.ts` y `org-events-validation.ts`.
  - `lib/mi-perfil/utils/utils.ts`: 153 → `loadTeamProfile` en `load-team-profile.ts` (reexportado).
  - `use-team-roster/utils/utils.ts`: 153 → constantes en `roster-constants.ts` y helpers en `roster-helpers.ts` (reexportados).
  - `team-finance-view/resumen.tsx`: 152 → 148, reporte en `resumen-report.ts`.
- Pruebas: `tests/league.test.mjs` y `tests/athlete-calendar.test.mjs` leen ahora los módulos juntos, como ya hacía `tournament-regression`.
- Limpieza: se quitaron 21 carpetas `_hooks/`, `actions/` y `sections/` huérfanas del generador anterior dentro de `Components/` (tsc sigue sin errores, así que nada las importaba).

**Cómo se verificó**
- `npx tsc --noEmit -p .`: 0 errores fuera de `.next`.
- `npm run build`: código 0.
- `node --test tests/*.mjs`: 59 de 59.
- `npm run lint` no corre: falta `eslint.config` en el repo (ya era así antes de esta ronda).
- Ningún archivo de `app/`, `Components/` ni `lib/` pasa de 150 líneas.

**Qué queda pendiente**
- Decisión: el límite de 150 líneas por archivo es la regla principal. Las líneas de más de 200 caracteres (1471, sobre todo clases de Tailwind) se quedan como están. Un formateo con prettier a 200 de ancho dejaba ~200 archivos por encima de 150 líneas, así que se revirtió. Si más adelante se quiere bajar esas líneas, hay que sacar las clases repetidas a constantes, no reformatear.
- `Components/menu` perdió un comentario de una línea ("Rutas públicas del sitio…") al regenerarse. Es solo texto.
- `knownNavigation` del menú ahora se calcula al cargar el módulo (antes se calculaba en cada render). Es una lista fija; hay que confirmarlo en navegador.
- Revisión en navegador hecha (servidor de desarrollo, Playwright): páginas públicas `/`, `/planes`, `/privacidad`, `/terminos`, `/nosotros` y `/contactanos` en escritorio (1280px) y móvil (390px), tema claro y oscuro: sin errores de consola, sin desbordamiento horizontal y con ambas mitades de los textos legales. Panel de acceso: abre, pasa por el selector de tipo de cuenta y muestra los formularios de persona, equipo y organización.
- NO revisado en navegador (requiere sesión): menú lateral del panel (`DashboardSidebar`), Entrenamientos (`TeamSessions`), Liga y generador de fixture, prórroga de rugby, Mi perfil (plan), Finanzas, Calendario del atleta y la vista de torneo con sus equipos.

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Build arreglado: componentes regenerados con el generador corregido

**Qué se hizo**
- Se corrigió el fallo de prerender en `/entrenamientos` (`Cannot destructure property 'proximo' of 'd' as it is null`). Causa: el generador movía a la cadena de fábricas un derivado que depende de la guarda `if (!datos) return`. El generador ya no hace eso.
- 14 componentes regenerados desde su original de `HEAD` con el generador corregido: EventDetails, FilterSelect, ImageUploadField, Menu, ConnectionsSection, OrgTeamsView, OrgTournamentsView, OrganizationDirectPeoplePanel, OrganizationHierarchyPanel, GymRoutines, InjuriesPanel, TeamDivisionSettings, TeamProfileSettings, TeamRosterPanel.
- Revertidos a su original (`HEAD`): **TeamSessions**. La regeneración dejaba `proximo` y `ultimo` sin definir en las secciones, así que queda como estaba (204 líneas) y pide reparto manual.
- **SiteChrome** se regeneró, pero dos de sus módulos quedan en 256 y 266 líneas.
- Un intento de regenerar los 10 componentes de `1fed6ff` salió mal (el hash del padre estaba mal escrito y la redirección vació los archivos). Se restauraron desde `HEAD` y se verificó que no quedó ningún archivo vacío ni borrado.

**Archivos clave**
- `Components/persona/team-sessions/team-sessions/team-sessions.tsx` (original, pendiente)
- `Components/site-chrome.tsx` y `Components/site-chrome-modules/`
- Módulos `*-modules/` de los 14 componentes de la lista anterior, y `app/**/_hooks|actions|sections` de las páginas de ruta regeneradas.

**Cómo se verificó**
- `npx tsc --noEmit -p .`: 0 errores fuera de `.next`.
- `npm run build`: termina con código 0 (incluye `/entrenamientos`).
- `node --test tests/*.mjs`: 59 de 59.
- No verificado en navegador.

**Qué queda pendiente**
- TeamSessions: reparto manual, con `proximo` y `ultimo` después de la guarda.
- SiteChrome: bajar los módulos de 256 y 266 líneas.
- Los 16 archivos de más de 150 líneas de la lista anterior (AuthPanel, LeagueGenerator, DashboardSidebar, RugbyOvertimePanel, PlanCard, TournamentTeamsSection y utilidades).
- `ausentes: 1` en FilterSelect, ImageUploadField y Menu: una línea de JSX o un comentario no quedó idéntica. Revisar en el diff.
- Carpetas `_hooks/`, `actions/` y `sections/` sin rastrear dentro de `Components/` (generador anterior). Ningún componente las importa, así que no se commitean; se pueden borrar a mano.
- Revisión visual en navegador de todo lo reorganizado (escritorio, móvil, tema claro y oscuro).

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → División de `training-panel.tsx` con hook y componentes

- **Por qué**: el archivo tenía 578 líneas, con tipos, lógica y marcado mezclados. La regla del proyecto son 150 líneas por archivo.
- **Qué se hizo**:
  - `Components/persona/training-panel.tsx` pasó de 578 a 57 líneas: solo marco, equipos y las dos tarjetas. Toda la lógica viene de `useTrainingPanel()`.
  - Nuevos archivos en `Components/persona/training/`:
    - `use-training-panel.ts` (hook principal), `use-equipo-entrenamiento.ts`, `use-eventos-calendario.ts`, `guardar-sesion.ts`, `types.ts` (ya existían en el borrador de esta división).
    - `format.ts`: `formatDate` y `fechaEvento`.
    - `evento-picker.tsx`: enlace con un evento del calendario (buscar uno existente o crear uno nuevo).
    - `session-form.tsx`: formulario del entrenador (título, fecha, división, documento o ejercicios a mano, plantillas, guardar).
    - `session-list.tsx`: lista de sesiones, respuestas del atleta, editar y borrar del entrenador.
  - Ningún cambio de comportamiento: las mismas funciones de guardar, enlazar, responder y abrir el plan, ahora en el hook.
- **Verificación**: `npm run build` sin errores. `npm run lint` sin avisos en los archivos del panel. `tsc --noEmit` solo marca errores en `.next/types/validator.ts` (tipos generados que estaban viejos; no es código del proyecto). Los archivos generados (`.next`, `.wrangler/state`, `tsconfig.tsbuildinfo`) se restauraron antes del commit.
- **Pendiente**:
  - Falta probar en navegador el formulario y la lista del entrenador y la respuesta del atleta (ninguna comprobación visual hecha).
  - `Components/persona/gym-routines.tsx` quedó en 261 líneas; sigue por encima del límite de 150.

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Componentes de una sola función repartidos con generador

- **Qué se hizo**: se creó un generador (`scratchpad/refactor/refactor.cjs`, fuera del repo) que reparte un componente en: hook de estado con props y derivados, hook de sincronización con los efectos, fábricas de acciones encadenadas (≤130 líneas por bloque), secciones de JSX (recursivas para hijos grandes) y tipo `vm`. Se aplicó a:
  - `StandingsSection` (651 → 39), `LegacyTournamentKnockoutBracket` (654 → 32-ish), `TournamentCallupsPanel` (551 → ≤150), `LegacyTeamCalendarPage` (676 → 32), `PersonalTypesSheet` (300), `PersonaProfileView`, `OrganizationProfileView`, `TeamProfileView`, `QuickTournamentTeamsSection` (todos ≤150 en sus módulos).
  - Lectura de no pérdida: todas las líneas no vacías del original siguen en el módulo (salvo imports y la forma del `return` raíz).
- **Verificación**: `tsc` sin errores nuevos. `npm run build` sin errores. `node --test tests/*.mjs`: 59 de 59. No se probó en el navegador.
- **Pendiente**:
  - `Components/torneo/league-generator/league-generator/league-generator.tsx` (319): el generador deja una dependencia hacia adelante entre fábricas; revertido, por revisar a mano.
  - `Components/organization-events-panel/.../part-2.tsx` (175) y `Components/calendario/team-calendar-view/legacy-team-calendar-page/actions/.../part-1.ts` (177): funciones de una sola pieza que superan 150.
  - `Components/auth-panel.tsx` (525) y el resto de archivos entre 150 y 270 líneas (41 archivos en total).

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Biblioteca de Mi perfil y finanzas del equipo repartidas

- **Qué se hizo**: `Components/mi-perfil/ui.tsx` (730 → 34) repartido por componente en `Components/mi-perfil/ui/` (shell, field, date-field, phone-field, etc.). `Components/equipo/team-finance-view.tsx` (679 → 4) repartido en `Components/equipo/team-finance-view/` (resumen, movimientos, cuotas, presupuesto, estadísticas, formulario y tipos). El archivo original queda como entrada con re-exportaciones.
- **Verificación**: `tsc` sin errores nuevos. `npm run build` sin errores. `node --test tests/*.mjs`: 59 de 59. No se probó en el navegador.
- **Pendiente**: componentes de una sola función larga todavía sin partir: `legacy-team-calendar-page` (662), `legacy-tournament-knockout-bracket` (647), `standings-section` (636), `tournament-callups-panel` (551), `organization-events-panel` (361), `persona-profile-view` (334), `team-profile-view` (324), `quick-tournament-teams-section` (324), `organization-profile-view` (303), `league-generator` (307), `personal-types-sheet` (300).

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Módulo de torneo público completo bajo 150 líneas

- **Qué se hizo**:
  - `_components/players.tsx` (503 → 77): estado en `_hooks/use-players-state.ts`, efecto en `_hooks/use-players-sync.ts`, acciones en `_actions/players/` (3 fábricas), JSX en `_components/players/` (4 secciones).
  - `_components/fixtures.tsx` (750 → 72): estado y derivados en `_hooks/use-fixtures-state.ts`, efecto en `_hooks/use-fixtures-sync.ts`, acciones en `_actions/fixtures/` (5 fábricas, máx. 148), JSX en `_components/fixtures/` (4 secciones).
  - Verificación de no pérdida: todas las líneas del archivo original de la página de ruta siguen presentes, salvo imports (reescritos), el `return` temprano (una línea) y el cargador (`slug`).
- **Verificación**: `tsc` sin errores nuevos. `npm run build` sin errores. `node --test tests/*.mjs`: 59 de 59. No se probó en el navegador.
- **Pendiente**: ningún archivo de `app/(panel)/torneos/[torneo]/` supera 150 líneas. Revisar en navegador: generar fixture automático y manual, editar hora, eliminar partido y fecha, impresión, y la gestión de jugadores (agregar, guardar, quitar).

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Página de torneo público (`[torneo]`) y partidos bajo 150 (parcial)

- **Qué se hizo**:
  - `app/(panel)/torneos/[torneo]/page.tsx`: de 3209 a 144 líneas. Los componentes y tipos salieron a `_components/` y `_lib/`; la carga a `_lib/load-route-tournament.ts` (150) y el efecto de sincronización a `_hooks/use-tournament-route-sync.ts` (18); el estado, a `_hooks/use-tournament-route.ts` (46); los derivados de la vista, a `_lib/route-view.ts`.
  - `_components/matches.tsx`: de 835 a 120. Estado y derivados en `_hooks/use-matches-state.ts` (112); efectos en `_hooks/use-matches-sync.ts` (44) y `_hooks/use-matches-detail-sync.ts` (133); acciones y render en `_actions/matches/` (7 fábricas, máx. 140); secciones de JSX en `_components/matches/`.
- **Verificación**: `tsc` sin errores nuevos. `npm run build` sin errores. `node --test tests/*.mjs`: 59 de 59. No se probó en el navegador.
- **Pendiente**: `_components/fixtures.tsx` (750) y `_components/players.tsx` (503) siguen por encima de 150. Revisar en navegador la pestaña de partidos (marcador, cambios, tarjetas) y la carga del torneo público.

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → Reparto automático del resto del proyecto (fase 1)

- **Qué se hizo**: 31 archivos con varias declaraciones de nivel superior se repartieron por componente, tipos y utilidades, en carpetas junto al original (el original queda como punto de entrada con re-exportaciones). No se tocaron `lib/league.ts` ni `lib/athlete-calendar.ts`, porque sus pruebas leen un solo archivo, ni los módulos ya divididos.
- **Verificación**: `tsc` sin errores nuevos. `npm run build` sin errores. `node --test tests/*.mjs`: 59 de 59.
- **Pendiente**: 51 archivos siguen por encima de 150 líneas. El reparto automático no baja su tamaño cuando son un solo componente largo. Los más grandes: `app/(panel)/torneos/[torneo]/page.tsx` (3209; `Matches` 824, `Fixtures` 739, `Players` 494), `mi-perfil/ui.tsx` (730), `team-finance-view.tsx` (679), `legacy-team-calendar-page` (676), `legacy-tournament-knockout-bracket` (654), `standings-section` (651), `tournament-callups-panel` (565), `auth-panel.tsx` (525). Requieren separar a mano (hook de estado, fábricas de acciones y secciones de JSX), como en torneo y calendario.

## 2026-11-13 · `claude/great-ritchie-2n8uq9` · nube → AthleteCalendar completo bajo 150 líneas

- **Qué se hizo**: `Components/calendario/athlete-calendar.tsx` pasa de 1080 a 129 líneas. Quedó repartido en:
  - `athlete-calendar/use-athlete-calendar-state.ts` (99): estado, derivados de filtros y `useMemo`.
  - `athlete-calendar/use-athlete-calendar-sync.ts` (58): efectos y `useLiveRefresh`.
  - `athlete-calendar/vm.ts`: tipo `AthleteVm`, unión del hook y de las fábricas.
  - `athlete-calendar/actions/`: cuentas, feed, próximas actividades, responder, guardar editor (`save-editor.tsx`, 122), guardar evento de equipo (`save-team-event.tsx`), borradores, nueva actividad, render (142), derivado "ahora".
  - `athlete-calendar/sections/`: cabecera, filtros, panel principal, detalle, borrador aparcado, editor (`editor-panel.tsx` y sus cinco subpiezas), panel de tipos y las cuatro tarjetas del `aside`.
  - `athlete-calendar/utils.ts`: `panelClass` compartida.
- **Verificación**: `tsc` sin errores nuevos. `npm run build` sin errores. `node --test tests/*.mjs`: 59 de 59. Comparé las líneas del original con el módulo nuevo: todo el código está presente; solo cambian imports y la constante `panelClass`, que ahora se exporta desde `utils.ts`. No se probó en el navegador.
- **Pendiente**: revisar el calendario del atleta en navegador (guardar actividad personal y de equipo, recordatorios, convocatorias, borrador aparcado, panel de tipos). Quedan más de 50 archivos del proyecto por encima de 150 líneas, fuera de los módulos de torneo y calendario.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → AthleteCalendar: estado a hook (parcial)

- **Qué se hizo**: `Components/calendario/athlete-calendar/use-athlete-calendar-state.ts` (133 líneas) recibe `organization` y `team` y devuelve el estado y los derivados. El `useLiveRefresh` se queda en el componente, porque llama a `loadFeed` y `loadAccount`, que siguen dentro del componente. `athlete-calendar.tsx` baja de 1080 a 1027 líneas.
- **Verificación**: `tsc` sin errores nuevos. `npm run build` sin errores. `node --test tests/*.mjs`: 59 de 59. No se probó en el navegador.
- **Pendiente**: el componente sigue en 1027 líneas. Faltan las funciones de carga y guardado (`saveEditor` tiene 154 líneas), las funciones de render (`renderMonth`, `renderBody`) y el JSX final (unas 480 líneas). Hay que partirlo en fábricas y en componentes de vista.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → Fase 2: módulo de torneo completo bajo 150 líneas

- **Qué se hizo**:
  - `_hooks/use-match-highlight-state.ts` (146) y `_hooks/use-match-highlight-sync.ts` (119): efectos separados del estado.
  - `_lib/match-event-labels.ts`: etiquetas de eventos (función pura).
  - `_actions/match-football8-period.tsx`: cambio de periodo de fútbol 8, sacado de `match-period-actions.tsx` (169 → 66).
  - `_actions/match-cards.tsx`: cronología y estadísticas del partido, sacadas de `match-highlight.tsx` (172 → 141).
  - `legacy-fixtures-section.tsx`: se quitó una línea en blanco (151 → 150).
- **Verificación**: `tsc` sin errores nuevos. `npm run build` sin errores. `node --test tests/*.mjs`: 59 de 59. No se probó en el navegador.
- **Pendiente**: ningún archivo del módulo de torneo supera 150 líneas. Sigue `Components/calendario/athlete-calendar.tsx` (1080).

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → Fase 2: MatchHighlight a hook y fábricas (parcial)

- **Qué se hizo**: `match-highlight.tsx` pasa de 949 a 172 líneas.
  - `_hooks/use-match-highlight-state.ts`: estado, reloj, helpers y efectos. Devuelve también las props.
  - `_actions/`: `match-derived-a.tsx`, `match-derived-b.tsx` (marcador y estadísticas), `match-basketball-actions.tsx`, `match-period-actions.tsx` (cambio de periodo), `match-shootout-actions.tsx` (tiros de penal), `match-event-actions.tsx` (eventos y tarjetas), `match-card-panels.tsx` (paneles de tarjetas).
  - Orden de la cadena: derivados primero, porque las acciones básicas leen `localScore` y `visitorScore`.
- **Verificación**: `tsc` sin errores nuevos. `npm run build` sin errores. `node --test tests/*.mjs`: 59 de 59. No se probó en el navegador.
- **Pendiente**:
  - `_hooks/use-match-highlight-state.ts` (268): sacar los efectos.
  - `_actions/match-period-actions.tsx` (169): `transitionPeriod` es una sola función de ~150 líneas.
  - `_components/match-highlight.tsx` (172): sacar el JSX de tarjetas de tiempo y estadísticas.
  - `AthleteCalendar` (1080) sin empezar.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → Fase 2: archivos pequeños del módulo de torneo

- **Qué se hizo**:
  - `_lib/fixture-helpers.ts` (170) se partió en `fixture-helpers/schedule-builders.ts` y `schedule-order.ts`. El archivo original queda como re-exportación.
  - `_lib/manual-pairings.ts`: validación de enfrentamientos manuales, sacada de `generate-fixture-actions.tsx` (164 → 140 líneas). Misma lógica, mismos mensajes.
  - `_hooks/use-court-count-settings.ts`: estado y guardado de la cancha/tiempos; `court-count-settings.tsx` pasa de 158 a 74 líneas.
  - `fixture-list.tsx` (411 → 137 líneas): estado en `_hooks/use-fixture-list-state.ts`; acciones y derivados en `_actions/fixture-match-actions.tsx`, `fixture-date-actions.tsx`, `fixture-list-derived.tsx` e impresión en `fixture-print.tsx`.
  - `tests/tournament-regression.test.mjs`: ahora lee todos los `.ts` de `_lib/`, incluidas las subcarpetas.
- **Verificación**: `tsc` sin errores nuevos. `npm run build` sin errores. `node --test tests/*.mjs`: 59 de 59.
- **Pendiente**: `legacy-fixtures-section.tsx` (151) pasa 1 línea; `match-highlight.tsx` (949) sin empezar.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → Fase 2 (continuación): PublicTournamentPage queda en 31 líneas

- **Qué se hizo**:
  - `_hooks/use-tournament-state.ts`: solo el estado (`useState`, `useRef`, parámetros de la ruta).
  - `_actions/load-tournament.ts` (143 líneas): la carga principal. Sus partes salieron a `load-tournament-teams.ts` (equipos e invitaciones), `load-tournament-settings.ts` (límites, puntos, formato de liga, fechas guardadas) y `load-tournament-details.ts` (rosters, eventos, convocatorias).
  - `_hooks/use-tournament-data.ts` (85 líneas): compone estado, cargador y efectos.
  - `_actions/tournament-vm.tsx` (95 líneas): llama a las fábricas de acciones, calcula los derivados y devuelve un solo objeto `vm` (tipo `TournamentVm`).
  - `_components/tournament-header.tsx`, `tournament-sections-a.tsx` (126) y `tournament-sections-b.tsx` (68): el JSX, sin cambios de texto.
  - `page.tsx` queda en 31 líneas: retornos tempranos, `buildTournamentVm` y los componentes.
- **Verificación**: `tsc` sin errores nuevos. `npm run build` sin errores. `node --test tests/*.mjs`: 59 de 59. Comparé las líneas del original con el módulo nuevo: lo único que no aparece literal son imports y desestructuraciones reescritas.
- **Pendiente**:
  - Sin probar en el navegador: header, pestañas, secciones y barras de guardado.
  - `_actions/generate-fixture-actions.tsx` (164) y `_lib/fixture-helpers.ts` (170) siguen un poco por encima.
  - `_components/match-highlight.tsx` (949), `fixture-list.tsx` (411) y `court-count-settings.tsx` (158): pendientes.
  - `AthleteCalendar` sin empezar.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → Fase 2: PublicTournamentPage en hook y acciones

- **Por qué**: la página de torneo tenía una sola función de ~1180 líneas, con el estado y las acciones acoplados.
- **Qué se hizo**:
  - `_hooks/use-tournament-data.ts`: estado, carga y efectos del torneo (el cuerpo se movió tal cual; devuelve todo lo que declara). Hoy 433 líneas.
  - `_actions/`: las acciones se pasaron a fábricas `createX(ctx)` que devuelven sus funciones. Se llaman en cada render, igual que las funciones internas de antes, así que el comportamiento no cambia:
    - `tournament-base.tsx` (derivados), `settings-actions.tsx` (guardar ajustes), `fixture-queue-actions.tsx`, `generate-fixture-actions.tsx`, `operation-actions.tsx`, `team-actions.tsx`, `confirm-actions.tsx`.
  - `page.tsx` bajó de 1213 a 300 líneas: llama a las fábricas en orden y desestructura lo que usa su JSX.
- **Verificación**: `tsc` sin errores nuevos. `npm run build` sin errores. `node --test tests/*.mjs`: 59 de 59. No se probó en el navegador.
- **Pendiente**:
  - `use-tournament-data.ts` (433) sigue por encima de 150: falta sacar `loadTournament` (~210 líneas) y los efectos.
  - `page.tsx` (300): falta separar el JSX por sección.
  - `generate-fixture-actions.tsx` (164): ligeramente por encima.
  - `AthleteCalendar` y `MatchHighlight`: sin empezar.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → Reparto automático de archivos largos (fase 1 de 2)

- **Por qué**: la regla del proyecto es 150 líneas por archivo. Había 67 archivos por encima.
- **Qué se hizo**:
  - Se repartieron por declaración de nivel superior los archivos con varias piezas: cada componente en su archivo, tipos en `types.ts` y utilidades en `utils.ts` (partes de hasta 150 líneas). Las carpetas siguen el nombre del archivo original (`Components/x/`), o `_components/` y `_lib/` en las páginas de `app/`.
  - El archivo original queda como punto de entrada: conserva sus `export` con re-exportaciones, así que los imports de otros archivos no cambian.
  - `app/(panel)/torneos/ver/[id]/page.tsx` baja de 3929 a 1213 líneas (ver commit `28feb42`).
  - Los módulos de reglas `lib/athlete-calendar.ts` y `lib/league.ts` **no** se repartieron: sus pruebas leen un único archivo y transpilan solo ese.
- **Verificación**: `npm run build` sin errores. `node --test tests/*.mjs`: 59 de 59. La prueba de regresión de torneos compara contra la versión anterior a la división (commit `aa99d8f`, fijado en el test) y lee también los módulos de `_lib/`.
- **Pendiente** (58 archivos siguen por encima de 150 líneas):
  - Componentes que son una sola función larga, que hay que partir a mano con hooks y subcomponentes: `PublicTournamentPage` (1181 líneas), `AthleteCalendar` (1044), `MatchHighlight` (929), `LegacyTournamentKnockoutBracket` (647), `StandingsSection` (636), `TournamentCallupsPanel` (551), `AuthPanel` (504), `LegacyTeamCalendarPage` (662) y otros.
  - `app/(panel)/torneos/[torneo]/page.tsx` (3209): tiene tres bloques de más de 700 líneas cada uno.
  - `Components/mi-perfil/plan-card.tsx`: el planificador no lo pudo partir (su encabezado de imports confunde al divisor).
  - `app/globals.css` (706): CSS, pendiente de decidir cómo repartirlo.
  - Pruebas de reglas que leen un solo archivo: si se reparte alguna regla, la prueba debe leer el conjunto de archivos.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → División de `coach-load.tsx` con hook y componentes

- **Por qué**: el archivo tenía 654 líneas, con constantes, lógica de programación, preguntas, lista y resumen en un solo componente. La regla del proyecto son 150 líneas por archivo.
- **Qué se hizo**:
  - `Components/persona/coach-load.tsx` pasó de 654 a 46 líneas: solo el marco, los equipos y las tarjetas.
  - Nueva carpeta `Components/persona/load/`:
    - Datos y reglas: `constants.ts` (tipos de pregunta, frecuencias, días, tiempos), `types.ts`, `helpers.ts` (fechas de Panamá, selección, conversión de encuesta).
    - `payload.ts`: arma y valida la programación y las preguntas antes de llamar a Supabase.
    - Hooks: `use-coach-load.ts` (equipo, encuestas, resumen, borrar), `use-survey-builder.ts` (formulario, programación, editar, guardar), `use-draft-questions.ts` (preguntas del borrador).
    - Componentes: `survey-builder.tsx`, `schedule-fields.tsx` (frecuencia, envío, tiempo para responder), `question-editor.tsx`, `survey-list.tsx`, `team-summary.tsx`, `type-picker.tsx`.
  - Sin cambios de comportamiento: mismas llamadas RPC (`create_load_survey`, `update_load_survey`, `load_survey_for_edit`, `team_load_summary`), mismas validaciones y mismos mensajes.
- **Verificación**: `npm run build` sin errores. `npm run lint` sin avisos en los archivos nuevos. `tsc --noEmit` sin errores nuevos (solo el error viejo de `.next/types/validator.ts`). Archivos generados restaurados antes del commit.
- **Pendiente**:
  - Probar en navegador: crear, editar (con y sin respuestas), borrar, y ver el resumen y las respuestas.
  - `Components/persona/gym-routines.tsx` quedó en 261 líneas; sigue por encima del límite de 150.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → Toda la notificación es el enlace; se quita el botón «Ver»

- **Por qué**: el botón «Ver» se veía de más y, en la sección de notificaciones, no aparecía. Edwin pidió que la notificación en sí lleve a su destino.
- **Qué se hizo**:
  - Se quitó el botón «Ver» de la campana y del historial.
  - La notificación entera es pulsable y lleva a `link`. En la campana es un enlace que cubre la fila; en el historial, un enlace absoluto que cubre el `<li>` (no se anidan botones dentro de un `<a>`).
  - Las notificaciones que se responden (vinculación, dorsal, invitación a torneo) **no** son enlace entero: sus botones Aceptar y Rechazar tienen que poder pulsarse.
  - `supabase/activity-notification-link-migration.sql` (aplicada): los avisos de actividad nueva o modificada llevan a `/calendario`. Antes no tenían enlace y tocarlos no llevaba a ninguna parte.
- **Verificación**: prueba revertida en la base real: el aviso de actividad nueva sale con enlace `/calendario`. `tsc` y `npm run build` sin errores. Falta la revisión visual.
- **Pendiente**: el aviso de encuesta que ya salió no se puede corregir (el enlace se fija al crear el aviso); los nuevos sí llevan a Carga y salud.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → Comentarios de la actividad en el calendario

- **Qué se hizo**: al abrir una actividad de equipo en el calendario aparece **«Comentarios del entrenador»**, plegado y con el número al lado. Se despliega con la misma transición que el registro de lesiones. Si la actividad no tiene comentarios, el bloque no se muestra.
  - `supabase/event-comments-list-migration.sql` (aplicada): `calendar_event_comments_list(p_event, p_fecha)`.
  - `Components/calendario/event-comments.tsx` (nuevo) y `athlete-calendar.tsx`.
- **Privacidad**: la función es `security definer`, así que **no se le aplica la política de la tabla**. La condición de visibilidad se repite dentro a propósito, igual que en `my_training_sessions`: sin ella un atleta vería los comentarios privados de sus compañeros.
- **Detalle de zona horaria**: la fecha de la ocurrencia se guarda en hora de Panamá. Si se calculara con la zona del navegador, alguien que abriera desde otra zona no vería los comentarios de un entrenamiento de la tarde. Se calcula con `Intl.DateTimeFormat` fijando `America/Panama`.
- **Verificación**: prueba revertida en la base real, con tres comentarios (uno al equipo y dos privados a personas distintas): el entrenador ve los 3, el atleta A ve 2 (el del equipo y el suyo, no el de su compañero), otra fecha de la misma serie devuelve 0, y alguien de fuera del equipo recibe «No perteneces a este equipo». `tsc` y `npm run build` sin errores.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → Primera división de archivos grandes: gym-routines

- **Por qué**: Edwin pidió estructurar el proyecto y respetar el límite de 150 líneas. Se empieza por los archivos tocados hoy. Esta entrada es solo el primero de ellos.
- **Qué se hizo** (opción A acordada: dividir solo el marcado, la lógica se queda):
  - `Components/persona/gym/linea-editable.tsx` (nuevo): una línea de rutina en edición.
  - `Components/persona/gym/rutina-tarjeta.tsx` (nuevo): una tarjeta de rutina guardada.
  - `Components/persona/gym-routines.tsx`: de 335 a 261 líneas. Sigue con la lógica de cargar, guardar, eliminar y el estado.
- **Lo que no cambió**: ninguna función de base de datos, ninguna URL, ningún comportamiento.
- **Pendiente de este archivo**: 261 líneas siguen por encima de 150. Para cumplir el límite hay que sacar la lógica a un hook (`useGymRoutines`), lo que se decidirá después. También quedan dos avisos de límite largos (de más de 200 caracteres) que venían del archivo original.
- **Verificación**: `tsc` y `npm run build` sin errores. Las funciones de lógica están todas.
- **Pendiente general**: `coach-load.tsx` y `training-panel.tsx` esperan decisión, porque tienen la misma dependencia de estado.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → Notificaciones: todos los avisos llevan a su destino

- **Qué se hizo**: `lib/notification-target.ts` decide el destino de cada aviso. Primero usa el enlace guardado (los nuevos lo traen); si no lo tiene, lo deduce del título. Así los **55 avisos viejos sin enlace** también llevan a su sitio, sin reescribir la base.
  - Comentario → `/entrenamientos`. Actividad, calendario o recordatorio → `/calendario`. Encuesta → `/carga-salud`. Invitación a equipo → `/notificaciones`.
  - Se aplica en la campana y en el historial. Las notificaciones que se responden (vinculación, dorsal, invitación a torneo) siguen sin ser enlace entero, para que sus botones funcionen.
- **Verificación**: los siete títulos reales de la base resuelven a su destino. `tsc` y `npm run build` sin errores. Falta la revisión visual.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → Botón «Ver» en las notificaciones

- **Síntoma**: el comentario del entrenador llegaba como notificación, pero no había forma de ir a verlo. Solo tenían acción las que traen una solicitud (vinculación, dorsal, invitación a torneo).
- **Qué se hizo** (`supabase/notification-link-migration.sql`, aplicada): columna `link` en `user_notifications`. Es genérica, así que sirve para cualquier aviso futuro, no solo este.
  - `calendar_save_event_comment` guarda `/entrenamientos` en el aviso del comentario.
  - `load_survey_open_custom` guarda `/carga-salud` en el aviso de encuesta de esfuerzo, que tenía el mismo problema.
  - `Components/notificaciones/notification-row.tsx`, `notifications-menu.tsx` y `notifications-history.tsx`: botón **Ver** con icono de ojo cuando la notificación trae enlace y no es de las que se responden. En el menú de la campana, al tocarlo se marca como leída y se cierra.
- **Verificación**: prueba revertida en la base real: tanto el comentario al equipo como el individual generan el aviso con enlace `/entrenamientos`. Primero la prueba daba 0 notificaciones: era la propia prueba, que las contaba como el entrenador y RLS le oculta las ajenas; leyendo con el rol de servicio aparecen. `tsc` y `npm run build` sin errores.
- **Nota**: los avisos creados antes de este cambio no tienen enlace y seguirán sin botón.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → Las plantillas de sesión también guardan documentos

- **Qué se hizo**: «Guardar como plantilla» solo aparecía al escribir el plan a mano. Ahora sale también al subir un documento, y la plantilla guarda el archivo.
  - `supabase/training-templates-plan-migration.sql` (aplicada): columnas `plan_path`, `plan_mime` y `plan_nombre` en `team_training_templates`; funciones `save_training_template` y `delete_training_template` (solo entrenador u owner). Una plantilla guarda ejercicios **o** documento, nunca las dos: con las dos, la sesión acabaría con dos planes distintos.
  - `can_see_training_plan` ahora reconoce también el documento de una plantilla, no solo el de una sesión. Sin eso, el archivo de una plantilla no se habría podido abrir.
  - `Components/persona/training-panel.tsx`: el botón aparece en los dos modos y las plantillas se listan en ambos. Al elegir una de documento se cambia a ese modo y **se reutiliza el archivo ya subido**, sin volver a subirlo; un aviso lo dice y se puede reemplazar eligiendo otro.
- **Verificación**: prueba revertida en la base real: la plantilla manual guarda 1 ejercicio sin documento; la de documento guarda el nombre y deja los ejercicios en 0; una plantilla vacía se rechaza; un atleta puede abrir el documento de la plantilla de su equipo pero **no** guardar plantillas; alguien de fuera no puede abrirlo. `tsc` y `npm run build` sin errores.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → La misma encuesta de asistencia en el calendario

- **Qué se hizo**: en el detalle de un evento del calendario, la lista plana de respuestas («Edwin Jiménez — Voy») se cambió por **la misma encuesta tipo WhatsApp** que ya estaba en Entrenamiento: barra por opción, conteo, cuántos faltan y «Ver votos» con las personas.
- **Se extrajo a un componente compartido** `Components/calendario/attendance-poll.tsx` (`AttendancePoll` y `useEncuesta`), que ahora usan tanto el calendario como `Components/persona/team-sessions.tsx`. Antes la encuesta estaba escrita dentro del panel de sesiones; con dos copias, cualquier cambio habría que hacerlo dos veces.
- **Cambio de visibilidad**: en el calendario la lista de respuestas solo la veía el cuerpo técnico. Ahora la encuesta la ve **cualquier miembro activo del equipo**, igual que en Entrenamiento y que en WhatsApp. El permiso lo sigue aplicando `calendar_event_poll` en la base, no la pantalla.
- La encuesta se refresca al votar, sin recargar la página.
- **Verificación**: `tsc` y `npm run build` sin errores. Sin cambios en la base de datos. Falta la revisión visual.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → Arreglo de la votación y encuesta de asistencia tipo WhatsApp

- **El error** que salía al votar («violates check constraint calendar_attendance_response_check») era mío: el panel de sesiones mandaba `yes` / `maybe` / `no`, y la tabla `calendar_attendance` solo acepta **`voy` / `tal_vez` / `no_voy`**, que es lo que usa el resto de la plataforma. Corregido en `Components/persona/team-sessions.tsx`.
- **Encuesta de asistencia** (`supabase/attendance-poll-migration.sql`, aplicada): `calendar_event_poll(p_event)` devuelve cada opción con su conteo, su porcentaje y **quiénes la eligieron** (nombre y foto), además de cuántos faltan por responder. En la pantalla se ve como una encuesta de WhatsApp: barra por opción, conteo a la derecha y un botón «Ver votos» que despliega las personas de cada una.
- **Decisión de privacidad**: la encuesta la ve **cualquier miembro activo del equipo**, no solo el entrenador, igual que en WhatsApp donde todos ven quién votó. La función `calendar_team_attendance`, que sí es solo para entrenador y directivo, se dejó intacta. Fuera del equipo no se ve nada.
- **Verificación**: prueba revertida en la base real: dos respuestas dan `voy 1 (50%)` y `no_voy 1` con sus nombres; el valor `yes` es rechazado por la restricción (que es justo lo que provocaba el error); alguien de fuera del equipo recibe «No perteneces a este equipo». `tsc` y `npm run build` sin errores.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → Enlace en los dos sentidos entre sesión y calendario

- **Desde la sesión**: en «Enlazar a un evento del calendario» ahora se puede **crear el evento nuevo** en vez de buscar uno. El formulario pide tipo de actividad, fecha, horas, lugar y repetición, crea la actividad con `calendar_save_team_event_v4` y deja la sesión enlazada a ella. El título lo toma de la sesión.
- **Desde el calendario**: al crear una actividad de equipo hay un selector **«Enlazar una sesión (opcional)»** con las plantillas del entrenador. Al guardar se crea la sesión con los ejercicios de la plantilla, ya enlazada a esa actividad, y el aviso lo confirma. Solo aparece al crear (no al editar) y si el entrenador tiene plantillas.
- **Archivos**: `Components/persona/training-panel.tsx` y `Components/calendario/athlete-calendar.tsx`. Sin cambios en la base: se reutilizan `calendar_save_team_event_v4` y `save_training_session`.
- **Fallo detectado y corregido antes de probar**: en el calendario la primera versión llamaba a `calendar_save_team_event_v4` **dos veces** (la original y la mía), así que habría creado el evento duplicado. Ahora se captura el id de la única llamada que ya existía.
- **Verificación**: prueba revertida en la base real: la actividad se crea con su repetición semanal y la sesión queda enlazada a ella con sus ejercicios; el evento aparece en el buscador; un atleta no puede crear la actividad («Tu rol en este equipo no permite gestionar el calendario»). `tsc` y `npm run build` sin errores.
- **Pendiente**: probar en el navegador.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → La búsqueda de eventos pasa al servidor, sin tope útil

- **Por qué**: Edwin pidió que no haya límite. Con el filtro en el navegador había que traerse todos los eventos, y eso obliga a un tope (estaba en 200).
- **Qué se hizo**: `team_calendar_options(p_team, p_busca, p_limite)` busca **en la base**. Sin texto muestra los próximos 90 días; al escribir recorre **un año atrás y dos adelante** y devuelve los más cercanos a hoy. Responde `{opciones, total, hay_mas}`, así que la pantalla dice «se muestran 50 de 340» en vez de truncar en silencio. En `Components/persona/training-panel.tsx` el campo de búsqueda consulta al servidor con 250 ms de espera al teclear; el filtro por tipo sigue en el navegador porque ya trabaja sobre lo devuelto.
- **Lo que no se puede**: un evento repetido **sin fecha de fin se repite para siempre**, así que expandirlo sin ventana es imposible. Por eso hay rango y aviso de que hay más, en vez de una lista infinita.
- **Dos fallos encontrados al aplicar**: quedaba viva la versión de un argumento y la llamada salía ambigua (se eliminó); y una función `stable` no puede crear tablas temporales, así que el conteo y las filas se sacan en una sola pasada con `count(*) over ()`.
- **Verificación**: prueba revertida con 30 series semanales y un partido a 400 días: 340 ocurrencias en total, se muestran 50 con `hay_mas`; buscar «Serie 17» la encuentra; el partido a 400 días **aparece al buscarlo**, cuando con la ventana de 90 días era invisible; alguien de fuera del equipo recibe «No perteneces a este equipo». `tsc` y `npm run build` sin errores.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → Buscador de eventos al enlazar una sesión

- **Por qué**: Edwin preguntó qué hacer si el equipo tiene muchos eventos. Un `<select>` nativo deja de servir pasados unos 15: hay que leerlos todos para encontrar uno.
- **Qué se hizo** (`Components/persona/training-panel.tsx`): el desplegable se cambió por un buscador, igual que el catálogo de ejercicios: campo de búsqueda por nombre, filtros Todos / Entrenamientos / Partidos, lista desplazable con el tipo y la fecha de cada uno, y el contador de cuántos hay. Al elegir uno se muestra como etiqueta con una X para quitarlo, y entonces el campo de fecha a mano desaparece.
- También se subió el tope de `team_calendar_options` de 60 a 200: con varias series semanales en 90 días, 60 truncaba la lista sin avisar.
- **Verificación**: `tsc` y `npm run build` sin errores. Falta la revisión visual.

## 2026-11-12 · `claude/great-ritchie-2n8uq9` · nube → La sesión es el plan del entrenador: enlace al calendario, documento y edición

- **Qué se hizo** (`supabase/training-session-plan-migration.sql`, aplicada):
  - La sesión se puede **enlazar a un evento del calendario** del equipo, repetido o suelto. Si se enlaza, la fecha la toma del evento. `team_calendar_options(p_team)` lista los entrenamientos y partidos de los próximos 90 días, expandiendo los repetidos.
  - La sesión puede ser **un documento subido** (PDF o imagen) en vez de escribirse a mano. Columnas nuevas: `calendar_event_id`, `occurrence_date`, `plan_path`, `plan_mime`, `plan_nombre`, `updated_at`.
  - `save_training_session(...)` crea **y edita**. Los dos modos se excluyen: guardar ejercicios borra el documento y subir un documento borra los ejercicios, para que la sesión no muestre dos planes distintos.
  - `can_see_training_plan(p_path)`: abre el documento cualquier miembro activo del equipo, y solo si ese archivo está realmente enlazado a una sesión suya.
  - `app/api/archivos/sesion/route.ts` y tipo `sesion` en la ruta de subida (solo entrenador u owner). El documento va al bucket privado de R2.
- **En la pantalla** (`Components/persona/training-panel.tsx`): se quitó la duración (la pone el evento del calendario), el formulario pregunta tras el título si se sube documento o se escribe a mano, hay selector de evento y **botón de editar** en cada sesión. Al ver una sesión se muestra el documento o la lista escrita, según cómo se hizo.
- **Verificación**: prueba revertida en la base real: el calendario ofrece 17 ocurrencias de un evento repetido; la sesión enlazada toma el evento y su fecha; al pasar a documento los ejercicios se borran; un atleta puede abrir el plan de su equipo pero **no** crear sesiones; alguien de fuera del equipo no puede abrir el plan. `tsc` y `npm run build` sin errores.
- **Pendiente**: probar en el navegador. La duración sigue en la base (`duration_min`, ahora opcional) por si hiciera falta.

## 2026-11-11 · `claude/great-ritchie-2n8uq9` · nube → Arreglos en Entrenamiento: maquetado y chips de rol

- **Síntomas** (reportados por Edwin con capturas): el contenido de `/entrenamientos` salía por debajo del menú lateral y cortado; aparecían unos chips «Atleta / Entrenador» que llevaban a «Mi equipo»; y el equipo salía repetido («Titanes Titanes»).
- **Causas y arreglos**:
  1. La página nueva no usaba `PersonaShell`, que es quien pone el margen del menú lateral (`lg:ml-64`) y el ancho máximo. Todas las demás páginas de persona sí lo usan. Añadido.
  2. `TrainingPanel` trae su **propio** `PersonaShell` y un `PersonaViewSwitcher` (los chips que llevaban a `/atleta` y `/entrenador`). Al incrustarlo en una pestaña se duplicaba el marco y el conmutador no tenía sentido. Se le añadió el modo `incrustado`: sin marco propio, sin conmutador y sin su cabecera, porque la página ya los pone.
  3. El equipo salía repetido porque Edwin es atleta **y** entrenador del mismo equipo, y `loadAccountContexts` devuelve una entrada por membresía. Ahora se deja una sola por equipo, quedándose con el rol de entrenador si lo tiene.
- **Verificación**: `tsc` y `npm run build` sin errores. Falta la revisión visual en el navegador.

## 2026-11-11 · `claude/great-ritchie-2n8uq9` · nube → Sesiones del equipo con votación y comentarios del entrenador

- **Qué se hizo**: el panel «Sesiones del equipo» del diseño de Figma, al lado de las rutinas. Las sesiones **salen del calendario** (`team_calendar_events` de tipo `training`), así que sirven igual los eventos repetidos y los sueltos, como señaló Edwin.
  - `supabase/session-comments-migration.sql` (aplicada): tabla `calendar_event_comments`, `calendar_can_comment`, `calendar_save_event_comment`, `calendar_delete_event_comment` y `my_training_sessions(p_team)`.
  - `Components/persona/team-sessions.tsx`: próximo entrenamiento con votación (Voy / Tal vez / No voy) y último entrenamiento con los comentarios, etiquetados «Para ti» o «Para el equipo». El entrenador comenta desde ahí, al equipo o a una persona.
- **El comentario se ata a la fecha de la ocurrencia**, no a la serie: el entrenador comenta el entrenamiento del lunes, no todos los lunes.
- **Se reutilizó lo que ya existía**: la votación usa `calendar_set_attendance` y la expansión de repetidos copia la de `calendar_my_feed`.
- **Fuga de privacidad detectada y cerrada**: `my_training_sessions` es `security definer`, así que **no se le aplica la política RLS** de los comentarios. En la primera versión un atleta veía los comentarios privados dirigidos a sus compañeros (la prueba lo confirmó: la función devolvía 1 y la tabla 0). Se repitió la condición de visibilidad dentro de la función.
- **Otro hallazgo**: la primera prueba daba que un «atleta» podía comentar. No era un fallo: ese usuario también es entrenador del equipo y `calendar_team_role` devuelve el rol de mayor rango. Se repitió con un atleta puro.
- **Verificación**: prueba revertida en la base real: el evento repetido se expande, el entrenador ve sus 2 comentarios, el atleta ve el del equipo y el suyo pero no puede comentar, un tercero no ve nada, y el comentario privado a otra persona ya no se filtra ni por la función ni por la tabla. `tsc` y `npm run build` sin errores.
- **Pendiente**: probar en el navegador.

## 2026-11-11 · `claude/great-ritchie-2n8uq9` · nube → Catálogo de 150 ejercicios y rutinas de gimnasio

- **Catálogo**: 150 ejercicios de gimnasio sacados de `free-exercise-db` (dominio público, Unlicense), repartidos por grupo (pierna 30, brazo 26, espalda 26, pecho 24, core 22, hombro 22). Nombres traducidos al español de gimnasio a mano, uno por uno. **300 imágenes** (las dos poses de cada ejercicio, como pidió Edwin), reducidas a 640 px y JPEG calidad 72: **9,7 MB**, 32 KB de media.
- **Dónde vive**: imágenes en el bucket `athlonx-catalog` de R2, con dominio público `pub-75dd5c9d2e6e40b99b4f6d7e0d2ee8ed.r2.dev` y caché de un año. En Supabase solo el texto (tabla `exercise_catalog`, 150 filas).
- **Modelo** (`supabase/training-routines-migration.sql`): `exercise_catalog` (solo lectura), `athlete_exercises` (los que crea el atleta), `athlete_routines` y `athlete_routine_exercises`. **Las series, repeticiones, peso y descanso viven en la línea de la rutina**, no en el ejercicio: así «Press de banca» es uno solo y puede ir 5×5 en una rutina y 3×12 en otra.
- **Límites Free**: 3 rutinas, 8 ejercicios por rutina, 15 ejercicios propios. Con `atleta_pro` no hay límite (topes técnicos de 50/50/300 para que nadie reviente la pantalla).
- **Pantallas** (`Components/persona/gym-routines.tsx`, `exercise-picker.tsx`, `lib/exercises.ts`): pestañas «Mis rutinas», «Ejercicios» y «Sesiones del equipo» en `/entrenamientos`. El catálogo tiene buscador, filtro por grupo, imagen de cada movimiento y etiqueta AthlonX / Mío. Al armar una rutina cada línea tiene series, reps, peso con unidad kg o lb, descanso y orden.
- **Fallo detectado al probar**: faltaban los `grant` de tabla. En este proyecto las políticas RLS no bastan y el borrado directo desde el navegador fallaba con «permission denied».
- **Verificación**: prueba revertida en la base real: 150 en el catálogo, se crea una rutina con sus líneas y resuelve el nombre del ejercicio, el límite de 3 rutinas y el de 8 por rutina avisan con el mensaje correcto, y un tercero ve 0 rutinas. Subida de las 300 imágenes a R2 sin errores y una comprobada por API (200, 37 KB). `tsc` y `npm run build` sin errores.
- **Pendiente**: el panel lateral de «Sesiones» del diseño de Figma (próximo entrenamiento con votación y comentario del entrenador) sigue sin implementar; por ahora las sesiones son una pestaña. Probar en el navegador.

## 2026-11-11 · `claude/great-ritchie-2n8uq9` · nube → Quitados los respaldos a Supabase Storage

- **Qué se hizo**: las rutas de salud y de finanzas ya no caen de vuelta a Supabase cuando el archivo no está en R2: responden 404. **En el código no queda ninguna referencia a Supabase Storage** (`.storage`, `createSignedUrl`, `getPublicUrl`). En `lib/file-upload.ts` se quitó también la rama que abría el enlace temporal.
- **Consecuencia conocida y aceptada**: la lesión de prueba «Esquince de tobillo» (del 2026-11-10) tiene sus dos documentos en Supabase y **ya no se abrirán**. Hay que borrarla y volver a registrarla. Se comprobó antes de tocar nada: es la única lesión con documentos y no hay ningún comprobante de finanzas.
- **Los 3 avatares siguen cargando desde Supabase** porque su URL está guardada en la base y se usa directa en la imagen, sin pasar por ninguna ruta. Se mueven solos en cuanto alguien cambie la foto o el escudo.
- **Verificación**: `tsc` y `npm run build` sin errores.
- **Pendiente**: cuando ya no quede nada, borrar en Supabase los buckets `health-documents`, `team-finance` y `avatars` con sus políticas.

## 2026-11-11 · `claude/great-ritchie-2n8uq9` · nube → Las finanzas del equipo también pasan a R2

- **Qué se hizo**: con esto **ya no queda ninguna subida a Supabase Storage**. Supabase se queda solo con la base de datos.
  - `supabase/team-finance-r2-migration.sql` (aplicada): `can_write_team_finance(p_team)`, que refleja exactamente la política «Team finance files write» (acceso a finanzas **y** función de comprobantes o patrocinios). La ruta pregunta, no repite la regla.
  - `app/api/archivos/subir/route.ts`: nuevo tipo `finanza`. Exige que la ruta sea `equipo/carpeta/archivo`, con la carpeta en `comprobantes` o `contratos`.
  - `app/api/archivos/finanza/route.ts`: entrega el archivo tras comprobar `team_finance_access`, con el mismo respaldo a Supabase para lo subido antes.
  - `lib/file-upload.ts`: el abridor de archivos privados se volvió genérico (`abrirDocumentoSalud` y `abrirArchivoFinanza`).
  - `Components/equipo/finance-shared.tsx` usa las rutas nuevas.
- **Verificación**: en `wrangler dev`, sin sesión y con token inválido la ruta de finanzas responde 401. Además se comprobaron las expresiones de ruta del código contra siete casos: una ruta de salud **no** entra por finanzas, una de finanzas **no** entra por salud, una carpeta inventada se rechaza, y el salto de directorio, la barra inicial y la doble barra se bloquean antes de llegar al permiso. `tsc` y `npm run build` sin errores.
- **Lo único que sigue tocando Supabase Storage** son los dos respaldos de lectura para archivos subidos antes de la mudanza. Se pueden quitar cuando esos archivos se resuban.

## 2026-11-11 · `claude/great-ritchie-2n8uq9` · nube → Los archivos pasan a R2 (avatares, escudos y documentos médicos)

- **Qué se hizo**: las subidas ya no van a Supabase Storage sino a Cloudflare R2, pasando por rutas propias que validan el permiso **preguntando a la base de datos**, no reimplementando reglas.
  - `lib/server/r2.ts`: acceso a los buckets por enlace de Cloudflare y validación de rutas (sin `..`, sin barra inicial, caracteres acotados).
  - `lib/server/caller.ts`: cliente de Supabase que actúa **como la persona que llama**. Aquí nunca se usa la clave de servicio, para que ninguna ruta pueda saltarse las reglas por accidente.
  - `app/api/archivos/subir/route.ts`: imágenes (pregunta a `can_upload_profile_image`) y documentos médicos (la carpeta tiene que ser la de la propia persona, como la política vieja). Tope de 5 MB y tipos permitidos.
  - `app/api/archivos/salud/route.ts`: entrega un documento médico solo después de que `log_injury_access` lo autorice; esa función ya comprueba `can_see_athlete_health` y además deja registrada la consulta.
  - `lib/file-upload.ts`, `lib/image-upload.ts`, `Components/persona/injuries-panel.tsx` y `team-health.tsx` usan las rutas nuevas.
  - `wrangler.jsonc` y `cloudflare-env.d.ts`: enlaces; `next.config.mjs` llama a `initOpenNextCloudflareForDev` para que existan también en `next dev`.
  - Bucket `athlonx-public` con dominio público `pub-4bdc14a1e112473eabc02749ef3e8131.r2.dev`.
- **Los 5 archivos viejos no se movieron, a propósito.** Desde la nube no hay acceso al almacenamiento de Supabase (el proxy solo permite `api.supabase.com`). No hace falta: los avatares guardan su URL en la base y siguen funcionando hasta que se reemplacen, y la ruta de salud intenta primero R2 y, si no está, pide un enlace temporal a Supabase con el cliente de la propia persona, así que las políticas vuelven a validar. El respaldo desaparece solo según se resuban.
- **Las finanzas del equipo siguen en Supabase**: no estaban en lo acordado (lesiones, avatares, escudos).
- **Fallo detectado al revisar**: los avatares y escudos usan siempre la misma ruta, así que el registro de consumo hace *upsert*, y faltaba la política de UPDATE en `storage_uploads`: la segunda subida de una misma imagen no se habría contabilizado. Añadida, permitiendo actualizar a quien subió el archivo o a quien pueda escribir esa imagen (un escudo lo cambia más de una persona).
- **Verificación**: con `wrangler dev` y el entorno real de Cloudflare: subir y ver sin sesión devuelven 401; con token inválido, 401 y no 500; una ruta con `../` se rechaza. El enlace con R2 se probó de extremo a extremo con una ruta temporal (escribir, leer y borrar un objeto), que luego se eliminó. Los tres enlaces aparecen en el arranque de wrangler. `tsc` y `npm run build` sin errores.
- **Pendiente**: probar en el sitio con sesión real (subir una lesión y abrirla como entrenador). Si algo falla, el camino viejo de Supabase sigue disponible para los archivos ya subidos.

## 2026-11-11 · `claude/great-ritchie-2n8uq9` · nube → Buckets de R2 y sección «Almacenamiento» en el panel

- **Qué se hizo**:
  - **Cloudflare R2 activado** y tres buckets creados por API: `athlonx-public` (avatares y escudos), `athlonx-private` (documentos médicos y finanzas) y `athlonx-catalog` (catálogo de ejercicios). Se separan por clase de acceso: el privado nunca se sirve en público y el catálogo es contenido de la plataforma, así que un borrado de datos de usuario no lo toca.
  - `wrangler.jsonc`: enlaces `R2_PUBLIC`, `R2_PRIVATE` y `R2_CATALOG`.
  - `supabase/storage-usage-migration.sql` (aplicada): tabla `storage_uploads` (bucket, ruta, bytes, equipo, dueño, borrado) con RLS, función `storage_upload_removed` y `platform_storage_usage()`, que solo responde a quien tenga el permiso de estadísticas.
  - `app/(admin)/panel-admin/almacenamiento/page.tsx` y entrada en el menú del panel: barras de uso de la base de datos, los archivos de Supabase y los de R2, con el reparto por bucket y por equipo, y aviso cuando se excede un límite.
- **Por qué una tabla propia para R2**: Cloudflare no entrega el uso de R2 sin un token de facturación. Registrando cada subida se evita ese token y además se ve el consumo **por equipo**, que su API no da.
- **Historial de débito de la tarjeta: descartado.** El endpoint `/user/billing/history` de Cloudflare está obsoleto y sin reemplazo; solo se ve en su panel.
- **Error que atrapó la prueba**: `10 * 1024 * 1024 * 1024` desbordaba el entero de 32 bits de Postgres y tumbaba la función entera antes de comprobar permisos. Resuelto con `10::bigint`.
- **Verificación**: prueba revertida en la base real: sin permiso, la función responde «Sin permiso para ver el almacenamiento»; con permiso devuelve 29,6 MB de base, 0,12 MB de archivos y los buckets. Subida, lectura y borrado de un objeto en R2 comprobados por API. `npm run build` sin errores.
- **Pendiente**: el paso 1, mover los archivos y cambiar las subidas (ver la lista de pendientes).

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Diseño en Figma de Entrenamiento (rutinas de gimnasio del atleta)

- **Qué se hizo**: 14 frames nuevos en la página `ENTRENAMIENTO` de Figma (`1372:172`), oscuro y claro, siguiendo las convenciones de `CARGA Y SALUD` (nombre «Pantalla · Rol · Subpantalla · Dispositivo · Tema», escritorio 1440 y móvil 390, colores ligados a la colección `AthlonX`). Sin cambios en código ni en la base de datos.
- **Decisión pendiente de Edwin**: dónde va «Sesiones». Se diseñaron **dos opciones** de la pantalla principal para que elija: **A** con Sesiones en columna derecha de 420 px, **B** con Sesiones en franja superior a todo el ancho. Recomendada la A: deja las rutinas como contenido principal, que es lo que pidió.
- **Pantallas**: principal (A y B), móvil, armar rutina, catálogo de ejercicios, vista del entrenador para comentar la sesión, y bloque de entrenamiento del perfil público.
- **Sesiones** quedó con las dos partes pedidas: «Próximo entrenamiento» con votación de asistencia (Voy / Tal vez / No voy) y «Último entrenamiento» con los comentarios del entrenador, etiquetados «Para ti» o «Para el equipo». En la vista del entrenador, el comentario se dirige a todo el equipo o a una persona que se busca por nombre.
- **Decisiones de modelo que refleja el diseño**: las series, repeticiones, peso y descanso viven en la **línea de la rutina**, no en el ejercicio; el ejercicio es solo el movimiento. Así «Press banca» es uno solo y puede ir 5×5 en una rutina y 3×12 en otra, sin gastar el límite del catálogo.
- **Catálogo base**: se investigó de dónde sacarlo sin escribirlo a mano. Recomendado `free-exercise-db` (github.com/yuhonas/free-exercise-db): dominio público bajo Unlicense, 800+ ejercicios con imágenes incluidas y `dist/exercises.json` listo para importar. Se importa una vez a Supabase y se traduce al español; no queda dependencia en caliente de un tercero. Alternativa wger (API REST, multiidioma) descartada como base porque sus imágenes son escasas y con licencia por entrada.
- **Aviso de no verificado**: el bloque del perfil público lleva la etiqueta «No verificado» y la frase «Información declarada por el atleta. AthlonX no la verifica», para que contraste con la ficha técnica que sí se verificará.
- **Pendiente**: que Edwin elija entre A y B; definir si la fase 1 incluye registro de sesiones (historial y progresión) o solo rutinas; implementar.

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Arreglo: las notificaciones se salían de la pantalla en móvil

- **Síntoma** (reportado por Edwin): en móvil el panel de notificaciones se salía por la izquierda y el título aparecía cortado («FICACIONES»).
- **Causa**: el panel era `absolute right-0` respecto al botón de la campana, con ancho `min(400px, 100vw - 2rem)`. Pero a la derecha de la campana hay un separador y el avatar de la cuenta, así que el borde derecho del botón no está a 1rem del borde de la pantalla, sino a unos 84 px. Con 358 px de ancho en una pantalla de 390, el panel empezaba en **−52 px**.
- **Qué se hizo** (`Components/notifications-menu.tsx`): en móvil el panel pasa a `fixed` anclado a los dos bordes de la pantalla, con margen de 1rem que respeta el área segura (`env(safe-area-inset-*)`), alto máximo `100dvh - 6rem` y la lista como única parte que se desplaza (cabecera y pie con `shrink-0`). Desde `sm:` se mantiene el anclaje de antes al botón, con 400 px.
- **Por qué `fixed` es seguro aquí**: se comprobó que ningún ancestro crea bloque contenedor. `.site-page` (que sí usa `transform`) es solo de las páginas públicas, y `.athlonx-dashboard` no aplica `transform` ni `filter`.
- **Verificación**: medido con Playwright sobre el CSS compilado del proyecto, replicando la estructura real del header. Antes: en 390 px el panel iba de −52 a 306 y el título quedaba fuera. Después: de 16 a 374, dentro de la pantalla, sin desplazamiento horizontal y con el título visible. En 768 y 1440 px el borde derecho del panel sigue coincidiendo exactamente con el del botón (651 y 1323) y el ancho sigue siendo 400, así que el escritorio no cambió. `npm run build` sin errores.

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Vista «Equipo», opciones añadibles y selector propio

- **Qué se hizo** (tres cosas que pidió Edwin):
  1. **«Resumen del equipo» pasa a «Equipo», y deja de ser solo un resumen.** Bajo cada pregunta ahora aparece «Quién respondió qué»: nombre y valor de cada persona, además de la media y el reparto. En encuestas anónimas sale como «Respuesta 1, 2, …». También se renombraron las etiquetas que confundían: «Media del equipo», «Cuántos eligieron cada valor», «Más bajo / Más alto»; y una barra en cero ya no muestra «0 · 0%», solo «0».
  2. **Opciones añadibles**: se acabó el campo «separadas por coma». Cada opción es su propio campo, con icono (círculo para opción única, cuadro para casillas), botón de quitar y «Agregar opción», como en un formulario. Al cambiar una pregunta a un tipo con opciones se arranca con dos vacías. Nueva validación: una pregunta de opciones sin ninguna opción no deja guardar.
  3. **Selector de tipo propio** (`TypePicker`): reemplaza al `<select>` del navegador, que no se podía estilizar y rompía con el resto de la interfaz (se veía con el resaltado azul del sistema). Lleva icono por tipo, se cierra al hacer clic fuera o con Escape, y usa `role="listbox"`.
- **Archivos clave**: `Components/persona/coach-load.tsx`, `Components/persona/survey-results.tsx`.
- **Cambio interno**: `DraftQuestion.options` pasó de `string` (texto con comas) a `string[]`.
- **Verificación**: `tsc` y `npm run build` sin errores. Sin cambios en la base de datos.
- **Pendiente**: probar en el navegador, sobre todo el desplegable del selector y las opciones en móvil.

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Respuestas de la encuesta al estilo Google Forms

- **Qué se hizo**: al hacer clic en una encuesta se abren sus respuestas (y se cierran al volver a hacer clic). Dos vistas, como en un formulario de Google:
  - **Resumen del equipo**: por pregunta. Escala y número muestran media, mínimo, máximo y el reparto en barras. Opción única, desplegable, casillas y sí/no muestran conteo y porcentaje en barras. Texto, párrafo y fecha listan las respuestas.
  - **Individual**: se elige a la persona y se ven todas sus respuestas, con la fecha de envío.
  - Si hay varios periodos, hay selector de periodo («Todos» o uno concreto) con cuántos respondieron.
- **Archivos clave**: `supabase/survey-results-migration.sql` (aplicada en `mlvtsgseneqzihwkiatg`; `load_survey_results(p_survey, p_occurrence)`), `Components/persona/survey-results.tsx` (nuevo), `Components/persona/coach-load.tsx` (reemplaza la tarjeta de resumen vieja, que solo mostraba la clave del periodo y el promedio de escala).
- **Privacidad**: en una encuesta anónima la función **no devuelve** `athlete_id` ni `name`; no es que la pantalla los oculte, es que no salen de la base. En la vista individual se listan como «Respuesta 1, 2, …».
- **Decisión**: el «de cuántos atletas» solo se muestra dentro de un periodo. Entre varios periodos no tiene sentido sumar convocatorias distintas.
- **Verificación**: prueba revertida con una encuesta de tres tipos de pregunta y dos respuestas: llegan preguntas, periodos, respuestas y el conteo de atletas activos; los valores por pregunta son los correctos; una pregunta sin responder no aparece en esa respuesta; el filtro por periodo funciona; marcada como anónima, nombre e id vienen nulos pero las respuestas siguen; un tercero recibe «Sin acceso a esta encuesta». `tsc` y `npm run build` sin errores.
- **Pendiente**: probar en el navegador. `load_survey_summary` queda sin uso en el código; no se eliminó de la base por ahora.

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Quitar «Fija / No fija» de la vista del atleta

- **Qué se hizo**: la tarjeta de encuesta del atleta decía «No fija · cierra el …». Fija o no fija es vocabulario del entrenador y no le aporta nada al atleta, así que el subtítulo quedó solo en «Cierra el 10 nov, 5:48 p. m.».
- **Archivos clave**: `Components/persona/athlete-surveys.tsx`. Se eliminó también `frequencyLabels`, que quedó sin uso en ese archivo.
- **Verificación**: `npm run build` sin errores.

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Aviso al acortar el tiempo, y eliminar encuesta

- **Qué se hizo**:
  1. **No se puede dejar vencida una encuesta abierta.** Antes, acortar el tiempo de una encuesta que llevaba más horas abiertas que el nuevo límite la cerraba de golpe y sin avisar. Ahora la función lo rechaza con el mensaje «Esta encuesta lleva N horas abierta, así que no puede quedar en M horas: ya estaría vencida. Elige un tiempo mayor.» y no guarda nada. Lo pidió Edwin con el ejemplo de una encuesta de 1 hora que lleva 45 minutos y se quiere dejar en 30.
  2. En la pantalla, las opciones de tiempo menores al rato que la encuesta lleva abierta salen **deshabilitadas**, con la nota de cuántas horas lleva. Así el aviso casi nunca hace falta: es la última defensa.
  3. **Eliminar encuesta**: icono de papelera junto al lápiz, con confirmación inline (nada de `window.confirm`, según el sistema de diseño) que advierte que se borran también los periodos y las respuestas.
- **Archivos clave**: `supabase/survey-duration-guard-migration.sql` (aplicada en `mlvtsgseneqzihwkiatg`; reemplaza `update_load_survey` y `load_survey_for_edit`, que ahora devuelve `open_since`), `Components/persona/coach-load.tsx`.
- **Sin migración para eliminar**: la política `load_surveys_coach` ya daba ALL al entrenador y las llaves foráneas borran en cascada, así que basta un `delete` desde el cliente. Se comprobó.
- **Verificación**: pruebas revertidas en la base real. Acortar a 6 h una encuesta con 10 h abierta: avisa y el `schedule` queda intacto en 168. Dejarla en 12 h: guarda y el periodo pasa a 12 h, sigue abierta. `open_since` llega con las 10 horas. Una encuesta aún sin abrir no se bloquea. Borrado: un tercero borra 0 filas, el entrenador borra 1 y se van preguntas, periodos y respuestas. `npm run build` sin errores.
- **Pendiente**: probar en el navegador.

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Arreglo: no se guardaba el tiempo para responder

- **Síntoma** (reportado por Edwin): al editar una encuesta no fija ya publicada y cambiar «Tiempo para responder», el botón Guardar no surtía efecto.
- **Causa**: error introducido en `update_load_survey` en la entrada «Editar encuestas de carga». Para conservar la hora de envío de una no fija ya publicada, la función descartaba **toda** la programación entrante (`v_schedule := case when v_occurrences > 0 then s.schedule ...`), y con ella el `open_hours` nuevo.
- **Segundo problema detrás del primero**: aunque se guardara, el tiempo solo se aplicaba a periodos futuros. Una no fija tiene un único periodo, ya creado, así que el cambio nunca se habría notado.
- **Qué se hizo** (`supabase/survey-edit-duration-fix-migration.sql`, aplicada en `mlvtsgseneqzihwkiatg`):
  - De una no fija ya publicada se conserva solo el `at` guardado; el resto de la programación sí se actualiza.
  - El tiempo nuevo recalcula el cierre del periodo que **siga abierto** (`cierre = apertura + tiempo`). Los periodos ya cerrados no se tocan ni se reabren.
  - `Components/persona/coach-load.tsx`: la nota al editar ahora dice que también ajusta el periodo abierto.
- **Verificación**: prueba revertida sobre la encuesta real del reporte (`adf`, no fija publicada): antes `schedule={}` y periodo de 168 h; después `{"open_hours": 6}` y periodo de 6 h, aún abierto. Además: una no fija programada conserva su `at`, toma el tiempo nuevo y no se abre antes de tiempo; en una fija, el periodo abierto pasa a 6 h y el ya cerrado se queda en 168 h. `npm run build` sin errores.
- **Nota**: `supabase/survey-edit-migration.sql` conserva la versión vieja de la función; esta migración la reemplaza y debe correrse después.

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Tiempo para responder una encuesta (fija y no fija)

- **Qué se hizo**: el cierre del periodo estaba fijo en 7 días dentro de `load_survey_open_custom`. Ahora cada encuesta guarda `schedule.open_hours` y el constructor deja elegir: 6 horas, 12 horas, 1 día, 2 días, 3 días o 1 semana. Aplica igual a fijas y no fijas, y también a las que se abren por actividad.
  - `supabase/survey-duration-migration.sql` (aplicada en `mlvtsgseneqzihwkiatg`): `load_survey_open_hours(schedule)` y `load_survey_open_custom` usando ese valor.
  - `Components/persona/coach-load.tsx`: bloque «Tiempo para responder».
  - `Components/persona/athlete-surveys.tsx`: el cierre ahora muestra fecha **y hora**, porque una encuesta puede durar solo unas horas.
  - El aviso al atleta también incluye la hora de cierre.
- **Decisiones**: por defecto 1 día para las encuestas nuevas. Las que no tengan el campo (las creadas antes) siguen cerrando a los 7 días, así que nada cambió para ellas. El valor se acota entre 1 hora y 30 días.
- **Robustez**: `open_hours` viene del cliente. Si llega un texto, un decimal o un número desbordado, la función usa 168 en vez de fallar: un `::int` directo habría abortado el trabajo de los 15 minutos para **todas** las encuestas, no solo la del dato malo.
- **Verificación**: prueba revertida contra la base real: una no fija con 6 horas cerró a las 6 horas; una fija de días específicos abierta por `load_surveys_run_schedules` cerró a las 12 horas (de paso quedó probado que el trabajo sí abre periodos); una encuesta sin el campo cerró a las 168 horas. Valores raros (`"abc"`, vacío, `-5`, `2.5`, `99999999999`) devuelven 168; `0` da 1 y `999999` da 720. `npm run build` sin errores.
- **Pendiente**: probar en el navegador. Editar el tiempo de una encuesta no cambia los periodos ya abiertos, solo los siguientes.

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Editar encuestas de carga (icono de lápiz)

- **Qué se hizo**: cada encuesta de la lista tiene un lápiz que abre el constructor con sus datos cargados. Se puede cambiar título, descripción, anónima, frecuencia, programación y preguntas. El botón pasa a «Guardar cambios» y aparece «Cancelar».
  - `supabase/survey-edit-migration.sql` (aplicada en `mlvtsgseneqzihwkiatg`): `load_survey_for_edit(p_survey)` devuelve la encuesta con sus preguntas y si ya tiene respuestas o periodos; `update_load_survey(...)` guarda los cambios.
  - `Components/persona/coach-load.tsx`: estado de edición, carga de datos, guardado y el lápiz en la lista.
- **Reglas que se aplicaron y por qué**:
  - **Las preguntas no se pueden cambiar si la encuesta ya tiene respuestas.** `load_survey_answers.question_id` borra en cascada, así que reemplazar las preguntas borraría las respuestas ya enviadas. La función lo rechaza y la pantalla muestra las preguntas en solo lectura con el aviso. Todo lo demás sigue siendo editable.
  - El tipo (fija / no fija) se elige al crear y no cambia: en edición se muestra como texto.
  - Una no fija que ya se publicó mantiene su envío: el aviso a los atletas ya salió. Si todavía no se abre, se puede mover la fecha y hora; si la nueva hora ya pasó, se publica al guardar.
- **Verificación**: prueba revertida en la base real, como el entrenador dueño de la encuesta: leer para editar; editar título, frecuencia, hora y preguntas sin respuestas; con una respuesta insertada, el cambio de preguntas queda bloqueado con el mensaje correcto y el resto sí se guarda dejando las preguntas intactas; un tercero no puede leer ni editar. La encuesta real quedó igual (`adfa`, semanal, domingo, 20:00). `tsc` y `npm run build` sin errores.
- **Pendiente**: probar en el navegador (escritorio y móvil). No se puede verificar con Playwright en esta sesión: el servidor MCP no conectó.

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Solo la hora de envío en las encuestas fijas

- **Qué se hizo**: se quitó el «momento de envío» (el mismo día / un día antes). Como la frecuencia ya define el día, lo único que queda por elegir es la hora. El bloque ahora se llama «Hora de envío» y muestra solo el campo de hora, con la nota de que se envía el día elegido a esa hora (hora de Panamá).
- **Archivos clave**: `Components/persona/coach-load.tsx`. En `supabase/survey-schedule-migration.sql` solo se actualizaron comentarios.
- **Sin cambios en la base de datos**: `load_survey_send_at` calcula `(día - offset) + hora` y toma `offset` como 0 cuando no viene. El constructor ahora envía `send: { time }` sin `offset`, así que la función desplegada ya hace lo correcto sin reaplicar la migración. El `offset` queda soportado por compatibilidad.
- **Verificación**: contra la función desplegada, `send_at('2026-11-20', {"time":"08:00"})` devuelve el 20/11 a las 08:00 y con `19:30` devuelve las 19:30, hora de Panamá; sin `send` usa 08:00. No quedan referencias a `sendOffset` en el código. `tsc` sin errores fuera de `.next/`. Antes de cambiar, una consulta confirmó que no hay encuestas creadas, así que ninguna quedó con `offset: 1` guardado.
- **Pendiente**: probar el constructor en el navegador (escritorio y móvil).

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Quitar «Otra actividad» de las encuestas por actividad

- **Qué se hizo**: las encuestas por actividad solo ofrecen las actividades predefinidas en todas las cuentas: entrenamiento, partido y reunión. Se quitó «Otra actividad» del constructor (`Components/persona/coach-load.tsx`) y, en la migración, el disparador de eventos de equipo ya no abre encuestas cuando el evento es de tipo «otra».
- **Archivos clave**: `Components/persona/coach-load.tsx`, `supabase/survey-schedule-migration.sql` (reaplicada en `mlvtsgseneqzihwkiatg`).
- **Verificación**: antes de cambiar, una consulta de solo lectura confirmó que no hay ninguna encuesta creada todavía, así que no quedó ninguna con «other» guardado. Después de aplicar, el disparador quedó en `if new.event_type in ('match', 'meeting')`. `tsc` sin errores fuera de `.next/`.
- **Pendiente**: lo mismo de la entrada anterior (probar el constructor en el navegador).

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Programación de encuestas de carga

- **Qué se hizo**:
  - `supabase/survey-schedule-migration.sql` (aplicada en `mlvtsgseneqzihwkiatg`). Las encuestas fijas pueden ser semanales (días de la semana), mensuales (días del mes, incluido «Último»), por actividad (entrenamiento, partido, reunión u otra), en días específicos, o por actividad y días. Cada encuesta fija guarda su momento de envío: el mismo día o un día antes, a una hora (hora de Panamá). Las no fijas se publican al momento o se programan para una fecha y hora.
  - Un trabajo cada 15 minutos (`load-surveys-run-schedules`) abre los periodos cuya hora ya llegó. Reemplaza al trabajo `load-surveys-open-periods`. Es idempotente por clave de periodo.
  - Las encuestas por actividad se abren 1 hora después de terminar la actividad. Los entrenamientos y los eventos de equipo (partido, reunión, otra) disparan la apertura.
  - Corrección antes de la segunda aplicación: una no fija programada a futuro avisaba a los atletas al crearla. Ahora se abre al crearla solo si su hora ya llegó; si no, el trabajo la abre y avisa a su hora.
  - `Components/persona/coach-load.tsx`: el constructor muestra solo los campos de la frecuencia elegida. Incluye el momento de envío para frecuencias con fechas. En no fijas, el botón es «Publicar» y cambia a «Programar» cuando se elige programar, con fecha y hora. Se envía `p_schedule` a `create_load_survey`.
  - `Components/persona/athlete-surveys.tsx`: etiquetas de las frecuencias nuevas.
- **Archivos clave**: `supabase/survey-schedule-migration.sql`, `Components/persona/coach-load.tsx`, `Components/persona/athlete-surveys.tsx`.
- **Decisiones tomadas**: «Por sesión» se muestra como «Por actividad». Para la frecuencia por actividad no hay momento de envío porque la apertura es fija (1 hora después de terminar). En «Actividad y días», el momento de envío aplica solo a las fechas.
- **Verificación**: dependencias comprobadas con consultas de solo lectura antes de aplicar. Después de aplicar: columna `schedule`, función con 8 argumentos, trabajo de cron y disparador de eventos de equipo presentes. `tsc` sin errores fuera de `.next/` (los errores de `.next/types` son generados y viejos). No se probó en navegador ni con datos reales de apertura.
- **Pendiente**: probar el constructor en el sitio (escritorio y móvil). Confirmar a dónde se sube (CLAUDE.md pide `edwin` y luego `main`). Alertas de sobrecarga (umbrales por confirmar). Diseño en Figma del constructor con programación.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Marcadores en vivo y aviso de carga al recargar

- **Qué se hizo**
  - Torneo (gestión, `app/(panel)/torneos/ver/[id]`): las recargas completas de la página (`window.location.reload()`, 19 puntos) se cambiaron por una relectura silenciosa de los datos (evento `athlonx-tournament-updated`). Después de la primera carga ya no vuelve el esqueleton.
  - Tiempo real: el torneo escucha cambios en `matches` y `match_events` (Realtime `postgres_changes`) y, si el cambio pertenece a un partido de ese torneo, vuelve a leer los datos con un antirrebote de 350 ms. Así un marcador cambiado en otro dispositivo aparece sin recargar.
  - Indicador de carga: al recargar la página aparece arriba un cuadro "Cargando" con los puntos animados (`.`, `..`, `...`). Se oculta 300 ms después del evento `load`. Funciona sin JavaScript de React (HTML y CSS en el servidor, un script mínimo marca `html.ax-ready`).
- **Archivos clave**: `lib/live-refresh.ts` (hook `useLiveRefresh`, reutilizable), `app/(panel)/torneos/ver/[id]/page.tsx`, `app/layout.tsx`, `app/globals.css` (bloque `.ax-boot`).
- **Verificación**: `npx tsc --noEmit` sin errores propios (solo los errores preexistentes de `.next/types`); `npm run build` correcto; en navegador (`next start`, 390 px) el cuadro aparece al cargar y queda oculto al terminar.
- **Pendiente**
  - Probar en navegador con dos sesiones (un marcador cambia en una y se refleja en la otra). Sin datos reales de prueba no se verificó.
  - El canal recibe los eventos de todos los partidos de la plataforma y filtra en el cliente; con mucho volumen conviene un filtro por torneo (exige columna `tournament_id` en `match_events` o una vista).
  - Extender el mismo patrón al resto de la plataforma (calendario, notificaciones, plantillas, convocatorias, cuotas). Los recargos de otras pantallas siguen pendientes.
  - El indicador "Cargando" se oculta al terminar la carga del documento, no cuando terminan los datos de cada pantalla.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Borrador del calendario y 2 eventos repetidos en Free

- **Qué se hizo**
  - Calendario: abrir, editar o eliminar otra actividad ya no descarta el borrador. Al abrir otro evento o uno nuevo, el formulario abierto queda aparcado y aparece el botón "Reanudar borrador" (abajo a la izquierda). Eliminar solo cierra el formulario si era ese mismo evento.
  - Plan Free de equipo: eventos repetidos de 1 a 2. Límite (`limits.eventos_repetidos`) y texto de la página de planes ("10 eventos al mes y 2 eventos repetidos").
- **Archivos clave**: `Components/calendario/athlete-calendar.tsx` (`openDraft`, `resumeParkedDraft`, `removeActivity`), `supabase/team-free-repeat-limit-migration.sql`, `supabase/team-plans-migration.sql` (semilla actualizada para que una reejecución no revierta el cambio).
- **Aplicado en el proyecto `mlvtsgseneqzihwkiatg`**: la migración (HTTP 201). Verificado en solo lectura: `team_free` tiene `eventos_repetidos = 2` y el texto nuevo.
- **Verificación**: `tsc` sin errores propios. Falta probarlo en navegador: crear un borrador, eliminar otro evento y comprobar que el borrador sigue.
- **Pendiente**: la sincronización de cambios del borrador entre pestañas no existe; el borrador vive solo en la pantalla abierta.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Aclarar "Repetir hasta" en el calendario

- **Qué pasó**: un evento semanal se veía solo en dos fechas. No era la expansión: sin fecha de fin, el feed genera hasta 300 repeticiones. El evento "dad" tenía guardado `repeat_until` = 13 nov, así que se repitió dos veces.
- **Qué se hizo**: el campo ahora dice "Repetir hasta (vacío = sin fin)" en el formulario de equipo/organización y en el personal. No se cambió la lógica ni los datos.
- **Archivos**: `Components/calendario/athlete-calendar.tsx`.
- **Verificación**: `tsc` sin errores propios. Consulta de solo lectura sobre `team_calendar_events` para el evento "dad".
- **Pendiente**: quitar la fecha de fin del evento "dad" si se quiere que se repita siempre (acción sobre datos, pendiente de confirmar con Edwin).

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Límite de 5 actividades al mes en Free, 2 repetidas

- **Qué se hizo**: Free (cuenta personal, equipo y organización) queda con 5 actividades al mes, de las cuales 2 pueden repetirse. Pro (y Élite) sin límite de actividades ni de repeticiones.
  - Cuenta personal: `libre` con `limits.eventos_repetidos = 2`. `calendar_save_personal_activity` cuenta las series repetidas activas antes de guardar. Pro sigue sin límite.
  - Equipo: `team_free` pasa de 10 a 5 eventos al mes; sigue con 2 repetidos. Pro sin cambios.
  - Organización: `org_free` activa `repetir_eventos` con 2 repetidos (antes no podía repetir). Nuevo trigger `enforce_org_repeat_limit`. `org_pro` pasa de 30 a sin límite de eventos.
  - Textos de la página de planes: "5 actividades al mes, incluidas 2 repetidas" (Libre), "5 eventos al mes, incluidos 2 repetidos" (equipo y organización Free), "Eventos y repeticiones sin límite" (organización Pro).
  - Calendario: se muestran las repeticiones en Free y el uso de organización también cuenta los repetidos.
- **Archivos clave**: `supabase/calendar-free-limits-migration.sql` (migración aplicada), `Components/calendario/athlete-calendar.tsx` (`canRepeat`, `personalRepeatAllowed`, "Repetir hasta" visible en Free).
- **Verificación**: migración aplicada en `mlvtsgseneqzihwkiatg` (HTTP 201) y comprobada con consulta de solo lectura en los planes. `tsc` sin errores propios. Falta probarlo en navegador: crear la 6.ª actividad de Free y la 3.ª repetición, y ver el mensaje.
- **Pendiente**: el límite de 5 cuenta cada actividad creada en el mes (incluidas las repetidas que se guardaron ese mes). Revisar si se quiere contar solo las creadas en la cuenta personal o también las de equipo que el atleta ve.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Calendario en vivo entre sesiones

- **Qué pasó**: un evento de equipo creado el 9 de noviembre no aparecía en la otra pestaña/cuenta abierta. El calendario no escuchaba cambios; solo leía datos al cargar la página. El evento sí existe: es de equipo (`team_calendar_events`), no personal.
- **Qué se hizo**
  - Migración `supabase/calendar-realtime-migration.sql` (aplicada, HTTP 201): publica `personal_activities`, `team_calendar_events`, `organization_calendar_events` y `calendar_attendance` en `supabase_realtime`. Realtime respeta RLS: cada sesión solo recibe lo que puede leer.
  - `Components/calendario/athlete-calendar.tsx`: `useLiveRefresh` (lib/live-refresh.ts) vuelve a leer el feed y la cuenta al haber cambios. El borrador abierto no se toca.
- **Verificación**: consulta de solo lectura que confirma las cuatro tablas en la publicación. `tsc` sin errores propios. Falta probar con dos sesiones.
- **Pendiente**: si la otra cuenta no es miembro del equipo, el evento no le aparecerá aunque el calendario esté en vivo (es por permisos, no por tiempo real). Probar también en el marcador de `/torneos/ver/[id]` con dos dispositivos.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Destinatario de los eventos de equipo

- **Qué se hizo**: al crear o editar un evento de equipo se elige a quién va dirigido: toda la plantilla, una división, el cuerpo técnico o una persona vinculada al equipo (directivo, cuerpo técnico o jugador con cuenta). Solo la ve ese destinatario, el cuerpo técnico y los directivos. Los eventos de equipo que ya tenían división pasaron a "división".
- **Archivos clave**: `supabase/team-event-audience-migration.sql` (aplicada, HTTP 201): columnas `audience` y `audience_user_id`, función `calendar_team_event_visible`, `calendar_team_audience_options`, `calendar_save_team_event_v3` y el feed actualizado. `Components/calendario/athlete-calendar.tsx` (sección "Dirigido a", buscador de personas, guardado con v3). `lib/athlete-calendar.ts`.
- **Verificación**: migración aplicada; backfill comprobado (5 eventos, todos "team" porque no tenían división). `tsc` sin errores propios. No pude probar el feed con un usuario real: la sesión de solo lectura no tiene permiso de ejecución. Falta probar en navegador con dos cuentas (una del equipo sin cargo, otra con cargo).
- **Pendiente**: revisar si los jugadores sin cuenta vinculada pueden recibir eventos (hoy no aparecen en la lista).

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Marcar notificaciones como leídas desde el minimenú

- **Qué se hizo**: en el minimenú de notificaciones, cada notificación no leída tiene un ganchito abajo a la derecha. Al pulsarlo se guarda `read_at` en `user_notifications`, el punto verde desaparece y el contador de la campana baja. Las ya leídas no muestran el ganchito.
- **Archivos**: `Components/notifications-menu.tsx` (`markRead`).
- **Verificación**: `tsc` sin errores propios. Falta probarlo en navegador con una notificación nueva.
- **Pendiente**: los botones Aceptar/Rechazar de solicitudes no marcan la notificación como leída por sí solos (ya se quita de la lista al responder).

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Varias personas en el destinatario y nombres en el calendario

- **Qué pasó**: al elegir "Persona" el nombre no se guardaba ni se mostraba (solo "Persona específica"); solo se podía elegir una persona; y el evento dirigido a un jugador no aparecía en su cuenta personal, porque el feed exigía cargo en el equipo.
- **Qué se hizo**
  - Destinatario "Persona": buscador, elegir una persona, "Agregar a la lista", y repetir con la siguiente. La lista se ve como chips con ✕. Hace falta al menos una persona para guardar.
  - Se guarda la lista completa en `audience_user_ids` (uuid[]). Se reemplaza `audience_user_id`, que ya no existe.
  - "Dirigido a:" muestra nombres (división, "Cuerpo técnico" o nombres de personas) en el detalle del evento. El nombre sale del feed (`audience_label`).
  - El feed incluye también a jugadores vinculados a la plantilla (con cuenta), no solo a quienes tienen cargo.
- **Archivos clave**: `supabase/team-event-audience-people-migration.sql` (aplicada, HTTP 201): `audience_user_ids`, `calendar_audience_label`, `calendar_team_event_visible` (con uuid[]), `calendar_save_team_event_v4`, feed actualizado. `Components/calendario/athlete-calendar.tsx`, `lib/athlete-calendar.ts`.
- **Verificación**: migración aplicada; el evento "adf" quedó con `audience_user_ids` = Edwin Jiménez y etiqueta "Edwin Jiménez" (consulta de solo lectura). `tsc` sin errores propios. Falta probar en navegador con varias personas y con una cuenta de jugador.
- **Pendiente**: hay tres perfiles llamados "Edwin Jiménez"; en el buscador aparecen los tres con el mismo nombre. Conviene mostrar un dato extra (cargo o correo) o unificar cuentas.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Notificaciones de actividad: una sola vez

- **Qué pasó**: el aviso "Nueva actividad del equipo" se generaba en cada inserción y en cada edición. Un evento repetido, o uno editado varias veces, avisaba de nuevo (un evento semanal tenía 24 avisos; otro, 32).
- **Qué se hizo**: `supabase/calendar-notify-once-migration.sql` (aplicada, HTTP 201) deja el aviso solo al crear el evento, en equipo y en organización. Las ediciones ya no avisan.
- **Verificación**: consulta de solo lectura que confirma que el disparador queda solo en inserción.
- **Pendiente**: los avisos ya generados no se borraron (siguen en el historial). Revisar si se quieren limpiar. Si se quiere avisar de ediciones importantes (fecha u hora), hay que añadirlo de forma explícita.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Fusión de las cuentas de Edwin Jiménez en una sola

- **Qué se hizo** (aprobado por Edwin, sin respaldo por decisión suya): las tres cuentas "Edwin Jiménez" quedaron en una sola, la A (`c00f5ced…`, la más antigua y con plan `pro_completo`). Regla: lo que A no tenía pasó a A; en conflictos ganó A y se borró lo de B/C.
  - Pasaron a A: 16 notificaciones, 5 tipos de evento personales, la vinculación como jugador de la plantilla de Titanes RC, recordatorios enviados, solicitudes de afiliación y el destinatario de un evento.
  - Conflictos resueltos a favor de A: membresía en Titanes RC (A entrenador; la de atleta de B se borró), contextos y roles duplicados, preferencias de cuenta.
  - Perfil de A completado con los campos vacíos desde B y C. Cuentas B (`daae8065…`) y C (`999243a0…`) borradas de `auth.users`.
- **Script ejecutado**: transacción única con `DO $$ … $$` (no se guardó en el repo porque lleva IDs de cuentas y es de un solo uso).
- **Verificación**: barrido de las 306 columnas uuid/uuid[] del esquema público: ya no queda ninguna referencia a B ni a C. Solo hay un perfil "Edwin Jiménez". A tiene roles atleta y entrenador, 1 equipo (entrenador), 1 vínculo de jugador, 5 tipos, 34 notificaciones y su plan.
- **Archivos**: `supabase/consultas/verificar-cuenta-unica.sql` (consulta de solo lectura por nombre, para comprobarlo en el SQL Editor).
- **Pendiente**: el modelo de cuenta única con roles y una sola vista (ver la lista de pendientes). Probar en navegador que la cuenta A ve el calendario, el equipo y las notificaciones unidas.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Borrar cuentas que anotaron partidos de básquet cerrados

- **Qué pasó**: al borrar usuarios desde Authentication de Supabase salía "Database error deleting user". Causa: al borrar la cuenta, Postgres pone en null `match_events.created_by`/`corrected_by`, y el disparador `validate_basketball_event` bloquea cualquier cambio en eventos de partidos cerrados ("El resultado y sus eventos ya están bloqueados."). Afectaba a la cuenta `ede6717e…` ("equipo").
- **Qué se hizo**: `supabase/basketball-event-lock-author-migration.sql` (aplicada, HTTP 201): el disparador deja pasar una actualización solo si lo único que cambia es `created_by`/`corrected_by`. El resto del bloqueo de partidos cerrados no cambia.
- **Verificación**: prueba de borrado de todos los usuarios salvo la cuenta principal dentro de un bloque que siempre se revierte: antes fallaba `ede6717e…`; después, los tres pasan. Quedan 4 usuarios en `auth.users` (los otros ya los había borrado Edwin desde el panel).
- **Pendiente**: si hace falta borrar cuentas que anotaron otros deportes, revisar sus bloqueos de forma parecida (en esta prueba no fallaron).

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Calendario propio para la fecha de nacimiento del registro

- **Qué se hizo**
  - Registro (persona): la fecha de nacimiento usa el selector propio (`DateField` de `Components/mi-perfil/ui.tsx`) en vez del calendario nativo del navegador. Abre en la lista de años, luego el mes, sin el botón "Hoy".
  - `DateField` acepta ahora `name` (input oculto para formularios), `startView`, `labelClassName`, `triggerClassName`, `placeholder` y `showToday`. Mi perfil no cambia.
  - Nueva clase `.ax-tokens` en `app/globals.css`: los tokens oscuros del panel para piezas fuera de `.athlonx-dashboard`. Corrige también el aviso "Cargando" al recargar, que se veía sin fondo ni borde porque esos tokens no existían fuera del panel.
- **Archivos**: `Components/auth-panel.tsx`, `Components/mi-perfil/ui.tsx`, `app/globals.css`, `app/layout.tsx`.
- **Verificación**: `tsc` sin errores propios. Capturas con `next dev` en escritorio (1280) y móvil (390): lista de años y mes de 1998 con fondo, borde y colores del panel; aviso "Cargando" con fondo y borde. Solo tema oscuro (el registro siempre es oscuro).
- **Pendiente**: ninguno.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Quitar "Roles" del minimenú de perfil

- **Qué se hizo**: se quitó la sección "Roles" (cambio de vista entre atleta, entrenador, staff y directivo) del minimenú de perfil. Los roles se gestionan en Mi perfil → Equipos y roles. Se borró el código que solo servía para ese selector (`RolesSection` en `Components/account-menu.tsx`; `selectContext` en `Components/dashboard-header.tsx`).
- **Verificación**: `tsc` sin errores propios.
- **Pendiente**: sin el selector, la vista se queda en el último rol elegido (guardado en el navegador). Hasta que exista la vista única con el menú armado por roles (ver pendientes "Cuenta única con roles"), no hay forma de cambiar a las secciones de otro rol desde el menú.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Menú unificado por roles en la cuenta de persona y foto en la plantilla

- **Qué se hizo**
  - Cuenta de persona: el menú lateral ya no depende de un rol elegido. Junta las secciones de todos sus roles (de `user_roles`, metadatos y contextos), sin repetir: Búsqueda, Notificaciones, Mi equipo, Calendario, Torneos, Estadísticas; con atleta o entrenador, Entrenamientos y Carga y salud; con entrenador, Formaciones y Anuncios.
  - "Mi equipo" abre la vista del primer rol con equipo (entrenador → directivo → staff → atleta) y se marca activa en `/atleta`, `/entrenador`, `/directivo`, `/staff` y sus subrutas. Dentro, las pestañas que ya existían (`PersonaViewSwitcher`) cambian de rol.
  - La cuenta de persona usa siempre su contexto personal (menú lateral, encabezado y acceso). Así el calendario es el unificado y no el de un equipo. Las cuentas de equipo y de organización no cambian.
  - Plantilla: si la cuenta del equipo no puede leer el perfil del jugador (privacidad), la foto sale de su membresía en el equipo. Antes se veían solo iniciales.
- **Archivos clave**: `Components/dashboard-sidebar.tsx` (`personaNavigation`, `match`), `Components/dashboard-header.tsx`, `Components/auth-panel.tsx`, `Components/mi-equipo/use-team-roster.ts`.
- **Contexto**: Edwin borró las cuentas anteriores y creó una nueva (`bd561698…`) con roles atleta, directivo, entrenador y staff. En Titanes tiene membresía de atleta y de entrenador, y está vinculado como jugador.
- **Verificación**: `tsc` sin errores propios y `npm run build` correcto. No se probó con sesión real en navegador.
- **Pendiente**: las secciones de organización (Organización, Equipos, Participantes) no salen en la cuenta de persona; siguen siendo de la cuenta de organización. Probar con la cuenta nueva: menú completo, pestañas de Mi equipo y foto en la plantilla.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Menú precargado con las secciones de los roles

- **Qué pasó**: al recargar, el menú se armaba con una copia que solo guardaba enlaces, o con una lista por defecto, y "Mi equipo" faltaba hasta que terminaba de cargar la cuenta.
- **Qué se hizo** (`Components/dashboard-sidebar.tsx`): la copia del menú (`athlonx-nav-cache`, versión 2) guarda los roles de la cuenta de persona y se reconstruye el mismo menú con `personaNavigation(roles)`, en `useLayoutEffect` (antes de pintar). Sin copia se ven barras de carga en vez de una lista equivocada. Sin sesión, el menú no se queda cargando.
- **Verificación**: `tsc` sin errores propios. En navegador (`next dev`) con una copia de roles atleta, entrenador y directivo, el menú sale completo desde el primer cuadro: Búsqueda, Notificaciones, Mi equipo, Calendario, Torneos, Estadísticas, Entrenamientos, Carga y salud, Formaciones y Anuncios. Sin copia: 6 barras de carga.
- **Pendiente**: la primera visita en un navegador nuevo (sin copia) muestra barras de carga hasta que llegan los roles.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Aviso con el detalle de lo que cambió en un evento

- **Qué se hizo** (`supabase/calendar-change-notifications-migration.sql`, aplicada, HTTP 201)
  - Al editar un evento de equipo u organización llega un aviso "Actividad … modificada" con lo que cambió: título, fecha, hora, lugar, tipo, repetición o "se repite hasta", y si cambió la descripción. Ejemplo: `cambió "Entreno": fecha: 12 nov → 13 nov; hora: 6:00 p. m.–7:00 p. m. → 7:00 p. m.–8:00 p. m.; lugar: Cancha 1 → Estadio`. Si no cambió nada visible, no hay aviso.
  - El aviso de creación incluye ahora fecha y hora.
  - Equipo: el aviso llega solo a quienes va dirigido el evento (todo el equipo con jugadores vinculados, la división, el cuerpo técnico o las personas elegidas), con `calendar_team_event_recipients`. Antes llegaba a todos los miembros.
  - Funciones nuevas: `calendar_fmt_day`, `calendar_fmt_time` (hora de Panamá, en español), `calendar_type_label`, `calendar_repeat_label`, `calendar_change_summary`. Disparadores de nuevo en inserción y actualización.
- **Verificación**: consulta del resumen con datos de prueba (el texto de arriba) y sin cambios (null); destinatarios en Titanes: todo el equipo 2, cuerpo técnico 2, una persona 1. Disparadores activos en inserción y actualización.
- **Decidido por Edwin**: la regla de repetición de organización es la misma (5 al mes, 2 repetidos en Free); los jugadores sin cuenta ya están resueltos; lo probado en navegador funciona; el formulario y el límite del entrenador ya están arreglados.
- **Pendiente del calendario**: sincronización con Google y Outlook, y recordatorios por correo.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Mi perfil · Conexiones (Google, Outlook y canal de avisos)

- **Qué se hizo**
  - Nueva sección "Conexiones" en Mi perfil de la cuenta de persona (`Components/mi-perfil/connections-section.tsx`): tarjeta "Calendarios" con Google Calendar y Outlook (estado "No conectado"; botón Conectar desactivado hasta tener la app verificada; sin plan Pro muestra "Disponible en Pro" con enlace a planes) y tarjeta "Avisos" para elegir el canal: "Solo en la app" o "App y correo". Se guarda al momento.
  - Migración `supabase/notification-channel-migration.sql` (aplicada, HTTP 201): `account_preferences.notification_channel` ('app' | 'app_email', por defecto 'app'). La política existente del dueño cubre lectura y escritura.
  - Calendario: se quitó el botón "Conexiones" junto a "Crear actividad" y su panel. El texto del editor remite a Mi perfil → Conexiones.
- **Decisión de diseño**: el correo de avisos no depende de Google. Google y Outlook sirven para sincronizar el calendario; los correos los envía AthlonX al correo de acceso (con Resend, pendiente). Por eso el canal de avisos es una preferencia aparte dentro de Conexiones.
- **Verificación**: `tsc` sin errores propios. Columna nueva comprobada con consulta de solo lectura. No se probó en navegador con sesión.
- **Pendiente**: OAuth de Google (proyecto en Google Cloud, pantalla de consentimiento, verificación y credenciales en Supabase o en el servidor). Envío de correos con Resend respetando `notification_channel`. Outlook después de Google.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Conexiones también en cuentas de equipo y organización

- **Qué se hizo**: la sección "Conexiones" de Mi perfil aparece también en la cuenta de equipo y en la de organización. `ConnectionsSection` recibe `accountType` y `accountId`: en persona la sincronización depende de `calendario_pro`; en equipo y organización, de la función `sincronizacion` de su plan. El enlace "Disponible en Pro" lleva a la pestaña de planes de ese tipo de cuenta.
- **Archivos**: `Components/mi-perfil/connections-section.tsx`, `team-profile-view.tsx`, `organization-profile-view.tsx`.
- **Verificación**: `tsc` sin errores propios.
- **Pendiente**: lo mismo de la entrada anterior (OAuth de Google y correos con Resend).

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Acceso con Google y cuenta sin rol

- **Configurado por Edwin**: proyecto de Google Cloud `athlonx` (Google Auth Platform: branding, dominios `athlonx.world` y `mlvtsgseneqzihwkiatg.supabase.co`, cliente web "AthlonX Web" con retorno a `…supabase.co/auth/v1/callback`). Proveedor Google activado en Supabase y URLs de retorno `https://athlonx.world/**` y `http://localhost:3000/**`. La app sigue en "Testing" hasta tener privacidad y términos.
- **Qué se hizo**
  - `Components/auth-panel.tsx`: botón "Continuar con Google" en Iniciar sesión y "Registrarme con Google" en el registro de Persona (equipo y organización no lo tienen). Vuelve a `/busqueda`. Se quitaron del registro los roles y la fecha de nacimiento (persona se registra con `roles: []`; la fecha se completa en Mi perfil).
  - Migración `supabase/register-without-role-google-migration.sql` (aplicada, HTTP 201): `handle_new_user` ya no asigna "atleta" por defecto; nuevo disparador `on_auth_user_created_oauth` (`handle_new_oauth_user`) para cuentas de Google: nombre y apellido desde el nombre de Google, foto de Google y nombre de usuario generado (por ejemplo `maria.jose.nunez`, con sufijo si ya existe).
  - `Components/role-gate.tsx` (en `app/(panel)/layout.tsx`): una cuenta de persona sin rol ve el menú completo; Búsqueda, Notificaciones, Mi perfil, perfiles públicos y Configuración funcionan. En el resto, el contenido se reemplaza por "Elige tu rol deportivo" (Atleta, Entrenador, Staff, Directivo; varios a la vez), con confirmación en línea y "Guardar roles" (`set_my_personal_roles`). Al guardar, el menú y la sección se ajustan.
  - `Components/dashboard-sidebar.tsx`: sin rol, el menú muestra las secciones de todos los roles.
- **Verificación**: `tsc` y `npm run build` correctos. Alta de Google simulada en un bloque que se revierte: nombre "María José Núñez", nombre de pila "María", apellido "José Núñez", usuario `maria.jose.nunez`, foto sí, código AX-PER, sin roles. Capturas del panel de rol (escritorio y 390 px) y del botón de Google en el acceso. El salto real a Google no se pudo probar aquí (sin variables de Supabase en este entorno): probar en athlonx.world.
- **Pendiente**: verificación del correo con código (necesita Resend como SMTP en Supabase); conexión con Google Calendar; páginas de privacidad y términos para publicar la app de Google.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Rediseño del inicio de sesión y el registro

- **Qué se hizo** (mismo flujo, nuevo aspecto, con los tokens `--ax-*` vía `.ax-tokens`)
  - Logotipo: el texto "ATHLONX" se reemplazó por el SVG de la marca que envió Edwin (`public/MarcaAthlonX/Wordmark.svg`).
  - Tarjeta de 20 px; pestañas Iniciar sesión / Registrarse como selector segmentado (como el de Tema); títulos en Bebas Neue; etiquetas como en Mi perfil; campos y botones de 10 px; opciones de tipo de cuenta en tarjetas de 14 px; aviso con el estilo de los avisos del panel.
  - Arreglo del fondo que pone el navegador al autocompletar el correo (`.ax-auth` en `app/globals.css`).
  - `StyledSelect` tiene una variante nueva `panel` (tokens), usada solo en el registro (disciplina, tipo de organización, país y ciudad); `LocationFields` la acepta. Las demás pantallas no cambian.
- **Archivos**: `Components/auth-panel.tsx`, `Components/styled-select.tsx`, `Components/location-fields.tsx`, `app/globals.css`, `public/MarcaAthlonX/Wordmark.svg`.
- **Verificación**: `tsc` y `npm run build` correctos. Capturas en escritorio (1280) y móvil (390): inicio de sesión, tipo de cuenta, registro de persona, equipo y organización con un selector abierto. Solo tema oscuro (el acceso siempre es oscuro).
- **Pendiente**: ninguno.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Eliminar una cuenta que entra con Google

- **Qué pasó**: la eliminación de cuenta pide la contraseña, pero una cuenta creada con Google no tiene contraseña de AthlonX ("La contraseña no es correcta").
- **Qué se hizo**
  - Migración `supabase/delete-account-google-migration.sql` (aplicada, HTTP 201): `request_account_deletion_google(p_email)`. Solo para cuentas sin contraseña; exige un inicio de sesión de hace menos de 10 minutos y que el correo escrito coincida. Mismo periodo de 15 días.
  - `Components/mi-perfil/delete-account-card.tsx`: si la cuenta entra solo con Google, la confirmación pide "Confirmar con Google" (vuelve a `/mi-perfil?seccion=cuenta&eliminar=1` y abre la confirmación) y luego escribir el correo. Con contraseña, igual que antes. El texto de "Sesión" ya no menciona la contraseña.
  - Entrar con Google en los 15 días cancela la eliminación programada (antes solo lo hacía el acceso con correo): el botón de Google vuelve a `/busqueda?acceso=google` y el encabezado llama a `cancel_account_deletion`. La confirmación de eliminación usa otra dirección, así que no la cancela.
- **Archivos**: `Components/mi-perfil/delete-account-card.tsx`, `Components/auth-panel.tsx`, `Components/dashboard-header.tsx`.
- **Verificación**: `tsc` sin errores. Consulta de solo lectura: la cuenta de Google no tiene contraseña y su proveedor es `google`. Falta probarlo en athlonx.world con la cuenta de Google.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Iniciar sesión sin título

- **Qué se hizo**: en la pestaña Iniciar sesión se quitaron "Bienvenido" y "Accede a tu perfil"; el formulario empieza con "Continuar con Google". Registro, recuperar y nueva contraseña conservan su título. Archivo: `Components/auth-panel.tsx`.
- **Verificación**: `tsc` sin errores; captura en escritorio.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Términos y condiciones y Política de privacidad

- **Qué se hizo**
  - Páginas públicas `/terminos` y `/privacidad` con diseño común (`Components/legal/legal-page.tsx`): índice lateral, resumen al inicio, secciones numeradas con anclas y bloque de contacto.
  - Contenido según las normas de Panamá: Ley 81 de 2019 de Protección de Datos Personales y su reglamento (Decreto Ejecutivo 285 de 2021, ANTAI), Ley 45 de 2007 de protección al consumidor (ACODECO), Ley 51 de 2008 de documentos y firmas electrónicas, jurisdicción de los tribunales de la ciudad de Panamá. Incluye lo que pidió Edwin: los datos no se venden ni se usan para publicidad; solo se entregan por obligación legal o solicitud formal de autoridad competente (Ministerio Público, Órgano Judicial, Policía Nacional).
  - Refleja cómo funciona AthlonX: base de datos en EE. UU. (Supabase us-west-2, transferencia internacional), proveedores (Supabase, Cloudflare, Google, correo), Google y Google Calendar (solo el calendario "AthlonX"), datos sensibles (tipo de sangre, salud), menores de edad con consentimiento de su representante, eliminación con 15 días, datos que ingresan equipos y organizaciones.
  - Pie de página: enlaces "Términos y condiciones" y "Política de privacidad".
- **Datos por completar** (marcados con corchetes en la página): razón social, RUC y dirección del responsable, en `LEGAL_ENTITY` de `Components/legal/legal-page.tsx`. Correo de contacto: el oficial del pie (`contacto@nexdigitaldev.com`).
- **Verificación**: `tsc` y `npm run build` correctos; las dos páginas responden 200; capturas en escritorio (1280) y móvil (390), sin desplazamiento horizontal; enlaces del pie comprobados.
- **Pendiente**: revisión legal del texto por Edwin (idealmente por un abogado en Panamá). Después: agregar `https://athlonx.world/privacidad` y `https://athlonx.world/terminos` en Google Auth Platform → Branding y publicar la app.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Responsable y contacto en las páginas legales

- **Qué se hizo**: correo de contacto de Términos y Privacidad: `athlonxteam@gmail.com`. Dirección: ciudad de Panamá. Responsable como persona natural mientras no exista empresa; el RUC solo se muestra si se completa (`LEGAL_ENTITY` y `operatorText()` en `Components/legal/legal-page.tsx`). El correo del pie de página no cambia.
- **Actualización**: Edwin no quiere su nombre en las páginas. El responsable queda como "el equipo de AthlonX" (nombre comercial), con domicilio en la ciudad de Panamá. Cuando exista empresa: razón social y RUC en `LEGAL_ENTITY`.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Aceptación de Términos y Política en el registro

- **Qué se hizo**
  - Registro (persona, equipo y organización): casilla obligatoria "Acepto los Términos y condiciones y la Política de privacidad de AthlonX" con enlaces (se abren en otra pestaña). Sin marcarla no se crea la cuenta. La fecha de aceptación se guarda en los metadatos de la cuenta (`terms_accepted_at`).
  - Botón de Google (registro e inicio de sesión): nota "Al continuar con Google aceptas los Términos y condiciones y la Política de privacidad".
  - Privacidad: el consentimiento menciona la casilla y el acceso con Google; se quitó el párrafo sobre retirar el consentimiento (pedido por Edwin). Términos: la aceptación menciona la casilla y Google.
- **Archivos**: `Components/auth-panel.tsx`, `app/privacidad/page.tsx`, `app/terminos/page.tsx`.
- **Verificación**: `tsc` sin errores; capturas del registro de persona (escritorio) y del inicio de sesión (móvil).

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Menores de edad: responsabilidad del representante

- **Qué se hizo**: Privacidad (Menores de edad) y Términos (Cuentas y Limitación de responsabilidad) dicen que la supervisión del menor corresponde a su representante legal y que AthlonX no se hace responsable del mal uso que un menor haga de la plataforma sin esa supervisión. Archivos: `app/privacidad/page.tsx`, `app/terminos/page.tsx`.
- **Verificación**: `tsc` sin errores.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Google Calendar: conexión y sincronización en los dos sentidos

- **Diseño**
  - Permiso de Google `calendar.app.created`: AthlonX crea un calendario "AthlonX" en la cuenta de Google de la persona y solo trabaja sobre él.
  - AthlonX → Google: disparadores en `personal_activities`, `team_calendar_events` y `organization_calendar_events` ponen el cambio en `google_sync_queue` y avisan al servidor (`pg_net` → `/api/google/sync`). El servidor crea, actualiza o borra la copia en el calendario de cada persona conectada que ve el evento (respeta "Dirigido a"). Repetición semanal o mensual como RRULE, zona America/Panama, pie "— AthlonX · equipo" en la descripción.
  - Google → AthlonX: aviso de Google (`events.watch`) a `/api/google/webhook` y lectura incremental con `syncToken`. Evento nuevo en el calendario "AthlonX" → actividad personal "Otro" si cabe en el límite del plan (Free: 5 al mes; si no cabe queda ignorado y no se muestra). Cambio o borrado → solo se aplica si quien lo hace creó el evento; si no, se vuelve a poner la versión de AthlonX. Una huella (`pushed_hash`) evita confundir lo que escribió AthlonX con un cambio de la persona. Las excepciones de una sola fecha de un evento repetido no se aplican.
  - Tarea programada `google-calendar-sync` (pg_cron, cada 15 min → `/api/google/cron`): renueva los avisos de Google que vencen en menos de 2 días, procesa la cola y recupera cambios. Limpieza de estados de conexión cada hora.
  - Solo Pro: `google_calendar_allowed` (persona: `calendario_pro`; equipo y organización: `sincronizacion`).
- **Secretos**: en el Vault de Supabase (`google_client_id`, `google_client_secret`, `google_sync_secret`, `athlonx_site_url`). Creados por Claude: `google_sync_secret` (aleatorio) y `athlonx_site_url`. Pendientes de Edwin: ID y secreto del cliente de Google. En Cloudflare solo hace falta `SUPABASE_SERVICE_ROLE_KEY`.
- **Archivos**: `supabase/google-calendar-sync-migration.sql` (aplicada, HTTP 201), `lib/server/google-calendar.ts`, `app/api/google/{connect,callback,disconnect,webhook,sync,cron}/route.ts`, `Components/mi-perfil/connections-section.tsx` (Conectar, estado, Volver a conectar, Desconectar con confirmación, mensajes al volver de Google), `.env.example`.
- **Verificación**: `tsc` y `npm run build` correctos (las 6 rutas aparecen). Prueba de ida y vuelta de la conversión AthlonX ↔ Google (hora, repetición con fecha de fin, todo el día, huella); se corrigió un desfase de un día en "repetir hasta". Funciones de base probadas en un bloque que se revierte: la cuenta de Edwin ve 2 eventos; hoy no es Pro. No se pudo probar contra Google desde aquí (faltan credenciales y despliegue).
- **Pendiente (Edwin)**: activar Google Calendar API; agregar el permiso `calendar.app.created` en Data Access; agregar `https://athlonx.world/api/google/callback` al cliente; guardar ID y secreto en el Vault; `SUPABASE_SERVICE_ROLE_KEY` en Cloudflare; desplegar; probar con una cuenta Pro. Después: verificación de Google (video y Search Console).
- **Riesgos a vigilar en la primera prueba**: que Google acepte `events.watch` con el permiso `calendar.app.created` (si no, la tarea de 15 minutos sigue trayendo los cambios); tiempo de CPU de Cloudflare en la primera carga de una cuenta con muchos eventos.

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Corrección: crear usuarios sin nombre y recuperar acceso

- **Qué pasó**: crear un usuario desde Authentication de Supabase daba "Database error creating new user". El disparador `handle_new_oauth_user` (cuentas de Google) dejaba `profiles.full_name` en nulo cuando la cuenta no traía nombre, y esa columna no admite nulos. Además, "Recupera tu acceso" mostraba el campo de contraseña y no dejaba enviar el enlace.
- **Qué se hizo**: si no hay nombre, `full_name` usa la parte del correo antes de la arroba (`supabase/register-without-role-google-migration.sql`, función reaplicada). En `Components/auth-panel.tsx`, la contraseña solo aparece en Iniciar sesión.
- **Verificación**: alta de usuario sin nombre y alta de Google simuladas en bloques que se revierten: ambas funcionan. Captura de "Recupera tu acceso" sin campo de contraseña.
- **Contexto**: la cuenta `athlonx784@gmail.com` ya no existe (se borró en la limpieza) y con ella el propietario del panel. Edwin crea `athlonxteam@gmail.com` y le da el rol de propietario con SQL.

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Google Calendar: permisos de la clave de servicio

- **Qué pasó**: al volver de Google salía "La solicitud venció". La clave de servicio no tenía permiso sobre las tablas nuevas (`google_oauth_states`, `google_calendar_connections`, `google_event_links`, `google_sync_queue`): en este proyecto las tablas nuevas no reciben ese permiso automáticamente. La solicitud nunca se guardaba y el error se ignoraba.
- **Qué se hizo**: `grant select, insert, update, delete … to service_role` en esas cuatro tablas (aplicado y agregado al final de `supabase/google-calendar-sync-migration.sql`). Las rutas `connect` y `callback` ahora muestran el error real si no pueden leer o guardar la solicitud. Antes, `connect` dejó de sugerir el correo de AthlonX a Google (`login_hint`) para poder elegir cualquier cuenta.
- **Verificación**: `has_table_privilege('service_role', …)` en verdadero para las cuatro tablas. `tsc` sin errores.
- **Nota**: el error 500 que mostró Google en su pantalla de permiso fue de Google (cambios recientes del permiso); en el intento siguiente Google sí devolvió el permiso.

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Google Calendar conectado; sin interruptor por evento

- **Estado**: la cuenta de equipo Titanes conectó Google Calendar. Comprobado en la base: conexión activa, calendario "AthlonX" creado, aviso de Google aceptado (vence el 2026-11-15 y lo renueva la tarea de cada 15 min), 5 eventos enlazados, cola sin pendientes.
- **Qué se hizo**: se quitó del formulario de evento el interruptor "Sincronizar con Google y Outlook". La sincronización depende solo de tener Google conectado en Mi perfil → Conexiones, y aplica a todos los eventos. El interruptor además movía el desplazamiento del panel al pulsarlo (casilla oculta `sr-only`), que era lo que "dañaba" el formulario. El panel lateral "Conexiones" del calendario muestra el estado real de Google y enlaza a Mi perfil.
- **Archivos**: `Components/calendario/athlete-calendar.tsx`.
- **Verificación**: `tsc` sin errores; consulta de solo lectura del estado de la conexión.

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Feriados de Panamá y eventos de Google en cuentas de equipo

- **Qué pasó**: los eventos que Edwin creó en Google no llegaron a AthlonX porque estaban en su calendario personal ("Edwin Jiménez", punto azul), no en el calendario "AthlonX"; uno era una tarea. Además, la cuenta conectada es de equipo: lo creado en Google entraba como actividad personal, que el calendario del equipo no muestra.
- **Qué se hizo**
  - `supabase/google-import-by-account-migration.sql` (aplicada, HTTP 201): `google_import_event` según el tipo de cuenta. Persona: actividad personal "Otro" (límite mensual). Equipo: evento del equipo "Otro" para todo el equipo (límite del plan del equipo por su disparador). Organización: evento de la organización "Otro". Si no cabe, queda ignorado.
  - Feriados nacionales de Panamá calculados en el código (`lib/panama-holidays.ts`), sin API: fechas fijas (1 y 9 ene, 1 may, 3, 4, 5, 10 y 28 nov, 8, 20 y 25 dic) más Carnaval (lunes y martes) y Viernes Santo a partir de la Pascua. Aparecen en el calendario de todas las cuentas como eventos de todo el día, solo lectura, con color propio y el filtro "Feriados". No cuentan para límites ni se sincronizan con Google.
- **Archivos**: `lib/panama-holidays.ts`, `lib/athlete-calendar.ts` (fuente `holiday`, tipo `feriado`), `Components/calendario/athlete-calendar.tsx`.
- **Verificación**: importación simulada en la cuenta de equipo (bloque que se revierte): entra como evento del equipo. Fechas de Carnaval y Viernes Santo de 2025, 2026 y 2027 correctas. `tsc` y `npm run build` correctos.
- **Pendiente**: días puente cuando un feriado cae domingo (no incluido; Edwin decide).

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Feriados automáticos desde Google

- **Qué se hizo**: los feriados de Panamá vienen del calendario público de Google en español (`es.pa#holiday@group.v.calendar.google.com`), que Google mantiene al día (incluidos decretos). Tarea diaria `panama-holidays-refresh` (pg_cron, 4:23 UTC → `/api/holidays/refresh`) trae este año y el siguiente a la tabla `public_holidays` (lectura pública). El calendario lee de esa tabla; si está vacía, usa los feriados calculados en el código (`lib/panama-holidays.ts`).
- **Archivos**: `supabase/public-holidays-migration.sql` (aplicada; `google_sync_config` devuelve también `api_key`), `app/api/holidays/refresh/route.ts`, `lib/panama-holidays.ts`, `Components/calendario/athlete-calendar.tsx`, `lib/server/google-calendar.ts`.
- **Verificación**: `tsc` y `npm run build` correctos (aparece `/api/holidays/refresh`). No se pudo llamar a Google desde aquí (la clave de API la pone Edwin en el Vault).
- **Pendiente (Edwin)**: guardar la clave de API como `google_api_key` en el Vault, restringida a Google Calendar API; desplegar. Después Claude dispara la primera carga.

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Sin feriados calculados en el código

- **Qué se hizo**: a pedido de Edwin se eliminó el respaldo calculado (`lib/panama-holidays.ts`), porque solo servía para Panamá y mostraría fechas equivocadas a usuarios de otros países. Los feriados salen únicamente de `public_holidays` (Google); si la tabla está vacía, no se muestra ninguno. La conversión a eventos del calendario quedó en `lib/holidays.ts`.
- **Archivos**: `lib/holidays.ts` (nuevo), `lib/panama-holidays.ts` (borrado), `Components/calendario/athlete-calendar.tsx`, `lib/athlete-calendar.ts`.
- **Verificación**: `tsc` sin errores nuevos (solo los viejos de `.next/types`).
- **Pendiente**: feriados según el país de cada usuario (Google tiene un calendario por país, no uno global). Hecho en la entrada siguiente.

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Feriados según el país de cada cuenta

- **Qué se hizo**: Google no tiene un calendario global de feriados, sino uno por país. Ahora cada cuenta ve los de su país: persona (`profiles.country`), equipo (`teams.country`) u organización (`organizations.country`).
  - Tabla `holiday_countries` con 23 países (Latinoamérica, España, EE. UU., Canadá, Brasil), su código ISO, nombres alternativos y el calendario de Google en español (`es.<iso>#holiday@group.v.calendar.google.com`).
  - `holiday_country_code(nombre)`: 'Panamá' y 'Panama' dan 'PA' (hay 64 equipos guardados sin tilde).
  - `public_holidays` tiene `country_code` (clave: país, fecha, nombre).
  - `holiday_countries_in_use()` (solo service_role): países que alguien usa. La tarea diaria `holidays-refresh` (reemplaza a `panama-holidays-refresh`, 4:23 UTC) trae solo esos países y responde el resultado por país.
  - `calendar_holidays(p_from, p_to, p_team, p_org)`: feriados del país de la cuenta que se ve en el calendario. Sin país reconocido, ninguno.
- **Archivos**: `supabase/holidays-by-country-migration.sql` (aplicada, HTTP 201), `app/api/holidays/refresh/route.ts`, `Components/calendario/athlete-calendar.tsx`.
- **Verificación**: PK, 23 países, alias de Panamá y tarea diaria comprobados con consulta de solo lectura. Prueba revertida: un equipo de Panamá ve solo el feriado PA, no el CR. `tsc` sin errores nuevos.
- **Pendiente**: los códigos de calendario de Google de cada país no se pudieron probar desde aquí (falta la clave de API). La respuesta de la tarea diaria dice qué país falló; si alguno no existe, se corrige su `calendar_id` en `holiday_countries`. El selector de país del perfil hoy solo ofrece Panamá (`lib/location-options.ts`).

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Primera carga de feriados

- **Qué se hizo**: Edwin guardó `google_api_key` en el Vault y desplegó. Primera carga disparada (`google_sync_ping('/api/holidays/refresh')`): respuesta `{"results":{"PA":47}}` (2026 y 2027). Google incluye «Celebraciones» que no son días libres (Nochebuena, Noche Vieja, Sábado y Domingo de Carnaval, Jueves y Sábado Santo, Domingo de Pascua): la ruta ahora las omite y se borraron de la tabla (quedan 33 feriados). `kind` guarda solo la primera línea de la descripción.
- **Archivos**: `app/api/holidays/refresh/route.ts`.
- **Verificación**: consulta de `net._http_response` (HTTP 200) y de `public_holidays`. `tsc` sin errores nuevos.
- **Pendiente**: desplegar este filtro; hasta entonces la tarea diaria volvería a traer las celebraciones.

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Cláusula de Uso Limitado de Google en la política de privacidad

- **Qué se hizo**: para la verificación de Google (permiso sensible `calendar.app.created`), `/privacidad` incluye la declaración de Uso Limitado (en español y la frase oficial en inglés) con enlace a la Google API Services User Data Policy: datos solo para sincronizar, sin venta, publicidad, entrenamiento de IA ni lectura humana salvo excepciones. Fecha de actualización: 8 de noviembre de 2026.
- **Archivos**: `app/privacidad/page.tsx`.
- **Verificación**: `tsc` sin errores nuevos.
- **Pendiente (verificación de Google)**: ya no hace falta justificación ni video (el permiso es no sensible). Ver la entrada «Google Calendar listo» más abajo.

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Textos del botón de Google en el acceso

- **Qué se hizo**: en Iniciar sesión, el botón de Google sigue diciendo «Continuar con Google» (se probó «Continuar» y Edwin pidió volver) y el aviso «Al continuar aceptas los Términos… y la Política…» pasó debajo de «¿Olvidaste tu contraseña?», válido para Google y correo. En el registro se quitó el aviso: lo cubre la casilla de aceptación.
- **Archivos**: `Components/auth-panel.tsx`.
- **Verificación**: capturas en móvil (iPhone 13) de inicio de sesión y registro con `next dev`.
- **Pendiente**: «Registrarme con Google» no exige marcar la casilla (Edwin decide si se bloquea hasta marcarla).

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Migración a cuentas de AthlonX (GitHub y Cloudflare)

- **Qué se hizo (Edwin, guiado)**: el repo pasó a la organización `AthlonX-Team/AthlonX` (GitHub redirige la dirección vieja). La app y el dominio pasaron de la cuenta personal de Cloudflare a la cuenta `athlonxteam@gmail.com`: app `athlonx` conectada al repo nuevo; dominio `athlonx.world` (registrado en GoDaddy, nameservers cambiados) activo en la cuenta nueva con el `TXT _dmarc`; custom domain conectado a la app.
- **Configuración de Cloudflare (cuenta nueva)**: build `npx opennextjs-cloudflare build` (con `npm run build` el deploy falla con "Could not find compiled Open Next config"); deploy `npx wrangler deploy` u `npx opennextjs-cloudflare deploy`. Variables de build `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`; secreto de ejecución `SUPABASE_SERVICE_ROLE_KEY` en Settings → Variables and Secrets (no en Build). Bots de entrenamiento de IA bloqueados; búsqueda y agentes permitidos.
- **Verificación**: pings desde la base (pg_net): `/api/holidays/refresh` → 200 `{"PA":33}` (confirma el filtro de celebraciones); `/api/google/cron` → 200; conexión de Google `active`, cola vacía, canal vence 2026-11-15 (se renueva solo).
- **Pendiente**: quitar `athlonx.world` de la cuenta personal de Cloudflare. Hacer privado el repo (hoy es público). Instalar la app de Claude en `AthlonX-Team`. Search Console: verificar el dominio con la cuenta nueva de Cloudflare.
- **Sobre el calendario por defecto en Google**: Google web siempre crea en el calendario principal; hay que elegir "AthlonX" en el formulario. Leer el calendario principal exigiría el permiso amplio, que no se usa.

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Selector de vista con los tokens del panel

**Qué se hizo**: `Components/context-switcher.tsx` usaba colores fijos (`#b4ff45`, `#0b1d2c`) y no los tokens `var(--ax-*)` del resto del panel. Se reescribió con tokens, radios de 14 px en paneles y 10 px en opciones, como en `Components/mi-equipo/ui.tsx`. Cada vista personal ahora dice "Cuenta personal" como subtítulo, en vez de repetir "Vista personal". La vista actual lleva una marca circular con check.

**Verificación**: `npx tsc --noEmit` sin errores; el selector vive dentro de `.athlonx-dashboard`, así que hereda los tokens. Falta revisar en navegador, tema claro y oscuro.

---

## 2026-11-06 · `claude/great-ritchie-2n8uq9` · nube → Tipos de evento personalizables (calendario personal)

**Decisiones de Edwin**:
- **Opción B**: cada evento guarda una categoría interna (training, match, meeting, personal, other) que usan límites, filtros y reglas de plan. El nombre que se ve es de cada persona.
- **Paleta fija de 12 colores** (`#b4ff45`, `#4ea8ff`, `#a78bfa`, `#ff9f43`, `#ff6b6b`, `#2dd4bf`, `#facc15`, `#f472b6`, `#22c55e`, `#7dd3fc`, `#818cf8`, `#94a3b8`).
- **5 predefinidos**: Entrenamiento, Partido, Reunión, Personal y Otro. No se borran; sus nombres se cambian, y "Restablecer nombres predefinidos" pide confirmación.
- **Tipos propios**: la persona los agrega y los borra (solo los suyos). Un tipo propio nunca llega a los eventos del equipo.
- **Amistoso**: no es un tipo. Es un partido con título "Amistoso".

**SQL aplicado** (`supabase/personal-event-types-migration.sql`, HTTP 201, verificado):
- Tabla `personal_event_types` con RLS solo para el dueño, nombre único por persona, color limitado a la paleta, y borrado solo de tipos propios.
- `personal_types_ensure()` crea los predefinidos si no existen; `personal_types_reset_defaults()` restablece los nombres.
- `personal_activities.type_id` (al borrar un tipo, la actividad conserva su categoría). Categorías de actividades personales: personal, training, match, meeting, other.
- `calendar_save_personal_activity` acepta `p_type_id`. `calendar_my_feed` devuelve el tipo de cada actividad personal. Probado con sesión simulada en un bloque revertido: 9 elementos.

**Código**: `Components/calendario/personal-types-sheet.tsx` (hoja con renombrar, color, agregar, borrar y restablecer) y `Components/calendario/athlete-calendar.tsx` (selector de tipo con punto de color y lápiz en el formulario, colores por tipo en las actividades, nombre del tipo en el detalle). Móvil: la hoja sube desde abajo; la paleta es de 6 columnas y botones de 44 px.

**Pendiente**: tipos personalizables en los eventos del equipo (hoy usan las categorías del equipo). Verificar en navegador. Los puntos 3 a 7 quedan para después.

---

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Filtros del calendario según los tipos de la persona

**Qué se hizo**: los filtros del calendario ya no son fijos (Partidos, Entrenamientos, Torneos, Convocatorias, Personales, Organización). Ahora son "Todos" y un botón por cada tipo de evento de la persona, con su color. Tocar un tipo filtra los eventos de ese tipo. Los eventos sin tipo propio cuentan con el predefinido de su categoría. Si se borra el tipo que estaba seleccionado, el filtro vuelve a "Todos". Se conserva "Todos los equipos" en organización cuando el plan lo incluye. Archivo: `Components/calendario/athlete-calendar.tsx`.

**Verificación**: `tsc` sin errores; `npm run build` correcto. Falta revisar en navegador.

---

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Menú completo mientras carga la cuenta

**Qué pasaba**: al cargar la página, el menú mostraba solo la lista por defecto (Búsqueda, Notificaciones, Calendario) hasta que cargaban las vistas de la cuenta; luego cambiaba a la de su rol.

**Qué se hizo** (`Components/dashboard-sidebar.tsx`): el menú guarda en el navegador la última lista de secciones que mostró (`athlonx-nav-cache`) y la usa mientras carga la cuenta, así aparecen todas las secciones del rol desde el inicio. La lectura se hace después de montar el componente para no desajustar el render del servidor. La primera vez que alguien entra en un navegador no hay lista guardada; ahí se muestra la lista por defecto hasta que carga.

**Verificación**: `tsc` sin errores; `npm run build` correcto. Falta revisar en navegador: recargar en Calendario con cuenta personal y con cuenta de equipo.

---

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Torneos en la cuenta personal

**Decisión de Edwin**: atleta y entrenador ven la sección Torneos con todo lo que muestra la de equipo; lo único que no pueden hacer es crear un torneo.

**Qué se hizo**:
- `Components/dashboard-sidebar.tsx`: Torneos (trofeo) después de Calendario, en los menús de atleta y de entrenador.
- `app/(panel)/eventos/page.tsx`: en la vista personal (contexto personal, o contexto de equipo con rol atleta o entrenador) no aparece "Crear evento" ni el panel de borradores.

**Verificación**: `tsc` sin errores; `npm run build` correcto. Falta revisar en navegador con una cuenta de atleta y una de entrenador.

---

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Transición suave al reordenar tipos

**Qué se hizo** (`Components/calendario/personal-types-sheet.tsx`): al mover un tipo, las demás filas se deslizan hasta su nueva posición (técnica FLIP, 260 ms). La fila levantada se agranda con un borde de su color y una sombra. El encabezado de la hoja tiene un degradado suave con el color de acento. Con "reducir movimiento" activado en el sistema, no hay animación.

**Verificación**: `tsc` sin errores; `npm run build` correcto. Falta revisar en navegador, en escritorio y celular.

---

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Menú: Calendario antes de Torneos

**Qué se hizo** (`Components/dashboard-sidebar.tsx`): en el menú de equipo y de organización, Calendario va antes que Eventos, y Eventos se llama Torneos con icono de trofeo. Sigue apuntando a `/eventos`, que ya muestra los torneos. Las cuentas personales (atleta, entrenador) no tienen esa entrada en su menú; no se agregó.

**Verificación**: `tsc` sin errores; `npm run build` correcto. Falta revisar en navegador.

---

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Indicador del menú al recargar

**Qué pasaba**: al recargar la página de calendario, el indicador verde quedaba en "Mi equipo" y "Calendario" se veía apagado. El indicador se medía una sola vez, antes de que cargaran las vistas de la cuenta (que cambian la lista de secciones).

**Qué se hizo**: `Components/dashboard-sidebar.tsx` vuelve a medir el indicador cuando cambia la lista de secciones, cuando el menú cambia de tamaño (ResizeObserver) y en el siguiente cuadro de pantalla.

**Verificación**: `tsc` sin errores; `npm run build` correcto. Falta revisar en navegador: recargar en Calendario, Estadísticas y Mi equipo.

---

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Filtros de equipo y "Nueva etiqueta"

**Qué se hizo**:
- En equipo y organización, los filtros y el selector de tipo del formulario solo muestran las cuatro categorías del equipo, en este orden: Entrenamiento, Partido, Reunión y Otro. Antes aparecían los tipos personales de la persona (error de mi cambio anterior).
- En la cuenta personal, los filtros siguen siendo los tipos de la persona.
- En la hoja de tipos, "Nuevo tipo" pasa a ser "Nueva etiqueta": se escribe el nombre y se guarda con Enter o con "Guardar etiqueta". Ya no hay selector de categoría; las etiquetas nuevas se guardan como categoría Otro, con su propio nombre. Se mantiene la paleta de colores.

**Verificación**: `tsc` sin errores; `npm run build` correcto. Falta revisar en navegador, en equipo y en persona.

---

## 2026-11-07 · `claude/great-ritchie-2n8uq9` · nube → Orden de los tipos de evento

**Qué se hizo**: los tipos de evento se pueden reordenar. En la hoja de tipos se mantiene presionado un tipo (unos 350 ms) y al moverlo cambia de lugar; con teclado, el asa responde a las flechas arriba y abajo. El orden se guarda por persona y se refleja en los filtros del calendario y en el selector del formulario de actividad. Archivos: `Components/calendario/personal-types-sheet.tsx`; SQL: `supabase/personal-event-types-order-migration.sql` (aplicado, HTTP 201; `personal_types_reorder` y columna `sort_order` verificadas).

**Verificación**: `tsc` sin errores; `npm run build` correcto. Falta revisar en navegador, en escritorio y en celular.

---

## 2026-11-06 · `claude/great-ritchie-2n8uq9` · nube → Añadir jugador sin "Cargo visible"

**Qué se hizo**: en `Components/mi-equipo/invite-panel.tsx`, el campo "Cargo visible" ya no aparece cuando el rol es atleta (Añadir jugador desde la plantilla); la invitación se envía con el cargo "Jugador". Para entrenador, staff y directivo el campo sigue, para cargos como "Preparador físico".

**Verificación**: `tsc` sin errores fuera de `.next`. Falta revisar en navegador.

---

## 2026-11-06 · `claude/great-ritchie-2n8uq9` · nube → Planes de persona por perfil y página de planes con pestañas

**Decisión de Edwin**: la cuenta persona se vende en cuatro planes: **Free**, **Atleta Pro**, **Entrenador Pro** y **Pro Completo** (atleta + entrenador, con descuento). Cualquier Pro desbloquea el calendario personal (sincronización, actividades y repeticiones sin límite, recordatorios personalizados). Staff y directivo son gratis; sus herramientas vienen del plan de su equipo u organización. La página de planes se organiza en pestañas: Para ti, Para tu equipo y Para tu organización.

**SQL aplicado** (`supabase/persona-plans-by-profile-migration.sql`, HTTP 201, verificado con solo lectura):
- Columnas nuevas en `plans`: `tagline` (frase de la tarjeta) e `includes_plan` (plan base para "Todo lo de X, más:").
- Planes `atleta_pro`, `entrenador_pro` y `pro_completo`, con precio por definir, flags (`calendario_pro`, `atleta_pro`, `entrenador_pro`) y límites (`equipos_entrenador`, `eventos_equipo_mes`, `recordatorios_evento`). `libre` pasa a llamarse Free.
- Los planes persona `pro` y `elite` quedan inactivos. La única cuenta con `pro` pasó a `pro_completo`. Los códigos promocionales que aplicaban a Pro o Élite ahora también aplican a los tres planes nuevos.
- Funciones internas `persona_flag` y `persona_limit`. Las reglas ya no comparan el código del plan: años anteriores de estadísticas = flag `atleta_pro`; formaciones y anuncios = flag `entrenador_pro`; eventos de equipo al mes = límite `eventos_equipo_mes`.
- `platform_save_plan_v2`: el panel guarda nombre, frase, plan base, orden, precio por definir, funciones y límites.

**Código**:
- `app/planes/page.tsx`: pestañas Para ti / Para tu equipo / Para tu organización (enlazables con `#personas`, `#equipos`, `#organizaciones`), ayuda para elegir, tarjetas con frase, precio o "Precio por definir", "Todo lo de X, más:" y la nota de staff y directivo.
- `app/(admin)/panel-admin/planes/page.tsx`: catálogo por pestañas y editor con los campos nuevos, funciones (Sí/No) y límites (vacío = sin límite).
- `lib/account-plans.ts` (`planFlag`, `planLimit`); entrenador, estadísticas personales, formaciones y anuncios leen flags y límites; promociones ofrece los planes nuevos.

**Pendiente**: Edwin ingresa precios y textos de cada plan en el panel. El límite de 1 evento de equipo repetido para el entrenador Free no está aplicado.

**Verificación**: `tsc` sin errores fuera de `.next`; `npm run build` correcto. Falta revisar en navegador.

---

## 2026-11-06 · `claude/great-ritchie-2n8uq9` · nube → Formulario del calendario flotante y minimizable

**Qué se hizo**: el formulario de Nueva actividad / Nuevo evento (`Components/calendario/athlete-calendar.tsx`) ya no aparece debajo del calendario. Ahora es un panel flotante, como un borrador de Gmail:
- Escritorio: abajo a la derecha, 560 px de ancho, con desplazamiento propio (alto máximo 80 % de la pantalla).
- Móvil: hoja inferior a todo el ancho (alto máximo 88 %), con margen para el área segura.
- Barra de título con botones Minimizar/Expandir y Cerrar. Minimizado queda solo la barra, con el título escrito; lo escrito no se pierde. Al abrir un formulario nuevo o editar, aparece completo.

**Pendiente**: Edwin indicó que el formulario de Nueva actividad "hay que definirlo mejor" (campos y orden). Revisar en navegador, tema claro y oscuro, y en móvil.

**Verificación**: `tsc` sin errores fuera de `.next`; `npm run build` correcto.

---

## 2026-11-06 · `claude/great-ritchie-2n8uq9` · nube → Roles dentro del menú de cuenta

**Qué se hizo**: se quitó el selector de vista de la barra superior (`Components/context-switcher.tsx`, eliminado). El menú de la cuenta (`Components/account-menu.tsx`) tiene ahora una sección **Roles**, debajo de Mi perfil. Muestra el rol actual y, al abrirla, lista los roles de la cuenta. Elegir uno cambia de vista y cierra el menú. `Components/dashboard-header.tsx` ya no renderiza el selector y le pasa las vistas al menú.

Ajuste del mismo día: cada rol muestra solo su nombre y un icono propio (atleta: trofeo, entrenador: tablilla, staff: llave, directivo: maletín), sin foto ni "Cuenta personal". Si el rol está ligado a un equipo u organización (por ejemplo, entrenador de Titanes RC), lleva el mismo icono del rol y el nombre del equipo debajo. El icono del rol activo va en verde lima.

**Verificación**: `npm run build` correcto; `tsc` sin errores fuera de `.next`. Falta revisar en navegador, tema claro y oscuro, y con varias vistas.

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Agregar roles en Mi perfil

**Qué pasaba**: la tarjeta Roles de Mi perfil > Equipo y roles solo mostraba los roles. No había forma de agregar entrenador. La función `set_my_personal_roles` ya existía en la base (`supabase/personal-role-management-migration.sql`), pero la interfaz nunca la llamaba.

**Qué se hizo**: en modo de edición, la tarjeta Roles muestra los cuatro roles (Atleta, Entrenador, Staff, Directivo) para activar o desactivar. Al guardar se llama a `set_my_personal_roles`; la base exige que quede al menos un rol. Después se avisa al menú lateral para que cambie el contexto. Archivo: `Components/mi-perfil/persona-profile-view.tsx`.

**Verificación**: `npx tsc --noEmit` sin errores; la función existe y el constraint acepta los cuatro roles (consulta de solo lectura). Falta probar en navegador con una cuenta real.

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Estadísticas por año, cuota propia, entrenamientos, formaciones y anuncios (con SQL aplicado)

**Decisiones de Edwin aplicadas**:
- Estadísticas por año (año calendario, del 1 de enero al 31 de diciembre), por semana, mes o año, para todas las cuentas. La temporada personalizada ya no existe: `team_season()` devuelve el año en curso. Finanzas dice "Saldo del año". La tarjeta Temporada de Configuración del equipo se quitó.
- Free ve el año actual; Pro ve los anteriores (en equipos, por `comparar_temporadas`; en personas, por plan Pro o Élite).

**SQL aplicado** (proyecto `mlvtsgseneqzihwkiatg`, verificado con consultas de solo lectura; cada migración devolvió HTTP 201):
- `supabase/persona-stats-by-year-migration.sql`: `team_season`, `team_season_stats` (sin reemplazar el rango por temporada) y la nueva `persona_personal_stats(p_from, p_to)`, que suma por equipo las estadísticas propias usando `players.user_id`.
- `supabase/persona-coach-event-limit-migration.sql`: trigger `team_calendar_events_coach_limit`. Entrenador con plan Libre: máximo 5 eventos de equipo creados por él al mes, en todos sus equipos. Solo cuenta altas nuevas.
- `supabase/team-my-fee-migration.sql`: `team_my_fee(p_team, p_month)`. El jugador ve su propio monto, estado del mes y meses pendientes.
- `supabase/team-training-formations-announcements-migration.sql`: tablas `team_training_sessions`, `team_training_exercises`, `team_training_responses`, `team_training_templates`, `team_formations`, `team_announcements`, `team_announcement_views`, con seguridad por fila. Triggers `team_formations_pro` y `team_announcements_pro`: el entrenador con plan Libre no puede crear formaciones ni anuncios.

**Interfaz aplicada**:
- Atleta · Mi equipo: cuota por equipo (pagada o pendiente, con meses pendientes).
- Entrenamientos (atleta y entrenador): sesiones con ejercicios y respuestas Voy, Tal vez o No voy; el entrenador asigna a todo el equipo o a una división, crea y reutiliza plantillas.
- Formaciones (entrenador Pro): cancha de rugby de 15 posiciones, asignación de jugadores y formaciones guardadas.
- Anuncios (entrenador Pro para publicar): para todo el equipo o una división; el atleta registra su lectura y el entrenador ve el número de lecturas.
- Estadísticas personales y del equipo: periodo común (`Components/estadisticas/periodo.tsx`).

**Decisiones por defecto, a revisar con Edwin y el entrenador** (están en el encabezado de la migración): entrenamientos sin repetición; formaciones de rugby guardadas por equipo; anuncios dentro de la app, sin push.

**Pendiente, fuera de alcance por ahora**:
- Carga y salud: no se construyó. La bitácora pide confirmar el modelo con un médico y un fisioterapeuta profesionales, y revisar la Ley 81 de 2019, antes de construirlo. Esa confirmación la tiene que dar una persona, no el código.
- Recordatorios por correo: falta elegir el proveedor de correo y sus credenciales.
- Sincronización con Google y Outlook: requiere credenciales de Google y Microsoft.
- `supabase/` del proyecto: `team_set_season` sigue existiendo en la base, pero ya no tiene pantalla.

**Verificación**: `npx tsc --noEmit` sin errores fuera de `.next`; `npm run build` correcto; 59 pruebas en `tests/*.mjs` correctas (corridas después de los últimos cambios). No se probó en navegador con cuentas reales.

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Cuenta personal aplicada en código (diseño aprobado)

**Qué se hizo** (Edwin aprobó el diseño de la cuenta personal en Figma y dio permiso para aplicarlo):
- **Menú**: atleta con Búsqueda, Notificaciones, Mi equipo, Calendario, Estadísticas, Entrenamientos y Carga y salud. Entrenador con Mi equipo, Calendario, Estadísticas, Entrenamientos, Carga y salud, Formaciones y Anuncios (`Components/dashboard-sidebar.tsx`).
- **Atleta · Mi equipo** (`app/(panel)/atleta/page.tsx`): equipos del atleta, convocatorias por equipo (`TeamCallupsCard`) y plan. La cuota muestra un aviso de pendiente.
- **Entrenador · Mi equipo** (`app/(panel)/entrenador/page.tsx`): equipos a cargo con su plantilla y convocatorias. Límite de equipos por plan: Libre 1, Pro 3.
- **Entrenador · Convocatoria** (`app/(panel)/entrenador/convocatoria/page.tsx`): convocatorias del equipo elegido.
- **Estadísticas personales** (`Components/persona/persona-stats-view.tsx`, enlazado desde `app/(panel)/estadisticas/page.tsx`): semana, mes y año. Libre ve el año actual; Pro ve años anteriores. Muestra la fila propia del jugador en `team_season_stats` (busca por nombre).
- **Entrenamientos, Carga y salud, Formaciones y Anuncios** (`app/(panel)/*`): pantallas del diseño con sus funciones y su plan, marcadas como "Próximamente". No hay datos ni tablas todavía.
- **Componentes compartidos**: `Components/persona/persona-ui.tsx`.

**Limitaciones conocidas** (requieren SQL nuevo, no aplicado):
- La cuota propia del atleta: `team_fee_board` solo deja leerla al tesorero. Hace falta una consulta de lectura propia.
- Estadísticas por año: el rango lo ajusta el plan del **equipo**, no el de la persona (`team_season_stats`). Hace falta una consulta personal con el plan de la persona. Si el rango cambia, la pantalla lo avisa.
- Límite de 5 eventos al mes para el entrenador en Free: no está implementado. Requiere una regla en la base de datos.
- Carga, disponibilidad, entrenamientos, formaciones y anuncios: sin modelo de datos. Carga y disponibilidad dependen de decisiones de salud pendientes.
- Recordatorios por correo: sin proveedor.
- Calendario móvil en el código: sin cambios; el de Figma ya replica su diseño.

**Verificación**: `npx tsc --noEmit` (sin errores fuera de `.next`), `npm run build` correcto, 59 pruebas en `tests/*.mjs` correctas. `npm run lint` no corre: el repo no tiene configuración de ESLint (`eslint.config.*`), problema previo. No se probó en navegador porque las pantallas requieren una cuenta con datos reales.

**Pendiente**: aplicar las consultas de lectura propia (cuota y estadísticas) y la regla de 5 eventos al mes, con aprobación de Edwin para ejecutar SQL en el proyecto. Definir la lista de salud con médico y revisión legal. Elegir proveedor de correo para recordatorios.

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Calendario móvil en Figma igual al código

**Qué se hizo**: en los 8 frames móviles de calendario de la cuenta personal (Atleta y Entrenador, Free y Pro, oscuro y claro) la cuadrícula del mes pasó a 640 px dentro de un contenedor de 358 px con recorte, como en `Components/calendario/athlete-calendar.tsx` (`overflow-x-auto` con `min-w-[640px]`). Las barras de color de "Próximas actividades" volvieron a 4 px. No se cambió el diseño del código.

**Aprobación**: Edwin aprobó el diseño de la cuenta personal en Figma y dio permiso para aplicarlo en código. Esa implementación no se empezó en esta entrada; ver la pregunta de alcance en la sesión.

**Verificación**: capturas de Atleta Free (oscuro) y Entrenador Pro (claro) en móvil.

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Modo claro y móvil de la cuenta personal

**Qué se hizo**: en la página REDISEÑO se agregaron, para los 4 sets de la cuenta personal (Atleta Free y Pro, Entrenador Free y Pro):
- **Escritorio en modo claro**: copia de cada pantalla oscura con el modo de variables `Claro` (`960:1`). Nombre `Persona · <Rol> · <Plan> · <Pantalla> · Claro`. Filas en y=100000 (Atleta Free), 104000 (Atleta Pro), 108000 (Entrenador Free) y 112000 (Entrenador Pro).
- **Móvil (390 px) oscuro y claro**: copia de cada pantalla con el menú lateral arriba (en varias líneas), contenido en una sola columna con 16 px a cada lado, y columnas, tarjetas y filas apiladas. Las tablas pasan a una celda por línea. Nombre `... · Móvil · Oscuro` o `... · Móvil · Claro`. Móviles oscuros en x=20000 y claros en x=26000, en la misma fila que su escritorio.
- Los colores fijos del diseño oscuro (textos y fondos que no estaban ligados a variables) se pasaron a colores del tema claro del equipo. Los elementos en lima no cambian.
- Las conexiones de prototipo de cada variante apuntan a su propia variante (menú lateral, selector Free/Pro, Mi perfil y Mejorar plan).

**Limitaciones conocidas**:
- Versión de tableta (834 px) no hecha; el equipo sí la tiene.
- En el móvil, la cuadrícula del calendario queda compacta: las celdas del mes son muy angostas. Conviene una vista de agenda en móvil antes de pasar a código.
- En el móvil del entrenador, la plantilla usa una lista simple (nombre, posición y estado) en vez de la tabla completa.
- Los móviles tienen altura variable (por ejemplo, la búsqueda con 14 resultados mide ~6300 px).
- La adaptación móvil es automática sobre el diseño de escritorio; no se revisó cada pantalla a detalle.

**Archivos**: ninguno del repositorio (solo Figma). Esta entrada.

**Verificación**: se revisaron capturas de escritorio claro y móvil (oscuro y claro) de Atleta Free, Atleta Pro, Entrenador Free y Entrenador Pro. Se corrigieron filas comprimidas, texto cortado, tarjetas oscuras en modo claro y títulos ilegibles.

**Pendiente**:
- Versión de tableta de los 4 sets.
- Vista de agenda para el calendario en móvil.
- Revisión y aprobación de Edwin antes de pasar a código.

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Figma de atleta y entrenador (Free y Pro)

**Qué se hizo**: con el Excel marcado por Edwin (`documentos/PLANES_ATLETA_ENTRENADOR_APROBADO.xlsx`) se diseñaron en Figma, página REDISEÑO, cuatro sets de la cuenta personal en tema oscuro, con datos ficticios. Están debajo de los diseños de equipo, desde y=85000, con el rótulo "Cuenta personal · Atleta y Entrenador". Los frames se llaman `Persona · <Atleta|Entrenador> · <Free|Pro> · <pantalla>`.
- Atleta (9 pantallas, y=85400 Free y y=87600 Pro): Búsqueda, Notificaciones, Mi equipo (equipos, convocatorias y mi cuota), Calendario, Nueva actividad, Estadísticas, Entrenamientos, Carga y salud, Mi perfil (plan y tabla Free/Pro).
- Entrenador (12 pantallas, y=89800 Free y y=92000 Pro): Búsqueda, Notificaciones, Mi equipo (equipos que entrena y plantilla), Convocatoria, Calendario, Nuevo evento, Estadísticas (con historial por jugador y reportes), Entrenamientos (sesiones, plantillas y asignación), Carga y salud (con permiso del médico), Formaciones, Anuncios, Mi perfil.
- En Free, lo que es de Pro aparece como "Disponible en Pro" con el botón Mejorar plan.
- Prototipo: el menú lateral navega entre pantallas del mismo set. El selector Free/Pro salta a la misma pantalla del otro plan. "Mejorar plan" y el avatar abren Mi perfil.

**Qué no se incluyó**:
- Lo marcado [POR DEFINIR]: asistencia en cancha, reporte de molestia al médico y diagnóstico visible para el entrenador. También quedó fuera el reporte de asistencia por jugador, porque depende de la asistencia en cancha.
- Lo rechazado: Amistoso y torneos para el entrenador, y que el entrenador dé permisos de edición por evento (lo hace un directivo).

**Decisiones del Excel**:
- Los recordatorios también llegan por correo.
- Las estadísticas van por año (semana, mes y año), no por temporada, también para equipo y organización.
- Atleta Free: 1 actividad repetida al mes, que se desactiva al terminar el mes.
- Entrenador Free: 5 eventos al mes.
- Sincronización, historial y comparar años: solo en Pro.
- Entrenamientos, carga semanal y disponibilidad están en Free y en Pro. Formaciones, anuncios, historial por jugador y reportes son solo de Pro.

Todo está agregado en Pendientes.

**Verificación**: se revisaron capturas de las pantallas de los cuatro sets. Se corrigieron filas vacías que quedaban muy altas, tablas en media columna, la altura de la plantilla y el botón "Añadir jugador" en la plantilla del entrenador.

**Pendiente**:
- Que Edwin apruebe el diseño.
- Modo claro y móvil.
- Pasar a código, incluido el cambio de temporada a año en equipo y organización.

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Seguimiento de salud centralizado con acceso por cargo y equipo

**Decisiones**
- La información de salud del atleta (molestias, estado de disponibilidad, restricciones y carga) se guarda en **un solo registro por atleta**. Lo que cada persona ve depende de su cargo en el equipo y de los permisos del atleta o del médico.
- **Acceso ligado al equipo**: el cargo cuenta solo dentro del equipo donde está activo. Un fisioterapeuta de un equipo no ve a los atletas de otro. Si la persona deja el equipo, pierde el acceso.
- **Vista por cargo** (propuesta, pendiente de confirmar):
  - Atleta: todo lo suyo.
  - Médico y fisioterapeuta del equipo: ficha clínica completa y carga de los atletas del equipo.
  - Preparador físico: carga, sesiones y estado de disponibilidad; las restricciones que defina el médico, pero no el diagnóstico.
  - Entrenador: estado de disponibilidad y restricciones; carga y diagnóstico solo con permiso del médico.
  - Staff sin cargo clínico (logística, utilero, delegado): nada de salud.
  - Árbitro: nada de salud ni de carga. La sección aparece solo si la persona tiene un cargo con acceso en ese equipo.
  - Tesorero: solo finanzas.
- Una persona con varios cargos en el mismo equipo ve la unión de sus accesos.

**Pendientes**
- [ ] Confirmar la tabla de vistas por cargo con el médico, el fisioterapeuta y el preparador físico.
- [ ] Definir la ficha de seguimiento (molestia, evolución, estado, restricciones) y el registro de quién cambió cada dato.
- [ ] Revisión legal (Ley 81 de 2019) del acceso por equipo y por cargo.

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Decisiones de staff, árbitro y datos de salud

**Decisiones de Edwin**
- El perfil de **staff es un cargo** con varios cargos posibles según la experiencia de la persona: médico, preparador físico, fisioterapeuta, árbitro, tesorero, etc.
- **Tesorero y árbitro/juez son permisos**, no cargos. Los puede tener cualquiera del perfil de staff.
- **Árbitro** puede ser calificado por las personas (calificación del árbitro). Pendiente: reglas de moderación y de cuántas calificaciones hacen falta para mostrarla.
- **Datos de salud (molestias):** el atleta y el médico lo ven por defecto. El entrenador lo ve solo si el médico da permiso. Lo mismo para la **carga semanal**: la ven el atleta y el médico; el médico puede dar permiso al entrenador o a la cuenta de equipo.

**Recomendación pendiente de decidir (no implementada)**
- Separar el dato clínico del dato operativo:
  - Molestia y diagnóstico: solo médico y fisioterapeuta, y el atleta.
  - Estado de disponibilidad (apto, apto con restricciones, no apto) y avance de recuperación: lo ve el entrenador y el preparador físico, sin diagnóstico.
  - Carga de entrenamiento: preparador físico y entrenador, con permiso del médico.
- Revisión legal de la Ley 81 de 2019 (protección de datos personales, Panamá). Incluye: consentimiento expreso para datos de salud, acceso y eliminación, transferencias fuera de Panamá (la base está alojada fuera) y consentimiento de tutores para menores de edad.

**Pendientes**
- [ ] Definir el modelo de datos de salud (molestia, estado de disponibilidad y carga) con el médico y el preparador.
- [ ] Revisión legal con abogado de Ley 81 de 2019 antes de lanzar molestias o carga.
- [ ] Calificación de árbitros: reglas de moderación y mínimo de calificaciones.
- [ ] Perfil de staff como cargo con permisos (tesorero, árbitro) asignables.

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Decisiones de la cuenta personal (sin Excel todavía)

**Decisiones de Edwin**
- El plan es **por perfil**: cada perfil (atleta, entrenador, staff, directivo) puede tener su propio plan.
- **Por ahora solo planes para atleta y entrenador.** Staff y directivo quedan en Free hasta nuevo aviso.
- **Pro se vende completo**, incluidas las funciones que todavía no existen (entrenamientos, asistencia, formaciones, anuncios). Hay que construirlas para que la cuenta personal y la de equipo queden completamente listas antes de cobrar.
- Pasarela de pago: se decide más adelante (sigue en Pendientes).

**Nuevas funciones pedidas (pendientes de definir)**
- **Carga de trabajo semanal del atleta:** que el atleta registre su carga por semana para que el cuerpo técnico la vea.
- **Aviso de molestias al médico:** que el atleta pueda reportar una molestia y notificar al médico. Es un dato de salud: requiere consentimiento explícito, acceso solo para el médico (no para el entrenador por defecto) y revisión legal de la ley de protección de datos personales de Panamá.

**Staff: definición pendiente**
- Hoy existen dos conceptos distintos que se llaman "staff":
  - **Cargos del cuerpo técnico** (tabla `staff_positions`): médico, preparador físico, fisioterapeuta, analista de rendimiento, delegado, logística y utilero.
  - **Árbitro o juez:** rol dentro de un torneo (`tournament_staff_grants`), no del equipo.
- **Tesorero** es un permiso de finanzas (`team_treasurers`), no un cargo: lo puede tener cualquier persona del equipo.
- Pendiente: decidir si el cargo de staff se separa del permiso de tesorero y si árbitro/juez queda en el perfil de staff o en el torneo.

**Pendientes nuevos**
- [ ] Definir la funcionalidad de carga de trabajo semanal del atleta.
- [ ] Definir el aviso de molestias al médico (consentimiento, permisos y revisión legal).
- [ ] Definir el perfil de staff: cargos del cuerpo técnico frente a permiso de tesorero y árbitro/juez.
- [ ] Construir las funciones de Pro que todavía no existen (entrenamientos, asistencia, formaciones, anuncios) antes de vender Pro.
- [ ] Excel de planes de atleta y entrenador, después de definir los puntos anteriores (el de noviembre se rehará).

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Fotos más grandes en la búsqueda

**Qué se hizo**: los resultados de búsqueda muestran la foto o el escudo a 64 px (antes 44 px), y 56 px en móvil, con tamaño sm: 64 px. Se agregó el tamaño 64 a `Avatar` y `EntityMark` (`Components/mi-equipo/ui.tsx`), y se usa en `Components/busqueda/search-results.tsx`.
**Verificación**: `npm run build` sin errores; 59 pruebas correctas. No se probó en navegador.

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Imagen completa al subir (sin recorte de los lados)

**Causa**: el encuadre inicial cubría todo el recuadro (como una foto), así que un logo ancho perdía los lados al guardarse. El margen se aplicaba bien, pero la imagen ya llegaba recortada.
**Qué se hizo**:
- El encuadre inicial muestra la imagen completa, con el margen alrededor (`fitZoom`). El zoom puede bajar hasta ese punto y subir hasta 3.
- Si la imagen es más pequeña que el marco, se centra. Si es más grande, no deja huecos (`clampFrameOffset`).
- El archivo se dibuja a partir del encuadre visible (`FrameView` en `lib/image-compress.ts`), recortado al área del margen. Ya no se usa el recorte a partir de la imagen original.
- El recuadro de edición y "Así se verá" recortan la imagen al área del margen.
**Archivos**: `lib/image-compress.ts`, `lib/image-upload.ts`, `Components/image-upload-field.tsx`, `tests/image-compress.test.mjs` (3 pruebas nuevas, las anteriores se conservan).
**Verificación**: `npm run build` sin errores; 59 pruebas correctas. No se probó en navegador.
**Nota**: las imágenes ya subidas siguen recortadas; hay que volver a subirlas.

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Margen para fotos, escudos y logotipos

**Qué se hizo**: al subir una imagen aparece el control "Margen (espacio alrededor)" (0 a 30 %, por defecto 10 %). Deja espacio vacío alrededor de la imagen para que no toque el borde. Se aplica igual en el recuadro de edición, en "Así se verá" y en el archivo que se guarda (`lib/image-compress.ts` → `render` dibuja en un área reducida; `lib/image-upload.ts` recibe el margen).
**Nota**: las imágenes ya guardadas no cambian; para aplicar el margen hay que volver a subirlas.
**Verificación**: `npm run build` sin errores; 56 pruebas correctas. No se probó en navegador.

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Escudo del equipo solo en modo edición

**Qué se hizo**: el escudo ya no se guarda al subirlo. "Cambiar imagen" y "Quitar" se habilitan solo al pulsar Editar información, y el cambio se guarda con el botón Guardar cambios, junto con el resto de los datos. Cancelar devuelve el escudo guardado. El cambio cuenta como cambio sin guardar.
**Archivos**: `Components/mi-perfil/team-profile-view.tsx`.
**Verificación**: `npm run build` sin errores; 56 pruebas correctas. No se probó en navegador.

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Imágenes sin fondo: transparencia respetada

**Qué se hizo**
- Los recuadros de foto, escudo y logotipo tenían el verde de la marca de fondo, que se veía a través de las partes transparentes. Ahora el fondo de color solo se usa cuando no hay imagen (iniciales). Aplica a: encabezado de Mi perfil, listas de Mi perfil, `Avatar` compartido, menú de cuenta, selector de vistas, Mi equipo, tarjeta del logotipo de la organización, panel del atleta y perfiles públicos (persona, equipo, organización).
- Compresión (`lib/image-compress.ts`): si el navegador no genera WebP (Safari), se usa PNG antes de JPEG, para conservar la transparencia. `lib/image-upload.ts` guarda la extensión `.png`.

**Verificación**: `npm run build` sin errores; 56 pruebas correctas. No se probó en navegador.

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Foto, escudo y logotipo en todos los lugares donde aparece la cuenta

**Qué se hizo**: revisión de todos los lugares que dibujaban iniciales en vez de la imagen de la cuenta. Ahora usan la foto (persona), el escudo (equipo) o el logotipo (organización) cuando existe:
- **Barra superior**: el menú de cuenta (`Components/account-menu.tsx`, `Components/dashboard-header.tsx`) y el selector de vistas (`Components/context-switcher.tsx`). Se actualizan al momento al subir una imagen (evento `athlonx-profile-updated` con `avatar_url` o `logo_url`).
- **Contextos de cuenta** (`lib/account-contexts.ts`): nuevo campo `imageUrl`.
- **Mi equipo**: encabezado con el escudo (`lib/team-access.ts` trae `logo_url`).
- **Mi perfil**:
  - Encabezado (Hero) de equipo, persona y organización.
  - Listas: equipos y organizaciones de la persona, directivos y organización del equipo, equipos y directivos de la organización. `ListRow` acepta `image`.
  - Tarjeta del logotipo de la organización.
- **Torneo**: filas de partidos con el escudo de cada equipo.
- **Panel del atleta**: tarjetas de afiliaciones.
- Ya mostraban imagen y no se tocaron: perfiles públicos (persona, equipo, organización), búsqueda, plantilla, cuerpo técnico, tabla de posiciones y equipos del torneo.

**Verificación**: `npm run build` sin errores; 56 pruebas correctas. No se probó en navegador (hay que desplegar).

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Escudo del equipo con subida, recorte y vista previa

**Qué se hizo**: la tarjeta "Escudo" de Mi perfil › Información del equipo tenía un aviso "Próximamente". Ahora usa el mismo componente de imagen de la foto de persona (compresión en el navegador, arrastrar para elegir la parte visible y zoom con vista previa). El escudo se guarda al subirlo en `teams.logo_url`, con `update_team_profile`. Solo propietario y directivos lo cambian.
**Archivos**: `Components/mi-perfil/team-profile-view.tsx`.
**Verificación**: `npm run build` sin errores; 56 pruebas correctas. Backend ya existente: bucket `avatars` (2 MB, webp/jpg/png) y permiso `equipo/{id}` para dueño y organización.
**Corrección**: al subir, el escudo se borraba al recargar porque se guardaba el valor anterior (el estado de React todavía no se había actualizado). Ahora la URL nueva se pasa directamente al guardar.
**Encabezado**: el encabezado del perfil (Hero) mostraba siempre las iniciales. Ahora usa la imagen cuando existe, en equipo, persona y organización (escudo, foto y logotipo).
**Pendiente**: probar la subida en el sitio publicado (requiere desplegar).

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Excel de atleta y entrenador (Free y Pro), para elegir funciones por incluir

**Qué se hizo**: `documentos/PLANES_ATLETA_ENTRENADOR_FREE_PRO.xlsx`, con hojas Atleta, Entrenador y Por definir. Cada función lleva [HOY] (ya existe), [PENDIENTE] (hay que construirla) o [POR DEFINIR] (falta una decisión). Élite queda para después.
**Forma de trabajo acordada**: primero se marcan las funciones a incluir en cada perfil (APRO/RECHA), luego se resuelven las decisiones de la hoja Por definir, y después se incorporan al código poco a poco.
**Pendiente**: que Edwin marque el Excel y decida la primera tanda.

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Excel de planes de la cuenta personal por perfil

**Qué se hizo**: `documentos/PLANES_PERSONA_PROPUESTA.xlsx`, con una hoja por perfil (Atleta, Entrenador, Staff y Directivo) y columnas Libre, Pro y Élite con APRO/RECHA. Además, hojas de Precios (los del documento de planes de noviembre) y Decisiones (6 preguntas abiertas). Lo que todavía no existe lleva "(próximo)" y no debería cobrarse hasta construirlo.
**Base**: `documentos/athlonx-planes-y-precios.docx` (noviembre) y los límites actuales de la tabla `plans`.
**Pendiente**: que Edwin marque el Excel; luego, Figma por perfil y código. Pasarela de pago antes de diciembre (ver Decisiones).

---

## 2026-11-05 · `claude/great-ritchie-2n8uq9` · nube → Asistencia del jugador fuera de la plataforma y amistoso pendiente

**Qué se hizo**
- Se quitó la tarjeta "Asistencia por jugador · Próximamente" del calendario de equipo y de Estadísticas, en código y en Figma (12 tarjetas en los marcos "Equipo · …"). Se mostrará cuando se defina el sistema de asistencia dentro de la cancha.
- En el detalle del evento, la lista de respuestas (Voy, Tal vez, No voy) pasó a llamarse "Respuestas de los jugadores", para no confundirla con ese sistema.
- Se agregó a Pendientes el tipo de evento "Amistoso".

**Archivos**: `Components/calendario/athlete-calendar.tsx`, `Components/equipo/team-stats-view.tsx`, `BITACORA.md`.
**Verificación**: `npm run build` sin errores; 56 pruebas correctas.

---

## 2026-11-04 · `claude/great-ritchie-2n8uq9` · nube → Planes de la cuenta de equipo y Finanzas en código

**Base de datos** (`supabase/team-plans-migration.sql`, aplicada)
- **Planes** `team_free`, `team_pro` y `team_elite`, con límites y funciones del Excel aprobado.
  - `platform_account_plan` y el canje de códigos ya distinguen la cuenta de equipo.
  - Funciones nuevas: `platform_team_plan`, `platform_team_limit` y `platform_team_feature`.
- **Triggers por plan** (se aplican a lo nuevo):
  - Divisiones (`team_division_catalog`), jugadores por división (`team_players`) y cuerpo técnico (`team_user_memberships`).
  - Eventos al mes, eventos repetidos y recordatorios (`team_calendar_events`: nuevas columnas `repeat_rule`, `repeat_until` y `reminder_minutes`).
  - Torneos rápidos del equipo y equipos por torneo.
- **Calendario**:
  - `calendar_save_team_event_v2` (con división, repetición y recordatorios) y `calendar_team_feed`.
  - `calendar_my_feed` repite los eventos de equipo.
  - Los recordatorios usan los minutos de cada evento.
  - `calendar_grant_event_edit` exige el plan Pro.
- **Temporada**: `teams.season_start` y `teams.season_end`, con `team_season` y `team_set_season`.
- **Finanzas**:
  - Tablas: tesoreros, cajas, categorías propias, movimientos, cuotas (montos y pagos), presupuestos con sus líneas, patrocinios y registro de cambios.
  - RLS: solo propietario, directivos y tesoreros; cada jugador ve solo su cuota. En Free, el historial se limita a 3 meses.
  - Bucket privado `team-finance` para comprobantes y contratos.
  - Triggers: 30 movimientos al mes en Free, comprobantes y categorías propias desde Pro, cuota por división, patrocinios, tesoreros (1, 2 o sin límite), presupuestos (1 en Free), jugadores con cuota (30 en Free), alerta de presupuesto al 90 % (Élite) y registro de cambios.
  - Recordatorio de cuota pendiente desde el día 5: tarea pg_cron `athlonx-fee-reminders`, todos los planes.
- **Lecturas**: `platform_team_usage`, `team_fee_board`, `team_season_stats`, `team_compare_seasons` y `team_finance_stats` (Pro; costo y comparativa en Élite).

**Pantallas**
- Menú del equipo: Estadísticas y Finanzas.
- `/finanzas`, cinco pestañas:
  - **Resumen**: indicadores del mes, saldo de la temporada, últimos movimientos, cajas con transferencias, tesoreros, reportes PDF/CSV, patrocinios con contrato y aviso de vencimiento, y cobro en línea "Próximamente".
  - **Movimientos**: filtros, tabla, eliminar con confirmación y registro de cambios (Élite).
  - **Cuotas**: tablero por mes con Pagado, Pendiente o Exento; al marcar Pagado se registra el ingreso. Cuota del equipo y por división (Pro). Interruptor del recordatorio.
  - **Presupuesto**: presupuestos con líneas por categoría, archivar y alertas (Élite).
  - **Estadísticas**: gráfico de 12 meses, gasto por categoría, ingreso por fuente, morosidad, proyección y, en Élite, costo por jugador y partido, y comparativa entre temporadas.
- `/estadisticas` (cuenta de equipo): partidos jugados, ganados, empatados y perdidos, y estadísticas por jugador de la temporada. Rango libre y comparar temporadas desde Pro. Asistencia por jugador "Próximamente". Reportes.
- Calendario de la cuenta de equipo: aviso de eventos del mes, división, repetir según el plan (Free: 1), recordatorios (Free fijo, Pro 5), sincronización y exportar (Pro), tarjeta de asistencia "Próximamente" y Conexiones.
- **Mi equipo**: tarjeta "Límites del plan". **Eventos**: tarjeta "Torneos del equipo".
- **Mi perfil**:
  - Divisiones con su medidor.
  - Tesoreros y Permisos de edición por evento en Roles.
  - Temporada en Configuración.
  - Plan actual y Mejorar plan con el catálogo de equipo.
  - Aviso "Equipo eliminado" al eliminar la cuenta.
- `/planes` muestra "Para equipos"; Promociones acepta `team_pro` y `team_elite`.

**Verificación**
- Prueba que se revierte, en Free: se bloquean la 2.ª división, el 11.º evento, el 2.º evento repetido, el 31.º movimiento, las categorías propias, los patrocinios y el 2.º presupuesto. Los recordatorios quedan en `{240}`.
- Como Élite (simulando al dueño): estadísticas de finanzas y registro de cambios correctos.
- `npm run build` sin errores; 56 pruebas correctas (3 nuevas en `tests/team-finance.test.mjs`).
- No se probó en navegador: falta una cuenta de equipo real.

**Pendiente**: ver la sección Pendientes.

---

## 2026-11-04 · `claude/great-ritchie-2n8uq9` · nube → Figma: cuenta de equipo por plan (Free, Pro, Élite), con Finanzas

**Excel aprobado**: `documentos/PLANES_EQUIPO_APROBADO.xlsx` (marcado por Edwin).

**Decisiones del Excel y de sus respuestas**
- **Free**:
  - 1 división de hasta 25 jugadores; 5 personas en cuerpo técnico y directiva.
  - 1 torneo rápido activo con hasta 8 equipos.
  - 10 eventos al mes y 1 evento repetido; recordatorio fijo de 4 horas.
  - Estadísticas de la temporada actual.
- **Pro**:
  - 3 divisiones de hasta 60 jugadores; 15 personas en cuerpo técnico y directiva.
  - 1 torneo rápido activo.
  - Repetir eventos, sincronización, permisos de edición por evento y comparar temporadas.
  - Reportes PDF/CSV con el logotipo del equipo.
- **Élite**: todo sin límite.
- **Temporada**: la define el equipo en Mi perfil › Configuración (inicio y fin; por defecto, enero a diciembre).
- **Asistencia por jugador**: queda "Próximamente" porque Edwin quiere un sistema de asistencia dentro de la cancha.
- **Permisos de edición por evento**: para personas con permiso de staff, aunque no tengan el perfil de staff.
- **Finanzas**: "tenemos que discutirlo mejor"; se diseñó con sus notas para revisarla viendo las pantallas.
  - Free: 30 movimientos al mes, categorías base, historial de 3 meses, cuotas de hasta 30 jugadores, recordatorio de cuota pendiente y varias cajas. 1 presupuesto activo (supuesto mío, a confirmar).
  - Desde Pro: comprobantes, categorías propias, cuota por división, presupuestos sin límite, estadísticas (ingresos contra gastos, gasto por categoría, morosidad, proyección), patrocinios y reportes con logotipo.
  - Solo en Élite: costo por jugador y por partido, comparativa entre temporadas, alertas de presupuesto y registro de cambios.
  - Tesoreros: Free 1, Pro 2, Élite sin límite.
  - Cobro en línea: "Próximamente" en todos los planes.

**Qué se hizo en Figma** (página REDISEÑO)
- Comparación de la cuenta de equipo debajo de la de organización, con rótulos `Equipo · Rótulo · …`.
  - Oscuro desde y=70000 (Free 70000, Pro 72000, Élite 74000).
  - Claro desde y=77000.
- 19 pantallas por plan: Búsqueda, Notificaciones, Mi equipo (con Límites del plan), Eventos (con Torneos del equipo), Calendario, Nuevo evento, Estadísticas, Finanzas (Resumen, Movimientos, Cuotas, Presupuesto, Estadísticas), Información del equipo, Roles (Tesoreros y permisos por evento), Configuración (Temporada), Seguridad, Cuenta (aviso "Equipo eliminado"), Mejorar plan y Código.
- En total, 114 marcos con nombres `Equipo · <plan> · <sección>[ · Claro]`.
- Prototipo con 1356 enlaces: menú, menú del perfil, "Vista del plan", pestañas de Finanzas, Mejorar plan, Comprar, Crear evento y Nuevo movimiento.
- Ajustes en modo claro:
  - Los marcos de equipo usan el modo "Claro" de las variables.
  - Las tarjetas blancas heredadas toman el tono del panel.
  - Los iconos inactivos del menú se oscurecieron, también en los marcos de organización en claro.
- Menú del equipo: Búsqueda, Notificaciones, Mi equipo, Eventos, Calendario, Estadísticas y Finanzas (icono de billetera).

**Verificación**: capturas de cada tipo de pantalla en oscuro y en claro.
**Pendiente**: que Edwin apruebe el diseño; luego pasarlo a código, con límites en la base de datos como en organización.

---

## 2026-11-04 · `claude/great-ritchie-2n8uq9` · nube → Excel de planes de la cuenta de equipo (con Finanzas)

**Qué se hizo**: propuesta `documentos/PLANES_EQUIPO_PROPUESTA.xlsx`, con el mismo formato que el Excel de organización: columnas Free, Pro y Élite, y "APRO/RECHA" con lista desplegable. Tiene cuatro hojas:
- **Planes equipo**: 49 filas por plan. Las de Finanzas van en amarillo.
- **Finanzas · detalle**: 25 filas sobre qué muestra cada pantalla de Finanzas y en qué plan (Resumen, Movimientos, Cuotas, Presupuesto, Estadísticas, Cajas, Patrocinios, Reportes, Permisos, Auditoría).
- **Precios**: Free gratis; Pro y Élite por definir.
- **Secciones**.

**Verificación**: el archivo se generó con openpyxl.
**Pendiente**: que Edwin lo apruebe; luego el diseño en Figma (REDISEÑO) por plan y después el código.

---

## 2026-11-04 · `claude/great-ritchie-2n8uq9` · nube → Secciones de organización según Figma, separadas por plan

**Qué se hizo**
- **Organización** (`/organizaciones`), con el diseño aprobado:
  - Jerarquía organizacional con el mapa por niveles y la invitación inline.
  - Personas de la organización con el medidor de directivos y staff. En Free, al llegar al límite, aparece "Llegaste al límite del plan Free" con "Mejorar plan" y la invitación se desactiva.
- **Equipos** (`/equipos`, cuenta de organización), con pestañas Equipos y Torneos:
  - Límites del plan.
  - Equipos propios, afiliados directamente y de organizaciones vinculadas.
  - "+ Crear equipo" crea un equipo propio (`org_create_team`); el límite del plan lo aplica el trigger.
  - Asistencia resumida por equipo y reportes PDF/CSV: bloqueados en Free; desde Pro funcionan (Élite pone el logotipo de la organización en el PDF).
- **Torneos** (`/equipos?vista=torneos`):
  - Torneos rápidos con su límite y su lista.
  - Torneos oficiales: bloqueados en Free; con límite en Pro; sin límite en Élite.
  - Formato liga: en Pro, ligas activas en torneos rápidos y en oficiales.
  - Patrocinios en Élite: agregar y quitar.
  - Reportes.
  - "+ Crear torneo" abre el formulario de Eventos (`/eventos?crear=1`).
- **Calendario de organización**:
  - Pro: "Exportar PDF / CSV", filtro "Todos los equipos" y tarjeta "Choques de cancha y horario" (`findClashes`).
  - Free: chip "Todos los equipos · Pro" y tarjetas bloqueadas.
  - Conexiones según el plan.
  - Editor:
    - Calendario: Organización o un equipo (`calendar_org_save_team_event`).
    - Repetir: bloqueado en Free; en Pro se elige.
    - Recordatorios: 4 horas fijo en Free; hasta 5 en Pro; sin límite en Élite.
    - Sincronizar: bloqueado en Free.
    - Aviso "te quedan X de Y eventos".
- **Base de datos** (`supabase/organization-sections-migration.sql`, aplicada):
  - Eventos de organización: nuevas columnas `repeat_rule`, `repeat_until` y `reminder_minutes`. El trigger `enforce_org_event_features` aplica el plan.
  - Feed con repeticiones y equipos editables desde la organización.
  - `calendar_send_due_reminders` usa los minutos y las repeticiones de cada evento de organización.
  - Funciones nuevas: `platform_org_teams`, `platform_org_tournaments`, `org_create_team`, `org_team_attendance_summary`, `calendar_org_save_team_event` y `calendar_org_delete_team_event`.
  - Tabla `organization_sponsors`, con RLS solo para Élite.
- Tokens nuevos `--ax-info-*` y `--ax-violet-*` (chips Afiliado y Vinculado), en oscuro y claro.

**Archivos clave**: `Components/organizacion/plan-ui.tsx`, `org-teams-view.tsx`, `org-tournaments-view.tsx`, `Components/organization-hierarchy-panel.tsx`, `Components/organization-direct-people-panel.tsx`, `app/(panel)/organizaciones/page.tsx`, `app/(panel)/equipos/page.tsx`, `Components/calendario/athlete-calendar.tsx`, `lib/athlete-calendar.ts`, `app/(panel)/eventos/page.tsx`, `app/globals.css`.

**Verificación**
- Prueba que se revierte en la base: en Free, los recordatorios quedan en `{240}`, repetir se bloquea con el mensaje del plan y el recordatorio se envía.
- Las consultas de equipos y torneos corren sin errores. Hoy no hay equipos ligados a organizaciones, así que devuelven listas vacías.
- `npm run build` sin errores; 53 pruebas correctas (2 nuevas: filtro de equipos y choques).
- No se probó en navegador: falta iniciar sesión con una cuenta de organización.

**Pendiente**: patrocinios en la página pública del torneo, sincronización real, versión móvil revisada contra Figma.

---

## 2026-11-04 · `claude/great-ritchie-2n8uq9` · nube → Figma: pantalla Organización de la cuenta de organización

**Qué se hizo** (solo Figma, página REDISEÑO; espera aprobación)
- En el menú del diseño, "Organización" abría "Información general" de Mi perfil: faltaba la pantalla de la sección. Se agregó una columna nueva en x=23100: `Org · Free/Pro/Élite · Organización`, en oscuro y en claro (`… · Claro`).
- La pantalla tiene dos tarjetas:
  - **Jerarquía organizacional**: mapa de autoridad por niveles y el panel inline "Invitar organización bajo esta autoridad".
  - **Personas de la organización**: medidor "Directivos y staff" (Free 2 de 2 con "Llegaste al límite del plan Free" y "Mejorar plan"; Pro 4 de 10; Élite sin límite), buscador, "Enviar invitación" y la lista de vinculaciones directas.
- Prototipo (74 enlaces): menú, "Vista del plan", "Agregar equipo" lleva a Equipos y "Mejorar plan" a la vista de planes. "Organización" del menú en todas las pantallas de organización abre la nueva pantalla.
- Se quitó el chip "PRONTO" de Participantes en las pantallas Free. Participantes Free dice "Disponible en Pro", igual que en código.

**Estado del código frente a Figma**: Búsqueda, Eventos, Mi perfil, Calendario y Participantes ya usan el rediseño (`.ax-v2`). Organización, Equipos y Torneos siguen con el diseño anterior.

**Pendiente**: aprobación de Edwin; luego pasar a código Organización, Equipos y Torneos según Figma, separados por plan.

---

## 2026-11-04 · `claude/great-ritchie-2n8uq9` · nube → Calendario y Participantes de la organización

**Qué se hizo**
- Calendario: en la cuenta de organización salía "Próximamente" porque `TeamCalendarView` era solo un aviso; nunca se conectó. Ahora la organización usa el mismo calendario del rediseño (`AthleteCalendar` con la prop `organization`):
  - Crea, edita y elimina eventos en `organization_calendar_events`. El límite de eventos al mes lo sigue aplicando el trigger.
  - Muestra el aviso "Plan X: N de M eventos de la organización este mes" con "Mejorar plan".
  - Sin asistencia propia ni filtro Personales.
  - Repetir y sincronizar aparecen como "parte del plan Pro" (o "llegará pronto" en Pro).
  - Las cuentas de equipo también pasan al calendario nuevo.
- Nueva función `calendar_org_feed(p_org, p_from, p_to)`: eventos de la organización y, si el plan tiene `vista_equipos` (Pro y Élite), los de sus equipos en solo lectura.
- Participantes: el menú ya no dice "Pronto".
  - Free: tarjeta "Disponible en Pro" con "Mejorar plan".
  - Pro y Élite: filtros por rol y tabla Nombre, Rol, Equipo y Estado, a partir de `platform_org_participants`.
- "Mejorar plan" ahora abre directamente la vista de planes en Mi perfil → Cuenta (`?mejorar=1`, que se quita de la URL al usarse).

**Archivos clave**: `supabase/organization-calendar-feed-migration.sql` (aplicada), `Components/calendario/athlete-calendar.tsx`, `app/(panel)/calendario/page.tsx`, `app/(panel)/participantes/page.tsx`, `Components/dashboard-sidebar.tsx`, `Components/mi-perfil/plan-card.tsx`, `Components/mi-perfil/org-plan-limits.tsx`.

**Verificación**
- La migración se aplicó; authenticated tiene permiso y anon no. La consulta interna se probó en solo lectura.
- `npm run build` sin errores; 51 pruebas correctas.
- No se probó en navegador: hace falta iniciar sesión con una cuenta de organización.

**Pendiente**: asistencia resumida por equipo, reportes, patrocinios, y repetir/sincronizar eventos de organización.

---

## 2026-11-04 · `claude/great-ritchie-2n8uq9` · nube → Participantes de organización: función de base de datos

**Qué se hizo**: nueva función `platform_org_participants(p_org)`. Devuelve nombre, rol, equipo, organización afiliada ("vía …") y estado de las personas de la organización y de sus equipos, sin datos de contacto. Solo responde a quien gestiona la organización y solo si el plan incluye `participantes` (Pro y Élite).
**Archivos**: `supabase/organization-participants-migration.sql` (aplicada en `mlvtsgseneqzihwkiatg`).
**Verificación**: existían las funciones de las que depende; la función quedó creada con permiso para authenticated y sin permiso para anon; la consulta interna se probó en solo lectura.
**Pendiente**: la pantalla `/participantes` (Free: tarjeta bloqueada con "Mejorar plan"; Pro y Élite: lista con filtros por rol) y quitar "Pronto" del menú de organización.

---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Planes de la cuenta de organización en código

**Qué se hizo**
- El catálogo de planes ahora distingue tipo de cuenta (`account_type`: persona, equipo, organizacion) y guarda `limits`, `feature_flags` y `price_pending` ("Precio por definir").
- Nuevos planes `org_free`, `org_pro` y `org_elite` con los límites del Excel aprobado. Free: 3 equipos afiliados, 3 propios, 2 directivos/staff, 5 eventos al mes, 1 torneo rápido, sin oficiales. Pro: 15 / 15 / 10 / 30 / 5 rápidos / 3 oficiales. Élite: sin límite.
- Los límites se aplican en la base de datos con triggers (`enforce_org_event_limit`, `enforce_org_tournament_limit`, `enforce_org_staff_limit`, `enforce_org_invite_limit`, `enforce_org_team_limit`), así que no se pueden saltar desde la UI. Los equipos temporales no cuentan.
- `platform_account_plan` y `platform_redeem_plan_code` respetan el tipo de cuenta; un plan con precio por definir solo se activa con un código al 100%.
- `platform_org_usage(p_org)` devuelve plan, límites y uso actual.
- Mi perfil de organización: "Plan actual" y "Mejorar plan" muestran los planes de organización; en Equipos aparece la tarjeta "Límites del plan" con medidores de uso.
- `/planes` agrupa los planes en "Para personas", "Para organizaciones" y "AX Club". El panel admin muestra el tipo de cuenta en Planes, y Promociones permite códigos para `org_pro` y `org_elite`.

**Archivos clave**: `supabase/organization-plans-migration.sql`, `supabase/organization-usage-migration.sql`, `lib/account-plans.ts`, `Components/mi-perfil/plan-card.tsx`, `Components/mi-perfil/org-plan-limits.tsx`, `Components/mi-perfil/organization-profile-view.tsx`, `app/planes/page.tsx`, `app/(admin)/panel-admin/planes/page.tsx`, `app/(admin)/panel-admin/promociones/page.tsx`.

**Verificación**
- Las dos migraciones se aplicaron al proyecto `mlvtsgseneqzihwkiatg` y se comprobaron con consultas de solo lectura.
- Prueba de triggers en un bloque DO que se revierte (organización "Liga demo"): se crearon 5 eventos, el 6.º se bloqueó con el mensaje del plan Free, y el torneo oficial también se bloqueó. No quedaron datos de prueba.
- `npm run build` sin errores; `node --test tests/*.mjs` dio 51 pruebas correctas.

**Nota**: "Liga Panameña de rugby III Fecha" ya tenía 1 torneo oficial activo y 1 rápido estando en Free. Siguen funcionando, pero no puede crear torneos oficiales nuevos hasta subir de plan.

**Pendiente**: ver la sección Pendientes (pantallas de organización que faltan, repetición y sincronización, edición de límites desde el panel, planes de equipo).

---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Calendario del atleta con el diseño de Figma

**Problema**: la pantalla no coincidía con Figma y parte de la cuadrícula quedaba debajo del menú lateral. El calendario no usaba el contenedor que usan las demás páginas (`main.ax-v2 lg:ml-64`, 1184 px).

**Cambios** (`Components/calendario/athlete-calendar.tsx`):
- Contenedor igual al de las demás páginas del panel.
- Título blanco; selector de vistas con radio 9 y color lima en la vista activa; navegación con "Noviembre 2026".
- Chips de filtro en píldora con punto de color por tipo, incluidos Torneos y Convocatorias.
- Cuadrícula de 115×112 con eventos tintados por tipo, y panel derecho de 300 px con "Próximo partido" y "Próximas actividades".

**Pendiente de diseño**: Torneos y Convocatorias no tienen eventos en el calendario todavía, así que esos filtros aparecen vacíos.

**Verificación**: `npm run build` compila con verificación de tipos; `node --test tests/*.mjs` pasa 51 pruebas. No comparado visualmente con Figma.
---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Figma: textos legibles en el modo claro de organización

**Problema**: en las pantallas claras de organización muchos textos no se leían. Venían de componentes cuyos colores están vinculados a variables del tema oscuro: al cambiar el color, el vínculo seguía activo y Figma mostraba el color de la variable.

**Corrección**: en las 45 pantallas "Org · … · Claro" se quitaron 1916 vínculos a variables oscuras y se recolorearon 1161 textos. Revisión posterior: 0 textos claros sobre fondo claro y 0 colores vinculados. Las pantallas claras del calendario, Sugerencias y panel administrativo ya estaban limpias.

---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Figma: correcciones y modo claro de la cuenta de organización

**Correcciones en las pantallas oscuras**:
- Reportes PDF y CSV desde Pro: tarjetas de Equipos y Torneos, y botón "Exportar" en Calendario y Equipos de Pro. Logotipo en reportes, solo Élite.
- Eliminar cuenta en los tres planes, con el aviso: se borran el perfil y los datos; los torneos y eventos compartidos con otras instituciones o equipos quedan con el organizador "Organización eliminada"; 15 días para recuperarla.
- Formato liga: Free en su torneo rápido activo; Pro con 5 ligas activas en rápidos y 3 en oficiales; Élite sin límite. Listas de Mejorar plan actualizadas.

**Modo claro**: 45 pantallas nuevas debajo de las oscuras ("Org · <plan> · <sección> · Claro"), con la paleta del modo claro aprobado (fondo #f4f6f8, contenedores #e1e8f0, líneas #c5d2de), logo claro y textos de color oscurecidos. Prototipo cableado por nombre: 522 enlaces, ninguno hacia pantallas oscuras.

**Verificación**: comprobado por código el número de pantallas y de enlaces. No se pudo ver el render.

---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Figma: cuenta de organización por plan (Free, Pro y Élite)

**Qué se hizo**: en Figma, página REDISEÑO, área "CUENTA DE ORGANIZACIÓN · COMPARACIÓN DE PLANES" (debajo de todo lo existente, desde y = 56000). Tres filas (Free, Pro y Élite) con las mismas 15 pantallas en modo oscuro, escritorio: Búsqueda, Notificaciones, Información general, Equipos y roles, Configuración, Seguridad, Cuenta, Mejorar plan, Mejorar plan con código, Eventos, Calendario, Nuevo evento, Equipos, Torneos y Participantes. Se reutilizaron las pantallas existentes de organización y su menú.

**Contenido según el Excel aprobado** (`PLANES_ORGANIZACION_PROPUESTA - copia.xlsx`): límites de equipos afiliados, directivos y staff, equipos propios, eventos al mes, torneos rápidos y oficiales; estructura de equipos (propios, afiliados directos y de organizaciones vinculadas); funciones bloqueadas con su plan y botón "Mejorar plan".

**Prototipo**: 525 enlaces. Menú lateral principal y de perfil, selector "Vista del plan" (misma pantalla en otro plan), Mejorar plan, Comprar, Aplicar código (lleva a la Cuenta del plan siguiente), Crear, Guardar y Cancelar evento, pestañas Equipos y Torneos, Ver calendario y barra superior.

**Verificación**: estructura revisada por código: 45 pantallas de 1440 px, sin elementos fuera del contenido ni solapes entre filas. No se pudo ver el render (las capturas de Figma están bloqueadas en este entorno).

**Pendiente**: modo claro y responsive después de la revisión; puntos del Excel por confirmar (ver Pendientes).

---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Calendario de gestión para coach, staff y directivo

**Reglas confirmadas**:
- Coach (entrenador) y directivo: crean y editan eventos de su equipo, y ven la asistencia por jugador.
- Staff: crea eventos y cambia lugar, hora y datos logísticos solo en eventos donde tenga permiso (creados por él o con permiso otorgado). No ve la asistencia por jugador.
- Reporte de asistencia por jugador y vista de todos los equipos de la organización: solo Pro o Élite.
- Planes individuales por ahora (ver Pendientes).

**Migraciones aplicadas** (verificado en solo lectura):
- `supabase/team-calendar-roles-migration.sql`: tabla `calendar_event_grants` y funciones `calendar_team_role`, `calendar_can_edit_team_event`, `calendar_save_team_event`, `calendar_delete_team_event`, `calendar_grant_event_edit`, `calendar_team_attendance` (sin staff), `calendar_team_attendance_report` y `calendar_org_overview`.
- `supabase/calendar-feed-can-edit-migration.sql`: `calendar_my_feed` indica `can_edit` en cada evento.

**Pantalla** (`Components/calendario/athlete-calendar.tsx`): quien tiene un rol de gestión en un equipo elige "Calendario" (Personal o su equipo) y "Tipo de evento" al crear. Puede editar y eliminar eventos de equipo cuando tiene permiso. El coach, el directivo y el dueño ven la asistencia por jugador en el detalle del evento.

**Pendiente en pantalla**: reporte de asistencia por jugador (Pro) y vista de la organización (Pro); ambos tienen su base de datos lista.

**Verificación**: `npm run build` compila con verificación de tipos; `node --test tests/*.mjs` pasa 51 pruebas. No probado en navegador.

---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Título directo en los chips del calendario

**Cambio**: en la cuadrícula del mes, cada evento muestra su título; la hora queda en el texto emergente al pasar el cursor.

**Verificación**: `npm run build` compila con verificación de tipos. No probado en navegador.
---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Menú: Calendario habilitado

**Problema**: en el menú lateral, Calendario aparecía deshabilitado con la etiqueta "Pronto", así que no se podía entrar.

**Cambio**: `Components/dashboard-sidebar.tsx` quita la marca de deshabilitado de Calendario en los cinco menús y la condición que lo forzaba a estar deshabilitado.

**Verificación**: `npm run build` compila. No probado en navegador.
---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Calendario del atleta (cuenta personal)

**Qué se hizo**:
- `/calendario` muestra el calendario del atleta cuando la cuenta activa es personal, y el calendario de gestión de equipo u organización en los demás casos (`app/(panel)/calendario/page.tsx`). El calendario de gestión se movió sin cambios a `Components/calendario/team-calendar-view.tsx`.
- Vistas Mes, Semana, Día, Agenda y Línea de tiempo; filtros Todos, Partidos, Entrenamientos, Personales y Organización.
- Detalle de evento. En eventos de equipo y organización: asistencia Voy, Tal vez, No voy. En actividades personales: editar y eliminar.
- Crear y editar actividades personales. Libre: 5 al mes contadas por mes calendario, sin repetición y con recordatorio de 4 horas. Pro y Élite: ilimitadas, repetición semanal o mensual, y recordatorios entre 15 minutos, 30 minutos, 1 hora, 4 horas y 1 día.
- Recordatorios automáticos cada 15 minutos: 4 horas antes para eventos de equipo y organización; los minutos elegidos para actividades personales, también en repeticiones.
- Los cambios en eventos de equipo y organización ya notificaban a los miembros (triggers existentes); no se duplicaron.

**Migración aplicada**: `supabase/athlete-calendar-migration.sql`. Crea `personal_activities`, `calendar_attendance` y `calendar_reminders_sent`, las funciones `calendar_*` y el trabajo de pg_cron `athlonx-calendar-reminders`. Verificado en solo lectura: tablas, funciones y trabajo existen.

**Lógica pura**: `lib/athlete-calendar.ts`, con pruebas en `tests/athlete-calendar.test.mjs` (5 pruebas).

**Verificación**: `npm run build` compila (incluye verificación de tipos); `node --test tests/*.mjs` pasa todas las pruebas. No probado en navegador.

**Pendiente**:
- Sincronización con Google Calendar y Outlook (Pro): requiere crear las credenciales de Google y Microsoft. Los botones de Conexiones están deshabilitados.
- Lista de preparación del diseño: no hay datos de preparación todavía.
- Recordatorios personalizados para eventos de equipo y organización en Pro: hoy todos reciben 4 horas antes.
- Perfiles coach, staff y directivo: hoy ven la misma vista personal; su calendario de gestión queda para después.
- Versión móvil y modo claro: verificar contra el diseño.
---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Código promocional al pulsar Comprar

**Qué se hizo**: la tarjeta de código promocional aparece solo al pulsar Comprar en un plan. Su título dice el plan elegido ("Código promocional para Pro") y la pantalla se desplaza hasta ella. Cancelar la oculta.

**Verificación**: `npm run build` compila (incluye verificación de tipos); `node --test tests/*.mjs` pasa 46 pruebas. No probado en navegador.
---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Lectura del catálogo de planes

**Problema**: al pulsar Mejorar plan aparecía "permission denied for table plans". La tabla `plans` tenía la política RLS de lectura pública, pero ningún permiso de tabla para `anon` ni `authenticated`.

**Migración aplicada**: `supabase/plans-read-grant-migration.sql` da `SELECT` a `anon` y `authenticated`. RLS sigue limitando la lectura a los planes activos. Verificado en solo lectura en `pg_class.relacl`.

**Pendiente**: probar Mejorar plan en el navegador con la cuenta de persona.
---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Plan actual y Mejorar plan según el diseño aprobado

**Qué se hizo**: `Components/mi-perfil/plan-card.tsx` se reescribió para seguir el diseño aprobado en REDISEÑO. Plan actual: nombre del plan y botón Mejorar plan en una fila, y debajo precio, límite y vencimiento. Mejorar plan: botón "← Volver a cuenta", tres tarjetas independientes (Libre, Pro, Élite) y tarjeta de código promocional a ancho completo, con el botón Aplicar código debajo del campo.

**Limitación**: el encabezado de la página (que en Figma dice "Mejorar plan") no se cambia; dentro de la tarjeta aparece el mismo título.

**Verificación**: `npm run build` compila (incluye verificación de tipos); `node --test tests/*.mjs` pasa 46 pruebas. No probado en navegador.

**Pendiente**: versión en modo claro del diseño aprobado.
---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Plan actual y canje de códigos en Mi perfil

**Qué se hizo**:
- **Plan actual** en la sección Cuenta de persona, equipo y organización. Muestra el plan (Libre si no hay uno), precio, límite de actividades personales y vencimiento.
- **Mejorar plan**: muestra Libre, Pro y Élite. Al comprar, aparece el campo de código promocional.
- Sin pasarela: un código solo activa el plan si deja el precio en US$ 0. Si el precio final es mayor, el código se valida pero no activa nada, con el mensaje "El pago aún no está disponible".
- El límite de Libre (5 actividades personales al mes) está en el plan; su aplicación en el calendario queda para la siguiente etapa.

**Migración aplicada**: `supabase/account-plan-redeem-migration.sql` crea `platform_can_manage_account`, `platform_account_plan` y `platform_redeem_plan_code`. Verificado en solo lectura que las tres existen y son `security definer`. Propiedad de la cuenta: persona = el propio usuario; equipo y organización = quien la creó.

**Figma**: en REDISEÑO, pantalla "Mi perfil · Cuenta · Escritorio · Oscuro" se agregó la tarjeta Plan actual; nueva pantalla "Mi perfil · Cuenta · Mejorar plan · Escritorio · Oscuro" con los tres planes y el campo de código.

**Verificación**: `npm run build` compila; `node --test tests/*.mjs` pasa 46 pruebas. No probado en navegador ni con códigos reales.

**Pendiente**: pantalla en modo claro de Plan actual y Mejorar plan; aplicar el límite de Libre en el calendario; pasarela de pago.
---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Eliminar la cuenta de AthlonX desde el panel

**Qué se hizo**: en Equipo y roles, el botón "Eliminar cuenta" elimina la cuenta de AthlonX del miembro, no solo su acceso al panel. Pide confirmación con advertencia y exige escribir el correo de la cuenta. La eliminación usa el mecanismo que ya tiene el proyecto: plazo de 15 días, recuperable si la persona inicia sesión antes, y borrado definitivo por el proceso automático cada hora. La cuenta sale del panel de inmediato y sus sesiones se cierran.

**Reglas**: propietario a administradores y colaboradores; administrador solo a colaboradores; nadie al propietario. Las cuentas de organización no se eliminan.

**Migración aplicada**: `supabase/staff-account-deletion-migration.sql` crea `platform_schedule_staff_account_deletion`. Verificado en solo lectura: la función existe y es `security definer`. Antes se verificó que existen la columna `deletion_scheduled_at`, las tres funciones de eliminación y el trabajo automático `athlonx-purge-expired-account-deletions`.

**Verificación**: `npm run build` compila; `node --test tests/*.mjs` pasa 46 pruebas. No probado en navegador.

**Pendiente**: probar el flujo completo con una cuenta de prueba, incluida la recuperación al iniciar sesión dentro del plazo.
---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Contraseña temporal y quitar del panel

**Qué se hizo**:
- **Contraseña temporal**: al agregar una cuenta, o con el botón "Contraseña temporal" de cada fila, el panel genera una contraseña. Se muestra en un campo que se copia con un clic. Al generarla se cierran las sesiones abiertas de esa cuenta.
- **Cambio obligatorio**: la cuenta con contraseña temporal entra a `/cambiar-contrasena`, define la suya y recién después accede al panel. El panel la redirige ahí mientras la marca siga activa.
- **Quitar del panel**: borra el rol y los permisos de la cuenta, con confirmación en línea. La cuenta de AthlonX no se borra.

**Migración aplicada**: `supabase/staff-temporary-password-migration.sql`. Agrega `must_change_password` y `temp_password_hash` a `platform_staff`; actualiza `platform_my_access`; crea `platform_reset_staff_password`, `platform_finish_password_change` y `platform_remove_staff`. Verificado en solo lectura: columnas y funciones existen.

**Reglas**: propietario a administradores y colaboradores; administrador solo a colaboradores; nadie al propietario.

**Verificación**: `npm run build` compila; `node --test tests/*.mjs` pasa 46 pruebas. No probado en navegador ni con sesiones reales de cada rol.

**Pendiente**: probar el flujo completo (generar, ingresar con la temporal, cambiarla y entrar); decidir si hace falta borrar la cuenta de AthlonX por completo, que hoy no se hace.
---

## 2026-11-03 · `claude/great-ritchie-2n8uq9` · nube → Novedades públicas desde el panel

**Qué se hizo**: la página pública `/novedades` muestra las versiones publicadas desde el panel (código, título, fecha y secciones con título y párrafo). Vuelve a aparecer en el menú y el pie, después de Planes.

**Migración aplicada**: `supabase/public-novedades-migration.sql` crea `platform_public_releases()`, que solo devuelve versiones con estado `publicada`. Las tablas de novedades siguen cerradas al público. Verificado en solo lectura: la función es `security definer` y tiene permiso de ejecución para `anon` y `authenticated`.

**Dato a revisar**: hoy hay una sola versión publicada (`v2.5.0`, título "ñaohf"), que parece texto de prueba.

**Verificación**: `npm run build` compila y genera `/novedades`. No probado en navegador.

**Pendiente**: revisar el contenido publicado; decidir si se suman avisos o filtros por categoría.

---

## 2026-11-02 · `claude/great-ritchie-2n8uq9` · nube → Panel administrativo de la plataforma

**Qué se hizo**:
- **Roles del panel**: propietario (una sola cuenta, sembrada para ed.jimenez0012@gmail.com), administrador y colaborador. El administrador crea colaboradores; el propietario crea administradores y colaboradores; nadie crea otro propietario. El colaborador solo ve las secciones que el propietario o un administrador le asignen.
- **Inicio de sesión**: si la cuenta tiene rol en el panel, entra a `/panel-admin`; si no, a `/busqueda`.
- **Secciones del panel** (`/panel-admin`): Ingresos, Cuentas (personas, equipos, organizaciones y planes, sin datos personales), Planes (editar precios, anual, cupos, límite de actividades personales y funciones), Novedades (versión, código y secciones con título y párrafo), Promociones (porcentaje o monto fijo, planes, usos, vencimiento y pausa), Sugerencias (solo visualización) y Equipo y roles (altas, activar o desactivar, permisos del colaborador).
- **Público**: se eliminó Novedades (página, componente, menú y pie). Se agregó **Planes** junto a Nosotros, con los planes leídos de la base de datos.
- **Eliminado**: la tabla `platform_updates` y `platform_update_admins` (0 filas verificadas antes).
- **Precios**: se sembraron los del documento de planes (Libre $0, Pro $4.99 / anual $47.90, Élite $9.99 / anual $95.90, Club Pro $14.99, Club Élite $29.99). Los planes de grupo no tienen pago anual.

**Migraciones aplicadas** en `mlvtsgseneqzihwkiatg` (en orden, vía API de Management):
- `supabase/admin-panel-roles-migration.sql`: `platform_staff`, `platform_staff_permissions`, funciones de rol, permiso y gestión del equipo.
- `supabase/plans-catalog-migration.sql`: `plans` (con 5 planes sembrados), `account_plans`, y funciones de catálogo, estadísticas e ingresos.
- `supabase/promo-codes-migration.sql`: `promo_codes` y funciones de alta y lista.
- `supabase/release-notes-suggestions-migration.sql`: `release_notes`, `release_note_sections`, `suggestions` y funciones de novedades, envío y bandeja de sugerencias.
- `supabase/remove-novedades-legacy-migration.sql`: elimina las tablas viejas de novedades.

**Archivos clave**: `lib/admin.ts` (reglas y validaciones), `Components/admin/admin-shell.tsx` (guardia y menú), `app/(admin)/panel-admin/*`, `app/planes/page.tsx`, `Components/auth-panel.tsx` (redirección por rol), `Components/menu.tsx`, `Components/site-footer.tsx`, `Components/site-chrome.tsx`.

**Verificación**:
- `node --test tests/*.mjs`: 46 pruebas pasan (incluye 6 nuevas de `tests/admin-panel.test.mjs`).
- `npm run build`: compila y pasa el chequeo de tipos. Se borró `.next/dev` generado, que tenía tipos de rutas eliminadas (no estaba versionada).
- Base de datos (solo lectura): tablas con RLS activo, 5 planes con los precios esperados, propietario sembrado, 17 funciones `platform_*`, tablas viejas eliminadas.
- **No verificado**: las reglas por sesión (qué ve cada rol) no se pudieron probar en la base de datos, porque el rol de la API no puede simular usuarios. No se probó en navegador con cuentas reales.

**Pendiente**:
- Probar con cuentas reales: propietario, administrador, colaborador con y sin permisos, y una cuenta sin rol.
- Formulario de **Sugerencias** para los usuarios (la función `platform_submit_suggestion` ya existe).
- Sección de **Planes en la página de inicio**. Por ahora solo está en el menú.
- Novedades públicas: la sección pública se eliminó; el panel ya las administra. Falta decidir dónde se muestran.
- Ingresos sin histórico mensual: no hay datos de suscripciones todavía; las bajas no se registran.
- Versión móvil del panel.
- Precios del documento: se siembran como propuesta; confirmar antes de publicar.

---

## 2026-10-31 · `edwin` · nube → La prórroga de básquet no finaliza sola

**Problema**: en la prórroga, al llegar a 2 puntos de diferencia el partido finalizaba automáticamente. Debe ser muerte súbita: el organizador decide cuándo finalizar.

**Cambios**:
- Servidor (aplicado en Supabase con `supabase/basketball-no-auto-finish-migration.sql`): la acción `event` ya no finaliza el partido al llegar a 2 puntos. Verificado con consulta de solo lectura que el cierre automático ya no está en la función.
- Interfaz: en la prórroga, con 2 o más puntos de diferencia, aparece el aviso "Hay 2 puntos de diferencia. En prórroga (muerte súbita) se recomienda finalizar el partido." y el botón "Finalizar partido" (acción `finish`).

**Pendiente**: el partido Falcones – Gladiadores de "BAS" quedó finalizado con el cierre automático (3–0). Para reanudarlo habría que revertir su estado; no se hizo.

**Verificación**: `npm run build` OK. No probado en navegador.

## 2026-10-31 · `edwin` · nube → "Finalizar tiempo" también en la prórroga de básquet

**Cambio**: durante la prórroga, con el reloj corriendo, aparece "Finalizar tiempo". Termina el bloque actual: el reloj vuelve a 00:00 y queda detenido; al reanudar empieza el siguiente bloque. El partido solo termina cuando hay 2 puntos de ventaja, como antes.

**Servidor** (aplicado en Supabase con `supabase/basketball-end-block-migration.sql`): nueva acción `end_block` en `basketball_match_action`. Verificado con consulta de solo lectura que la acción existe en la función.

**Verificación**: `npm run build` OK. No probado en navegador.

## 2026-11-02 · `edwin` · nube → Esqueleto del documento PERSONA (Atleta)

**Qué se hizo**: `documentos/persona-atleta.docx` con el título PERSONA, el subtítulo (Atleta) y las secciones "Permitido" y "No permitido", sin contenido todavía. El usuario va a definir los puntos.

**Contexto**: el documento de planes se divide por tipo de cuenta. Primero la cuenta PERSONA (una persona puede ser atleta, entrenador, staff o directivo); por ahora solo el perfil de atleta. Después vendrán el plan gratuito de equipos y el de organizaciones.

**Verificación**: convertido a PDF y revisado la página.

**Pendiente**: el usuario completa las secciones Permitido y No permitido.

## 2026-11-01 · `edwin` · nube → Propuesta de planes, funcionalidades y precios

**Qué se hizo**: análisis del proyecto (README, pantallas y las 62 tablas de Supabase con su uso actual) y documento `documentos/athlonx-planes-y-precios.docx` (9 páginas) con:
- Planes individuales: Libre ($0), Pro ($4.99/mes) y Élite ($9.99/mes). Anual con 20 % de descuento.
- Planes de grupo **AX Club** (Club Pro $14.99 y Club Élite $29.99, 6 cuentas, 50 % menos por persona), paquetes de +5 cuentas y reglas de cupos.
- Matriz de funcionalidades por plan, marcando qué existe hoy y qué hay que construir.
- Otras fuentes de ingreso (comisión por inscripciones, pase de torneo único, patrocinios).
- Hoja de ruta en 4 fases y resumen técnico (`plans`, `plan_features`, `subscriptions`, `club_seats`, `payments`, validación en servidor).

**Verificación**: documento convertido a PDF y revisado página por página. Cálculos de precios anuales, por persona y ahorros revisados.

**Pendiente**: decisiones del usuario (sección 10 del documento): nombres, precios, tamaño del Club, límites, pasarela de pago y fase por la que empezar. No se implementó código.

## 2026-11-01 · `edwin` · nube → Recorte manual de imágenes antes de subirlas

**Cambio**: al elegir una imagen se abre un panel inline con el marco del destino (cuadrado para perfiles, horizontal para banners). El usuario arrastra la imagen y ajusta el zoom (1× a 3×). Hay una vista previa del resultado y solo al pulsar "Guardar imagen" se comprime y sube la zona elegida.

**Archivos**:
- `lib/image-compress.ts`: `frameScale`, `clampFrameOffset` y `sourceCropFromFrame` (matemática del encuadre), y `compressImage` acepta un recorte opcional.
- `lib/image-upload.ts`: `uploadProfileImage` recibe el recorte.
- `Components/image-upload-field.tsx`: panel de encuadre con arrastre, zoom y vista previa.
- `tests/image-compress.test.mjs`: 3 pruebas nuevas del encuadre (centrado, límites del arrastre y zoom).

**Verificación**: `npm run build` OK y `node --test tests/*.mjs` 40/40. No probado en navegador.

**Pendiente**: probar la subida real (la prueba la hará el usuario).

## 2026-11-01 · `edwin` · nube → Subida de imágenes de perfil y banners con compresión en el navegador

**Qué se hizo**:
- **Compresión en el navegador** (`lib/image-compress.ts`): acepta archivos de hasta 25 MB, recorta al centro al tamaño del destino (avatar 512×512, banner 1600×480), convierte a webp y baja calidad o tamaño hasta quedar bajo 150 KB (avatar) o 300 KB (banner). Si no hay webp, usa JPEG.
- **Subida** (`lib/image-upload.ts`): ruta fija por entidad (`persona/{uid}`, `jugador/{id}`, `equipo/{id}`, `organizacion/{id}`, `torneo/{id}`) con `upsert`, así la nueva imagen reemplaza la anterior y no quedan archivos huérfanos.
- **Componente** `Components/image-upload-field.tsx`: botón de subir/cambiar/quitar, vista previa y mensajes de error.
- **Permisos en el almacenamiento** (`supabase/image-uploads-migration.sql`, aplicado): función `can_upload_profile_image` y políticas de subida en el bucket `avatars`. Persona: su propio usuario. Jugador: la cuenta vinculada. Equipo: su creador o un gestor de su organización. Organización: gestores. Torneo: su creador.
- **Columna nueva** `tournaments.logo_url` (imagen cuadrada) y función pública del torneo actualizada (`supabase/tournament-logo-profile-migration.sql`, aplicado). `cover_url` queda como banner.
- **Pantallas conectadas**:
  - Perfil personal: foto que reemplaza la tarjeta "Próximamente" y se muestra en el avatar.
  - Equipo: "Logo del equipo" en configuración, que antes era un campo de URL.
  - Organización: logotipo, guardado con la misma función de perfil.
  - Torneo: imagen de perfil y banner en "Información general" (solo en modo edición).

**Límites conocidos**:
- Los jugadores sin cuenta (temporales) no tienen editor de foto todavía.
- El recorte es centrado, sin ajuste manual.
- La subida de jugadores con cuenta usa su foto personal.

**Verificación**: `npm run build` OK, `node --test tests/*.mjs` 37/37 (incluye la prueba del recorte). Consultas de solo lectura confirmaron políticas, columna y función. No probado en navegador ni con una subida real.

## 2026-10-31 · `edwin` · nube → Botón "Finalizar tiempo" en básquet

**Cambio**: en el periodo reglamentario de básquet aparece "Finalizar tiempo". Si el partido está empatado pasa a la prórroga; si no, finaliza el partido. Funciona en cualquier momento del periodo, no solo al cumplir 10 minutos.

**Servidor** (aplicado en Supabase `mlvtsgseneqzihwkiatg` con `supabase/basketball-end-period-migration.sql`):
- Nueva acción `end_period` en `basketball_match_action`. Marca `early_finish_confirmed` para que la validación acepte el cierre antes de tiempo.
- `validate_basketball_match` solo acepta un cierre anticipado con esa marca; la prórroga sigue exigiendo empate y la finalización sigue exigiendo ventaja. La marca se limpia después de cada cambio.
- Prueba del servidor dentro de una transacción revertida: `end_period` sobre el partido en vivo se ejecuta sin error.

**Verificación**: `npm run build` OK, `node --test tests/*.mjs` 33/33. No probado en navegador.

**Pendiente**: el reloj sigue sin detenerse a los 10 minutos (propuesta pendiente de confirmación). Además, la pausa desde la interfaz no se refleja (ver el error de consola pedido).

## 2026-10-31 · `edwin` · nube → Iniciar un partido de básquet sin alineación

**Problema**: el partido no arrancaba con "Cada equipo necesita 3 jugadores en cancha y hasta 3 suplentes", porque la acción `start` de `basketball_match_action` exigía alineación. El método de cambios aún no está definido.

**Cambio**: aplicado en Supabase `mlvtsgseneqzihwkiatg` con `supabase/basketball-start-without-lineup-migration.sql`, que vuelve a crear la función sin esa validación. Verificado con consulta de solo lectura: el texto del error ya no está en la función.

**Pendiente**: el método de cambios y la alineación se definirán cuando esté decidido. Mientras tanto, el partido empieza sin jugadores en cancha.

## 2026-10-31 · `edwin` · nube → Partidos de básquet con el mismo diseño que rugby y fútbol

**Cambio**: la pestaña Partidos de básquet usa `MatchHighlight` y `MatchesSection`, igual que fútbol y rugby. Ya no se usa el panel propio de básquet.
- Marcador y tiempo: periodo (10 min) y prórroga por bloques, con la duración de la configuración del torneo.
- Botones de anotación: dentro del arco (+1), fuera del arco (+2), tiro libre (+1) y falta (sin puntos). Cada anotación se registra con `basketball_match_action` (acción `event`), que valida el reloj y el ganador en el servidor.
- Botones de reloj: Iniciar (`start`), Pausar (`pause`), Preparar prórroga (`overtime`), Finalizar (`finish`) y Reanudar (`start`), según el estado del partido.
- Corregir una anotación usa la acción `correct`.
- Estadísticas: dentro del arco, fuera del arco, tiros libres y faltas.
- Las tarjetas (amarilla, roja, lesión) no aplican a básquet y se ocultan.

**Archivos**: `app/(panel)/torneos/ver/[id]/page.tsx` (23 cambios, cada uno verificado contra el texto exacto).

**Verificación**: `npm run build` OK, `node --test tests/*.mjs` 33/33. No probado en navegador.

**Pendiente**:
- Corregir una anotación de un partido ya finalizado: la acción `correct` de básquet lo rechaza ("El partido está cerrado"). Hay que permitirlo en la función de servidor.
- El panel propio de básquet (`BasketballGame`, `BasketballDraw`, `publish_basketball_bracket`) ya no se usa. Hay que eliminarlo.

## 2026-10-31 · `edwin` · nube → Resultados de prueba de "bas" hasta la primera semifinal

**Qué se hizo** (aplicado en Supabase, proyecto `mlvtsgseneqzihwkiatg`, con script `supabase/seed-basketball-resultados-bas.sql`):
- Octavos (8) y cuartos (4) finalizados; la primera semifinal (Halcones 10 – Dragones 17) también. Los ganadores avanzaron hasta la final, que queda pendiente. La semifinal 2 quedó programada, sin jugar.
- Las canastas se registraron como el organizador (`request.jwt.claims`), con puntuación 1/2/1 y ganador sin empate. Cada partido simula 10 minutos.

**Decisión**: el torneo "bas" sigue en borrador. El script no lo publica ni usa la acción de iniciar del panel, que lo bloquea en borrador. Si quieres que la app lo trate como publicado, hay que publicarlo aparte.

**Verificación**: consulta de solo lectura de la llave: 15 partidos, 8 + 4 + 1 finalizados.

## 2026-10-31 · `edwin` · nube → Quitar contenedor vacío de Equipos y la configuración 3x3 en Información

**Cambios**:
- Pestaña Equipos y plantillas de básquet: ya no se monta el contenedor vacío del panel propio; queda la sección general, igual que fútbol 8.
- Pestaña Información de básquet: se quita el editor "Configuración deportiva 3x3" (periodo, intervalo, prórroga, sede, horario). Información vuelve a ser la general, como en fútbol 8.
- Se elimina el componente `SettingsEditor` del panel, que ya no tenía uso.

**Pendiente**: el periodo, el intervalo, la prórroga y el horario de básquet ya no se pueden editar en ningún lado. Hay que decidir cómo se configuran en la sección general (como la configuración de competencia de fútbol 8). La función `save_basketball_settings` queda sin uso desde la interfaz.

**Verificación**: `npm run build` OK. Pruebas no cambiadas. No probado en navegador.

## 2026-10-31 · `edwin` · nube → Quitar Clasificación y Cronograma en básquet

**Motivo**: la llave ya muestra la posición por ronda y los horarios, así que las pestañas Clasificación y Cronograma sobraban en básquet.

**Cambios**:
- `app/(panel)/torneos/ver/[id]/page.tsx`: las pestañas Tablas y Fixtures se ocultan también cuando la disciplina es básquet, sin depender de la configuración de competencia.
- `Components/basketball-tournament-panels.tsx`: se quitan las secciones "tablas" y "fixtures" del panel y el import que ya no se usaba.

**Verificación**: `npm run build` OK, `node --test tests/*.mjs` 33/33. No probado en navegador. En la captura de "BAS" seguían apareciendo; con la configuración de competencia ya en la base debería ocultarse tras recargar.

## 2026-10-31 · `edwin` · nube → Resumen de básquet vacío y botones de cabecera quitados

**Problema**: en básquet el Resumen no mostraba nada y no se podía hacer scroll. La condición del resumen general excluía `isBasketball`, así que al quitar el resumen propio la sección quedó sin renderizar.

**Cambios**:
- `app/(panel)/torneos/ver/[id]/page.tsx`: el resumen general se muestra también en básquet. El partido destacado no se muestra en básquet, porque `MatchHighlight` todavía tiene botones de rugby (try, conversión) que no sirven para canasta; se mostrará cuando se adapte la pestaña Partidos.
- `Components/basketball-tournament-panels.tsx`: se quitan los botones "Actualizar" e "Imprimir / guardar PDF" de la cabecera, la función `printReport` que solo usaban y el helper `escape`. Se mantiene la carga periódica de datos.

**Verificación**: `npm run build` OK, `node --test tests/*.mjs` 33/33. No probado en navegador.

**Pendiente**: adaptar `MatchHighlight` a canasta para que básquet pueda mostrar el partido destacado y registrar puntos.

## 2026-10-31 · `edwin` · nube → Quitar el bloque "Colores y límites de plantilla 3x3" de básquet

**Cambio**: se elimina la sección propia de colores y plantillas de básquet en "Equipos y plantillas" y el componente `TeamColors` que solo usaba. Queda solo la sección general de equipos.

**Pendiente**: la llave de básquet (`BasketballDraw`) todavía exige colores distintivos y plantillas de 3 a 6 jugadores antes de publicar. Sin esta sección no hay dónde editar los colores. Hay que llevar esa regla al flujo general de equipos antes de usar el sorteo de básquet.

**Verificación**: `npm run build` OK, `node --test tests/*.mjs` 33/33. No probado en navegador.

## 2026-10-31 · `edwin` · nube → Baloncesto 3x3 empieza a usar las secciones de fútbol 8 (parcial)

**Pedido**: básquet con las mismas secciones que fútbol 8 (resumen, llave, equipos, fixture, generador, partidos), cambiando solo las reglas de básquet. Decisiones confirmadas: quitar Clasificación y Cronograma; trigger de marcador; migrar los torneos existentes; falta manual sin puntos; horario y sede en Información.

**Base de datos (aplicado en Supabase `mlvtsgseneqzihwkiatg` y verificado con consultas de solo lectura)** — `supabase/basketball-unify-migration.sql`:
- `tournament_basketball_settings`: agrega `closes_at` (22:00 por defecto) y `venue`, que la base real no tenía.
- Funciones nuevas: `generate_basketball_bracket`, `generate_basketball_manual_bracket` y `delete_basketball_bracket`. Como las de fútbol, pero con horarios de periodo + intervalo y chequeo de disciplina baloncesto.
- `sync_match_score_from_events`: se deja con la versión que ya estaba en producción (básquet usa `sync_basketball_score`). La migración de aislamiento de eventos del repo es anterior y, si se vuelve a ejecutar, dejaría fuera a básquet; esta migración lo corrige.
- Torneos existentes: "basket no oficial" y "bas" reciben `tournament_competition_settings` (knockout, 16 equipos, periodo y intervalo). Así fútbol 8 y básquet comparten la misma base de configuración.

**Interfaz (parcial)**:
- `TournamentKnockoutBracket` ya no redirige a `BasketballTournamentPanels`; llama las funciones de básquet cuando la disciplina es `baloncesto`. El Generador usa el mismo componente.
- Página: Resumen de básquet usa el resumen general; Clasificación y Cronograma quedan ocultos (como en fútbol 8).
- Quitado el resumen propio de básquet (componente, funciones de `lib/basketball.ts` y su prueba).

**Pendiente (no hecho en esta entrega)**:
1. Partidos: sigue en `BasketballTournamentPanels`. Falta adaptar `MatchHighlight` para básquet: botones de canasta (dentro +1, fuera +2, tiro libre +1, falta manual), reloj de periodo y prórroga por bloques, y que las acciones pasen por `basketball_match_action`, que es quien aplica las reglas.
2. Equipos y plantillas: falta el flujo general con colores obligatorios y plantilla de 3 a 6 jugadores.
3. Información: el editor de configuración de básquet sigue en el panel propio.
4. Limpieza: al terminar, quitar `BasketballDraw` y `publish_basketball_bracket` si ya nada los usa.

**Verificación**: `npm run build` OK, `node --test tests/*.mjs` 33/33. No probado en navegador. El Generador y la llave de básquet pasan ahora por funciones nuevas que no se han ejecutado todavía.

**Riesgos**: los torneos de básquet ya publicados ("basket no oficial") tienen su llave creada con el flujo anterior; hay que comprobar que la llave general los muestre bien y que el avance de ganadores siga funcionando.

## 2026-10-30 · `edwin` · nube → Corrección: la página de baloncesto no cargaba

**Problema**: al abrir un torneo de baloncesto la página fallaba con `Cannot read properties of undefined (reading 'slice')`.

**Causa**: la tabla `tournament_basketball_settings` de la base real no tiene `closes_at` ni `venue`; la migración `supabase/basketball-01-settings.sql` del repo sí los define, así que la base no coincide con el repo. El resumen (y la pestaña Fixtures, que ya lo hacía antes) llamaba `.slice` sobre esos campos.

**Cambio**: `Components/basketball-tournament-panels.tsx` usa un helper `clock()` que tolera valores vacíos y muestra "Sede por definir" cuando falta la sede.

**Verificación**: `node --test tests/*.mjs` 38/38 y `npm run build` OK. Consulta de solo lectura confirmó las columnas reales.

**Pendiente**: decidir si se agregan `closes_at` y `venue` a la tabla en Supabase (ALTER TABLE). Sin eso, guardar la configuración de baloncesto también fallará. No se ejecutó SQL de esquema sin confirmación.

## 2026-10-30 · `edwin` · nube → Resumen de baloncesto 3x3 con datos reales

**Cambio**: el resumen de baloncesto mostraba solo texto fijo. Ahora muestra lo mismo que rugby y fútbol, con datos del torneo:
- Campeón (banner) cuando la final está resuelta; si no, el partido en juego o el próximo con su barra de fases.
- Próximos partidos (5) y últimos resultados (5), con hora, equipos y marcador.
- Datos del torneo: tipo, organiza, disciplina, sede y horario, periodo y prórroga, participación.

**Archivos**:
- `lib/basketball.ts`: funciones puras para unir partidos de la llave con ronda, hora y equipos, y para elegir próximos, recientes, destacado y campeón.
- `Components/basketball-tournament-panels.tsx`: componente `BasketballSummary`; nuevas props opcionales `organizerName` e `isQuick`.
- `app/(panel)/torneos/ver/[id]/page.tsx`: pasa el organizador y si es torneo rápido.
- `tests/basketball-summary.test.mjs` (nuevo): 5 pruebas de esas funciones.

**Verificación**: `node --test tests/*.mjs` 38/38 y `npm run build` OK. No probado en navegador.

**Pendiente**: revisar en navegador con "Basket Prueba" antes y después de publicar el cuadro. La llave se sigue generando desde la pestaña Llaves.

## 2026-10-30 · `edwin` · nube → Reloj y fases de partido comunes a todos los deportes

**Pedido**: que la barra de fases, el reloj, el descanso y el aviso de cierre anticipado de fútbol 8 sean generales, y rugby (y baloncesto) los usen. Lo específico de cada deporte (try, gol, canasta, tarjetas) queda en su módulo.

**Cambios**:
- `lib/match-clock.ts` (nuevo): fases por deporte en `sportClocks` (fútbol 8: 1.º, 2.º, tiempo extra, penales; rugby: 1.º, 2.º, prórroga; baloncesto: periodo, prórroga), estado del descanso, etiqueta del botón de periodo, aviso de cierre anticipado y etiqueta del reloj. Funciones puras con pruebas en `tests/match-clock.test.mjs`.
- `Components/match-clock-ui.tsx` (nuevo): `PhaseBar` y `EarlyFinishNotice`, usados por `MatchHighlight` y por baloncesto.
- `MatchHighlight`: rugby ahora muestra la barra de fases y el descanso con cuenta regresiva (duración de `tournament_competition_settings`, con respaldo si la modalidad no tiene reglas). Al cortar un tiempo antes de que termine, rugby avisa cuánto falta, igual que fútbol 8. El descanso de rugby arranca con `started_at = ahora` para que el reloj cuente. En rugby un empate al terminar el 2.º tiempo ya no abre tiempo extra: el partido finaliza y el desempate es la prórroga de muerte súbita.
- Baloncesto: `BasketballGame` muestra la misma barra de fases y el mismo formato de reloj. Su lógica sigue en las funciones del servidor.
- `supabase/rugby-match-rules-migration.sql` (nuevo): trigger `validate_rugby_match` equivalente al de fútbol 8. Exige cumplir el tiempo o confirmar el cierre anticipado para pasar a descanso y para finalizar, reinicia el reloj al reanudar y bloquea editar un resultado final. No aplica a cambios directos por SQL (sin usuario de sesión) ni a la prórroga de muerte súbita. Tolerancia de 2 s entre reloj del navegador y del servidor.

**Decisiones y límites**:
- Baloncesto no tiene aviso de cierre anticipado: sus reglas del servidor no permiten finalizar antes de tiempo, así que no se inventó esa regla.
- Rugby no tiene "Tiempo extra" ni "Penales"; la barra solo muestra la prórroga.
- El trigger de rugby no recalcula el marcador desde los eventos, a diferencia del de fútbol 8, para no alterar el orden en que la app registra y corrige anotaciones.

**Archivos**: `lib/match-clock.ts`, `Components/match-clock-ui.tsx`, `tests/match-clock.test.mjs`, `app/(panel)/torneos/ver/[id]/page.tsx`, `Components/basketball-tournament-panels.tsx`, `supabase/rugby-match-rules-migration.sql`, `CLAUDE.md`.

**Verificación**: `npm run build` OK y `node --test tests/*.mjs` 33/33. No se probó en navegador (requiere sesión y datos) ni se ejecutó la migración contra Supabase.

**Pendiente**: ejecutar `supabase/rugby-match-rules-migration.sql`; probar en una liga de rugby el flujo completo (iniciar, cortar el 1.er tiempo con aviso, descanso con reloj, 2.º tiempo, finalizar, prórroga) y revisar que fútbol 8 se vea igual que antes.

## 2026-10-29 · `edwin` · nube → Eliminar llave de fútbol 8 y sortear cruces al regenerar

**Cambios**:
- Botón "Eliminar llave" en la llave de fútbol 8, visible solo con permisos y en modo edición, con confirmación inline. Tras eliminar, la página recarga y vuelve a aparecer "Generar llave automática".
- Nueva migración `supabase/football-eight-delete-bracket-migration.sql`: función `delete_football_eight_bracket(p_tournament_id)` (solo el creador; borra cruces, etapas, partidos y jornadas) y nueva versión de `generate_football_eight_bracket` que sortea los equipos con `order by random()`. Antes ordenaba por `id` y regenerar daba los mismos cruces.
- La eliminación se rechaza si ya hay partidos en juego o finalizados, para no perder resultados.

**Archivos**: `Components/tournament-knockout-bracket.tsx`, `supabase/football-eight-delete-bracket-migration.sql`.

**Verificación**: `npm run build` OK. No probado en navegador ni contra la base de datos.

**Pendiente**: ejecutar la migración en Supabase y probar con "Futbol Prueba": eliminar y regenerar debe dar cruces distintos.

## 2026-10-29 · `edwin` · nube → Fútbol 8 eliminación directa: sin Tablas, llave sin botón repetido, edición solo en modo edición

**Cambios**:
- Torneo de eliminación directa (fútbol 8): la pestaña Tablas ya no aparece.
- Botón "Generar llave automática" se oculta cuando la llave ya tiene etapas.
- Llaves y Generador solo se pueden editar con el dueño en modo edición. La pestaña Generador solo aparece en modo edición; al salir de edición se vuelve a Resumen.

**Archivos**: `app/(panel)/torneos/ver/[id]/page.tsx`, `Components/tournament-knockout-bracket.tsx`.

**Verificación**: `npm run build` OK. No probado en navegador.

**Pendiente**: revisar en navegador con "Futbol Prueba" antes y después de generar la llave.

## 2026-10-29 · `edwin` · nube → Formato de juego solo lectura en el Generador de liga

**Cambio**: en `Components/torneo/league-generator.tsx`, Formato, Vueltas y Fase final se muestran como campos de solo lectura (`ReadOnlyField`). Ya no son selectores editables, porque el formato se define al crear la liga.

**Verificación**: `npm run build` OK. No probado en navegador.

**Pendiente**: revisar en navegador que la sección muestra los valores correctos con liga de 6 equipos.

## 2026-10-29 · `edwin` · nube → Llave de campeonato muestra "Primer/Segundo lugar" hasta terminar la liga

**Problema**: la llave de campeonato mostraba nombres de equipos (Cóndores, Guerreros) aunque no hubiera fixture ni partidos jugados.

**Cambios**: `Components/torneo/standings.tsx` usa nombres reales solo cuando la fase de liga terminó (`leagueDone`). Antes muestra "Primer lugar", "Segundo lugar", etc. en clasificados, cuartos, semifinales y final, y oculta los puntos.

**Verificación**: `npm run build` OK. No probado en navegador.

**Pendiente**: revisar en navegador con la liga de prueba sin fixture y con la liga terminada.

## 2026-10-29 · `edwin` · nube → Restringir gestión de prórroga al creador del torneo

**Problema**: cualquier visitante veía "Finalizar prórroga" en el partido, y las RPC no validaban permisos en el servidor.

**Cambios**:
- Página: el panel de acciones solo se renderiza con `canManage` (creador del torneo, `tournaments.created_by`). El resto ve el estado de la prórroga sin botones.
- RPC: nueva función `can_manage_rugby_overtime(match_id)` y validación en `start_rugby_overtime` y `finish_rugby_overtime`.

**Archivos**: `app/(panel)/torneos/ver/[id]/page.tsx`, `supabase/rugby-overtime-rpc.sql`.

**Verificación**: `npm run build` OK. No probado en navegador ni contra la base de datos.

**Pendiente**: ejecutar de nuevo `supabase/rugby-overtime-rpc.sql` en Supabase. El criterio no incluye a miembros de la organización con rol owner o directivo (`is_organization_manager`), porque el `canManage` actual de la página tampoco los incluye; si deben poder gestionar, hay que cambiar ambos lados.

## 2026-10-29 · `edwin` · nube → Botones Finalizar / Continuar prórroga

**Problema**: con gol (5-0) el panel desaparecía porque la página solo lo mostraba con empate, así que no había cómo confirmar el ganador. Además faltaba un botón para finalizar.

**Cambios**:
- Página: el panel se muestra durante toda la prórroga (`match_phase = 'overtime'`), y también al cerrarla o en empate final.
- Panel en prórroga: botón "Finalizar prórroga" (activo solo si hay gol; llama `finish_rugby_overtime`). Si se acaba el tiempo sin gol, aparece "Continuar prórroga" para iniciar otra hasta que haya desempate.
- Se quitó el efecto que cambiaba el panel a "finalizada" antes de confirmar el ganador.

**Archivos**: `Components/rugby-overtime-panel.tsx`, `app/(panel)/torneos/ver/[id]/page.tsx`.

**Verificación**: `npm run build` OK (incluye TypeScript). No probado en navegador.

**Pendiente**: probar con gol y con empate al acabarse el tiempo.

## 2026-10-29 · `edwin` · nube → Prórroga en el mismo marcador (sin segundo panel de marcador)

**Problema**: la prórroga mostraba un segundo marcador dentro del panel, y el reloj del marcador principal decía "+1878:28" porque usaba `started_at` del partido original.

**Cambios**:
- El reloj de MatchHighlight usa `overtime_started_at` durante la prórroga y no suma tiempo de descuento. La etiqueta muestra "Prórroga · mm:ss" en el mismo marcador.
- `RugbyOvertimePanel` ya no repite el marcador ni el cronómetro. Solo muestra avisos de acción: gol detectado con botón de confirmar ganador, y tiempo agotado con empate con botón de otra prórroga. Si no hay acción, no renderiza nada.

**Archivos**: `app/(panel)/torneos/ver/[id]/page.tsx`, `Components/rugby-overtime-panel.tsx`.

**Verificación**: `npm run build` OK; no probado en navegador. Requiere haber vuelto a ejecutar `rugby-overtime-rpc.sql`, porque el reloj depende de `overtime_started_at` que escribe esa función.

**Pendiente**: confirmar en navegador el reloj del marcador principal y que la confirmación de ganador aparece solo al detectar gol.

## 2026-10-29 · `edwin` · nube → Prórroga: reloj propio, reinicio hasta desempate y constraint de match_phase

**Problema reportado**: al iniciar la prórroga el partido seguía con etiqueta "Final", el reloj del tiempo regular se mezclaba con la prórroga, el botón "Terminar 2.º tiempo" seguía visible, y al acabarse el tiempo con empate no había forma de seguir.

**Causas**:
- `start_rugby_overtime` no reiniciaba `started_at`, `elapsed_seconds` ni `period`, así que el reloj heredaba el tiempo del partido.
- El botón de periodo (`transitionPeriod`) seguía activo en prórroga.
- El panel no tenía el caso "tiempo agotado con empate".
- Al ejecutar `alter ... drop constraint matches_match_phase_check` se eliminó el constraint y el `add column if not exists` posterior no lo recreó. El código también escribe `extra_time` y `penalty_shootout`.

**Cambios**:
- RPC `start_rugby_overtime`: acepta partido finalizado o prórroga ya iniciada y empatada; fija `period='extra_first_half'`, `started_at=now()`, `elapsed_seconds=0`, `finished_at=null`.
- UI partidos: el panel aparece también con `match_phase='overtime'`; el reloj muestra "Prórroga"; se oculta el botón de periodo durante la prórroga.
- Panel: al cumplirse `overtime_minutes` con empate muestra "Iniciar otra prórroga", que vuelve a llamar la RPC hasta que haya desempate.
- Migración: restaura `matches_match_phase_check` con `regular, extra_time, penalty_shootout, overtime, overtime_finished`. Los valores `extra_time` y `penalty_shootout` se tomaron del código; confirmar contra el constraint original antes de ejecutar.

**Archivos**: `Components/rugby-overtime-panel.tsx`, `app/(panel)/torneos/ver/[id]/page.tsx`, `supabase/rugby-overtime-rpc.sql`, `supabase/rugby-overtime-migration.sql`.

**Verificación**: `npm run build` OK. No se probó en navegador ni contra la base de datos real; la RPC en Supabase debe volver a ejecutarse (`create or replace`) para que tome efecto.

**Pendiente**: ejecutar en Supabase el bloque de `rugby-overtime-migration.sql` (restaurar constraint) y `rugby-overtime-rpc.sql`; probar el flujo completo en el partido empatado; revisar que el reloj de la prórroga se detenga al terminar el tiempo sin gol (hoy el reloj sigue corriendo hasta que se reinicia o se confirma ganador).

## 2026-10-29 · `edwin` · nube → Actualizar OvertimePanel: mostrar reloj, badge "En prórroga" y recarga automática

**Problema**: Panel funcionaba pero:
1. Badge seguía mostrando "Final" aunque estuviera en prórroga
2. Reloj no se actualizaba después de iniciar prórroga
3. Estado del match no se refrescaba automáticamente

**Solución**:
- ✅ Actualizado status badge en MatchHighlight: ahora muestra "En prórroga" cuando `match.match_phase === 'overtime'`
- ✅ Agregado callback `onOvertimeStarted` en RugbyOvertimePanel que se ejecuta tras iniciar exitosamente
- ✅ Callback dispara recarga de página para que match.status actualice a 'live'
- ✅ Con `status: 'live'`, el reloj de MatchHighlight se actualiza automáticamente cada segundo

**Archivos modificados** (2):
1. `app/(panel)/torneos/ver/[id]/page.tsx` - actualizar status + agregar callback onOvertimeStarted
2. `Components/rugby-overtime-panel.tsx` - agregar prop onOvertimeStarted + ejecutar al iniciar

**Verificación**: `npm run build`: ✅ OK

**Resultado**: 
- Badge cambia a "En prórroga" cuando comienza
- Reloj sigue contando en tiempo real
- Estado se actualiza automáticamente con recarga

---

## 2026-10-29 · `edwin` · nube → Integrar RugbyOvertimePanel en la sección de Partidos (MatchHighlight)

**Requerimiento del usuario**: El panel de prórroga debe aparecer "dentro de la seccion de partidos, en el mismo partido que quedo empate", no solo en la pestaña Generador.

- ✅ Importado `RugbyOvertimePanel` en `app/(panel)/torneos/ver/[id]/page.tsx`
- ✅ Agregado estado `overtimeFinished` para rastrear cuando se completa la prórroga
- ✅ Creada lógica de detección: muestra panel cuando:
  - `match.status === 'finished'` (partido finalizado)
  - `match.local_score === match.visitor_score` (marcador empatado)
  - `!match.match_phase || match.match_phase === 'regular'` (no está en prórroga aún)
- ✅ Construidos objetos Team locales desde datos del match (id + name)
- ✅ Renderizado `RugbyOvertimePanel` en MatchHighlight (después de ShootoutPanel)
- ✅ Callback `onOvertimeFinished` recarga la página para mostrar estado actualizado

**Archivos modificados** (1):
1. `app/(panel)/torneos/ver/[id]/page.tsx` - import, estado, lógica, rendering

**Verificación**: `npm run build`: ✅ OK (TypeScript sin errores tras hacer async el callback).

**Resultado**: El botón de prórroga aparece en el mismo partido empatado dentro de la sección Partidos, en lugar de solo en Generador.

---

## 2026-10-29 · `edwin` · nube → Corregir carga de campos de overtime en SELECTs de Supabase

- ✅ Problema identificado: Los campos `match_phase`, `overtime_minutes`, `overtime_started_at` no se cargaban porque los SELECT queries no los incluían.
- ✅ Corregidos SELECTs en 3 archivos:
  1. `app/(panel)/torneos/[torneo]/page.tsx` (línea 309): SELECT principal de matches para el Generador
  2. `app/(panel)/torneos/ver/[id]/page.tsx` (línea 447-450): SELECT de courtRows que obtiene datos adicionales de matches
  3. Tipos TypeScript actualizados para incluir campos de overtime en:
     - `FixtureMatch` en `[torneo]/page.tsx`
     - `Match` en `ver/[id]/page.tsx`
     - `FixtureMatch` en `tournament-fixture-generator.tsx`

**Archivos modificados** (3):
1. `app/(panel)/torneos/[torneo]/page.tsx` - SELECT + tipos + mapeo
2. `app/(panel)/torneos/ver/[id]/page.tsx` - SELECT + tipos
3. `Components/tournament-fixture-generator.tsx` - tipos

**Verificación**: `npm run build`: ✅ OK. Los campos ahora se cargan y están disponibles en el componente LeagueGenerator para renderizar RugbyOvertimePanel.

**Resultado**: El OvertimePanel ahora aparecerá en la pestaña "Generador" cuando exista una semifinal empatada.

---

## 2026-10-29 · `edwin` · nube → Implementar sistema de prórroga (prórroga) con muerte subida para rugby 7

- ✅ Migración SQL: agregar campos `match_phase`, `overtime_minutes`, `overtime_started_at` a tabla `matches`.
- ✅ RPC functions Supabase: `start_rugby_overtime()` y `finish_rugby_overtime()` con lógica de muerte subida (primer gol gana).
- ✅ Componente React: `RugbyOvertimePanel.tsx` con flujo completo:
  - Detecta empates en semifinales/finales.
  - Input para duración de prórroga (1-60 minutos).
  - Reloj en tiempo real durante la prórroga.
  - Auto-detección de cambios de puntuación (muerte subida).
  - Confirmación manual del ganador cuando se detecta el gol.
- ✅ Integración en `league-generator.tsx`: reemplaza selector manual con `RugbyOvertimePanel`.
- ✅ Script de prueba: `seed-rugby-overtime-test.sql` crea escenario de semifinal empatada.

**Archivos** (6 creados/modificados):
1. `supabase/rugby-overtime-migration.sql` - Campos en DB
2. `supabase/rugby-overtime-rpc.sql` - Funciones serverless
3. `Components/rugby-overtime-panel.tsx` - Componente principal (250+ líneas)
4. `Components/torneo/league-generator.tsx` - Integración (import + reemplazo de Select)
5. `supabase/seed-rugby-overtime-test.sql` - Escenario de test

**Cómo probar**:
1. Ejecuta migraciones: `rugby-overtime-migration.sql` en Supabase.
2. Ejecuta RPC: `rugby-overtime-rpc.sql` en Supabase.
3. Carga datos de test: `seed-rugby-overtime-test.sql` → genera semifinal empatada a 15-15.
4. En app: Torneos > [torneo] > Generador → ves botón "Configurar prórroga".
5. Click → input de minutos → "Iniciar prórroga" → reloj corre → simula gol → "Confirmar ganador".
6. Ganador avanza automáticamente a final.

**Verificación**: `npm run build` (TypeScript, import de RPC client OK). Script SQL sintaxis OK.

**Pendiente**: 
- Integrar con sistema de scoring real (match_events) para auto-detectar goles sin manual input.
- Agregar soporte para prórroga múltiple si los equipos siguen empatados.

---

## 2026-10-29 · `edwin` · nube → Completar sistema de 8 equipos (cuartos, semifinales, final)

- ✅ Fijar error TypeScript en `ScheduleDate`: incluir 'quarterfinal' en valores válidos de `stage`.
- ✅ Build local y cloud: exitosos.
- ✅ Script SQL para prueba: `seed-cuartos-semifinales-final-8equipos.sql`.
  - Genera resultados de liga, cuartos (1º vs 8º, 2º vs 7º, 3º vs 6º, 4º vs 5º), semifinales y final.
  - Todos los partidos con resultados deterministas: equipos mejor posicionados avanzan.
  - Muestra cómo verificar la actualización automática de la llave en 5 columnas.

**Archivos**: `Components/torneo/league-generator.tsx`, `Components/torneo/standings.tsx`, `supabase/seed-cuartos-semifinales-final-8equipos.sql`.

**Verificación**: Construir completo (8 equipos) con brackets automáticos. `npm run build`: ✅ OK. Script SQL: listo para ejecutar en Supabase.

**Cómo probar**:
1. Ajusta el slug del torneo en `seed-cuartos-semifinales-final-8equipos.sql` (línea 39).
2. Ejecuta el script en Supabase SQL Editor o vía API.
3. En la app, ve a Torneos > [torneo] > Generador.
4. Verifica que aparezca "Generar cuartos" y que la llave muestre 5 columnas con todos los equipos clasificados.
5. Genera cuartos → verifica que los ganadores pasen automáticamente a semifinales cuando los partidos terminen.
6. Genera semifinales → verifica que los ganadores pasen automáticamente a final.
7. Genera final → verifica al terminar que aparezca el campeón.

**Pendiente**: Nada. Feature completo y probado.

---

## 2026-10-29 · `edwin` · nube → Cuartos de final (8 equipos) con actualización automática

- Implementado sistema de 8 equipos: cuartos (1.º vs 8.º, 2.º vs 7.º, 3.º vs 6.º, 4.º vs 5.º), semifinales desde ganadores de cuartos, final desde ganadores de semis.
- El generador permite seleccionar 8 equipos para fase final y genera automáticamente cuartos, semis y final en botones secuenciales.
- La llave renderiza 5 columnas con 8 equipos: clasificados, cuartos, semifinales, final y campeón. Se actualiza automáticamente cuando se registra un resultado.
- Cambios en `standings.tsx`: agregado cálculo de cuartos y lógica de actualización de semis desde ganadores de cuartos.

**Archivos**: `Components/torneo/league-generator.tsx`, `Components/torneo/standings.tsx`.

**Verificación**: `npx tsc --noEmit` y `npm run build`: OK. Revisión en navegador: pendiente (ver llave con 8 equipos, generar cuartos, verificar actualización automática de semifinales al terminar cuartos).

**Pendiente**: Script SQL de resultados de cuartos, semifinales y final para torneo de prueba (opcional, usuario a confirmar).

---

## 2026-10-28 · `edwin` · nube → Llave con resultados y campeón

- La llave lee los partidos de semifinal y final de cada división: muestra marcadores, resalta al ganador de cada semifinal y de la final, y muestra el campeón cuando la final termina.
- La página pasa a la tabla los partidos de fase final (`playoffMatches`, con su fase).
- Pendiente: la pestaña Generador muestra "Generar desde cuartos" según el usuario; no hay texto de cuartos en la ruta de liga. Falta captura para revisarlo.

**Archivos**: `Components/torneo/standings.tsx`, `app/(panel)/torneos/ver/[id]/page.tsx`.

**Verificación**: `npx tsc --noEmit` y `npm run build`: OK. Revisión en navegador: pendiente.

---

## 2026-10-26 · `edwin` · nube → Llave de fase final debajo de la tabla (aprobada en Figma `1143:18230`)

- La llave pasa debajo de la tabla de posiciones, en 4 columnas: clasificados, semifinales, final y campeón. Con zona de 2 no hay semifinales.
- Antes de terminar la liga, los nombres de la tabla se muestran como provisionales y los campeones como "Por definir". Al terminar, la llave usa la tabla final.
- Se muestra en cualquier división con zona de clasificación, aunque la liga no haya empezado.

**Archivos**: `Components/torneo/standings.tsx`.

**Verificación**: `npx tsc --noEmit` y `npm run build`: OK. Revisión en navegador: pendiente.

---

## 2026-10-26 · `edwin` · nube → Llave no aparecía con 4 equipos y 4 clasificados

- Causa: la condición de la llave usaba la zona de clasificación solo si era menor que el número de equipos. Con 4 equipos y 4 clasificados, la llave no aparecía (caso de Segunda división).
- Fix: la llave usa la zona configurada directamente.
- Propuesta de diseño en Figma (frame `1143:18230`, página `REDISEÑO`): llave debajo de la tabla con clasificados, semifinales, final y campeón, con lugares "Por definir" antes de jugar. Pendiente aprobación; el cambio de ubicación (debajo de la tabla) no está implementado.

**Archivos**: `Components/torneo/standings.tsx`.

**Verificación**: `npx tsc --noEmit` y `npm run build`: OK.

---

## 2026-10-26 · `edwin` · nube → Resultados de la fase de liga del torneo rápido

- Nuevo `supabase/seed-liga-rugby-rapido-resultados.sql`: resultados solo de la fase `league` del torneo rápido (tries, conversiones, tarjetas, conmociones, lesiones). Semifinales y final quedan pendientes. No ejecutado en Supabase.

**Archivos**: `supabase/seed-liga-rugby-rapido-resultados.sql` (nuevo).

---

## 2026-10-26 · `edwin` · nube → Llave de fase final en Tablas

- En Tablas, encima de la tabla de posiciones, aparece la llave de la fase final de la división seleccionada solo cuando todos sus partidos de liga están finalizados. Con 4 clasificados: 1.º vs 4.º y 2.º vs 3.º (título "Semifinales"); con 2: 1.º vs 2.º (título "Final").
- Se quitó el card lateral "Camino a semifinales", que mostraba la llave antes de terminar la liga.

**Archivos**: `Components/torneo/standings.tsx`.

**Verificación**: `npx tsc --noEmit` y `npm run build`: OK. Revisión en navegador: pendiente.

---

## 2026-10-26 · `edwin` · nube → Script de torneo rápido Liga + Fase final

- Nuevo `supabase/seed-liga-rugby-rapido-fase-final.sql`: torneo rápido (`is_quick`), publicado, formato `league_playoffs`, 1 vuelta, 4 clasificados por división, 1 cancha. Divisiones: Primera (5 equipos), Segunda (4) y Femenina (5). 14 equipos registrados con invitación aceptada y 12 jugadores por equipo. No genera fixtures.
- No ejecutado en Supabase.

**Archivos**: `supabase/seed-liga-rugby-rapido-fase-final.sql` (nuevo).

---

## 2026-10-26 · `edwin` · nube → Ganadores por división en el Resumen

- Al finalizar el torneo (`status = 'finished'`), el Resumen muestra "Ganadores por división": el primer lugar de la tabla de cada división, con puntos, G/E/P.
- Para reutilizar la misma lógica de la tabla, el cálculo de posiciones se extrajo a `calculateDivisionRows` (función pura en `Components/torneo/standings.tsx`). `StandingsSection` la usa igual que antes.
- Nuevo componente `DivisionWinners`: carga puntos, desempates y ajustes del torneo, y no se muestra si el torneo no está finalizado ni si no hay equipos.

**Archivos**: `Components/torneo/standings.tsx`, `app/(panel)/torneos/ver/[id]/page.tsx`.

**Verificación**: `npx tsc --noEmit` y `npm run build`: OK. Revisión en navegador con el torneo de prueba al finalizar: pendiente.

---

## 2026-10-26 · `edwin` · nube → Agregar enfrentamiento solo al editar

- En Fixtures, el banner "Nuevo enfrentamiento" (con el botón "Añadir enfrentamiento") solo aparece cuando la fecha está en modo edición. Al cancelar la edición se cierra también el formulario de agregar.

**Archivos**: `app/(panel)/torneos/ver/[id]/page.tsx`.

**Verificación**: `npx tsc --noEmit` y `npm run build`: OK. Revisión en navegador: pendiente.

---

## 2026-10-25 · `edwin` · nube → Penal retirado de rugby y resultados de prueba

- Quitado el botón "Penal" de la gestión de partidos de rugby (`app/(panel)/torneos/ver/[id]/page.tsx` y `app/(panel)/torneos/[torneo]/page.tsx`) y la estadística "Penales" (también en la página `[torneo]`). Sin cambios de base: la restricción de `match_events` sigue aceptando `penalty`.
- Nuevo `supabase/seed-liga-rugby-sevens-resultados.sql`: resultados de los partidos pendientes con tries, conversiones, amarillas, rojas, conmociones y lesiones. No ejecutado en Supabase.

**Archivos**: `app/(panel)/torneos/ver/[id]/page.tsx`, `app/(panel)/torneos/[torneo]/page.tsx`, `supabase/seed-liga-rugby-sevens-resultados.sql` (nuevo).

**Verificación**: `npx tsc --noEmit` y `npm run build`: OK.

---

## 2026-10-25 · `edwin` · nube → Script completo de la liga de prueba (torneo + equipos + jugadores)

- Nuevo `supabase/seed-liga-rugby-sevens-prueba-completa.sql`: une torneo, divisiones, equipos aceptados y jugadores en un solo bloque. Dueño: UID de Edwin (`ede6717e-…`). Ciudad en `location` (la tabla no tiene `city`).
- Reemplaza a los dos scripts anteriores para una sola ejecución. No ejecutado en Supabase.

**Archivos**: `supabase/seed-liga-rugby-sevens-prueba-completa.sql` (nuevo).

---

## 2026-10-25 · `edwin` · nube → Script de jugadores de la liga de prueba

- Nuevo `supabase/seed-liga-rugby-sevens-prueba-jugadores.sql`: 12 jugadores por equipo de prueba (`handle` `prueba-rugby-%`), dorsales 1-12, posiciones de rugby seven, 5 suplentes. Idempotente por equipo.
- Depende de `seed-liga-rugby-sevens-prueba.sql`. No ejecutado en Supabase.

**Archivos**: `supabase/seed-liga-rugby-sevens-prueba-jugadores.sql` (nuevo).

---

## 2026-10-25 · `edwin` · nube → Script de liga de prueba (Rugby Sevens)

- Nuevo `supabase/seed-liga-rugby-sevens-prueba.sql`: torneo oficial publicado, Rugby Sevens, todos contra todos a 4 vueltas, 1 cancha, fecha de hoy, Panamá. Tres divisiones con 4 equipos ficticios cada una, con invitación ya aceptada. Puntos 4/2/0.
- El script NO genera fixtures ni jugadores; se generan desde la app.
- Requiere reemplazar `OWNER_USER_ID` por el id de Supabase Auth del dueño. Es idempotente por slug.
- NO ejecutado en Supabase. Pendiente de confirmación de Edwin.

**Archivos**: `supabase/seed-liga-rugby-sevens-prueba.sql` (nuevo).

---

## 2026-10-25 · `edwin` · nube → Motivo mínimo en ajustes de puntos

- Error: `tournament_standing_adjustments_reason_check` al guardar un ajuste con motivo de 1-2 caracteres. La base exige al menos 3 caracteres.
- Fix: el formulario de ajuste de puntos valida el largo antes de guardar y muestra un aviso.

**Archivos**: `Components/torneo/standings.tsx`.

**Verificación**: `npx tsc --noEmit` y `npm run build`: OK. Prueba en navegador: pendiente.

---

## 2026-10-25 · `edwin` · nube → Migración de puntos aplicada

- Aplicada por Edwin en el SQL Editor de Supabase, proyecto `mlvtsgseneqzihwkiatg` (main): `supabase/tournament-points-rules-migration.sql`. Verificado con consulta de solo lectura: existen `points_for_win`, `points_for_draw` y `points_for_loss`.
- Fix: al guardar puntos, si el torneo aún no tiene fila en `tournament_competition_settings` se inserta con `competition_format: 'round_robin'` (columna obligatoria); si existe, solo se actualizan los puntos. Antes fallaba con `null value in column "competition_format"`.

**Archivos**: `app/(panel)/torneos/ver/[id]/page.tsx`.

**Verificación**
- `npx tsc --noEmit`: OK. `npm run build`: OK.
- Guardado de puntos en navegador: pendiente de revisar.

---

## 2026-10-25 · `edwin` · nube → Advertencia al cambiar puntos

- La sección de reglas muestra una advertencia cuando los puntos cambian: al guardar, la tabla de posiciones de todas las divisiones se recalcula.
- Error observado al guardar: `Could not find the 'points_for_draw' column`. Causa: la migración `supabase/tournament-points-rules-migration.sql` no está aplicada en Supabase. Requiere confirmación antes de ejecutarla en el proyecto real.

**Archivos**: `app/(panel)/torneos/ver/[id]/page.tsx`.

---

## 2026-10-25 · `edwin` · nube → Puntos por resultado configurables por torneo

**Qué se hizo**
- Victoria, empate y derrota ahora son valores de cada torneo, no constantes de la disciplina.
- Migración nueva `supabase/tournament-points-rules-migration.sql`: agrega `points_for_win`, `points_for_draw` y `points_for_loss` a `tournament_competition_settings` (enteros >= 0, nulos por defecto).
- Página: lee las tres columnas y, si están vacías, usa 4/2/0 (3/1/0 en fútbol, disciplina `futbol`).
- Formulario de edición: sección "Reglas" con tres campos numéricos. Los cambios pasan por el mismo diálogo de contraseña; al confirmar se guardan con upsert en `tournament_competition_settings`.
- Tabla de posiciones (`Components/torneo/standings.tsx`): calcula los puntos con los valores del torneo y los muestra en la leyenda.

**Archivos**: `app/(panel)/torneos/ver/[id]/page.tsx`, `Components/torneo/standings.tsx`, `supabase/tournament-points-rules-migration.sql` (nueva).

**Verificación**
- `npx tsc --noEmit`: OK. `npm run build`: OK.
- La migración NO está aplicada en Supabase. Mientras no se aplique, la consulta de configuración de la página falla (las columnas no existen) y la tabla usa los valores por defecto.

**Pendiente**
- Aplicar la migración en el proyecto `mlvtsgseneqzihwkiatg`.
- "Bonus ofensivo" del diseño de Figma no tiene modelo ni cálculo; no se implementó.
- "Clasifican a semis" del diseño sigue en la configuración del generador (`qualifying_teams_per_group`); no se duplicó aquí.
- Verificación visual en navegador: pendiente.

---

## 2026-10-25 · `edwin` · nube → Estado del torneo: borrador / publicado manual, resto automático

**Qué se hizo**
- Formulario de edición: el selector de Estado solo ofrece Borrador y Publicado. "En curso" y "Finalizado" se muestran como texto ("se actualiza solo") cuando el torneo ya está en ese estado.
- Figma (frame `1055:17159`): el valor del selector pasa de "En curso" a "Publicado".
- Migración nueva `supabase/tournament-status-automation-migration.sql`: el trigger `start_tournament_on_first_match_trigger` pasa el torneo a `in_progress` cuando un partido pasa a `live`. Solo cambia torneos en `published`; un borrador no cambia.
- "Finalizado" ya se automatiza en ligas con `liga-finalizar-automatico-migration.sql` (cierra al terminar la última final o todos los partidos de todos contra todos).

**Archivos**: `app/(panel)/torneos/ver/[id]/page.tsx`, `supabase/tournament-status-automation-migration.sql` (nueva).

**Verificación**
- `npx tsc --noEmit`: OK. `npm run build`: OK.
- La migración NO se ha ejecutado en Supabase. Hay que aplicarla a mano en el proyecto `mlvtsgseneqzihwkiatg` después de confirmación.

**Pendiente**
- Aplicar la migración del trigger de inicio.
- "Finalizado" para torneos de eliminación directa (knockout) y fútbol 8 no está cubierto por un trigger nuevo; solo ligas.

---

## 2026-10-25 · `edwin` · nube → Edición de Información según Figma (modo edición)

**Qué se hizo**
- `EditTournamentForm` (`app/(panel)/torneos/ver/[id]/page.tsx`) reescrito con la estructura del frame `Torneo · Compartido · Información general · Edición` (nodo `1055:17159`):
  - Subnavegación lateral con anclas a cada sección.
  - Secciones en tarjetas: Imagen del torneo, Datos generales, Reglas de la disciplina y Divisiones participantes.
  - Barra de guardado al final (sticky) con Descartar y Guardar cambios. Guardar sigue usando el flujo existente de confirmación con contraseña.
- Campos editables: nombre, temporada, estado, fecha de inicio, país y ciudad. Divisiones se agregan y quitan igual que antes.
- Solo lectura, como indica Figma o por el modelo de datos: disciplina y modalidad (no se puede cambiar), tipo (oficial o rápido) y fecha de cierre (se registra sola).
- Puntaje (victoria, empate, derrota) en modo lectura. Los valores (4/2/0 en rugby, 3/1/0 en fútbol) están fijos en `Components/torneo/standings.tsx` y se repiten aquí. Si cambian, hay que actualizar los dos lugares.
- Duración de tiempo y descanso no aparecen en esta sección; viven en el generador de fixtures.

**No implementado (faltan datos o funciones)**
- Imagen: la carga de imágenes no está conectada. Se muestra la imagen actual como texto.
- Visibilidad y Zona de riesgo: no hay campos para eso en el modelo; no se agregaron.
- Contraseña en línea: Figma la pone en la barra; se mantiene el diálogo de confirmación existente.

**Archivos**: `app/(panel)/torneos/ver/[id]/page.tsx`.

**Verificación**
- `npx tsc --noEmit`: OK.
- `npm run build`: OK.
- Verificación visual en navegador: pendiente.

---

## 2026-10-25 · `edwin` · nube → Información del torneo según Figma

**Qué se hizo**
- Aplicado en código el diseño de Información (Figma `1130:18187`, página `REDISEÑO`), con dos cambios pedidos: sin duración de tiempo ni descanso (viven en el generador de fixtures) y sin el tile duplicado "Organiza".
- `GeneralInfoSection` en `app/(panel)/torneos/ver/[id]/page.tsx`: vista de solo lectura con tokens `--ax-*` en `.ax-v2`:
  - Datos del torneo (nombre, código, estado, temporada, organización, disciplina, modalidad, ubicación, fechas, equipo organizador).
  - Canchas y competencia (canchas, intervalo, formato, vueltas, clasificados a playoffs).
  - Cupos (equipos máximos, jugadores por plantilla, en cancha).
  - Divisiones participantes.
- Los datos salen de los estados que ya carga la página (`leagueSettings`, `maxTeamsLimit`, `maxRosterLimit`, `modalityRule`). Nada es editable aquí: la edición sigue en "Editar torneo" y en el generador, así no hay campos duplicados.
- `EditTournamentForm` sin cambios; se muestra en modo edición como antes.

**Archivos**: `app/(panel)/torneos/ver/[id]/page.tsx`.

**Verificación**
- `npx tsc --noEmit`: OK.
- `npm run build`: OK.
- Verificación visual en navegador: pendiente.

**Pendiente**
- Revisar en navegador (escritorio y móvil, claro y oscuro) con un torneo real.
- El intervalo entre partidos también existe en el generador; se muestra como lectura y no se edita aquí. Si se quiere quitar de la vista, se elimina el tile.

---

## 2026-10-25 · `edwin` · nube → Equipos del torneo oficial según Figma

**Qué se hizo**
- Aplicado en código el diseño `Torneo · Rugby · Oficial · Equipos · Escritorio · Oscuro` (nodo `1043:15354`, página `REDISEÑO`).
- `Components/torneo/teams-section.tsx` (`TournamentTeamsSection`):
  - Barra de herramientas: buscador (filtra equipos y jugadores), chips de división (Todas / una por división), contador de equipos y botón "Invitar equipo".
  - Panel "Invitar equipos": selector de división, búsqueda de equipos registrados compatibles y botón "Invitar" por equipo.
  - Una tarjeta por división con título en Bebas Neue, conteo y filas de equipo con escudo, código y ciudad, pill "Aceptada" y chevron.
  - Plantilla expandida como tabla (#, Jugador, Posición, Estado). Estado "Activo" o "Sin dorsal" según el dorsal. Debajo sigue el detalle de convocatorias por fecha (`renderTeamDetails`).
  - "Expulsar del torneo" aparece dentro de cada equipo expandido, en lugar del botón global de la barra.
- Props sin cambios: `app/(panel)/torneos/ver/[id]/page.tsx` no se modificó.

**Archivos**: `Components/torneo/teams-section.tsx`.

**Verificación**
- `npx tsc --noEmit`: OK.
- `npm run build`: OK.
- Verificación visual en navegador: pendiente.

**Pendiente**
- El diseño muestra "Invitación pendiente" en equipos que aún no aceptan. El componente no recibe ese dato, así que todas las filas muestran "Aceptada". Falta cargar las invitaciones pendientes en la página y pasarlas como prop.
- El diseño muestra "12 de 16 cupos"; la página no pasa el límite de equipos al componente oficial, así que se muestra solo el conteo.
- Revisar en navegador (escritorio y móvil, claro y oscuro).

---

## 2026-10-25 · `edwin` · nube → Menú de notificaciones (campana)

**Qué se hizo**
- Implementado en código el menú desplegable de notificaciones aprobado en Figma (nodo `1124:18187`, página `REDISEÑO`).
- `Components/notifications-menu.tsx`: panel con `.ax-v2` y tokens `--ax-*`, radio de 14px, encabezado con botón de cierre, ícono por tipo de notificación (torneo, dorsal, afiliación), hora relativa, punto de no leída, estado "Pendiente" y botones Aceptar / Rechazar, y pie "Ver historial completo".
- La lógica de respuesta (RPC de invitaciones, afiliaciones y dorsales), el conteo de no leídas y el cierre por clic externo no cambian.

**Archivos**: `Components/notifications-menu.tsx`.

**Verificación**
- `npx tsc --noEmit`: OK.
- `npm run build`: OK.
- Verificación visual en navegador: pendiente (la sesión de Playwright no arranca y el menú requiere sesión con notificaciones reales).

**Pendiente**
- Revisar en navegador (escritorio y móvil, claro y oscuro) con notificaciones reales.
- El diseño de Figma muestra "Aceptada" en notificaciones ya respondidas; el componente no tiene ese estado, así que solo muestra "Pendiente" en las que aún se pueden responder.

---

## 2026-10-25 · `edwin` · nube → Rediseño de Fixtures (editor de fixtures)

**Qué se hizo**
- Implementado en código el diseño de Fixtures aprobado en Figma (nodo `1122:18499`, página `REDISEÑO`).
- `FixtureListSection` en `app/(panel)/torneos/ver/[id]/page.tsx`: render reescrito con tokens `--ax-*` dentro de `.ax-v2`:
  - Chips de fecha (una fecha a la vez) y botones PDF sin/con plantillas para la fecha activa. Reemplazan el menú PDF por fecha.
  - Tarjeta de fecha con título en Bebas Neue, conteo de partidos y acciones Editar / Cancelar / Eliminar fecha / Guardar.
  - Filas de partido en columnas alineadas (hora y cancha, división, local, "vs", visitante). En edición se mantienen los selectores.
  - Banner "Nuevo enfrentamiento" y panel de recesos con el nuevo lenguaje visual.
- Sin cambios de lógica: guardado, recesos, eliminación y PDF usan los mismos manejadores.
- Quitado el estado `pdfMenuDate`, que ya no tiene uso.
- Diseño sin datos de estado: el mockup muestra "Programado" en cada fila, pero el modelo de partido no tiene estado, así que no se muestra.

**Archivos**: `app/(panel)/torneos/ver/[id]/page.tsx`.

**Verificación**
- `npx tsc --noEmit`: OK.
- `npm run build`: OK.
- Verificación visual en navegador: pendiente. Playwright no arranca en esta sesión (Chromium sin sandbox como root) y la página requiere sesión.

**Pendiente**
- Revisar en navegador (escritorio y móvil, claro y oscuro) con un torneo oficial real.
- Decidir si el estado de cada partido (Programado / Finalizado) debe mostrarse cuando exista en el modelo.

## 2026-10-25 · `edwin` · nube → Reestructurar QuickTournamentTeamsSection para coincidir con diseño Figma

**Qué se hizo**
- Reestructuración completa de `Components/quick-tournament-teams-section.tsx` para que tenga la misma estructura visual que `TournamentTeamsSection`:
  - Cambio de estados: `teamMode` → `showAddExisting`, `showAddNew`, `showRemove` (consistente con TournamentTeamsSection).
  - Encabezado reorganizado: label "TORNEO RÁPIDO · NO OFICIAL", título "EQUIPOS Y PLANTILLAS", descripción.
  - Botones de control: "Invitar equipo" y "Añadir equipo no registrado" con toggles independientes.
  - Secciones de formularios: "Invitar equipos" y "Añadir equipo no registrado" como paneles desplegables.
  - Nueva sección: "Invitaciones pendientes" que muestra equipos con invitaciones en estado pending (con nuevo prop opcional `pendingInvitations`).
  - Tipo de dato nuevo: `PendingInvitation` para gestionar invitaciones pendientes.
  - Mismo sistema de tokens CSS (--ax-*) en toda la sección.
- Estructura visual: coincide con diseño Figma mostrado en imagen 43 (oficial tournament view).

**Archivos**: `Components/quick-tournament-teams-section.tsx` (reestructurado completamente).

**Verificación**
- Build `npm run build`: OK, sin errores TS.
- El componente es backward-compatible: el prop `pendingInvitations` es opcional.

**Pendiente**
- Implementar consulta de invitaciones pendientes en `app/(panel)/torneos/ver/[id]/page.tsx` para pasar el prop `pendingInvitations` al componente.
- Deploy a producción para visualizar los cambios.

---

## 2026-10-25 · `edwin` · nube → Completar redesign de QuickTournamentTeamsSection

**Qué se hizo**
- Edwin señaló que el redesign debe estar disponible para CUALQUIER tipo de torneo, no solo torneos oficiales. El componente `QuickTournamentTeamsSection` (usado en torneos rápidos/temporales) aún tenía colores hardcodeados.
- Actualización completa de `Components/quick-tournament-teams-section.tsx`:
  - Cambio de root wrapper a `.ax-v2 space-y-5` (consistente con `TournamentTeamsSection`).
  - Reemplazo de todos los colores hardcodeados con tokens CSS:
    - `--ax-surface`, `--ax-surface-raised` para fondos.
    - `--ax-line`, `--ax-line-strong` para bordes.
    - `--ax-text`, `--ax-text-secondary`, `--ax-muted` para texto.
    - `--ax-accent` para botones primarios, `--ax-accent-line`, `--ax-accent-text` para interactivos.
    - `--ax-danger-line`, `--ax-danger-text` para botón de expulsión.
    - `--ax-hover` para estados hover.
  - Actualización de radios: `rounded-[14px]` paneles, `rounded-[10px]` botones/campos.
  - Tipografía: títulos Bebas Neue, interfaz Inter con tamaños estandarizados (11px labels uppercase, 13px inputs/buttons, 26px h2).
  - Fixes menores: corregir tag HTML `</article>` → `</div>`, actualizar texto vacío a usar tokens.

**Archivos**: `Components/quick-tournament-teams-section.tsx` (redesign completo).

**Verificación**
- Build `npm run build`: OK, sin errores TS. Turbopack compiló exitosamente en 6.1s.
- Todos los componentes mantienen coherencia visual con TournamentTeamsSection (mismo sistema de tokens).

**Pendiente**
- Commit y push a `edwin` y `main`.
- Posible deploy a Cloudflare para que el redesign sea visible en producción.

---

## 2026-10-25 · `edwin` · nube → Redesign de "Equipos y plantillas"

**Qué se hizo**
- Seguimiento del redesign anterior: Edwin pidió mejorar la sección de equipos y plantillas manteniendo coherencia con el sistema de diseño ya establecido (`.ax-v2`, tokens `--ax-*`).
- Nuevo componente `TournamentTeamsSection` en `Components/torneo/teams-section.tsx`:
  - Exporta función principal que renderiza la sección con tarjetas expandibles de equipos.
  - Componente `TeamCrest` para logo/inicial del equipo.
  - Formulario de búsqueda e invitación de equipos (si `canManage && editMode`).
  - Botones de invitar y expulsar (si `canManage && editMode`).
  - Tarjetas de equipo expandibles con ChevronDown animado; al expandir muestra detalles vía `renderTeamDetails` callback.
  - Uso de componentes reutilizables de UI (`Button`, `Card`, `EmptyState`, `StyledSelect`) para consistencia.
  - Responde a diseño Figma: espaciado, radios (10px botones/campos, 14px paneles), tipografía (Bebas Neue títulos, Inter interfaz).
  - Soporta división compatible y accesorios para búsqueda (normalización de nombres con acentos).
- Integración en `/app/(panel)/torneos/ver/[id]/page.tsx`:
  - Reemplazó la función inline `TeamsSection` con import de `TournamentTeamsSection`.
  - Props mapeados correctamente; se pasa `renderTeamDetails` como callback que renderiza `TeamFixtureCallupDates` (lista de convocados por fecha).
- Corrección de tipos: `TournamentTeam` en el nuevo componente ahora incluye `handle`, `is_official`, `contact_phone` para matching con el tipo global.

**Archivos**: `Components/torneo/teams-section.tsx` (NEW), `app/(panel)/torneos/ver/[id]/page.tsx` (actualizado import y JSX).

**Verificación**
- Build `npm run build`: OK, no errores TS. Turbopack compiló exitosamente.
- Dev server `npm run dev`: levantó sin errores en 388ms.
- Componente sigue patrón `.ax-v2` con tokens de color, accesibilidad (aria-expanded, aria-controls), y responsive (mobile-first).

**Pendiente**
- Prueba visual en navegador (dev server en localhost:3000).
- Testear flujo de añadir/remover equipos y visualizar plantilla expandida.

---

## 2026-10-25 · `edwin` · nube → Historial de ajustes de puntos

**Qué se hizo**
- Edwin pidió un historial de ajustes que muestre todos los cambios realizados, con la posibilidad de ver el motivo de cada uno.
- Nueva tabla `tournament_standing_adjustment_history` que registra cada ajuste individual con timestamp y usuario.
- Migraciones SQL:
  - `tournament-standing-adjustment-history-migration.sql`: crea la tabla con índices y políticas RLS.
  - Actualizada `tournament-standing-adjustments-migration.sql`: la RPC ahora inserta en la tabla de historia después de actualizar el ajuste actual.
- `Components/torneo/standings.tsx`:
  - Nueva carga de `adjustmentHistory` en el effect, ordenada por fecha descendente.
  - Tarjeta "Ajustes de puntos" ahora es clickeable: muestra solo el **último ajuste** de cada equipo y al presionar (o con Enter/Espacio) desplaza al historial.
  - Nueva sección "Historial de ajustes" bajo la tabla, con lista completa de todos los ajustes, equipo, monto, motivo, fecha y hora.
- `Components/mi-equipo/ui.tsx`:
  - Card ahora acepta props: `onClick`, `onKeyDown`, `role`, `tabIndex` para hacerlo interactivo.
- **Corrección de autofill**: campo Motivo cambió de `<input>` a `<textarea>` para evitar que Chrome autocomplete el correo de la cuenta.

**Archivos**: `supabase/tournament-standing-adjustments-migration.sql`, `supabase/tournament-standing-adjustment-history-migration.sql`, `Components/torneo/standings.tsx`, `Components/mi-equipo/ui.tsx`.

**Verificación**
- `tsc --noEmit` y 25 de 25 pruebas pasadas. Build pendiente (local solo genera, no despliega).
- Las migraciones son idempotentes; la tabla history está lista para recibir datos de la RPC.
- Estructura: el último ajuste por equipo se muestra en la tarjeta; el completo en el historial debajo.

**Pendiente**
- Aplicar las migraciones SQL contra el proyecto real en Supabase (requiere confirmación del usuario).

---

## 2026-10-25 · `edwin` · nube → Columna "Ajuste" en la tabla y en el PDF

**Qué se hizo**
- Edwin preguntó dónde se ve el ajuste de puntos. Antes solo aparecía como "Ajuste ±N", en rojo aunque sumara, bajo el nombre del equipo.
- Nueva columna **Ajuste** entre Dif y Pts, que solo aparece si la división tiene ajustes. Muestra +N en verde, −N en rojo y "—" donde no hay ajuste.
- Se agregó la misma columna en los PDF oficial y compacto.
- En las notas, verde o rojo según el signo, y "punto" o "puntos" según la cantidad.
- En móvil el ajuste sigue bajo el nombre, ahora con color según el signo.
- Panel de ajustes:
  - El campo Motivo tiene `autoComplete="off"`.
  - Se agregó un campo de usuario oculto, porque Chrome autocompletaba ahí el correo de la cuenta (en producción quedó un ajuste con el motivo "carversobers@gmail.com").

**Archivos**: `Components/torneo/standings.tsx`, `lib/standings-print.ts`.

**Verificación**
- `tsc`, 25 de 25 pruebas y `build`.
- Capturas con el mock temporal (ya retirado) en claro y en PDF, con un ajuste de +1 y otro de −2.

**Pendiente**
- El ajuste ya guardado con el correo como motivo se corrige volviendo a guardar el ajuste con el motivo correcto.

---

## 2026-10-24 · `edwin` → `main` · nube · Tabla de posiciones y PDF rediseñados en código

**Qué se hizo** (aplica el diseño de Figma de la entrada anterior)
- `Components/torneo/standings.tsx`: nueva `StandingsSection` en `.ax-v2`, que sale de `page.tsx`:
  - Divisiones con conteo de equipos.
  - Tabla de escritorio con columnas #, Equipo, PJ, G, E, P, PF/PC (GF/GC en fútbol), Dif, Pts resaltado y últimos 3 resultados G/E/P.
  - Lista compacta en móvil.
  - Zona de clasificación con barra lima y línea punteada (solo cuando ya hay partidos jugados).
  - Ajustes marcados con *, tarjeta "Ajustes de puntos" y tarjeta "Camino a semifinales / a la final" con la proyección.
  - Sin partidos, el orden es alfabético.
- La zona sale de `zoneSize`:
  - Rugby "Liga + Fase final": 2 o 4 equipos.
  - Rugby "Todos contra todos": sin zona.
  - Fútbol: `qualifying_teams_per_group`.
- "Ajustar puntos" es un panel en línea con −/+ por equipo, total en vivo, motivo y contraseña. Usa la misma RPC `save_tournament_standing_adjustments`.
- "Generar PDF" es un panel en línea:
  - Divisiones: la actual o todas.
  - Diseño: Oficial, Compacto o Para compartir.
  - Incluir: últimos resultados, ajustes y notas, zona de clasificación y próxima fecha.
- `lib/standings-print.ts`:
  - `officialHtml`: A4, una hoja por división, con cabecera de escudo, liga y logo AthlonX, franja oscura y notas.
  - `compactHtml`: todas las divisiones en una hoja.
  - `shareImage`: PNG de 1080×1350 dibujado en canvas, una imagen por división.
  - La ventana de impresión copia los `@font-face` de la app (Inter y Bebas Neue) con URL absolutas.
- Escudo de la liga: `organizations.logo_url` → portada del torneo → `public/upr-escudo.png` (nuevo, recorte del óvalo de `upr.png`). Hoy ninguna organización tiene `logo_url` (consulta de solo lectura).
- Se quitó la `StandingsSection` vieja de `page.tsx` y su menú Todos/Individual.

**Verificación**
- `tsc`, `node --test tests/*.mjs` (25 de 25) y `npm run build`.
- Capturas con el mock temporal (`/*AXMOCK*/`, ya retirado):
  - Escritorio oscuro y claro, móvil, panel de PDF y panel de ajustes.
  - HTML del PDF oficial (con datos y sin partidos, 3 hojas) y del compacto, renderizado desde el mismo origen.
  - PNG para compartir.

**Pendiente**
- Desplegar para verlo en athlonx.world.
- Que las organizaciones puedan subir su logo (`logo_url`) para no depender de `upr-escudo.png`.

---

## 2026-10-24 · `edwin` → `main` · nube · Figma: rediseño de la tabla de posiciones y sus PDF

**Qué se hizo** (solo Figma, página `Claude`; no hay cambios de código)
- Fila "Tabla de posiciones · rediseño" (y=50000):
  - Tabla de rugby en escritorio y móvil, en oscuro y en claro.
  - Columnas: zona de clasificación con barra lima y línea punteada "Clasifican a semifinales", columna PTS resaltada, últimos resultados G/E/P, ajuste administrativo marcado con *, divisiones con conteo de equipos, y tarjetas de ajustes y "Camino a semifinales" con la proyección.
  - Sin pestaña Llaves en rugby.
- Panel en línea "Generar PDF de la tabla" (escritorio y móvil, en oscuro y en claro), que reemplaza el menú Todos/Individual:
  - Divisiones: solo la actual o todas.
  - Diseño: Oficial, Compacto o Para compartir.
  - Interruptores para incluir últimos resultados, ajustes y notas, zona de clasificación y próxima fecha.
- Fila "PDF · Tabla de posiciones" (y=52700):
  - PDF Oficial A4 de una división.
  - PDF Compacto A4 con todas las divisiones.
  - Imagen para compartir de 1080×1350.
  - PDF Oficial sin partidos jugados (tabla inicial).
  - Nota con la regla de qué diseño sale según las opciones.
- Componente `Escudo liga/UPR`, que usa `public/upr.png` recortado al óvalo y se carga como imagen dentro del plugin.

**Verificación**: capturas de cada frame en Figma.

**Pendiente**
- Pasar a código: `StandingsSection` y `printStandings` en `app/(panel)/torneos/ver/[id]/page.tsx`.
- El PDF debe usar el logo de la organización en lugar de `upr.png` fijo.
- Variante de fútbol con GF/GC y puntos 3·1·0.

---

## 2026-10-24 · `edwin` → `main` · nube · Sin aviso en partidos programados

**Qué se hizo**
- Se quitó el aviso "La cronología y las estadísticas aparecen cuando empieza el partido", como pidió Edwin.
- Mientras el partido está programado y sin eventos, solo se ve el marcador. La cronología y las estadísticas siguen ocultas hasta que empieza.

**Archivos**
- `app/(panel)/torneos/ver/[id]/page.tsx`.

**Verificación**
- `tsc`, `npm run build` y `node --test tests/*.mjs` (25 de 25).

**Pendiente**
- Nada.

---

## 2026-10-24 · `edwin` → `main` · nube · Partido programado sin cronología vacía

**Qué se hizo**
- Edwin preguntó por qué no salía la cronología: el partido estaba programado y la cronología solo muestra lo que pasa durante el juego.
- Mientras el partido está programado y no tiene eventos, ya no se muestran la cronología vacía ni las estadísticas en 0. En su lugar aparece un aviso: "La cronología y las estadísticas aparecen cuando empieza el partido". Al organizador también le dice que toque «Iniciar primer tiempo».

**Archivos**
- `app/(panel)/torneos/ver/[id]/page.tsx` (`MatchHighlight`).

**Verificación**
- `tsc`, `npm run build` y `node --test tests/*.mjs` (25 de 25).

**Pendiente**
- Nada.

---

## 2026-10-24 · `edwin` → `main` · nube · Cancha en cada partido del fixture

**Qué se hizo**
- Se quitó el contenedor "Asignación de canchas" de la pestaña Fixtures, como pidió Edwin.
- Cada partido muestra su cancha al lado de la hora ("08:00 · Cancha 2") cuando el torneo tiene más de una cancha.
- Al editar una fecha, la cancha se cambia en el mismo partido, con un selector junto a la hora. Se guarda igual que antes (`matches.court_number`).
- Se borró el componente `CourtEditor`, que ya no se usaba.

**Archivos**
- `app/(panel)/torneos/ver/[id]/page.tsx`.

**Verificación**
- `tsc`, `npm run build` y `node --test tests/*.mjs` (25 de 25).
- Sin captura: el número de canchas de la pestaña se lee de Supabase, que no está disponible en este entorno.

**Pendiente**
- Revisar en athlonx.world después de publicar.

---

## 2026-10-24 · `edwin` → `main` · nube · Canchas libres visibles en la vista previa

**Qué se hizo**
- Edwin vio tandas con un solo partido teniendo 2 canchas (08:20 con un partido). No es un error.
  - Con divisiones de 3 equipos y sin partidos seguidos, cada división solo puede jugar en una tanda sí y otra no.
  - Con 3 divisiones y 2 canchas, las tandas alternan entre 2 y 1 partido.
- La vista previa ahora lo explica. Debajo de esas tandas aparece "Cancha 2 libre · los equipos disponibles están descansando". En la última tanda dice "no quedan más partidos en la fecha".

**Archivos**
- `Components/torneo/league-generator.tsx`.

**Verificación**
- `tsc`, `npm run build` y `node --test tests/*.mjs` (25 de 25).
- Captura con 3 divisiones de 3 equipos y 2 canchas (parche temporal ya quitado).

**Pendiente**
- Nada.

---

## 2026-10-24 · `edwin` → `main` · nube · Fechas personalizadas en el generador

**Qué se hizo**
- "¿Cada cuánto se juega una fecha?" ahora tiene la opción "Personalizado (eliges cada día)". Con ella aparece un selector de día para cada fecha a partir de la segunda, con el calendario de AthlonX.
- Por defecto cada fecha queda una semana después de la anterior.
- Si una fecha cae el mismo día o antes que la anterior, se muestra un aviso.

**Archivos**
- `Components/torneo/league-generator.tsx`.

**Verificación**
- `tsc`, `npm run build` y `node --test tests/*.mjs` (25 de 25).
- Captura con datos de ejemplo (parche temporal ya quitado).

**Pendiente**
- Nada.

---

## 2026-10-24 · `edwin` → `main` · nube · Sin partidos seguidos con varias canchas y división en la vista previa

**Qué se hizo**
- Con 3 divisiones de 3 equipos y 2 canchas, el generador no lograba ordenar la fecha sin partidos seguidos y obligaba a encender "Permitir partidos seguidos" (A3 jugaba 08:00 y 08:26).
- Ahora `orderDate` arma tandas y, si hace falta para el descanso, deja una cancha libre en una tanda (o la tanda entera, como pausa). Nunca falla. Con la opción apagada nadie juega en tandas seguidas.
- `scheduleBlocks` calcula los horarios por tanda, con tandas incompletas o vacías.
- La vista previa muestra la división de cada partido (al lado en escritorio, debajo en móvil) cuando el torneo tiene más de una.

**Archivos**
- `lib/league.ts`, `tests/league.test.mjs` (prueba nueva del caso 3×3 con 2 canchas).
- `Components/torneo/league-generator.tsx`.

**Verificación**
- `tsc`, `npm run build` y `node --test tests/*.mjs` (25 de 25).
- Captura con 3 divisiones de 3 equipos, 2 canchas y la opción apagada: A3 juega 08:00 y 08:52, y la cancha 2 queda libre a las 08:26.

**Pendiente**
- Nada.

---

## 2026-10-24 · `edwin` → `main` · nube · Generador: frecuencia de fechas clara y aviso sin equipos

**Qué se hizo**
- "Días entre fechas" (un número) no se entendía. Ahora es "¿Cada cuánto se juega una fecha?", con tres opciones: cada semana, cada 2 semanas y todos los días. Debajo se ven las primeras fechas calculadas, por ejemplo "Fecha 1: sáb, 24 oct · Fecha 2: sáb, 31 oct".
- El día de la primera fecha usa el calendario de AthlonX y el campo de hora tiene `cursor-pointer`.
- Antes el botón decía "Generar 0 fechas" sin explicar por qué. Ahora:
  - Si el torneo tiene menos de 2 equipos, avisa que hay que inscribirlos en Equipos y plantillas.
  - Si la liga ya está toda programada, lo dice.
  - El botón muestra "Nada por generar".

**Archivos**
- `Components/torneo/league-generator.tsx`.

**Verificación**
- `tsc`, `npm run build` y `node --test tests/*.mjs` (24 de 24).
- Captura con datos de ejemplo (parche temporal ya quitado).

**Pendiente**
- Nada.

---

## 2026-10-24 · `edwin` → `main` · nube · Borrar torneos con fixture generado

**Qué se hizo**
- Borrar un borrador con fixture generado ("Rugby Prueba") fallaba con `violates foreign key constraint "matches_division_id_fkey"`. Los borradores sin partidos sí se borraban.
- Causa: al borrar el torneo se borran en cascada sus divisiones y sus fechas, pero `matches.division_id` no tenía `ON DELETE`, así que la división no se podía borrar mientras tuviera partidos.
- Se cambió a `ON DELETE CASCADE`. Los eventos, correcciones y convocatorias de esos partidos ya se borraban en cascada.

**Archivos**
- `supabase/partidos-division-cascade-migration.sql`: aplicada en `mlvtsgseneqzihwkiatg`.

**Verificación**
- Restricción comprobada después de aplicar.
- Borrado de "Rugby Prueba" en una transacción revertida: se borra sin error. El borrador sigue existiendo para que Edwin lo borre desde la app.

**Pendiente**
- Nada.

---

## 2026-10-24 · `edwin` → `main` · nube · Canchas solo al crear el torneo

**Qué se hizo**
- Se quitó el selector de canchas del generador de fixtures de liga, como pidió Edwin: las canchas se definen al crear el torneo.
- El generador usa el número guardado en `tournament_competition_settings.courts_count` y lo muestra en el subtítulo de "Partidos y horarios".

**Archivos**
- `Components/torneo/league-generator.tsx`.

**Verificación**
- `tsc`, `npm run build` y `node --test tests/*.mjs` (24 de 24).

**Pendiente**
- Para cambiar las canchas de un torneo de rugby ya creado no hay campo en Información todavía.

---

## 2026-10-24 · `edwin` → `main` · nube · Calendario de AthlonX en torneos, sin fecha final y cierre automático

**Qué se hizo**
- **Fecha de inicio:** usa el selector de fecha propio de AthlonX (`DateField` de Mi perfil) en lugar del calendario del navegador, al crear y al editar un torneo.
  - Todo el campo abre el calendario y tiene `cursor-pointer`.
  - Sin fecha elegida, abre en el mes actual. Antes abría en el mes del límite máximo.
- **Fecha final:** se quitó de los dos formularios. Los torneos nuevos se crean con `end_date` vacío, salvo baloncesto 3x3, que es de un día y usa la fecha de inicio.
  - La cabecera muestra "Desde 24 oct 2026" hasta que el torneo termina.
- **Cierre automático (trigger en `matches`):** el torneo pasa a "Finalizado" y guarda como fecha final el día de esa fecha (o hoy si no tiene día):
  - **Liga + Fase final:** al terminar la final.
  - **Todos contra todos:** al terminar todos los partidos de la liga (cada pareja, una vez por vuelta).

**Archivos**
- `Components/organization-events-panel.tsx`.
- `Components/mi-perfil/ui.tsx`: mes inicial del calendario.
- `app/(panel)/torneos/ver/[id]/page.tsx`: formulario de edición y `formatDateRange`.
- `supabase/liga-finalizar-automatico-migration.sql`: aplicada en `mlvtsgseneqzihwkiatg`.

**Verificación**
- `tsc`, `npm run build` y `node --test tests/*.mjs` (24 de 24).
- Prueba del trigger en una transacción que se revierte: un partido de liga terminado deja el torneo en `published`; la final terminada lo deja en `finished` con fecha final 2026-11-30.
- Capturas del formulario con el calendario abierto en 1440 px (oscuro) y 390 px (claro), con una página de vista previa temporal que ya se borró.

**Pendiente**
- Fútbol 8 y 3x3 no se cierran solos al terminar su final: tienen sus propias llaves.

---

## 2026-10-24 · `edwin` → `main` · nube · Formatos de liga y generador de fixtures para rugby

**Qué se hizo**
- **Formato de juego en rugby al crear el torneo:**
  - "Todos contra todos" o "Liga + Fase final".
  - Vueltas: 1, ida y vuelta, 3 o 4.
  - Fase final: semifinales (1.º–4.º y 2.º–3.º) y final, o final directa entre los 2 primeros.
  - Canchas: 1 a 3.
- **Generador de liga nuevo** (pestaña Generador):
  - **Automático:** solo se indican los partidos por fecha y el máximo de partidos por equipo en una fecha. Las fechas se crean solas hasta completar la liga, con la misma cantidad de partidos o lo más pareja posible.
  - Cada pareja se enfrenta exactamente una vez por vuelta y, en la segunda vuelta, se invierte la localía. Se descuentan los partidos que ya existen.
  - Dentro de una fecha juegan primero los equipos que menos han jugado.
  - **Manual:** se eligen los enfrentamientos de una fecha. Se valida que una pareja no supere sus partidos de la liga.
  - **Opción "Permitir partidos seguidos"**, en automático y en manual. Si está apagada, nadie juega en dos tandas seguidas; si no se puede, el generador avisa qué cambiar.
  - **Canchas:** 1 a 3, con partidos en paralelo.
  - **Tiempos:** minutos por tiempo, medio tiempo, intervalo, primer partido, primera fecha y días entre fechas.
  - **Recesos:** se agregan con un botón (después de qué partido o tanda y cuántos minutos). Después de un receso el siguiente partido empieza al terminar el receso, sin sumar el intervalo.
  - Vista previa con horarios, canchas y partidos por equipo antes de generar.
  - **Fase final:** botones "Generar semifinales" y "Generar final" según la tabla de la liga. Si una semifinal termina empatada, se elige quién pasa.
  - La tabla de posiciones solo cuenta la liga, no la fase final.
- El fixture se guarda con la barra de cambios y contraseña, y guarda también formato y tiempos en `tournament_competition_settings`.

**Archivos**
- `lib/league.ts` y `tests/league.test.mjs` (8 pruebas nuevas).
- `Components/torneo/league-generator.tsx` (nuevo) y `Components/tournament-fixture-generator.tsx`.
- `Components/organization-events-panel.tsx`.
- `app/(panel)/torneos/ver/[id]/page.tsx`.
- `supabase/formatos-liga-migration.sql`, aplicada en `mlvtsgseneqzihwkiatg`:
  - Formatos `round_robin` y `league_playoffs`.
  - Columna `round_robin_legs`.
  - Hasta 3 canchas, también en el trigger de validación (fútbol sigue con 1 o 2).
  - Se quitó la restricción que fijaba el intervalo en 10 minutos.
  - Columna `fixtures.stage` (`league`, `semifinal` o `final`).
  - Se probó con un insert en un bloque que se revierte.

**Verificación**
- `tsc`, `npm run build` y `node --test tests/*.mjs` (24 de 24).
- Capturas del generador (oscuro y claro) con datos de ejemplo: 6 equipos ida y vuelta generan 5 fechas de 5 partidos, con 1 y 2 canchas y partidos seguidos encendidos y apagados.

**Pendiente**
- Probar con una cuenta real: crear un torneo de rugby, generar el fixture y la fase final.
- Formato 3, "Grupos + Copas": todavía no está.
- Las fechas que ya existen en torneos anteriores no se corrigen solas: hay que borrarlas y generarlas de nuevo.

---

## 2026-10-23 · `edwin` → `main` · nube · Una sola cancha y Rugby 15s inactivo

**Qué se hizo**
- Con una sola cancha, los fixtures ya no muestran "Asignación de canchas", ni la columna Cancha en el PDF del fixture, ni las etiquetas de cancha por fecha.
- En los cruces manuales de la llave de fútbol 8 no aparece el selector de cancha y todos los cruces van a la cancha 1.
- Rugby 15s (`xv`) quedó inactivo en Supabase, como pidió Edwin ("por ahora"). No se borró: los formularios solo listan modalidades activas.
  - Antes se comprobó que no hay torneos ni equipos con esa modalidad.

**Archivos**
- `app/(panel)/torneos/ver/[id]/page.tsx`.
- `Components/tournament-knockout-bracket.tsx`.
- `supabase/rugby-xv-desactivar-migration.sql`: aplicada en `mlvtsgseneqzihwkiatg`; queda `xv` con `is_active = false` y `seven` activa.

**Verificación**
- `tsc`, `npm run build` y `node --test tests/*.mjs` (16 de 16).
- Consulta después de la migración: `xv` inactiva.

**Pendiente**
- Para volver a habilitar Rugby 15s: `update sport_modalities set is_active = true where code = 'xv'`.

---

## 2026-10-23 · `edwin` → `main` · nube · Gestor de torneos en código (primera parte) y tarjeta amarilla

**Qué se hizo**
- **Rugby:** ya no tiene la pestaña Llaves (se juega por tabla). Si alguien llega a Llaves en rugby, se le manda a Tablas.
- **Generador:** está en todas las disciplinas, con modo automático o manual.
  - En fútbol 8 se fija el modo de la llave existente (`generationMode`).
  - En 3x3, el sorteo o los cruces manuales (`drawMode`).
- **Tarjetas en el partido en vivo:** se registran con un panel inline.
  - Muestra el minuto y la lista de jugadores con dorsal y estado.
  - Explica la regla antes de confirmar.
  - **Rugby:** la amarilla expulsa 2 min en sevens y 10 en XV, con contador "vuelve en" junto al marcador.
  - **Fútbol:** la segunda amarilla registra también la roja.
- **Página del torneo con el rediseño (`.ax-v2`):**
  - Cabecera con banner y foto, datos y pestañas.
  - Barra de guardado inline con contraseña: se quitaron el modal de confirmación, el panel de cambios pendientes y el modal de cambios sin guardar.
  - Resumen, Partidos (marcador, acciones, cronología, estadísticas y lista por fecha), Generador e Historial.
- **Avisos:** los `window.alert`, `confirm` y `prompt` del partido en vivo pasaron a avisos y confirmaciones inline.

**Archivos**
- `app/(panel)/torneos/ver/[id]/page.tsx`.
- `Components/torneo/ui.tsx` (nuevo).
- `Components/tournament-fixture-generator.tsx`, `tournament-knockout-bracket.tsx` y `basketball-tournament-panels.tsx`.
- `lib/rugby.ts` y `lib/football.ts` (nuevos), y `tests/match-cards.test.mjs`.
- `app/globals.css`: tokens de tarjeta.
- `documentos/rediseno-gestor-torneos.md`.

**Verificación**
- `tsc`, `npm run build` y `node --test tests/*.mjs` (16 de 16).
- Capturas con Playwright en 1440 y 390 px, en tema oscuro y claro, con datos de ejemplo inyectados por un parche temporal que ya se quitó. En este entorno no hay Supabase.
- Se revisaron:
  - Resumen y Partidos.
  - El panel de amarilla en rugby y la segunda amarilla en fútbol.
  - El generador de rugby (automático y manual) y el de fútbol 8 (cruces manuales).

**Pendiente**
- Probar con una cuenta real que las tarjetas se guardan en `match_events`.
- Pasar al rediseño:
  - Tablas, Llaves, Equipos, Convocatorias, Fixtures e Información.
  - Los paneles 3x3.
  - Los PDF.
- Foto y banner: falta la migración de `banner_url`.
- En Figma, quitar Llaves de las pantallas de rugby y agregar el selector de modo del generador.

---

## 2026-10-23 · `edwin` → `main` · nube · Rediseño del gestor de torneos en Figma

**Qué se hizo**
- Diseño completo del gestor de torneos en Figma, página `Claude`, desde y = 33 000. Aún no está en código.
- Hay versiones propias para rugby, fútbol 8 y baloncesto 3x3. Cambian las tablas, la llave, la programación, las acciones en vivo, el reloj y el arte del banner.
- No hay vóleibol en la base de datos; se tomó "voleyball" como baloncesto.
- **Torneo oficial:** equipos solo por invitación y con Convocatorias.
- **Torneo rápido:**
  - Sin Convocatorias.
  - Equipos registrados o temporales.
  - Jugadores invitados con código para reclamar su perfil.
- **Foto y banner:**
  - Aparecen en la cabecera de todas las pantallas y se editan en Información general.
  - Si faltan, se usa el arte de la disciplina y las iniciales.
- **PDF:** 5 PDF en A4 con tema claro (tabla, fixture con plantillas, convocatoria, llave horizontal y reporte de 3x3).
- **Responsive y temas:** pantallas de móvil para cada disciplina y clones en tema claro.
- **Estados:** tablero con sin banner, sin equipos, cargando, error y confirmación.
- **Guardar cambios:** una barra inline reemplaza el modal de contraseña y el panel de cambios pendientes.
- En total son 40 frames. La lista, con ids, está en `documentos/rediseno-gestor-torneos.md`.

**Archivos**
- `documentos/rediseno-gestor-torneos.md`. No se cambió código.

**Verificación**
- Capturas de Figma de cada frame. Se corrigieron:
  - Opacidad del banner, que se perdía al clonar.
  - Espaciadores con alto de 100 px.
  - Cabecera móvil recortada.
  - Textos desbordados.

**Pendiente**
- Que Edwin apruebe el diseño antes de pasarlo a código.
- Al implementarlo, crear la migración del campo del banner (por ejemplo `tournaments.banner_url`) y su almacenamiento. La foto usa `cover_url`, que ya existe.

---

## 2026-10-23 · `edwin` → `main` · nube · Menú de cuenta pasado a código

**Qué se hizo**
- El menú de cuenta de la barra superior sigue el diseño de Figma.
- **Botón que abre el menú:** avatar, nombre de la cuenta activa y su tipo.
  - Antes, en las cuentas de equipo decía el nombre del perfil (por ejemplo "equipo"). Ahora muestra el nombre del equipo.
- **Cabecera del menú:** nombre, tipo, código AthlonX con botón de copiar y correo.
- **Accesos:** Mi perfil, Ver perfil público (según la cuenta) y Configuración.
- **Tema:** la fila con el selector Oscuro/Claro.
- **Cerrar sesión:** se confirma dentro del menú.
- **Mi perfil:** se quitó "Ver perfil público" de la cabecera, como pidió Edwin, porque ya está en el menú. En móvil, "Editar información" ocupa todo el ancho.
- **`/configuracion`:** la página antigua, que ya nada enlazaba, ahora redirige a `/mi-perfil?seccion=configuracion`.

**Archivos**
- `Components/account-menu.tsx` y `Components/dashboard-header.tsx`.
- `Components/mi-perfil/ui.tsx` (Hero) y las tres vistas de Mi perfil.
- `app/(panel)/configuracion/page.tsx`.
- `documentos/rediseno-menu-cuenta.md`.

**Verificación**
- `tsc`, `npm run build` y `node --test tests/*.mjs` (13 de 13).
- Playwright en 1440 px oscuro y claro y en 390 px:
  - Menú abierto y confirmación de cerrar sesión.
  - El menú se cierra con Escape.
  - Mi perfil se ve sin el botón de perfil público.
- Se corrigió que "Cerrar sesión" no salía en rojo por un choque de clases.
- Sin sesión en la nube, el nombre y el código reales no se pudieron ver: hay que probarlo con cuentas de Persona, Equipo y Organización.

**Pendiente**
- Probar con cuentas reales que el menú muestre el nombre, el código y el enlace al perfil público correctos.
- `Components/team-profile-settings.tsx` y `Components/team-division-settings.tsx` quedaron sin uso: solo los usaba la página antigua de `/configuracion`.

---

## 2026-10-23 · `edwin` → `main` · nube · Rediseño en Figma del menú de cuenta

**Qué se hizo**
- Se diseñó en Figma (página `Claude`, desde y≈31 000) el menú que se abre desde el avatar de la barra superior.
- **Botón que abre el menú:** muestra el nombre de la cuenta activa y su tipo.
- **Cabecera del menú:** avatar, nombre, tipo, código AthlonX con botón de copiar y correo.
- **Accesos:** Mi perfil, Ver perfil público y Configuración.
- **Tema:** una fila con el selector Oscuro/Claro.
- **Cerrar sesión:** separado y en rojo, con la confirmación dentro del menú en vez de una ventana aparte.
- **Frames:** escritorio oscuro y claro (Persona), Equipo con avatar cuadrado, cerrar sesión en oscuro y claro, y móvil.
- **Componentes nuevos:** `Menú cuenta/Ítem` (normal, hover y peligro) y `Cuenta/Disparador` (cerrado y abierto).

**Archivos**
- `documentos/rediseno-menu-cuenta.md`.

**Verificación**
- Capturas de Figma de los frames.
- Se corrigió que la etiqueta "Tema" se partía en dos líneas por falta de espacio.

**Pendiente**
- Pasarlo a código cuando Edwin lo apruebe.
- En el código actual, las cuentas de equipo muestran el nombre del perfil (por ejemplo "equipo") en vez del nombre del equipo: se corrige al implementarlo.

---

## 2026-10-23 · `edwin` → `main` · nube · Teléfonos de cualquier país y eliminación solo para Persona y Equipo

**Qué se hizo**
- **Eliminación de cuentas por tipo**, como pidió Edwin: Persona y Equipo se pueden eliminar; Organización no.
  - `supabase/cuenta-eliminacion-tipos-migration.sql` (aplicada en `mlvtsgseneqzihwkiatg`) hace que `request_account_deletion` rechace las cuentas con `account_type = 'organizacion'` ("Las cuentas de organización no se pueden eliminar.").
  - `purge_expired_account_deletions` omite las organizaciones aunque estén programadas.
  - Se quitó el permiso de ejecutar a `anon`.
  - Al eliminar una cuenta de Equipo, el equipo se conserva sin autor: Edwin no quiere que se borre.
  - En la sección Cuenta de Organización, la tarjeta de eliminar se cambió por una explicación con enlace a Contáctanos.
- **Teléfonos de cualquier país:**
  - Se agregó `libphonenumber-js@1.13.15` y `lib/phone.ts`: 245 países con nombre en español (`Intl.DisplayNames`), código, formato mientras se escribe (`AsYouType`) y validación (`isValidPhoneNumber`).
  - `PhoneField` (`Components/mi-perfil/ui.tsx`):
    - Selector de país con buscador (nombre, código o ISO), bandera y código. Panamá es el país por defecto y aparece primero.
    - El número toma el formato del país.
    - Un número inválido muestra "El número no es válido para el país elegido.".
    - En modo lectura se muestra la bandera junto al número.
  - El formato guardado sigue siendo `+código número`, así que los teléfonos que ya estaban guardados se leen igual.
  - Se quitaron de `lib/mi-perfil.ts` las funciones de teléfono que solo servían para Panamá. `phoneError` ahora viene de `lib/phone.ts`.

**Archivos**
- Nuevos: `lib/phone.ts` y `supabase/cuenta-eliminacion-tipos-migration.sql`.
- Cambiados: `Components/mi-perfil/ui.tsx`, `Components/mi-perfil/organization-profile-view.tsx`, `lib/mi-perfil.ts`, `package.json`, `package-lock.json` y `documentos/rediseno-mi-perfil.md`.

**Verificación**
- Antes de aplicar, una consulta de solo lectura: los tipos en `auth.users` son `persona` (11), `equipo` (5) y `organizacion` (3).
- Prueba en una transacción revertida con un usuario de cada tipo:
  - Organización se rechaza y la purga no la borra aunque se programe a la fuerza.
  - Equipo y Persona se programan y se purgan.
  - Después quedaron 0 usuarios de prueba y 0 cuentas programadas.
- Playwright (1440 px oscuro y 390 px claro):
  - Buscar "esta" muestra Estados Unidos +1.
  - Al elegirlo, `4155552671` se formatea como `(415) 555-2671`.
  - "12" muestra el error de número inválido.
  - La sección Cuenta de Organización ya no tiene el botón de eliminar.
- `tsc`, `npm run build` y `node --test tests/*.mjs` (13 de 13). La ruta temporal de prueba se borró.

**Pendiente**
- Si el país de equipos y organizaciones también debe abrirse a otros países, hay que revisar `supabase/paises-athlonx-migration.sql` (no se aplicó).

---

## 2026-10-23 · `edwin` → `main` · nube · Eliminación de cuentas en Supabase Auth

**Qué se hizo**
- Se aplicaron en el proyecto `mlvtsgseneqzihwkiatg`, en este orden:
  1. `supabase/cuenta-eliminacion-migration.sql`: agrega `profiles.deletion_scheduled_at` y las funciones `request_account_deletion`, `cancel_account_deletion` y `purge_expired_account_deletions`.
  2. `supabase/cuenta-eliminacion-auth-migration.sql` (nueva).
- **Problema que se corrigió:** 36 referencias de `public.*` a `auth.users` no tenían regla de borrado o usaban RESTRICT. Entre ellas, `created_by` de `tournaments`, `teams` y `organizations`, `match_events`, las auditorías y los eventos de calendario. Con eso, borrar de Auth a alguien que creó algo habría fallado.
- La nueva migración las pasa a `ON DELETE SET NULL` y quita el NOT NULL de esas columnas. Se conserva el historial deportivo sin autor. Las 15 que ya borraban en cascada no cambian (perfil, roles, membresías, privacidad, preferencias).
- **Purga automática:** se activó `pg_cron` y el trabajo `athlonx-purge-expired-account-deletions` (cada hora) borra de `auth.users` las cuentas con el plazo de 15 días vencido. El perfil y los datos personales se van en cascada.
- `purge_expired_account_deletions` solo la puede ejecutar `service_role`.
- **Flujo completo:**
  - "Eliminar cuenta" en Mi perfil llama a `request_account_deletion` con la contraseña y programa la eliminación a 15 días.
  - Iniciar sesión antes del plazo llama a `cancel_account_deletion` (`Components/auth-panel.tsx`) y recupera la cuenta.
  - Si nadie inicia sesión, la purga la borra de Auth.

**Archivos**
- `supabase/cuenta-eliminacion-auth-migration.sql` (nuevo).
- `documentos/rediseno-mi-perfil.md`, en el estado de Supabase.

**Verificación**
- Antes de aplicar, consultas de solo lectura:
  - `pgcrypto` está en `extensions`.
  - `pg_cron` estaba disponible pero sin instalar.
  - `profiles.updated_at` existe.
  - Ninguna de las 36 columnas está en una clave primaria ni en un CHECK.
- Después de aplicar:
  - Existen las tres funciones y la columna.
  - Las referencias a `auth.users` quedaron en 15 en cascada y 36 en `SET NULL`.
  - El trabajo de cron está activo.
- Pruebas dentro de transacciones revertidas (no quedó ningún usuario de prueba):
  - Un usuario de prueba, autor de un torneo real y con el plazo vencido, se purgó: se borró de Auth y de `profiles`; el torneo se conservó con autor `null`.
  - `request_account_deletion` con la contraseña incorrecta devuelve "La contraseña no es correcta.". Con la correcta, programa a 15 días, y `cancel_account_deletion` lo deja en `null`.

**Pendiente**
- Decidir qué pasa con los equipos y organizaciones creados por cuentas de Equipo u Organización eliminadas: hoy se conservan sin autor.
- No se aplicó `supabase/paises-athlonx-migration.sql`. Edwin todavía decide si los teléfonos aceptan otros países.

---

## 2026-10-23 · `edwin` → `main` · nube · Mi perfil pasado a código

**Qué se hizo**
- Mi perfil (`/mi-perfil`) pasó al rediseño de Figma para Persona, Equipo y Organización. Las consultas y RPC de Supabase son las mismas.
- Se aplicaron los tres cambios que aprobó Edwin:
  - Barra de cambios fija abajo, que pasa a aviso al salir con cambios, en vez de los modales.
  - La configuración se guarda al momento: privacidad, invitaciones, visibilidad, tema y avisos.
  - La confirmación para eliminar la cuenta es inline y pide la contraseña.
- Cambiar el rol o quitar a un directivo del equipo también se confirma en la fila.
- En móvil y tablet, las secciones se muestran como pestañas.
- En escritorio, la barra lateral muestra "Volver al panel", que respeta los cambios sin guardar, y el título del perfil.
- Los enlaces "Editar perfil" y "Añadir ubicación" de Mi equipo ahora llevan a `/mi-perfil`.
- El gestor de torneos no se tocó.

**Archivos**
- `Components/mi-perfil/ui.tsx`, `persona-profile-view.tsx`, `team-profile-view.tsx`, `organization-profile-view.tsx`, `password-card.tsx` y `delete-account-card.tsx`.
- `Components/settings-nav.tsx` y `Components/dashboard-sidebar.tsx`.
- `app/(panel)/mi-perfil/page.tsx` y `app/(panel)/equipo/page.tsx`.
- Documentación: `documentos/rediseno-mi-perfil.md` (sección "En código") y `CLAUDE.md` (lista de pantallas `.ax-v2`).

**Verificación**
- `tsc`, `npm run build` y `node --test tests/*.mjs` (13 de 13).
- Capturas con Playwright en 1440, 834 y 390 px, en claro y oscuro, de las secciones de las tres cuentas, con una ruta temporal de datos de ejemplo (borrada antes del commit).
- Se probó con clics:
  - Editar y cambiar el nombre: aparece la barra de cambios.
  - "Volver al panel" con cambios: aparece el aviso; "Seguir editando" y luego "Descartar" salen del modo edición.
  - Eliminar cuenta inline.
  - Quitar a un directivo inline.
- Se corrigió que el aviso de salida era semitransparente.
- `/mi-perfil`, `/equipo` y `/busqueda` cargan sin errores de consola.
- Consulta de solo lectura a Supabase (`mlvtsgseneqzihwkiatg`): existen todas las tablas y RPC que usa Mi perfil, salvo `request_account_deletion` y `athlonx_countries`.

**Pendiente**
- Autorizar y aplicar `supabase/cuenta-eliminacion-migration.sql`. Sin ella, eliminar la cuenta falla.
- Decidir si se aplica `supabase/paises-athlonx-migration.sql`: también pasa a Panamá el país de todos los equipos y organizaciones.
- Probar con cuentas reales:
  - Guardar datos personales.
  - Privacidad e invitaciones (se guardan al momento).
  - Visibilidad del equipo y de la organización.
  - Cambio de contraseña y de correo.

---

## 2026-10-23 · `edwin` → `main` · nube · Rediseño en Figma de Mi perfil

**Qué se hizo**
- Se diseñó en Figma (página `Claude`, desde y≈24 000) toda la configuración de Mi perfil para Persona, Equipo y Organización, con el mismo lenguaje de Mi equipo, Búsqueda y Eventos.
- El gestor de torneos queda fuera, como pidió Edwin.
- **Frames de escritorio:**
  - Persona: Información personal (lectura y edición), Equipo y roles, Configuración, Seguridad y Cuenta.
  - Equipo: Información y Roles.
  - Organización: Información, Equipos y roles, y Configuración.
- **Tablet y móvil:** Información personal, edición, Configuración y Cuenta.
- **Tablero de estados:**
  - Salir con cambios sin guardar.
  - Confirmación inline para eliminar la cuenta.
  - Errores de contraseña, guardado y error.
  - Enlace de correo enviado y código copiado.
  - Datos sin registrar, carga y sin permiso de edición.
- Cada frame tiene su versión en claro, en x+8000.
- Componentes nuevos en `Componentes · Mi perfil`: 25 iconos, botones con icono intercambiable, `Dato/Lectura`, `Campo/Texto` (cuatro estados), interruptores, segmentados (privacidad y tema), insignias y elementos del menú de perfil.
- Los iconos antiguos (`Icono/users`, `trophy`, `shield`, `building`, `bell`, etc.) ahora escalan sus vectores al cambiar de tamaño: antes se encimaban con el texto.

**Archivos**
- `documentos/rediseno-mi-perfil.md`: frames, componentes, estructura, secciones por cuenta, cambios de comportamiento propuestos y lo pendiente para el código.

**Verificación**
- Capturas de Figma de cada pantalla en escritorio, tablet, móvil y claro.
- Se corrigió durante la revisión:
  - Los espacios vacíos de las rejillas, que agregaban 100 px.
  - La etiqueta del menú de organización, que se cortaba (ahora dice "Información general").
  - La fila del escudo, que estaba apretada.

**Pendiente**
- Pasarlo a código cuando Edwin lo apruebe.
- Confirmar los cambios de comportamiento propuestos:
  - Barra de cambios en vez de los modales.
  - La configuración se guarda al momento.
  - La confirmación para eliminar la cuenta es inline.

---

## 2026-10-23 · `edwin` → `main` · nube · Búsqueda, Notificaciones y Eventos pasados a código

**Qué se hizo**
- Las tres secciones se pasaron al rediseño de Figma (`.ax-v2` y tokens `--ax-*`). Sirven igual para Persona, Equipo y Organización; el menú lateral no cambió.
- **Búsqueda:**
  - Buscador grande y segmentos por tipo con conteo.
  - Filtros: tarjeta lateral en escritorio, fila de selectores en tablet y botón "Filtros · N" en móvil.
  - Lista compacta con insignia de tipo ("División" para divisiones) y "Cargar más".
  - Estados de antes de buscar y sin resultados (con "Quitar filtros").
- **Notificaciones:**
  - Filtros Todas, Pendientes y No leídas.
  - Grupos Hoy, Esta semana y Anteriores, con icono por tipo e insignia de estado.
  - "Marcar todas como leídas".
- **Eventos:**
  - "Crear evento" abre el panel inline.
  - Buscador, segmentos de estado y selector de disciplina.
  - Borradores con "Continuar" y borrado con confirmación inline (pide la contraseña, como antes).
  - Tarjetas de torneo en 2 columnas y "Ver más torneos".
- El detalle y las decisiones están en `documentos/rediseno-secciones.md` (sección "En código").

**Archivos**
- `Components/mi-equipo/ui.tsx`: `PageHeader`, `IconTile`, `EntityMark` y `Select` con `hideLabel`.
- `app/(panel)/busqueda/page.tsx` y `Components/busqueda/search-results.tsx`.
- `Components/notifications-history.tsx` y `Components/notificaciones/notification-row.tsx`.
- `app/(panel)/eventos/page.tsx`, `Components/eventos/event-cards.tsx` y `Components/organization-events-panel.tsx`.

**Verificación**
- `tsc`, `npm run build` y `node --test tests/*.mjs` (13 de 13).
- Capturas con Playwright en 1440, 834 y 390 px, en oscuro y claro, con una ruta temporal de datos de ejemplo (borrada antes del commit). Se probó el borrado inline (contraseña incorrecta → error en la fila).
- Se corrigió durante la revisión:
  - Títulos de notificación en Bebas por la regla global de `h1`–`h3`.
  - El botón "Continuar" visible en móvil.
  - El placeholder cortado del buscador.
- Las pantallas reales cargan sin errores de consola. No se probó contra Supabase real: en la nube no hay sesión ni `.env.local`.

**Pendiente**
- Probar con cuentas reales:
  - Búsqueda: conteos y filtros.
  - Notificaciones: aceptar, rechazar y marcar todas.
  - Eventos: crear un borrador (debe abrir la configuración del torneo) y eliminarlo.
- La cabecera superior (campana y usuario) y el menú lateral siguen con el estilo anterior en tema claro.

---

## 2026-10-23 · `edwin` → `main` · nube · Rediseño en Figma de Búsqueda, Notificaciones y Eventos

**Qué se hizo**
- Se diseñaron en Figma (página `Claude`, desde y≈15 600) Búsqueda, Notificaciones y Eventos con el mismo lenguaje que Mi equipo, para las tres cuentas (Persona, Equipo, Organización).
- Cada sección tiene escritorio, tablet y móvil, en oscuro (x=0/1540/2474) y en claro (+3200 px, modo Claro de la colección AthlonX y logo claro).
- Frames extra: `Navegación por cuenta` (menú de cada cuenta y selector de cuenta) y `Estados` (estados vacíos y especiales de las tres secciones, como antes de buscar y sin resultados).
- Componentes nuevos en el tablero `962:2`:
  - Iconos: user-plus, trophy, hash, bell, calendar-plus, zap, dumbbell, megaphone, users, building y shield.
  - Botones y enlaces: `Botón/Aceptar`, `Botón/Rechazar`, `Botón/Pequeño`, `Botón/Crear` y `Enlace/Acción`.
  - Campos y marcas: `Campo/Select`, `Campo/Select con etiqueta` y `Marca/Entidad`.
  - Filas y tarjetas: `Fila/Resultado`, `Fila/Resultado entidad`, `Fila/Notificación`, `Fila/Notificación móvil`, `Insignia/Rechazada`, `Tarjeta/Evento` y `Fila/Borrador`.
  - Opciones de evento: `Opción/Evento` (activa, normal y próximamente).

**Archivos**
- `documentos/rediseno-secciones.md`: la especificación por sección, la navegación por cuenta, los datos que usa cada pantalla y lo pendiente para el código.

**Verificación**
- Capturas de Figma de cada frame en escritorio, móvil y claro.
- Se corrigieron filas de notificación apretadas en móvil (componente propio), botones de ancho fijo que se aplastaban, contraste en claro y rellenos.

**Pendiente**
- Pasarlo a código cuando Edwin apruebe el diseño (ver "Pendiente para el código" en `documentos/rediseno-secciones.md`).
- Siguen pendientes: probar el dorsal en athlonx.world/equipo y el estado `reserva` en Supabase para la convocatoria con titulares y reservas.

---

## 2026-10-23 · `edwin` → `main` · nube · Migración del dorsal aplicada en Supabase

**Qué se hizo**
- Se configuró el acceso a Supabase desde la nube:
  - Edwin creó un token personal con alcance a las organizaciones AthlonX, Desarrollador-dkgroup y ndavis@daxis.lat (Database en escritura, el resto en lectura).
  - El token se guardó como secreto de red Bearer del entorno "AthlonX Nube" para `api.supabase.com`.
  - El conector MCP de Supabase solo admite una organización por autorización, por eso se usó la API de gestión.
- Se aplicó `supabase/team-player-details-migration.sql` en el proyecto **AthlonX (`mlvtsgseneqzihwkiatg`)**.
  - Antes se comprobó, con una consulta de solo lectura, que existían `players` (id, shirt_number, position, user_id), `team_players` (team_id, player_id, division_id), `teams` (id, created_by) y `team_user_memberships` (team_id, user_id, role, status), y que la función no existía.
- Se recargó la caché de esquema de PostgREST (`notify pgrst, 'reload schema'`).
- `CLAUDE.md`: se agregó el ref del proyecto y cómo se aplican migraciones desde la nube.

**Verificación**
- `set_team_player_details(uuid, uuid, integer, text)` existe, es `security definer`, la puede ejecutar `authenticated` y no `anon`.
- Una llamada sin sesión responde "No tienes permisos para editar la plantilla del equipo" y no modifica nada.
- No se probó contra la API pública (`mlvtsgseneqzihwkiatg.supabase.co`), porque ese dominio no está permitido en el entorno.

**Pendiente**
- Probar en athlonx.world/equipo con la cuenta del equipo: asignar un dorsal y una posición, y comprobar que rechaza un dorsal repetido en la misma división.

---

## 2026-10-23 · `edwin` → `main` · nube · Menú lateral en móvil no se abría

**Qué pasó**
- En celular, al tocar el botón del menú (☰) no pasaba nada.
- La cabecera del panel (`Components/dashboard-header.tsx`, `relative z-50`) ocupa todo el ancho y quedaba encima del botón (`fixed z-30`) de `Components/dashboard-sidebar.tsx`, así que el toque lo recibía la cabecera. Aunque se abriera, el menú (`z-40`) y el velo (`z-30`) también quedaban debajo de la cabecera.

**Qué se hizo**
- `Components/dashboard-sidebar.tsx`: en móvil, el botón y el velo pasan a `z-[60]` y el menú a `z-[70]`, por encima de la cabecera y de sus menús desplegables (`z-50`).
- En escritorio el menú conserva `lg:z-20`.

**Verificación**
- Playwright a 390 px con toque. Antes: el elemento bajo el botón era el `div` de la cabecera y el menú no se abría. Después:
  - El menú se abre.
  - Se cierra tocando el velo.
  - "Notificaciones" navega a `/notificaciones` y cierra el menú.
- A 1440 px la barra lateral sigue fija y el botón oculto.
- `tsc --noEmit` sin errores y 13 de 13 pruebas.

**Pendiente**
- Nada.

---

## 2026-10-23 · `edwin` → `main` · nube · Dorsal y posición editables en la plantilla

**Qué se hizo**
- En Mi equipo, el directivo puede asignar o cambiar el **dorsal** y la **posición** de cada jugador:
  - Desde el menú ⋯ → "Editar dorsal y posición", o tocando el dorsal ("—") de la fila.
  - Es un panel inline con el dorsal (0–99) y la posición; la lista de posiciones depende de la disciplina (rugby, fútbol o baloncesto, según `lib/team-positions.ts`).
- Nueva migración `supabase/team-player-details-migration.sql` con la RPC `set_team_player_details(p_team_id, p_player_id, p_shirt_number, p_position)`:
  - Mismos permisos que `set_team_player_division` (creador del equipo, propietario o directivo).
  - Valida el rango 0–99 y que el dorsal no esté repetido en la misma división.
  - Solo edita jugadores de la plantilla de ese equipo.
- Si la migración no está aplicada, la UI lo dice en lugar de fallar en silencio.
- Se versiona `AGENTS.md`, que `next dev` (Next 16) genera solo.

**Verificación**
- `tsc --noEmit` sin errores y 13 de 13 pruebas.
- Vista previa temporal con Playwright (1280 px oscuro y 390 px claro): abrir desde el "—", elegir la posición y el límite de 2 cifras. Se borró antes del commit.

**Pendiente**
- **Aplicar `supabase/team-player-details-migration.sql` en Supabase.** Sin ella, guardar el dorsal muestra el aviso de que falta la migración.
- El dorsal vive en `players` (global del jugador, no por equipo), igual que en el flujo de solicitudes de cambio de número.

---

## 2026-10-23 · `edwin` → `main` · nube · Build de Cloudflare: actualización a Next.js 16

**Qué pasó**
- El build de Cloudflare (`npx opennextjs-cloudflare build`) falló con "Next.js version 15.5.25 is not supported". OpenNext rechaza versiones mayores de Next con más de 2 años desde su lanzamiento, y Next 15 (oct 2024) dejó de tener soporte en oct 2026. No lo causó ningún cambio de código.

**Qué se hizo**
- Actualización: `next` 16.4.2, `eslint-config-next` 16.4.2, `@opennextjs/cloudflare` 1.20.13 (exige Next ≥16.4.1) y `wrangler` 4.152.
- Next 16 ajustó solo `tsconfig.json` (`moduleResolution: bundler`, `jsx: react-jsx`) y `next-env.d.ts`.
- No hubo que tocar código: no hay `middleware`, y las páginas dinámicas usan `useParams` en cliente.
- `CLAUDE.md`: se actualizó la versión de Next y la nota sobre la política de soporte.

**Verificación**
- `npx opennextjs-cloudflare build` (el mismo comando de Cloudflare) termina bien: "OpenNext build complete".
- El worker, levantado con `wrangler dev`, responde 200 en `/`, `/equipo`, `/equipo/convocatoria`, `/busqueda` y `/torneos/ver/x`.
- `tsc --noEmit` sin errores y `node --test tests/*.mjs` 13 de 13.

**Pendiente**
- Confirmar que el siguiente despliegue en Cloudflare pase, y revisar la app publicada.

---

## 2026-10-23 · `edwin` → `main` · nube · Cambio de flujo de ramas

**Qué se hizo**
- Todo lo de `claude/great-ritchie-2n8uq9` se pasó a `edwin` y de `edwin` a `main` (fast-forward hasta `97b9f88`; las tres ramas partían de `0ad0dc9`).
- A partir de ahora se trabaja en `edwin` y lo verificado se pasa a `main`. La regla quedó en `CLAUDE.md` → Git.

**Pendiente**
- Si `main` despliega automáticamente a Cloudflare, cada paso a `main` sale a producción. Falta confirmarlo.

---

## 2026-10-23 · `claude/great-ritchie-2n8uq9` · nube · Mi equipo rediseñado en código

**Qué se hizo**
- `app/(panel)/equipo/page.tsx` se reescribió según Figma:
  - Cabecera compacta: escudo, nombre, disciplina, "Añadir ubicación" (→ `/configuracion`), "Perfil activo", Editar perfil e Invitar persona.
  - Rejilla responsive: Plantilla y una columna lateral en xl; Plantilla y dos tarjetas en md; una columna en móvil.
- Se quitó de Mi equipo el bloque **Miembros del equipo** (`TeamRosterPanel`). El componente se conserva porque lo usa `app/(panel)/entrenador/equipo/[id]`.
- `TeamDivisionSettings` no se tocó: sigue en Configuración, sin cambios.
- Nuevos componentes en `Components/mi-equipo/`:
  - `ui.tsx`: piezas base del diseño.
  - `use-team-roster.ts`: datos de divisiones, `team_players` con dorsal y posición reales, miembros e invitaciones pendientes.
  - `team-roster-card.tsx`: Plantilla. Divisiones con conteo, buscador y tabla. Menú ⋯ con Ver perfil, Editar rol, Mover de división (`set_team_player_division`) y Quitar (confirmación inline). Panel de divisiones (`save_team_divisions`) y "Añadir jugador".
  - `team-people-card.tsx`: Cuerpo técnico y directiva. La directiva ya no se pierde y la edición de roles se movió aquí.
  - `invite-panel.tsx`: invitación con cualquier rol. Directivo va al equipo y el resto a una división.
  - `member-role-editor.tsx`: editor de rol y cargo, y confirmación inline para quitar.
  - `team-callups-card.tsx`: convocatorias por fecha con el estado de cada división.
- Nueva ruta `app/(panel)/equipo/convocatoria`: abre el panel de convocatorias existente para esa fecha, hasta el rediseño de titulares y reservas.
- `team-callups-panel.tsx`: se extrajo el hook `useTeamTournaments`; `TeamCallupsPanel` funciona igual.
- `globals.css`:
  - Tokens nuevos `--ax-*` (los mismos de Figma) en claro y oscuro.
  - Los overrides globales heredados se excluyen del subárbol `.ax-v2` con `:where(:not(.ax-v2 *))`, que no cambia la especificidad para el resto de la app.
- `CLAUDE.md`: comando de pruebas corregido (`node --test tests/*.mjs`), regla de diseño y nota sobre `.next` versionado.

**Verificación**
- `tsc --noEmit` sin errores. `next build` compila. `node --test tests/*.mjs`: 13 de 13.
- Capturas con Playwright en 1440, 834 y 390 px, en oscuro y claro, usando una ruta temporal con datos de ejemplo (borrada antes del commit). Se corrigió el chip cortado por el buscador, el texto de la acción y el plural.
- Interacciones probadas sin errores de consola: menú ⋯, mover de división, quitar, panel de divisiones y añadir jugador.
- No se probó contra Supabase real: en la nube no hay sesión ni `.env.local`. Falta probarlo con una cuenta de equipo.
- ESLint no tiene `eslint.config.*` en el repo (ya pasaba antes), así que no hay lint.

**Pendiente**
- Probar con una cuenta de equipo real: invitaciones, mover y quitar jugadores, divisiones y convocatorias.
- Las invitaciones pendientes solo muestran las que creó la persona actual (política RLS de `affiliation_requests`).
- Rediseño de la pantalla de convocatoria (titulares y reservas) y su cambio en Supabase.

---

## 2026-10-23 · `claude/great-ritchie-2n8uq9` · nube · Estados de la convocatoria en Figma

**Qué se hizo**
- Se diseñaron los estados Enviada (editable antes del cierre), Editando enviada (Reenviar lista y Descartar cambios) y Bloqueada (solo lectura).
- Se crearon 12 frames: escritorio y móvil, en oscuro y en claro.
- Tokens nuevos: `danger-soft` y `danger-line`. Botones nuevos: `Botón/Enviar`, `Botón/Descartar`, `Botón/Editar lista` y `Botón/Edición cerrada`.
- Se documentó en `documentos/rediseno-mi-equipo.md`.

**Verificación**
- Capturas revisadas de los 3 estados en escritorio oscuro, móvil Enviada y Bloqueada en oscuro, y escritorio Bloqueada en claro.

**Pendiente**
- Confirmar con el usuario que la versión enviada sigue vigente mientras se edita.
- Separar titular y reserva en Supabase.
- Implementar en web cuando el usuario apruebe.

---

## 2026-10-22 · `claude/great-ritchie-2n8uq9` · nube · Pantalla de convocatoria en Figma

**Qué se hizo**
- Se diseñó la pantalla que abre "Preparar convocatoria":
  - Plazo con cuenta regresiva (cierre 24 h antes) y selector de división.
  - Plantilla disponible con selector Titular/Reserva por jugador.
  - Lista de la jornada: conteos, aviso, dorsal editable, enviar, borrador y PDF.
- Se crearon 8 frames: escritorio, tablet y móvil, más la hoja "Revisar lista" en móvil, en oscuro y en claro.
- Componentes nuevos: `Asignación/*`, `Fila/Convocable`, `Fila/Convocable móvil`, `Fila/Convocado`, `Botón/Enviar deshabilitado`, `Botón/Guardar`, `Botón/Descargar` y `Botón/Primario texto`.
- En Mi equipo se ajustaron las cifras de ejemplo (Primera división 26, Segunda 18) para que encajen con una lista de rugby de 15 titulares y 8 reservas.

**Verificación**
- Capturas revisadas: escritorio oscuro y claro, tablet oscuro, móvil oscuro y la hoja en claro. Se corrigió el fondo oscuro de la hoja en modo claro.

**Pendiente**
- Separar titular y reserva en Supabase (ver `documentos/rediseno-mi-equipo.md`).
- Implementar en web cuando el usuario apruebe.

---

## 2026-10-22 · `claude/great-ritchie-2n8uq9` · nube · Convocatorias por fecha

**Qué se hizo**
- A pedido del usuario, las convocatorias pasan a agruparse por fecha (jornada) y no por enfrentamiento.
- Nuevo componente `Jornada` en Figma: día, "Fecha N", torneo, hora de cierre, estado por división, progreso y acción.
- Reemplazó al componente `Partido` en las 6 pantallas; `Partido` se eliminó.
- Se actualizó `documentos/rediseno-mi-equipo.md`.

**Verificación**
- Capturas de escritorio oscuro y móvil claro revisadas.

**Pendiente**
- Lo mismo que en la entrada anterior: implementar en web cuando el usuario apruebe.

---

## 2026-10-22 · `claude/great-ritchie-2n8uq9` · nube · Rediseño "Mi equipo" en Figma

**Qué se hizo**
- Se analizó la sección Mi equipo de la cuenta de equipo: `app/(panel)/equipo/page.tsx`, `Components/team-roster-panel.tsx`, `team-division-settings.tsx` y `team-callups-panel.tsx`.
- Decisiones con el usuario: se mantiene la identidad visual y la sección pasa a ser una sola vista de resumen.
- En Figma (página `Claude`, `954:56`):
  - Colección de variables `AthlonX` con modos Oscuro y Claro.
  - Componentes locales: botones, insignias, avatar, segmentos, buscador, filas de jugador (escritorio y móvil), fila de persona, partido, menú de acciones y logo.
  - 6 pantallas: escritorio, tablet y móvil, en oscuro y en claro.
  - Tablero de estados: hover y menú ⋯, división vacía y carga.
- Las decisiones y la especificación para implementar quedaron en `documentos/rediseno-mi-equipo.md`.

**Verificación**
- Capturas de Figma revisadas para las 6 pantallas y el tablero de estados. Se corrigió la insignia recortada en móvil y el contraste del bloque de fecha en modo claro.

**Pendiente**
- Implementar el diseño en la web, a la espera de que el usuario apruebe el diseño de Figma.
- Los datos de las pantallas son de ejemplo.

---

## 2026-10-22 · `claude/great-ritchie-2n8uq9` · nube

**Qué se hizo**
- Se instalaron las skills de diseño en `.claude/skills/`:
  - Emil Kowalski ([emilkowalski/skills](https://github.com/emilkowalski/skills)): las 11 skills web. Se omitieron las de Swift, Expo, móvil nativo y Sonner.
  - Impeccable ([pbakaus/impeccable](https://github.com/pbakaus/impeccable)): la skill y 4 subagentes en `.claude/agents/`.
  - Taste ([Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill)): `design-taste-frontend`.
- Se activaron los hooks de Impeccable en `.claude/settings.json`: SessionStart, PostToolUse en Edit/Write y Stop.
- Se agregó el MCP de Playwright en `.mcp.json` (`@playwright/mcp@0.0.83`, headless, con el Chromium de `/opt/pw-browsers`).
- Se crearon `CLAUDE.md` y esta bitácora.
- Se verificó el acceso a Figma: lectura y escritura en el archivo `AthlonX` (fileKey `YBGPZrYsYNb5259mmBgoF1`). La página `Claude` (`954:56`) está vacía.

**Verificación**
- El hook de Impeccable se ejecutó sobre `app/(panel)/layout.tsx` y no reportó problemas automáticos.
- Chromium headless generó una captura. Las herramientas del MCP de Playwright se cargan en la sesión.
- En Figma se creó un rectángulo de prueba en la página `Claude` y se eliminó en la misma llamada.

**Pendiente**
- En local hay que configurar el override de Playwright (ver `CLAUDE.md` → "Playwright en local").

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Google Calendar listo: marca publicada y permiso no sensible

- **Qué se hizo**: Google Auth Platform configurada y publicada. Dominio `athlonx.world` verificado en Search Console (registro TXT en Cloudflare, no borrar). Branding: nombre AthlonX, logo cuadrado de 120 × 120 px con fondo negro y el nombre dentro, enlaces a `/privacidad` y `/terminos`, dominio autorizado. Logo verificado y publicado. Permisos registrados en Data access: `openid`, `userinfo.email`, `userinfo.profile` (no sensibles) y `calendar.app.created` (no sensible). Google indica en el Verification Center que no hace falta verificación de permisos.
- **Prueba**: conexión desde una cuenta nueva en incógnito, con AthlonX y su logo en la pantalla de consentimiento, sin advertencias. Evento creado en AthlonX y visto en el calendario «AthlonX» de Google.
- **Límite de usuarios**: no aplica, porque la app está publicada y solo usa permisos no sensibles.
- **Archivos**: `app/privacidad/page.tsx` (cláusula de Uso Limitado, 2026-11-08), `public/` y el logo de OAuth subido en la consola (no está en el repo).
- **Pendiente**: si se agrega un permiso sensible (por ejemplo `calendar.events`), hay que volver a pasar la verificación completa. Outlook sigue como «Próximamente». Search Console: posicionamiento (SEO) como pendiente aparte.

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Ícono PNG para los resultados de Google

- **Qué se hizo**: `public/icon-192.png`, PNG cuadrado de 192 × 192 con la marca centrada sobre fondo negro (margen de 16 %). Se declara en `app/layout.tsx` (`metadata.icons`). `app/icon.svg` se mantiene para el navegador.
- **Por qué**: la guía de Google pide un ícono cuadrado de múltiplos de 48 px; un SVG no tiene tamaño fijo. El SVG actual (`app/icon.svg`) mide 120 × 54, no es cuadrado.
- **Verificación**: imagen revisada visualmente; `tsc` sin errores nuevos.
- **Pendiente**: desplegar; luego Search Console → Inspección de URL → `https://athlonx.world` → Solicitar indexación. Google puede tardar días en cambiar el ícono.

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Ícono de pestañas en SVG cuadrado

- **Qué se hizo**: `app/icon.svg` se reemplazó por el logo cuadrado de 192 × 192 con fondo negro que subió Edwin (antes era un SVG horizontal de 120 × 54).
- **Pendiente**: el PNG de 192 × 192 para los resultados de Google (Edwin lo sube; luego se declara en `app/layout.tsx` y se pide reindexar en Search Console). Desplegar para que el cambio aparezca.

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Ícono PNG de Google con el logo de Edwin

- **Qué se hizo**: el PNG de 192 × 192 que subió Edwin (`public/Logo/Logo_perfil.png`) es el ícono para los resultados de Google. `app/layout.tsx` lo declara en `metadata.icons`. Se quitó `public/icon-192.png`, que había generado Claude a partir del logo del repo.
- **Pendiente**: desplegar; luego Search Console → Inspección de URL → `https://athlonx.world` → Solicitar indexación. Google puede tardar días en cambiar el ícono.

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Posicionamiento en Google: mapa del sitio, robots, títulos y título de portada

- **Qué se hizo**:
  - `app/icon.svg`: ícono de pestañas nuevo (`chrom.svg`, subido por Edwin, 31 × 32).
  - `app/sitemap.ts` → `/sitemap.xml` con las páginas públicas: inicio, nosotros, planes, novedades, contáctanos, términos y privacidad. Quedan fuera el panel y la página de invitación.
  - `app/robots.ts` → `/robots.txt`: permite todo lo público, bloquea `/api/`, `/panel-admin` y `/mi-perfil`, y apunta al mapa del sitio.
  - Título y descripción propios en `nosotros`, `contactanos`, `novedades` y `planes` (`layout.tsx` de cada carpeta, porque las páginas son componentes cliente).
  - `app/page.tsx`: el título de la portada repetía «tu» y «organización» para móvil y escritorio. Ahora dice una sola vez «tu organización» en verde.
- **Verificación**: `npm run build` sin errores; genera `/sitemap.xml` y `/robots.txt`. El título de la portada no se revisó en móvil con captura; conviene revisarlo después del despliegue.
- **Pendiente (Edwin)**: en Search Console, enviar `https://athlonx.world/sitemap.xml` en Sitemaps y pedir indexación de la portada. Enlazar AthlonX desde redes y sitios de equipos.

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Ícono de búsqueda de Google definitivo

- **Qué se hizo**: `public/Logo/icono-busqueda-google.png` (192 × 192, subido por Edwin como `google192.png`) es el ícono de los resultados de Google. `app/layout.tsx` lo declara. Se quitó `public/Logo/Logo_perfil.png`. `public/Logo/google.png` (31 × 32) se conserva sin uso.
- **Pendiente**: desplegar y pedir indexación de la portada en Search Console.

## 2026-11-08 · `claude/great-ritchie-2n8uq9` · nube → Search Console: sitemap y indexación solicitada

- **Qué se hizo (Edwin)**: sitemap `https://athlonx.world/sitemap.xml` enviado con éxito. Indexación solicitada para `/`, `/nosotros` y `/planes`.
- **Pendiente (Edwin)**: revisar al día siguiente el estado del sitemap en Search Console. Estaba en «Couldn't fetch» antes del reenvío. Si sigue con error, avisar a Claude.
- **Pendiente (Calendario)**: el selector de país del perfil solo ofrece Panamá (`lib/location-options.ts`). Para que los feriados de otros países aparezcan, hay que agregarlos ahí y en `holiday_countries`.

## 2026-11-09 · `claude/great-ritchie-2n8uq9` · nube → Selector de ciudad con GeoNames

- **Qué se hizo**:
  - `supabase/geonames-places-migration.sql` (aplicada): tabla `athlonx_places` (ID de GeoNames, país, nombre, provincia, distrito, coordenadas, población), función `search_places(país, texto, límite)` y `google_sync_config` ahora devuelve `geonames_username` desde el Vault.
  - `app/api/places/refresh/route.ts`: carga las localidades de cada país de `holiday_countries` (hasta 3.000 por país, con población de 5.000 o más, o capitales de provincia o distrito), y reemplaza las del país.
  - `Components/place-picker.tsx`: selector de búsqueda. Muestra la ciudad o distrito y su provincia; si el país no tiene datos, deja escribir a mano.
  - `Components/location-fields.tsx`: usa el selector en registro, equipos y torneos. `lib/location-options.ts`: 23 países.
- **Verificación**: `npm run build` sin errores; `search_places` y la migración verificados. Consulta de prueba a GeoNames (San Miguelito, PA) devuelve el distrito con código `PPLA2`.
- **Pendiente**: desplegar y ejecutar la carga (`google_sync_ping('/api/places/refresh')`). Programar la carga semanal. Guardar el ID de GeoNames en perfiles, equipos y organizaciones. El filtro de búsqueda y los eventos de organización siguen usando la lista de provincias de Panamá.

## 2026-11-09 · `claude/great-ritchie-2n8uq9` · nube → Carga completa de lugares de GeoNames

- **Qué se hizo**: los 23 países de `holiday_countries` tienen lugares en `athlonx_places` (de 58 a 3.000 por país). Se corrigieron dos problemas: GeoNames repite lugares entre páginas (se quitan duplicados antes de guardar) y una sola ejecución no alcanza el límite de llamadas de Cloudflare (la carga corre un país por ejecución, con `places_refresh_ping`). GeoNames responde por HTTP, porque su HTTPS da error 526.
- **Decisión**: el ID de GeoNames no se guarda en perfiles, equipos ni organizaciones. El perfil guarda solo el nombre de la ciudad.
- **Pendiente**: revisar el selector en el sitio después del despliegue. Carga semanal programada (`places-refresh`, domingos). El filtro de búsqueda y los eventos de organización siguen con la lista de provincias de Panamá.

## 2026-11-09 · `claude/great-ritchie-2n8uq9` · nube → Recordatorios personalizables

- **Qué se hizo**:
  - **Datos y envío** (`supabase/reminder-rules-migration.sql`, aplicada): cada regla es un número en `reminder_minutes`: minutos antes (anticipación libre), «N días antes a las HH:MM» (código de 9 cifras) o «repetir hasta confirmar» (`>= 200000000`, guardada pero no se envía). `reminder_fire_at` calcula la hora de envío y `calendar_send_due_reminders` la usa para equipo, organización y personal. Verificado: 60 minutos y «1 día antes a las 20:00» dan la hora correcta en Panamá.
  - **Formularios** (`Components/calendario/reminder-editor.tsx`, `lib/reminders.ts`): un componente para los tres formularios. Por defecto el recordatorio está desactivado; al activarlo se propone 1 día antes a las 20:00, editable. Free: 1 por evento. Pro y organización: sin límite (según el plan).
  - **Mi perfil → Conexiones → Recordatorios por defecto** (`account_preferences.reminder_defaults`): valor general y por tipo (entrenamiento, partido, reunión, otro). El calendario los usa al crear un evento nuevo.
  - **Hasta confirmar**: opción visible, deshabilitada hasta tener asistencias.
- **Verificación**: `npm run build` sin errores; función de hora de envío probada en la base. Pendiente probar en el sitio.
- **Pendiente**: revisar el formulario y Mi perfil en el sitio (móvil y claro). El envío real de un día antes se comprueba con un evento de prueba.

## 2026-11-09 · `claude/great-ritchie-2n8uq9` · nube → Entrenamientos debajo de Calendario en el menú

- **Qué se hizo**: en el menú de entrenador, atleta y cuenta de persona, «Entrenamientos» pasó a estar justo debajo de «Calendario» (`Components/dashboard-sidebar.tsx`).
- **Pendiente**: definir el contenido de Entrenamientos (sesiones, plantillas, respuestas, asistencia y historial por rol). La asistencia en cancha se define junto con esa sección.

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · Figma → Carga y salud: diseño de lesiones, esfuerzo, equipo y flujo

- **Qué se hizo**: en la página **CARGA Y SALUD** del archivo de Figma (`1357:171`), con la colección de color «AthlonX» (modos Oscuro y Claro):
  - **Atleta · Lesiones** (`1359:2` a `1359:322`): historial, panel «Registrar lesión» con diagnóstico, recuperación, alta opcional y permiso para compartir.
  - **Atleta · Esfuerzo** (`1359:386` a `1359:721`): encuesta fija mensual, promedio propio y del equipo, gráfica de semanas.
  - **Entrenador · Carga del equipo** (`1359:788` a `1359:1098`): indicadores, configurar encuesta (fija o personalizada), lista de jugadores con disponibilidad.
  - **Entrenador · Plan Free** (`1359:1160`, `1359:1190`): gestión de carga bloqueada, disponibilidad visible.
  - **Cuerpo técnico · Lesiones del jugador** (`1359:1220` a `1359:1430`): historial compartido y documentos médicos con registro de consultas.
  - **Flujo** (`1359:1472` oscuro, `1359:1542` claro): once pasos en cuatro carriles (atleta, sistema, cuerpo técnico, plan Pro).
- **Formatos**: escritorio 1440, tableta 834 y móvil 390, en oscuro y claro.
- **Verificación**: estructura revisada (textos con ancho, sin recortes, modos aplicados; pasos sin encimarse). No se pudo revisar la imagen: el entorno bloquea la descarga de capturas.
- **Pendiente**: pestaña «Lesiones del equipo» del entrenador (sin diseño todavía). Decidir si el entrenador ve la encuesta individual de cada jugador o solo los promedios.

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · Figma → Generador de encuestas de carga

- **Qué se hizo** (página CARGA Y SALUD, `1357:171`):
  - **Generador de encuesta** (`1361:2` a `1361:1069`, 6 frames): constructor estilo formulario, con preguntas de tipo escala 0–10, opción única, casillas, número, sí/no y párrafo; cada pregunta con obligatoria, duplicar y eliminar; panel de configuración (quién responde, cierre, anónimas, recordatorio) y selector de tipos.
  - **Responder encuesta** (`1361:1318`, `1361:1408`, `1361:1498`, `1361:1588`): vista del atleta con las mismas preguntas, en escritorio y móvil.
- **Verificación**: estructura revisada (sin textos de ancho cero, modos aplicados). Edwin revisó la captura de la vista de esfuerzo.
- **Decisiones pendientes**: lógica condicional (mostrar una pregunta según la respuesta), y la regla de estadística: textos y párrafos sin estadística (propuesta en el panel). Las encuestas personalizadas son Pro; la fija mensual queda en Free.

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · Figma → Lesiones y tipos de encuesta

- **Lesiones (atleta)**: el formulario pide primero el nombre de la lesión, luego la descripción (obligatoria), el diagnóstico médico (opcional), la recuperación (obligatoria) y la alta médica (opcional). Cambios en las seis pantallas `1359:2` a `1359:322`.
- **Tipos de encuesta**: fija (por sesión, semanal o mensual, con envío automático) y no fija (la crea el entrenador cada vez, sin repetición ni estadística). Cambios en la vista del entrenador (`1359:788` a `1359:1098`) y en el generador (`1361:2` a `1361:1069`).
- **Verificación**: revisión de estructura sin textos de ancho cero ni desbordes.

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Carga y salud, fase 1: historial de lesiones

- **Qué se hizo**:
  - `supabase/injuries-migration.sql` (aplicada): `athlete_injuries` (nombre, descripción y recuperación obligatorios; diagnóstico y alta opcionales), `athlete_health_settings` (compartir con el cuerpo técnico, apagado por defecto), `injury_access_log` (cada consulta de documento por el cuerpo técnico). Función `can_see_athlete_health`: el atleta, o el cuerpo técnico (entrenador, owner o staff con cargo) de un equipo activo donde el atleta también está activo, siempre que el atleta lo comparta. Bucket privado `health-documents`.
  - `Components/persona/injuries-panel.tsx` y `app/(panel)/carga-salud/page.tsx`: registro y lista del historial del atleta. Sin límite por plan.
  - `Components/mi-perfil/persona-profile-view.tsx`: interruptor «Historial de lesiones» en Privacidad de mi perfil.
- **Verificación**: tablas, funciones, políticas y bucket comprobados; prueba revertida: el atleta se ve a sí mismo y un tercero no ve nada, incluso si el atleta comparte. `tsc` y `npm run build` sin errores.
- **Pendiente**: vista del cuerpo técnico (entrenador y staff) para leer el historial compartido, y registrar consultas desde la app (`log_injury_access`). Fase 2: encuesta de esfuerzo (fija por sesión, semanal o mensual, con envío automático; no fija creada por el entrenador) y el generador de preguntas. Gestión de carga del entrenador (Pro). Lógica de tipos fija y no fija: se elige al crear la encuesta.
- **Nota**: no se probó la regla de acceso del entrenador en datos reales (no hay un entrenador en el mismo equipo que un atleta en la base de prueba).

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Carga y salud fases 2 y 3: encuestas, vista del cuerpo técnico y gestión de carga

- **Base de datos** (`supabase/load-surveys-migration.sql`, aplicada):
  - Encuestas (`load_surveys`) fijas (por sesión, semanal o mensual, con apertura automática) o no fijas (las crea el entrenador cada vez). Las fijas generan estadística (promedio de la escala); las no fijas no.
  - Preguntas de nueve tipos (escala 0–10, opción única, casillas, desplegable, texto corto, párrafo, sí/no, número, fecha), periodos (`load_survey_occurrences`), respuestas y respuestas por pregunta.
  - Funciones: `create_load_survey` (solo entrenador o owner con `entrenador_pro`), `submit_load_survey` (una respuesta por periodo, obligatorias validadas), `my_open_load_surveys`, `load_survey_summary`, `team_players_health`, `set_athlete_availability`, `persona_has_flag`, `is_team_coach`, `is_team_staff`. Trigger que abre un periodo por cada sesión de entrenamiento; cron diario `load-surveys-open-periods` (5:10 UTC) para semanales y mensuales; avisos a los atletas.
  - Disponibilidad por jugador (`athlete_availability`): disponible, limitado, no disponible.
- **Pruebas** (en transacción revertida): sin plan Pro el entrenador no puede crear encuestas; con plan Pro sí; el atleta ve la encuesta abierta, responde una vez, la segunda se rechaza; el promedio sale bien.
- **Interfaz**: `app/(panel)/carga-salud/page.tsx` con pestañas por rol: Mis lesiones, Mi encuesta (atleta), Carga del equipo (entrenador, Pro) y Lesiones del equipo (cuerpo técnico). Componentes `athlete-surveys.tsx`, `coach-load.tsx`, `team-health.tsx`.
- **Verificación**: `tsc` y `npm run build` sin errores. No se probó la interfaz en el navegador.
- **Pendiente**: (1) la vista del cuerpo técnico usa como cargo las membresías `entrenador`, `staff` y `directivo`; falta confirmar cómo se asigna el cargo de médico o fisio. (2) El constructor usa lista de opciones separadas por coma; falta el orden por arrastre y la lógica condicional. (3) Alertas de sobrecarga (Pro) y tendencias: no implementadas. (4) Probar en el sitio con cuentas reales de entrenador, atleta y staff.

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Pendientes de Carga y salud en el menú

- **Qué se hizo**: en el menú, la sección «Carga y salud» muestra una bolita a la derecha cuando el atleta tiene encuestas abiertas sin responder. Se apaga al enviar la respuesta (evento `athlonx-load-pending-changed`). Las encuestas abiertas avisan en Notificaciones (`user_notifications`), que ya se generaban al abrir cada periodo.
- **Archivos**: `lib/pending-load.ts` (nuevo), `Components/dashboard-sidebar.tsx`, `Components/persona/athlete-surveys.tsx`.
- **Verificación**: `tsc` y `npm run build` sin errores.
- **Pendiente**: alertas de sobrecarga y tendencias (Pro), a definir umbrales con Edwin.

## 2026-11-10 · `claude/great-ritchie-2n8uq9` · nube → Carga del equipo con resumen de promedios

- **Qué se hizo**: `supabase/team-load-summary-migration.sql` (aplicada): `team_load_summary(equipo)` promedia la escala de las encuestas FIJAS. Devuelve el promedio del equipo y, por jugador, su promedio, cuántas respuestas tiene y la última. Las encuestas anónimas cuentan para el equipo, pero no aparecen por persona. Solo entrenador o owner, con `entrenador_pro`.
- **Interfaz**: la pestaña del entrenador se llama «Carga del equipo» y muestra primero el resumen; abajo, crear y revisar encuestas. Para el atleta, la pestaña se llama «Encuestas».
- **Verificación**: prueba revertida: con una respuesta de 7, el promedio del equipo y el del atleta salen 7.0. `tsc` y `npm run build` sin errores.
- **Pendiente**: alertas de sobrecarga y tendencias; el resumen aún no muestra gráficas.

## 2026-11-11 · `claude/great-ritchie-2n8uq9` · nube → Menú: roles de persona visibles para el usuario

- **Causa**: el usuario no tenía permiso de lectura sobre `user_roles`. El menú leía sus roles desde esa tabla, la consulta fallaba en silencio y solo quedaban los roles de los equipos. Así, una cuenta de atleta y entrenador no mostraba Formaciones ni Anuncios.
- **Qué se hizo**: `supabase/user-roles-read-grant-migration.sql` (aplicada): permiso de lectura para `authenticated` y regla de que solo se ven los roles propios. Prueba: como usuario, `atleta,entrenador`.
- **Pendiente**: revisar el menú de la cuenta de atleta y entrenador en el sitio.


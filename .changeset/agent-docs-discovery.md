---
"@oscarsolerpastor/spinnest-ds": minor
---

Nuevo comando `npx spinnest-ds agents`: añade al `AGENTS.md` de la app un bloque con la instrucción de leer la documentación del paquete y un índice de sus páginas, importa `AGENTS.md` desde `CLAUDE.md` y actualiza las copias de la skill. Con `--check`, falla en el CI de la app si algo no es de la versión instalada. El paquete trae también la skill `skills/spinnest-ds/SKILL.md` (formato Agent Skills, compatible con TanStack Intent y `npx skills`).

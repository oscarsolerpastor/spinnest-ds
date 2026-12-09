# Changesets

Cada PR que cambia lo que se publica en `@oscarsolerpastor/spinnest-ds` (un componente, una prop, un token, el CSS) añade un changeset:

```sh
npx changeset
```

Elige el tipo de cambio según [semver](https://semver.org/lang/es/):

- **patch**: corrección que no cambia la API (un estilo, un fallo de accesibilidad).
- **minor**: algo nuevo y compatible (un componente, una prop opcional, un token).
- **major**: algo que rompe a quien ya lo usa (renombrar o quitar un componente, una prop o un token, aunque sea para igualarlo a Figma).

Escribe el resumen en castellano: acaba en el `CHANGELOG.md`.

Cómo se publica una versión: `AGENTS.md`, sección «Publicar una versión».

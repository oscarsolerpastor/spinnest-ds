---
"@oscarsolerpastor/spinnest-ds": patch
---

`Message` acepta `message=""` para estar en la página desde el principio, vacío y sin ocupar espacio. Así la región viva (`role="alert"` / `role="status"`) ya existe cuando llega el texto, y el lector de pantalla lo anuncia. Móntalo con el formulario y cambia solo el texto al enviar, en vez de montarlo cuando hay error.

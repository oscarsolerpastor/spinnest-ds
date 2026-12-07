# Índice de patrones de la WAI-ARIA APG

Fuente: <https://www.w3.org/WAI/ARIA/apg/patterns/>. Esta tabla sirve **para elegir** el patrón; el contrato se escribe siempre leyendo la página en vivo (regla 3 de `SKILL.md`). Si la lista de la APG ha cambiado (patrones nuevos o renombrados), manda la página y avisa al usuario de que hay que actualizar este índice.

Cada página de patrón tiene cuatro secciones: *About This Pattern*, *Examples*, *Keyboard Interaction* y *WAI-ARIA Roles, States, and Properties*. Las dos últimas son las que alimentan el contrato. La APG apunta a ARIA 1.2 y no incluye apaños para navegadores o lectores de pantalla concretos: por eso las pruebas manuales siguen siendo necesarias.

URL de cada patrón: `https://www.w3.org/WAI/ARIA/apg/patterns/<slug>/` (ojo: el slug no siempre coincide con el título).

| Patrón | Slug | Se reconoce porque… | React Aria Components |
|---|---|---|---|
| Accordion | `accordion/` | varias secciones que se expanden y contraen, con cabecera | `DisclosureGroup` + `Disclosure` |
| Alert | `alert/` | mensaje importante que se anuncia sin mover el foco | ninguno: `role="alert"` en HTML |
| Alert and Message Dialogs | `alertdialog/` | diálogo modal que interrumpe para confirmar o avisar | `Modal` + `Dialog role="alertdialog"` |
| Breadcrumb | `breadcrumb/` | ruta de enlaces hasta la página actual | `Breadcrumbs` |
| Button | `button/` | lanza una acción; también botón conmutable (`aria-pressed`) y botón de menú | `Button`, `ToggleButton` |
| Carousel | `carousel/` | diapositivas que rotan, con controles | ninguno |
| Checkbox | `checkbox/` | marcar o desmarcar una opción (también estado mixto) | `Checkbox`, `CheckboxGroup` |
| Combobox | `combobox/` | campo de texto con lista de sugerencias desplegable | `ComboBox`, `Autocomplete`; selector sin texto: `Select` |
| Dialog (Modal) | `dialog-modal/` | ventana superpuesta que bloquea el resto | `DialogTrigger` + `Modal` + `Dialog` |
| Disclosure | `disclosure/` | un botón que muestra u oculta un bloque (p. ej. menú móvil) | `Disclosure` |
| Feed | `feed/` | lista de artículos con carga infinita | ninguno |
| Grid | `grid/` | rejilla interactiva navegable con flechas | `GridList`, `Table` |
| Landmarks | `landmarks/` | regiones de página: `header`, `nav`, `main`, `footer` | ninguno: HTML semántico |
| Link | `link/` | lleva a otra página o recurso | `Link` |
| Listbox | `listbox/` | lista de opciones seleccionables | `ListBox` |
| Menu and Menubar | `menubar/` | menú de acciones o barra de menús | `Menu`, `MenuTrigger` (sin menubar) |
| Menu Button | `menu-button/` | botón que abre un menú | `MenuTrigger` + `Button` + `Menu` |
| Meter | `meter/` | valor dentro de un rango conocido (no progreso) | `Meter` |
| Radio Group | `radio/` | elegir una sola opción de varias | `RadioGroup` + `Radio` |
| Slider | `slider/` | elegir un valor arrastrando un tirador | `Slider` |
| Slider (Multi-Thumb) | `slider-multithumb/` | elegir un rango con dos tiradores | `Slider` con `value` de dos números |
| Spinbutton | `spinbutton/` | número con botones de subir y bajar | `NumberField` |
| Switch | `switch/` | interruptor encendido / apagado | `Switch` |
| Table | `table/` | datos tabulares estáticos | `Table` (o `<table>` nativa) |
| Tabs | `tabs/` | pestañas que muestran un panel cada vez | `Tabs` |
| Toolbar | `toolbar/` | grupo de controles con un solo tabulador | `Toolbar` |
| Tooltip | `tooltip/` | texto de ayuda al enfocar o pasar el cursor | `TooltipTrigger` + `Tooltip` |
| Tree View | `treeview/` | lista jerárquica que se expande | `Tree` |
| Treegrid | `treegrid/` | rejilla jerárquica editable | `Tree` (comprobar soporte) |
| Window Splitter | `windowsplitter/` | separador que cambia el tamaño de dos paneles | ninguno |

La columna de React Aria es orientativa: confirma en `https://react-aria.adobe.com/<Componente>` que el componente existe, qué atributos `data-*` de estado expone (sección de estilos) y si se aparta en algo de la APG.

## Componentes de Spinnest y su patrón

| Componente | Patrón | Notas |
|---|---|---|
| `Button` | Button | Si conmuta un estado (añadir a wishlist), es `ToggleButton` con `aria-pressed`, y el texto no cambia al conmutar. |
| `Link` | Link | `Link` de React Aria; con el enrutador de la app, `RouterProvider`. |
| `TextField` (`variant=single-line`, `multiline`) | sin patrón APG | Campo de formulario: `label` asociada, `description` con `aria-describedby`, error con `aria-invalid` y mensaje. Criterios 1.3.1, 1.3.5, 3.3.1, 3.3.2, 4.1.2. |
| `TextField` (`variant=select`) | Combobox (select-only) / Listbox | `Select` de React Aria. Pregunta si el diseño implica otra cosa. |
| `AlbumSelector` | Checkbox | Hoy el input está oculto con `hidden` y no se puede usar con teclado (deuda conocida). |
| `RangeSlider` | Slider (Multi-Thumb) | Cada tirador con su nombre («Año mínimo», «Año máximo»); alternativa al arrastre (2.5.7). |
| `Message` | Alert (`variant=error`); sin patrón para `success` | `success` es un mensaje de estado: `role="status"` (4.1.3). |
| `NavItem`, `Counter`, `Header`, `Footer` | Landmarks + Link; menú móvil: Disclosure | `nav` con `aria-label`, `aria-current="page"` en el activo; el contador forma parte del nombre del enlace. |
| `AlbumCard`, `CollectionCard`, `UserCard` | sin patrón APG | `article` con encabezado; las acciones internas son `Button` y `Link`, cada uno con nombre distinto («Ver detalles de Dirt»). |

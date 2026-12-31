/**
 * Las piezas visuales de la página: son las del sistema de diseño de Movieteque.
 * Los colores, tamaños y bordes viven en `movieteque.css`. Fuera de esta carpeta no se escriben colores sueltos.
 *
 * Lo que cambia frente al sistema original. Si llega una versión nueva, hay que conservarlo:
 * - `EpisodeTracker` no está: las series se harán después y con otro diseño.
 * - `Wordmark` y `TechText`: el logo escrito se mueve solo, también en el teléfono, con la letra del sistema.
 * - `Feedback`: los avisos y las ayudas no rompen la página al cerrarse una ventana ni en navegadores sin `popover`.
 * - `follow`: los enlaces se pueden abrir en otra pestaña con Ctrl o Cmd.
 * - `FileInput` enseña la imagen elegida antes de subirla.
 * - `ArtFrame` y `ArtColumn`: en pantallas bajas la imagen se encoge para que se vean el nombre y los datos.
 * - `ButtonLink` es nuevo. `PosterCard` tiene `muted` y `CreditCard` carga las fotos al acercarse.
 * - `Chat` e `Interaction` conservan los espacios de lo que escribe la gente, y `Dialog` traduce «Cerrar».
 * - `RecommendationShelf`, `InteractionCard` y `ChatMessage` tienen `note`: dice que alguien ya no está en el grupo.
 * - En `Segmented` y `ChoiceInput` una opción puede ir `disabled`.
 * - `Footer` ocupa dos filas entre 900 y 1200 px, y `SearchHeader` parte la línea de resultados sin dejarla coja.
 * - `movieteque.css` suma «Krypton Wide», la letra del logo que se mueve, y `--below-bar`, el alto libre bajo la barra.
 */
export * from './Wordmark';
export { TechText } from './TechText';
export * from './Button';
export * from './ActionList';
export * from './Segmented';
export * from './Meter';
export * from './Avatar';
export * from './Panel';
export * from './ArtFrame';
export * from './AccessCard';
export * from './DataList';
export * from './Chip';
export * from './Navbar';
export * from './Cards';
export * from './Rows';
export * from './RecommendationShelf';
export * from './SectionHeading';
export * from './SystemMessage';
export * from './Field';
export * from './Interaction';
export * from './Chat';
export * from './Dialog';
export * from './Feedback';
export * from './SearchHeader';
export * from './Footer';
export { Dither } from './backgrounds/Dither';
export { GradientAscii } from './backgrounds/GradientAscii';

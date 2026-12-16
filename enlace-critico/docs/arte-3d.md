# Arte 3D para "Enlace crítico"

Guía para sustituir los dibujos SVG provisionales por renders 3D de personajes y escenarios. El juego ya está preparado: basta con dejar las imágenes en la carpeta `arte/` y listarlas en el objeto `ARTE` de `escenarios.js`. Lo que no esté listado sigue usando el dibujo provisional, así que se puede ir sustituyendo poco a poco.

## 1. Herramientas propuestas (gratuitas)

| Herramienta | Para qué | Licencia (comprobar antes de usar) |
|---|---|---|
| MetaHuman (dentro de Unreal Engine 5.6 o posterior) | Personajes fotorrealistas | Incluido en la licencia estándar de Unreal Engine. Desde la versión 5.6 se puede usar fuera de Unreal (Blender, Maya, otros motores). Gratuito por debajo de 1 millón de dólares de ingresos. Fuente: https://www.metahuman.com/license |
| Blender | Iluminación, cámaras y render por lotes; escenarios | Libre (GPL) |
| MakeHuman | Alternativa más sencilla para personajes | Libre (AGPL); comprobar en su web la licencia de los modelos que exporta |

Antes de publicar, conviene confirmar en la página oficial de licencias que el uso en un juego educativo gratuito de la Universidad de Sevilla encaja en sus condiciones.

## 2. Especificaciones comunes

### Personajes

- **Formato:** WebP con transparencia (PNG también vale; habría que cambiar la extensión en el motor).
- **Tamaño:** 1024 × 1536 px (proporción 2:3), personaje de medio cuerpo, de la cintura a la cabeza, con unos 5 % de margen por arriba.
- **Cámara:** a la altura de los ojos, objetivo equivalente a 85 mm, vista de tres cuartos mirando hacia el centro de la pantalla. Todos los personajes con la misma cámara y la misma distancia, para que tengan la misma escala.
- **Luz:** esquema de tres puntos igual para todos (principal cálida a 45°, relleno frío suave, contraluz para separar del fondo). El ambiente de cada escena lo pone el fondo.
- **Fondo:** transparente.

### Expresiones

Para cada personaje, como mínimo `neutral` y `neutral_habla`. El segundo es la misma imagen con la boca entreabierta: el juego alterna las dos mientras el personaje habla. Las demás son opcionales y se pueden añadir con el tiempo, cada una también con su variante `_habla` si se quiere.

| Nombre del archivo | Expresión |
|---|---|
| `neutral.webp` / `neutral_habla.webp` | Tranquila, mirada al frente |
| `contento.webp` | Sonrisa abierta |
| `preocupado.webp` | Cejas juntas, boca tensa |
| `enfado.webp` | Ceño fruncido, mandíbula apretada |
| `sorpresa.webp` | Cejas arriba, ojos abiertos |

### Escenarios

- **Formato:** WebP, 1920 × 1080 px, sin personajes.
- **Zona libre:** el tercio inferior derecho se cubre con personajes y el cuarto inferior con el cuadro de diálogo; no conviene poner ahí nada importante.

## 3. Personajes

Las descripciones son una propuesta a partir del guion; se pueden cambiar.

| Carpeta | Personaje | Papel | Aspecto propuesto |
|---|---|---|---|
| `yo` | Protagonista | Responsable de proyecto | Neutro, de unos 30 años, camisa; conviene que sirva para cualquier jugador o jugadora (o dejarlo sin retrato) |
| `carmen` | Carmen Vidal | Directora de operaciones | Unos 50 años, media melena oscura, gafas, chaqueta morada |
| `javier` | Javier Ortega | Comercial | Unos 45 años, pelo engominado, traje oscuro y corbata roja, sonrisa comercial |
| `lucia` | Lucía Prieto | Ingeniera de radio | Unos 30 años, coleta, sudadera azul, gesto escéptico |
| `sergio` | Sergio Martín | Ingeniero externo (si Lucía se va) | Unos 35 años, rubio, gafas, camisa azul |
| `paco` | Paco Fuentes | Encargado de obra | Unos 55 años, curtido por el sol, bigote canoso, casco amarillo y chaleco naranja reflectante |
| `rosario` | Rosario Gil | Alcaldesa de Valdehondo | Unos 50 años, pelo rizado, chaqueta verde, pendientes |
| `andres` | Andrés Molina | Ingeniero de la Diputación | Unos 50 años, calvo con laterales, gafas, jersey verde azulado |
| `vecina` | Mari Carmen | Vecina | Unos 70 años, pelo canoso rizado, rebeca mostaza |
| `vecino` | Anselmo | Vecino | Unos 75 años, boina, bigote canoso, camisa gris |
| `marta` | Marta Gil | Proveedora (Telemicro) | Unos 40 años, melena rubia, chaqueta granate |
| `diputado` | Ramiro Cano | Diputado de Emergencias | Unos 60 años, canoso y peinado hacia atrás, traje azul marino, corbata azul |
| `bruno` | Bruno Ferrer | Gerente de Alturas Express | Unos 45 años, engominado, barba corta, chaqueta de cuero marrón |
| `tomas` | Tomás Lara | Antecesor | Unos 45 años, pelo despeinado, barba, gafas, jersey gris; aspecto cansado |
| `elena` | Elena Ruiz | Jefa de extinción | Unos 45 años, casco de bomberos rojo, uniforme con bandas reflectantes |

Expresiones prioritarias, además de la neutral:

- `lucia`: `enfado` (acto 1), `contento` (si se queda)
- `javier`: `preocupado` (cuando le enseñas el cuaderno)
- `paco`: `contento` y `enfado`
- `diputado`: `contento` y `enfado`
- `tomas`: `preocupado`
- `elena`: `preocupado`

## 4. Escenarios

| Archivo | Escena | Notas |
|---|---|---|
| `oficina.webp` | Oficina de Enlaza Telecom | Mesa de Tomás con papeles y monitor; ventana a la sierra |
| `sala.webp` | Sala técnica | Pantallas con el perfil de un radioenlace |
| `ayuntamiento.webp` | Ayuntamiento y plaza de Valdehondo | Pueblo de sierra andaluz; se usa también para la plaza |
| `bar.webp` | Bar El Repetidor | Barra, televisión con fútbol, ambiente de pueblo |
| `almacen.webp` | Almacén de Telemicro | Estanterías con antenas parabólicas embaladas |
| `reunion.webp` | Sede de la Diputación y gabinete de crisis | Sala de juntas con pantalla |
| `obra.webp` | Obra en Pico Rayo | Torre de celosía con antenas, grúa, pinos |
| `sierra.webp` | Vista de la sierra | Panorámica con las torres a lo lejos |
| `control.webp` | Centro de control de la red | Videowall con el esquema de la red y alarmas |
| `incendio.webp` | Puesto de mando avanzado | Cielo anaranjado, humo, ladera ardiendo al fondo |
| `mapa.webp` | Mapa | Vista aérea estilizada de la sierra (fondo de la pantalla de lugares) |

## 5. Cómo añadir las imágenes al juego

1. Copia los archivos con estos nombres:
   - `enlace-critico/arte/personajes/<carpeta>/<expresión>.webp`
   - `enlace-critico/arte/escenarios/<escena>.webp`
2. En `escenarios.js`, lista lo que hayas añadido. Por ejemplo:
   ```js
   const ARTE = {
     personajes: { lucia: ["neutral", "neutral_habla", "enfado"], paco: ["neutral", "neutral_habla"] },
     escenarios: ["oficina", "bar"]
   };
   ```
3. Para que un personaje ponga una expresión en una frase concreta, se añade un tercer elemento a la línea de diálogo en el `actoN.js` correspondiente: `["lucia", "Lo siento, no me quedo.", "enfado"]`. Si esa expresión no existe, se usa la neutral.

## 6. Render por lotes en Blender

Con los personajes ya montados en Blender, se puede automatizar la cámara, la luz y el render de todas las expresiones con un script de Python. Como cada rig gestiona las expresiones de forma distinta (formas clave, acciones o biblioteca de poses), el script se adapta al primer personaje real.

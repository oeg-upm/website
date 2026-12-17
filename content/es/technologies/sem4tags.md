---
summary: >-
  Sem4Tags es una herramienta multilingüe capaz de descubrir el significado de una etiqueta en un contexto
  dado y que como resultado ofrece un recurso DBpedia que define el significado de cada etiqueta procesada. La
  versión actual soporta etiquetas en inglés y español.
---

Sem4Tags es una herramienta multilingüe capaz de descubrir el significado de una etiqueta en un contexto dado y que como resultado ofrece un recurso DBpedia que define el significado de cada etiqueta procesada. La versión actual soporta etiquetas en inglés y español.<br>
<br>

Sem4Tags identifica el significado de etiquetas multilingües asociándoles recursos DBpedia. Este proceso tiene en cuenta el contexto de la etiqueta entendido como el conjunto de las etiquetas del usuario que coocurren cuando anotan un recurso. Sem4Tags usa un repositorio de significados multilingüe (MSR por sus siglas en inglés)  creado a partir de información de la Wikipedia, donde cada palabra se relaciona con un conjunto de posibles significados que se han extraído de las páginas de desambiguación de Wikipedia.  Para seleccionar el significado más probable para una etiqueta, Sem4Tags utiliza un modelo de vectores que tiene en cuenta los términos que aparecen en cada una de las páginas Wikipedia que definen un significado.  

Para más información, visita la siguiente [dirección](http://grafias.dia.fi.upm.es/Sem4Tags/).

Existe un servicio web disponible en la siguiente [dirección](http://grafias.dia.fi.upm.es/SemanticTagWebServiceRestFul/resources/tag/disambiguate).

Existe una aplicación on-line disponible en la siguiente [dirección](http://grafias.dia.fi.upm.es/SemanticWebApp/DisambiguationTool.xhtml).

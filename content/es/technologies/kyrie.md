---
summary: >-
  Kyrie es un sistema de reescritura de consultas que usa una ontología para reescribir una consulta Datalog
  en otra consulta Datalog que captura el conocimiento de la ontología. La consulta reescrita obtiene
  extensionalmente de la fuente de datos los resultados (certain answers) que están implicados tanto
  extensionalmente como intensionalmente por la consulta original.
---

Kyrie es un sistema de reescritura de consultas que usa una ontología para reescribir una consulta Datalog en otra consulta Datalog que captura el conocimiento de la ontología. La consulta reescrita obtiene extensionalmente de la fuente de datos los resultados (certain answers) que están implicados tanto extensionalmente como intensionalmente por la consulta original.

En el caso de las consultas no recursivas es posible desplegar la consulta Datalog en una unión de consultas conjuntivas, la cual puede ser posteriormente transformada a SQL u otros lenguajes, con otras herramientas como Morph.

Kyrie se inició como una derivación de [REQUIEM](http://www.cs.ox.ac.uk/isg/tools/Requiem/). Los objetivos para este sistema han sido:

<ul><li>mejorar los tiempos de reescritura</li><li>producir consultas más cortas cuando sea posible, puesto que deberían suponer una carga computacional menor para los sistemas que aceptan las consultas reescritas</li><li>mantener la lógica expresiva ELHIO para la descripción de la ontología</li></ul>

Estos objetivos han sido satisfechos como puede verse en la [evaluación](http://j.mp/benchmarkqueryrewriting). Las principales publicaciones referentes a este trabajo son las siguientes:

<ol><li>Mora, José and Corcho, Óscar. "Engineering optimisations in query rewriting for OBDA" <em>I-SEMANTICS, 2013</em>, 4-6 de septiembre 2013, Graz, Austria.</li><li>Mora, J. &amp; Corcho, O. (2013). Towards a systematic benchmarking of ontology-based query rewriting systems. <em>The 12th International Semantic Web Conference (ISWC2013)</em> (p./pp. 369--384), 21-26 de octubre 2013, Sydney, Australia.</li></ol>

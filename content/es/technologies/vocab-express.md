---
summary: >-
  Hasta ahora, los principios y buenas prácticas de Linked Data están siendo adoptadas por un número creciente
  de proveedores de datos, teniendo como resultado una base de datos global en la Web que contiene cientos de
  conjuntos de datos LOD. En este contexto es importante promover la re-utilización y enlazado de conjuntos de
  datos, y para este fin, es necesario conocer la estructura de los conjuntos de datos. Un primer paso para
  conocer la estructura de un conjunto de datos es explorar el vocabulario utilizado por el conjunto de datos,
  y como el conjunto de datos está utilizando ese vocabulario.
---

Hasta ahora, los principios y buenas prácticas de Linked Data están siendo adoptadas por un número creciente de proveedores de datos, teniendo como resultado una base de datos global en la Web que contiene cientos de conjuntos de datos LOD. En este contexto es importante promover la re-utilización y enlazado de conjuntos de datos, y para este fin, es necesario conocer la estructura de los conjuntos de datos. Un primer paso para conocer la estructura de un conjunto de datos es explorar el vocabulario utilizado por el conjunto de datos, y como el conjunto de datos está utilizando ese vocabulario.

vocab-express es una herramienta simple para explorar el vocabulario utilizado en un conjunto de datos dado. La herramienta provee toda la información relacionada del vocabulario:

1.  la lista de todas las clases
2.  la lista de todas las properties
3.  el número de instancias de cada clase
4.  el número de instancias de cada property
5.  el lenguaje de las etiquetas y comentarios de los elementos del vocabulario.

vocab-express está siendo implementado en [node.js](http://nodejs.org/), que es una plataforma construida sobre V8 (Google's open source JavaScript engine) para construir aplicaciones de red rápidas y escalables. La figura muestra el flujo de información de vocab-express.

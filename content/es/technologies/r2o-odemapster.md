---
summary: >-
  R2O & ODEMapster ya no está siendo utilizado, ni realizamos mantenimiento alguno en el grupo, puesto que ha
  sido reemplazado por el paquete de herramientas morph, que incluye morph-RDB, morph-GFT y morph-streams.
---

**R2O & ODEMapster** ya no está siendo utilizado, ni realizamos mantenimiento alguno en el grupo, puesto que ha sido reemplazado por el paquete de herramientas morph, que incluye [morph-RDB](/es/technologies/morph-rdb/), [morph-GFT](/es/technologies/morph-gft/) y morph-streams.

R2O & ODEMapster es un marco integrado para la expresión formal, la evaluación, verificación y explotación de correspondencias semánticas entre ontologías y bases de datos relacionales. El marco integrado está compuesto por:

R2O, un lenguaje formal declarativo con expresividad suficiente como para representar situaciones de correspondencia complejas debidas al hecho de que se alinean dos modelos desarrollados y mantenidos de forma independiente y entre los que pueden darse disparidades de todo tipo.

<img alt="odeampster" src="/images/stories/logos/odeampster.png">ODEMapster, procesador que se encarga del proceso de upgrade o enriquecimiento semántico del contenido de la base de datos o mediante la extracción bajo demanda del contenido de la base de datos en respuesta a preguntas planteadas en términos de la ontología mediante un proceso de re-escritura de consultas.

<p><img alt="odemapsterprocess" src="/images/stories/odemapsterprocess.png"></p>

<p>Por otro lado, ODEMapster plugin, desarrollado dentro el contexto del proyecto NeOn, proporciona una interfaz gráfica que permite crear, ejecutar o realizar consultas de "mappings" R2O. Este plugin está incuido en el NeOn Toolkit.</p>

<p>Para utilizar ODEMpaster plugin, primero hay que instalar NeOn Toolkit. NeOn Toolkit puede descargarse desde <a target="_blank" href="http://www.neon-toolkit.org/">www.neon-toolkit.org</a>. Una vez descargado, ejecute el fichero y siga las instrucciones.</p>

<p>Después de instalar NeOn Toolkit, el siguiente paso es instalar ODEMapster plugin. Este paso se puede realizar mediante las siguientes acciones:</p>

-   Abrir Neon Toolkit.
-   Desde el menú Help de Neon Toolkit, elegir “Software Updates” --> “Find and Install”.
-   Una ventana Install/Update aparecerá en Neon Toolkit.
    -   Si ha instalado este plugin anteriormente, selecciones: “Search for update”
    -   Si no ha instalado este plugin anteriormente, seleccione: “Search for new features”
    -   Seleccione “Neon Toolkit Update Site” entre los posibles sitios de actualización y pulse finish
    -   Seleccione “ODEMapster” dentro de “Ontology Population” y presione next
    -   Seleccione “Agree” en el acuerdo de licencia.
    -   Pulse “Finish” en la ventana de instalación..

<p>Para una información más completa, consulte el <a href="http://geo.linkeddata.es/c/document_library/get_file?uuid=2a944333-4cd6-4ff1-aaab-68f62fbf0d3c&amp;groupId=10136">manual de ODEMapster</a>.</p>

### ¿Cómo funciona?

<p>Para la ontología hydrOntology y cada una de las bases de datos del IGN se creó un documento R2O que describe los <em>mappings </em>entre cada base de datos y la ontología. A continuación, se ejecutó el procesador ODEMapster para generar las instancias RDF.&nbsp; Las bases de datos del IGN están almacenadas en MySQL y ORACLE e hydrOntology está en OWL.</p>

<p><img alt="igndatasets" src="/images/stories/igndatasets.png"></p>

<h3>Lista de usuarios de ODEMapster</h3>

1.  **FAO** \- [http://fao.org](http://fao.org/)
2.  **Guntars Bumars** - University of Latvia - Institute of Mathematics and Computer Science - [http://www.lumii.lv/Pages/computer.htm](http://www.lumii.lv/Pages/computer.htm)
3.  **Christian M. Fletcher** - Department of Computer Science - Durham University - [http://www.dur.ac.uk/ecs/computing.science/undergraduate09/whatis/](http://www.dur.ac.uk/ecs/computing.science/undergraduate09/whatis/)
4.  **iSOCO** - [www.isoco.com](http://www.isoco.com/)
5.  **GIS4GOV project**
6.  **SemSorGrid4Env** - [http://www.semsorgrid4env.eu/](http://www.semsorgrid4env.eu/)
7.  **GeoLinkedData** - [http://geo.linkeddata.es/](http://geo.linkeddata.es/)
8.  **WEB n+1** - [http://www.webenemasuno.es](http://www.webenemasuno.es)

---
summary: >-
  OGSA-DAI RDF Resource es una extension al sistema de acceso a datos OGSA-DAI. Esta extensión extiende
  OGSA-DAI añadiéndole un nuevo recurso de datos a los ya existentes en el framework (bases de datos
  relacionales, XML y archivos). Este nuevo recurso accede a datos en RDF almacenados en una base de datos RDF
  o accesibles mediante SPARQL endpoints. El acceso se realiza mediante el framework RDF Jena y Jena SDB. En
  la siguiente figura se muestra la extensión dentro del contexto de OGSA-DAI. Esta imagen también muestra
  otra extensión a OGSA-DAI, la cual accede a un sistema RDB2RDF encargado de acceder a bases de datos
  relacionales mediante consultas a una ontología.
---

**OGSA-DAI RDF Resource** es una extension al sistema de acceso a datos [OGSA-DAI](http://www.ogsadai.org.uk/). Esta extensión extiende OGSA-DAI añadiéndole un nuevo recurso de datos a los ya existentes en el framework (bases de datos relacionales, XML y archivos). Este nuevo recurso accede a datos en RDF almacenados en una base de datos RDF o accesibles mediante SPARQL endpoints. El acceso se realiza mediante el framework RDF [Jena](http://jena.sourceforge.net/) y [Jena SDB](http://openjena.org/SDB/). En la siguiente figura se muestra la extensión dentro del contexto de OGSA-DAI. Esta imagen también muestra otra extensión a OGSA-DAI, la cual accede a un sistema RDB2RDF encargado de acceder a bases de datos relacionales mediante consultas a una ontología.

El nuevo recurso RDF es el encargado de configurar el acceso a los repositorios RDF. El acceso real lo realizan actividades complementarias a él. Estas actividades acceden al recurso, el cual configura los reursos de datos. Las actividades consultan posteriormente los recursos de datos y procesan los resultados de las consultas. Estos resultados son convertidos al formato interno de OGSA-DAI. Este formato son tuplas de la forma (calor1, valor2, …) y mediante este formato es posible integrar los resultados de otras consultas a otros recursos de datos de OGSA-DAI. La arquitectura del sistema se muestra en la siguiente figura. El código del recurso puede descargarse del SVN de [OGSA-DAI](http://sourceforge.net/apps/trac/ogsa-dai/).

<p><img alt="RDFResource2" src="/images/stories/tecnologias/RDFResource2.png"></p>

Este recurso se utilice actualmente en el proyecto [ADMIRE](/es/projects/admire/) y también es utilizado por el [Sciences and Technologies Facilities Council](http://www.scitech.ac.uk/)  en el Reino Unido.

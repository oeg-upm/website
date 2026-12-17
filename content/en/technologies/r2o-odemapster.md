---
summary: >-
  R2O & ODEMapster is no longer been used or maintained by our group. It has been replaced by the morph suite
  of tools, which includes morph-RDB, morph-GFT and morph-streams.
---

<strong><strong>R2O &amp; ODEMapster</strong></strong> is no longer been used or maintained by our group. It has been replaced by the morph suite of tools, which includes [morph-RDB](/en/technologies/morph-rdb/), [morph-GFT](/en/technologies/morph-gft/) and morph-streams.

**R2O & ODEMapster** is an integrated framework for the formal specification, evaluation, verification and exploitation of the semantic mappings between ontologies and relational databases. This integrated framework consists of:

R2O,  a declarative, XML-based language that allows the description of arbitrarily complex mapping expressions between ontology elements (concepts, attributes and relations) and relational elements (relations and attributes).

<img alt="odeampster" src="/images/stories/logos/odeampster.png">ODEMapster processor, which generates Semantic Web instances from relational instances based on the mapping description expressed in an R2O document. ODEMapster offers two modes of execution: Query driven upgrade (on-the-fly query translation) and massive upgrade batch process that generates all possible Semantic Web individuals from the data repository.

<p><img alt="odemapsterprocess" src="/images/stories/odemapsterprocess.png"></p>

Recently in the context of the NeOn project, we have developed the ODEMapster plugin that is included in the NeOn Toolkit. This plugin offers to the user a GUI to create, execute, or query the R2O mappings.

To use ODEMapster plugin, first NeOn Toolkit has to be installed. NeOn Toolkit can be installed from [www.neon-toolkit.org](http://www.neon-toolkit.org/). Once downloaded, just execute the file and follow the instructions.

After Neon Toolkit has been installed, the next step is to install ODEMapster plugin. This can be done by the following actions:

-   Open Neon Toolkit.
-   From the Help menu of Neon Toolkit, choose “Software Updates” ? “Find and Install”.
-   An Install/Update window will appear inside Neon Toolkit.
    -   if you have installed this plugin before, choose: “Search for update”
    -   if you haven't installed this plugin before, choose: “Search for new features”
    -   Select “Neon Toolkit Update Site” from the available update sites and click finish
    -   Select “ODEMapster” under “Ontology Population” and then click next
    -   Select “Agree” to the license agreement.
    -   Click “Finish” on the installation window.

For more complete information, see the [manual de ODEMapster](http://geo.linkeddata.es/c/document_library/get_file?uuid=2a944333-4cd6-4ff1-aaab-68f62fbf0d3c&groupId=10136).

### How it works?

For the hydrOntology and every database we have created an R2O document (that describes the correspondences between a database and the ontology). Then, we ran the ODEMapster processor to generate the RDF instances. IGN databases are stored in a MySQL and ORACLE, and the ontology is expressed in OWL.

<p><img alt="igndatasets" src="/images/stories/igndatasets.png"></p>

<h3>Successful stories of ODEMapster</h3>

1.  **FAO** - [http://fao.org](http://fao.org)
2.  **Guntars Bumars** - University of Latvia - Institute of Mathematics and Computer Science - [http://www.lumii.lv/Pages/computer.htm](http://www.lumii.lv/Pages/computer.htm)
3.  **Christian M. Fletcher** - Department of Computer Science - Durham University - [http://www.dur.ac.uk/ecs/computing.science/undergraduate09/whatis/](http://www.dur.ac.uk/ecs/computing.science/undergraduate09/whatis/)
4.  **iSOCO** - [http://www.isoco.com](http://www.isoco.com)
5.  **GIS4GOV project**
6.  **SemsorGrid** - [http://www.semsorgrid4env.eu/](http://www.semsorgrid4env.eu/)
7.  **GeoLinkedData** - [http://geo.linkeddata.es/](http://geo.linkeddata.es/)
8.  **WEB n+1** - [http://www.webenemasuno.es](http://www.webenemasuno.es)

---
summary: >-
  MARiMbA is a command-line tool, designed with librarians in mind, to transform MARC (MAchine-Readable
  Cataloging) records to RDF, following Linked Data best practices \[1\]\[2\]\[3\].
---

**MARiMbA** is a command-line tool, designed with librarians in mind, to transform [MARC](http://www.loc.gov/marc/) (MAchine-Readable Cataloging) records to RDF, following Linked Data best practices \[[1](http://www.w3.org/DesignIssues/LinkedData.html)\]\[[2](http://linkeddatabook.com/editions/1.0/)\]\[[3](http://patterns.dataincubator.org/book/)\].

The tool supports the whole mapping and transformation process from MARC metadata to RDFS/OWL vocabularies. It is a tool aimed at facilitating the Linked Data generation process and at allowing librarians to carry out the RDF generation without any technical support. In order to achieve this, MARiMbA has the following features:

-   The tool works with MARC authority and bibliographic formats.
-   All work is done using spreadsheets. There is no need to learn any additional mapping or transformation language (e.g. XSLT).
-   The tool analyses MARC input records in order to generate easy-to-use mapping templates. These templates are focused on facilitating the decision-making task, errors discovery and the evaluation of the whole transformation process.
-   It allows the user to use any vocabulary formalized as RDFS/OWL.
-   It includes a minimal configuration file that allows the user to adjust some features of the process . However, the tool is preconfigured to be used out of the box, following the [FRBR](http://www.ifla.org/publications/functional-requirements-for-bibliographic-records) model (Functional Requirements for Bibliographic Records).
-   It includes a lightweight SPARQL server ([Fuseki](http://openjena.org/wiki/Fuseki)) that allows the user to perform queries against the generated data with no extra configuration or data loading.

MARiMbA has been successfully used to transform around 7 million MARC 21 records from the [Spanish National Library](http://datos.bne.es/), which produced around 60 million RDF triples. The resulting data are available via SPARQL at [http://datos.bne.es/sparql](http://datos.bne.es/sparql). Additionally, an RDF resource example can be found at [http://datos.bne.es/resource/XX1718747](http://datos.bne.es/resource/XX1718747).

<h2>How to use it?</h2>

You need:

-   MARC records (authority and/or bibliographic) in ISO 2709 format
-   Java 1.5 or newer on the path (check with java -version if you're not sure)
-   Spreadsheet editor ([OpenOffice](http://www.openoffice.org/), [LibreOffice](http://www.libreoffice.org/), Ms Excel, etc.)

Steps:

1.  Save/move MARC files to the **data** folder. The files containing bibliographic records go to the **data/bibliographic** folder, authority ones go to **data/authority**. The tool transforms as many files as you like.
2.  Execute the following command to generate mapping template spreadsheets: "*marimba --generatemappings -a -b*"  This action generates 3 different spreadsheets: classificationMapping y annotationMapping and relationsMapping. Additionally, it creates an extra spreadsheet, called alias, that can be used to define short names for RDF classes and properties URIs. Spreadsheets are found by default in the **mappings** folder.
3.  Using the aforementioned spreadsheets, establish mappings between MARC metadata and RDF classes and properties. Each spreadsheet has a clearly defined function:
    -   *classificationMapping*: it is used to assign an specific RDF class or type to the MARC records that presents a certain combination of fields/subfields.
    -   *annotationMapping*: it maps MARC subfields to RDF properties.
    -   *relationsMapping*: it aims at establishing a relationship (using and RDFS property or an OWL object property) between to resources that present a certain subfield variation.
4.  Save/move vocabulary files to **models** folder. To do that, you just need to download the RDF files of the vocabularies you have used or export them if you were using an ontology editor (e.g. [NeOnToolkit](http://neon-toolkit.org/wiki/Main_Page) or [Protégé](http://protege.stanford.edu/)).
5.  Run the following command to generate RDF: "*marimba --generaterdf -a -b --writeresultado.rdf"*
6.  You can inspect the results using SPARQL and the lightweight FUSEKI server that MARiMbA incorporates by running: "*run-marimba-server"*

Go to [http://localhost:3030/](http://localhost:3030/) and start running your SPARQL queries to see the transformed data.

<h2>Interested?</h2>

The tool will be available early 2012. However, if you would like to have more information or would like to try it, contact: [dvila@fi.upm.es](mailto:dvila@fi.upm.es) or [boris.villazon@terrazas.name](mailto:boris.villazon@terrazas.name)

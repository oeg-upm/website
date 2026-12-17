---
summary: >-
  morph-RDB \[1,3\] (formerly called ODEMapster) is an RDB2RDF engine developed by the Ontology Engineering
  Group, which follows the R2RML specification (http://www.w3.org/TR/r2rml/). morph-RDB supports two
  operational modes: Data upgrade, which consists in generating RDF data from a relational database according
  to the R2RML mapping descriptions. Query translation, which allows evaluating SPARQL queries over a virtual
  RDF dataset, by rewriting those queries into SQL according to the R2RML mapping descriptions.
---

**morph-RDB** \[1,3\] (formerly called ODEMapster) is an RDB2RDF engine developed by the [Ontology Engineering Group](/es/), which follows the R2RML specification ([http://www.w3.org/TR/r2rml/](http://www.w3.org/TR/r2rml/)). morph-RDB supports two operational modes:

<ul><li>Data upgrade, which consists in generating RDF data from a relational database according to the R2RML mapping descriptions.</li><li>Query translation, which allows evaluating SPARQL queries over a virtual RDF dataset, by rewriting those queries into SQL according to the R2RML mapping descriptions.</li></ul>

morph-RDB outperforms similar state-of-the-art tools (D2R) and query translation algorithms (e.g., the one proposed by Chebotko and colleagues in 2009) by employing various types of optimisations during the query rewriting process, so as to generate more efficient SQL queries. Some of these optimisations are self-join elimination, subquery elimination, and left-outer join elimination. morph-RDB has been tested with the BSBM synthetic benchmark and has been successfully deployed in various Spanish/EU projects (Integrate, Répener, and BizkaiSense) .

At the moment, morph-RDB works with relational database management systems like MySQL, PostgreSQL and MonetDB. In addition, morph-RDB has also been extended to support Google Fusion Tables in a project called [morph-GFT](/es/technologies/morph-gft/) \[2\] \[6\], and has been integrated with our Linked Data Platform implementation (LDP) \[4\] \[5\].

The morph-RDB project repository can be found at [https://github.com/oeg-upm/morph-rdb](https://github.com/oeg-upm/morph-rdb) and the instructions of how to use it can be found at [https://github.com/oeg-upm/morph-rdb/wiki](https://github.com/oeg-upm/morph-rdb/wiki).

\[1\] Freddy Priyatna, Oscar Corcho, Juan Sequeda. Formalisation and Experiences of R2RML-based SPARQL to SQL query translation using Morph. World Wide Web Conference (WWW 2014). [link](http://wwwconference.org/proceedings/www2014/proceedings/p479.pdf)

\[2\] Freddy Priyatna, Carlos Buil Aranda, Oscar Corcho. Applying SPARQL-DQP for Federated SPARQL Querying over Google Fusion Tables. Extended Semantic Web Conference (ESWC 2013) demo track. [link](http://link.springer.com/content/pdf/10.1007/978-3-642-41242-4_22.pdf)

\[3\] Freddy Priyatna, Raul Alonso-Calvo, Sergio Paraiso, Gueton Padron-Sanchez and Oscar Corcho. R2RML-based access and querying to relational clinical data with morph-RDB. Semantic Web Applications and Tools for Life Sciences (SWAT 2015). (To appear)

\[4\] Mihindukulasooriya, N., García-Castro, R., Esteban-Gutiérrez, M.: Linked Data Platform as a novel approach for Enterprise Application Integration. (Oct 2013)

\[5\] Mihindukulasooriya, N., Priyatna F., Corcho, O., García-Castro, R. and Esteban-Gutiérrez, M. morph-LDP: An R2RML-based Linked Data Platform implementation. The 11th Extended Semantic Web Conference 2014 Demo Session, Crete, Greece.

\[6\] [https://github.com/oeg-upm/morph-gft](https://github.com/oeg-upm/morph-gft)

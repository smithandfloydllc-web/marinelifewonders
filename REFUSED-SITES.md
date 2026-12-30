# Sites that refused us

The research rule: the first refusal, block or dropped connection from a site ends all requests to that site, with any tool, for the rest of the batch. A bot check, a 403 and a 429 are all refusals.

**Read this list before every request. Add a site the moment it refuses, before doing anything else.** `scripts/request.mjs` does both, and is the only way to make a request. A site refused in an earlier batch stays on the list. Take one off only when the owner says so.

Match the whole site, not one page: `nature.scot` covers every address that ends in it.

**noaa.gov is refused as a whole.** Reuse NOAA facts that are already on the site. If a page needs a new one, put the page address and the question in a list in the report, and the owner will read it in a browser.

## Refused in batches 1 to 3

- 10tv.com
- academic.oup.com
- agriculture.gov.au
- aims.gov.au
- amnh.org
- apps.dtic.mil
- bbc.com
- blueorigin.com
- casrai.org
- cites.org
- core.ac.uk
- csiro.au
- dcceew.gov.au
- deeperblue.com
- environment.vic.gov.au
- eol.org
- esri.com
- etymonline.com
- eurekalert.org
- floridastateparks.org
- gbif.org
- gbrmpa.gov.au
- howstuffworks.com
- iucnredlist.org
- journals.uchicago.edu
- livescience.com
- marineandcoasts.vic.gov.au
- marinemammalhabitat.org
- marinemammalscience.org (the owner read its species list for us; link to it, do not request it)
- mdpi.com
- medium.com
- merriam-webster.com
- museumsvictoria.com.au
- nature.scot
- ocean.si.edu
- opg.optica.org
- peerj.com
- perseus.tufts.edu
- phys.org
- pir.sa.gov.au
- pmc.ncbi.nlm.nih.gov (use Europe PMC for the same paper)
- rae.es
- research.noaa.gov
- savethemanatee.org
- sciencedirect.com
- sciencenet.cn
- sealifebase.ca
- sealrescueireland.org
- seawatchfoundation.org.uk
- teara.govt.nz
- thecanadianencyclopedia.ca
- usni.org
- wildlife.vic.gov.au
- wwhandbook.iwc.int

## Refused in batch 4

- widecast.org (406, batch 4)
- gadnr.org (403, batch 4)
- gadnrle.org (403, batch 4)
- masgc.org (403, batch 4)
- researchonline.jcu.edu.au (401, batch 4)
- tourismpanama.com (403, batch 4)
- doaj.org (403, batch 4)
- rm.coe.int (403, batch 4)
- oliveridleyproject.org (403, batch 4)
- bio-conferences.org (403, batch 4)
- environment.qld.gov.au (403, batch 4)
- nt.gov.au (403, batch 4)
- datadryad.org (bot check (awswafintegration), batch 4)
- environment.desi.qld.gov.au (403, batch 4)
- library.sprep.org (403, batch 4)
- usgs.gov (403, batch 4)

## Refused in batch 5

- wikimedia.org (answered the image search with something other than data, probably a rate limit, batch 5)
- repository.si.edu (403, batch 5)
- bioone.org (bot check (incapsula incident), batch 5)
- ejournals.epublishing.ekt.gr (403, 29 December 2026)
- mcsuk.org (403, 29 December 2026)
- wildlifetrusts.org (403, 29 December 2026)
- uk.whales.org (403, 29 December 2026)
- redmap.org.au (503, 29 December 2026)
- ices-library.figshare.com (202 with an empty page, taken as a bot check, 29 December 2026)
- utas.edu.au (403, 29 December 2026)
- sas.org.uk (403, 29 December 2026)
- noaa.gov (403, 29 December 2026)
- keepbritaintidy.org (403, 29 December 2026)
- nurdlehunt.org.uk (403, 29 December 2026)
- gov.ie (403, 29 December 2026)
- marine-conservation.org (403, 29 December 2026)
- abs.gov.au (503, 29 December 2026)
- fairseas.ie (403, 29 December 2026)
- fish.gov.au (429, 29 December 2026)
- data.gov.au (503, 29 December 2026)
- eunis.eea.europa.eu (503, 29 December 2026)
- dpi.nsw.gov.au (403, 29 December 2026)
- dpi.qld.gov.au (403, 29 December 2026)
- daf.qld.gov.au (403, 29 December 2026)
- library.dpird.wa.gov.au (403, 29 December 2026)
- gov.scot (202 with an empty page, taken as a bot check, 29 December 2026)
- warrnambool.vic.gov.au (403, 29 December 2026)
- seadarwin.rezdy.com (403, 29 December 2026)
- press.princeton.edu (403, 29 December 2026)
- cc.careersportal.ie (403, 29 December 2026)
- usajobshelp.opm.gov (403, 29 December 2026)
- research.bangor.ac.uk (403, 29 December 2026)
- researchportal.helsinki.fi (403, 29 December 2026)
- cambridge.org (403, 29 December 2026)
- elt.oup.com (202 with an empty page, 29 December 2026)
- americorps.gov (403, 29 December 2026)
- idfg.idaho.gov (403, 29 December 2026)
- cwf-fcf.org (403, 29 December 2026)
- jcu.edu.au (403, 29 December 2026)
- amsa.asn.au (403, 29 December 2026)
- harpercollins.com (403, 29 December 2026)
- simonandschuster.com (403, 29 December 2026)
- open.ac.uk (403, 29 December 2026)
- us.macmillan.com (403, 29 December 2026)
- nsf.gov (202 with an empty page, 29 December 2026)
- jobsandskills.wa.gov.au (403, 29 December 2026)
- nunatukavut.ca (403, 29 December 2026)
- loc.gov (dropped connection, UND_ERR_SOCKET, 29 December 2026)
- bls.gov (403, 29 December 2026)
- training.gov.au (503, 29 December 2026)
- libcat.library.tamu.edu (403, 29 December 2026)
- openlibrary.org (bot check: verify you are human, 29 December 2026)
- qcaa.qld.edu.au (403, 29 December 2026)
- oup.com.au (403, 29 December 2026)
- tuklas.up.edu.ph (403, 29 December 2026)
- cormorant.comp.uvic.ca (dropped connection, UND_ERR_CONNECT_TIMEOUT, 29 December 2026)
- parks.qld.gov.au (403, 29 December 2026)
- ubc.ca (bot check (browser verification), 29 December 2026)
- citizensinformation.ie (403, 29 December 2026)
- nla.gov.au (bot check (Anubis), 29 December 2026)
- bloomsbury.com (blocks our search tool, 29 December 2026)
- ecfr.gov (sent us to a bot check page, 29 December 2026)
- federalregister.gov (bot check page, 29 December 2026)
- britannica.com (403, 29 December 2026)
- royallifesaving.com.au (403, 29 December 2026)
- dosits.org (403, 29 December 2026)
- collinsdictionary.com (403, 29 December 2026)
- journals.biologists.com (403, 29 December 2026)
- medical-dictionary.thefreedictionary.com (403, 29 December 2026)

const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&apos;");
export async function depositToCrossref(submission){
 const required=['CROSSREF_USERNAME','CROSSREF_PASSWORD','CROSSREF_DOI_PREFIX','JOURNAL_ISSN','JOURNAL_PUBLIC_URL'];
 const missing=required.filter(k=>!process.env[k]);
 if(missing.length)throw new Error(`Crossref configuration missing: ${missing.join(', ')}`);
 if(!submission.issue)throw new Error('Assign the article to a published issue before DOI registration');
 const issue=submission.issue;
 const doi=`${process.env.CROSSREF_DOI_PREFIX}/${issue.year}.${issue.volume}.${issue.issue}.${submission.manuscriptId.toLowerCase()}`;
 const resource=`${process.env.JOURNAL_PUBLIC_URL.replace(/\/$/,'')}/article/${submission._id}`;
 const date=submission.publishedAt||new Date();
 const authors=(submission.authors||[]).map((a,i)=>`<person_name sequence="${i===0?'first':'additional'}" contributor_role="author"><given_name>${esc((a.name||'').split(' ').slice(0,-1).join(' ')||a.name)}</given_name><surname>${esc((a.name||'').split(' ').slice(-1)[0])}</surname></person_name>`).join('');
 const xml=`<?xml version="1.0" encoding="UTF-8"?>
<doi_batch xmlns="http://www.crossref.org/schema/5.3.1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" version="5.3.1" xsi:schemaLocation="http://www.crossref.org/schema/5.3.1 https://www.crossref.org/schemas/crossref5.3.1.xsd">
<head><doi_batch_id>${esc(submission.manuscriptId)}-${Date.now()}</doi_batch_id><timestamp>${Date.now()}</timestamp><depositor><name>${esc(process.env.CROSSREF_DEPOSITOR_NAME||"M.C.E. Society's Abeda Inamdar Senior College")}</name><email_address>${esc(process.env.CROSSREF_DEPOSITOR_EMAIL||process.env.CROSSREF_USERNAME)}</email_address></depositor><registrant>${esc(process.env.CROSSREF_PUBLISHER||"M.C.E. Society's Abeda Inamdar Senior College")}</registrant></head>
<body><journal><journal_metadata><full_title>COSMOS – Bi-Annual Refereed Journal</full_title><issn media_type="electronic">${esc(process.env.JOURNAL_ISSN)}</issn><publisher>${esc(process.env.CROSSREF_PUBLISHER||"M.C.E. Society's Abeda Inamdar Senior College")}</publisher></journal_metadata><journal_issue><publication_date media_type="online"><year>${date.getFullYear()}</year></publication_date><journal_volume><volume>${issue.volume}</volume></journal_volume><issue>${issue.issue}</issue></journal_issue><journal_article publication_type="full_text"><titles><title>${esc(submission.title)}</title></titles><contributors>${authors}</contributors><publication_date media_type="online"><year>${date.getFullYear()}</year><month>${String(date.getMonth()+1).padStart(2,'0')}</month><day>${String(date.getDate()).padStart(2,'0')}</day></publication_date><doi_data><doi>${esc(doi)}</doi><resource>${esc(resource)}</resource></doi_data></journal_article></journal></body></doi_batch>`;
 const form=new FormData();form.append('operation','doMDUpload');form.append('login_id',process.env.CROSSREF_USERNAME);form.append('login_passwd',process.env.CROSSREF_PASSWORD);form.append('fname',new Blob([xml],{type:'application/xml'}),'cosmos-crossref.xml');
 const response=await fetch(process.env.CROSSREF_DEPOSIT_URL||'https://doi.crossref.org/servlet/deposit',{method:'POST',body:form});
 const body=await response.text();
 if(!response.ok||/error|failed|failure/i.test(body)||!/successfully received|queued for processing|submission.*queued/i.test(body))throw new Error(`Crossref deposit response: ${body.slice(0,700)}`);
 return {doi,resource,response:body.slice(0,2000)};
}

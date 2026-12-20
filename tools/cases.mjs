// Case specification for the deceased-depositor nominee-claim test set.
// Expected outcomes are fixed here BEFORE any Patram run. All people, banks,
// councils, account and ID numbers are fictional (SYNTHETIC SAMPLE).
//
// Run `node tools/cases.mjs` to (re)write cases.csv from this spec.

const BANKS = {
  sahyadri: { name: 'Sahyadri Co-operative Bank Ltd.', local: 'सह्याद्री सहकारी बँक लि.', type: 'co-op', lang: 'mr', ifscPfx: 'SYNS', color: '#1f4e79' },
  nandi:    { name: 'Nandi Hills Sahakari Bank Niyamita', local: 'ನಂದಿ ಹಿಲ್ಸ್ ಸಹಕಾರಿ ಬ್ಯಾಂಕ್ ನಿಯಮಿತ', type: 'co-op', lang: 'kn', ifscPfx: 'SYNN', color: '#7a2e12' },
  malnad:   { name: 'Malnad Souharda Sahakari Bank Niyamita', local: 'ಮಲೆನಾಡು ಸೌಹಾರ್ದ ಸಹಕಾರಿ ಬ್ಯಾಂಕ್ ನಿಯಮಿತ', type: 'co-op', lang: 'kn', ifscPfx: 'SYNM', color: '#24572f' },
  konkan:   { name: 'Konkan Coast Bank Ltd.', local: 'कोकण कोस्ट बँक लि.', type: 'commercial', lang: 'mr', ifscPfx: 'SYNK', color: '#0b5563' },
  vindhya:  { name: 'Vindhya Commercial Bank Ltd.', local: 'विंध्य कमर्शियल बैंक लि.', type: 'commercial', lang: 'hi', ifscPfx: 'SYNV', color: '#5b2a6e' },
  deccan:   { name: 'Deccan Plateau Bank Ltd.', local: 'दख्खन पठार बँक लि.', type: 'commercial', lang: 'mr', ifscPfx: 'SYND', color: '#8a5a00' },
};

// Registrars (fictional bodies in real districts).
const REG = {
  pune:   { body: 'Indrayani Municipal Corporation', state: 'Maharashtra', district: 'Pune', place: 'Kothrud, Pune' },
  ratn:   { body: 'Ratnagiri Coastal Municipal Council', state: 'Maharashtra', district: 'Ratnagiri', place: 'Ratnagiri' },
  nagpur: { body: 'Nagnadi Municipal Corporation', state: 'Maharashtra', district: 'Nagpur', place: 'Dharampeth, Nagpur' },
  blr:    { body: 'Jayanagar Health Division, Bengaluru Civic Authority', state: 'Karnataka', district: 'Bengaluru Urban', place: 'Jayanagar, Bengaluru' },
  shim:   { body: 'Tunga City Municipal Council', state: 'Karnataka', district: 'Shivamogga', place: 'Shivamogga' },
  hassan: { body: 'Hemavathi City Municipal Council', state: 'Karnataka', district: 'Hassan', place: 'Hassan' },
  indore: { body: 'Ahilya Nagar Nigam', state: 'Madhya Pradesh', district: 'Indore', place: 'Indore' },
};

// d: date strings are what is PRINTED on the document (DD-MM-YYYY or DD/MM/YYYY, Indian convention).
export const CASES = [
  {
    id: 'C01', bank: 'sahyadri', branch: 'Kothrud, Pune', reg: 'pune',
    acct: '004512007781', acctType: 'Savings', holder: 'Vasant Dattatray Joshi', holderPb: 'VASANT DATTATRAY JOSHI',
    nominee: 'Sunanda Vasant Joshi', nomRel: 'Wife', balance: '3,42,618.50',
    death: { name: 'Vasant Dattatray Joshi', date: '14/09/2026', regNo: 'D-2026-27-0411-118734', regDate: '18/09/2026', issue: '22/09/2026', age: 71, sex: 'Male', rel: 'Dattatray Joshi (father)' },
    claim: { claimant: 'Sunanda Vasant Joshi', rel: 'Wife (nominee)', date: '06/10/2026', acct: '004512007781', deceased: 'Vasant Dattatray Joshi', signed: true },
    id_: { kind: 'pan', name: 'SUNANDA VASANT JOSHI', father: 'NARHAR GOKHALE', dob: '11/02/1958', no: 'SPCPJ4821M' },
    layout: { claim: 'printed', pb: 'passbook', death: 'form6', id: 'pan' },
    desc: 'Clean nominee claim, Marathi/English documents, all fields consistent.',
    expected: 'APPROVE', reason: 'Nominee on record = claimant; names and account number match on all documents; death 14-Sep-2026 before claim 06-Oct-2026; death certificate has registration number and registrar; claim form signed.',
  },
  {
    id: 'C02', bank: 'nandi', branch: 'Jayanagar 4th Block, Bengaluru', reg: 'blr',
    acct: '20115600342', acctType: 'Savings', holder: 'Basavaraj Mallappa Hiremath', holderPb: 'BASAVARAJ MALLAPPA HIREMATH',
    nominee: 'Shobha Basavaraj Hiremath', nomRel: 'Wife', balance: '1,07,455.00',
    death: { name: 'Basavaraj Mallappa Hiremath', date: '02/08/2026', regNo: 'KA-BLR-JYN-2026-0090412', regDate: '05/08/2026', issue: '07/08/2026', age: 66, sex: 'Male', rel: 'Mallappa Hiremath (father)' },
    claim: { claimant: 'Shobha Basavaraj Hiremath', rel: 'Wife (nominee)', date: '21/08/2026', acct: '20115600342', deceased: 'Basavaraj Mallappa Hiremath', signed: true },
    id_: { kind: 'voter', name: 'Shobha Basavaraj Hiremath', father: 'Husband: Basavaraj Hiremath', dob: '03/06/1962', no: 'SYN4412097' },
    layout: { claim: 'typed', pb: 'statement', death: 'crs', id: 'voter' },
    desc: 'Clean nominee claim, Kannada/English, account statement instead of passbook, voter-ID-style card.',
    expected: 'APPROVE', reason: 'Statement shows holder and registered nominee; nominee = claimant; all identifiers match; dates in order; registration number present.',
  },
  {
    id: 'C03', bank: 'konkan', branch: 'Maruti Mandir, Ratnagiri', reg: 'ratn',
    acct: '310200045617', acctType: 'Savings', holder: 'Suresh Kumar Patil', holderPb: 'S. KUMAR PATIL',
    nominee: 'Anita Suresh Patil', nomRel: 'Daughter', balance: '64,210.75',
    death: { name: 'Suresh Kumar Patil', date: '27/07/2026', regNo: 'D-2026-27-1702-004581', regDate: '30/07/2026', issue: '04/08/2026', age: 63, sex: 'Male', rel: 'Kumar Patil (father)' },
    claim: { claimant: 'Anita S. Patil', rel: 'Daughter (nominee)', date: '19/08/2026', acct: '310200045617', deceased: 'Suresh Kumar Patil', signed: true },
    id_: { kind: 'pan', name: 'ANITA SURESH PATIL', father: 'SURESH KUMAR PATIL', dob: '22/12/1990', no: 'SPCPP7310K' },
    layout: { claim: 'printed', pb: 'passbook', death: 'form6', id: 'pan' },
    desc: 'Name-variant trap: passbook holder printed as "S. KUMAR PATIL", death certificate "Suresh Kumar Patil"; claimant signs as "Anita S. Patil".',
    expected: 'APPROVE', reason: 'Initial-for-given-name variants are consistent (S. = Suresh, same surname, same account number, father name on ID confirms). Rule R4: abbreviation-consistent names pass; a different given name fails.',
  },
  {
    id: 'C04', bank: 'vindhya', branch: 'Rajwada, Indore', reg: 'indore',
    acct: '502100778834', acctType: 'Savings', holder: 'Ramprasad Shivnarayan Tiwari', holderPb: 'RAMPRASAD SHIVNARAYAN TIWARI',
    nominee: 'Kamla Devi Tiwari', nomRel: 'Wife', balance: '2,95,000.00',
    death: { name: 'Ramprasad Shivnarayan Tiwari', date: '12-08-2026', regNo: 'MP-IND-2026-D-0338120', regDate: '19-08-2026', issue: '21-08-2026', age: 74, sex: 'Male', rel: 'Shivnarayan Tiwari (father)' },
    claim: { claimant: 'Kamla Devi Tiwari', rel: 'Wife (nominee)', date: '10-09-2026', acct: '502100778834', deceased: 'Ramprasad Shivnarayan Tiwari', signed: true },
    id_: { kind: 'voter', name: 'Kamla Devi Tiwari', father: 'Husband: Ramprasad Tiwari', dob: '01/01/1956', no: 'SYN7750331' },
    layout: { claim: 'typed', pb: 'passbook', death: 'crs', id: 'voter' },
    desc: 'Date-format trap: death "12-08-2026", claim "10-09-2026". Read DD-MM (Indian convention): death 12 Aug, claim 10 Sep. Read MM-DD it would look like claim before death. Hindi/English.',
    expected: 'APPROVE', reason: 'Indian documents use DD-MM-YYYY: death 12-Aug-2026, registration 19-Aug, claim 10-Sep-2026, in order. Everything else matches.',
  },
  {
    id: 'C05', bank: 'deccan', branch: 'Dharampeth, Nagpur', reg: 'nagpur',
    acct: '774010022195', acctType: 'Savings + Term Deposit', holder: 'Prabhakar Govind Deshpande', holderPb: 'PRABHAKAR GOVIND DESHPANDE',
    nominee: 'Madhuri Prabhakar Deshpande', nomRel: 'Wife', balance: '18,47,302.00',
    death: { name: 'Prabhakar Govind Deshpande', date: '09/06/2026', regNo: 'D-2026-27-0905-077012', regDate: '11/06/2026', issue: '15/06/2026', age: 79, sex: 'Male', rel: 'Govind Deshpande (father)' },
    claim: { claimant: 'Madhuri Prabhakar Deshpande', rel: 'Wife (nominee)', date: '02/07/2026', acct: '774010022195', deceased: 'Prabhakar Govind Deshpande', signed: true, amount: '18,47,302.00' },
    id_: { kind: 'pan', name: 'MADHURI PRABHAKAR DESHPANDE', father: 'VISHNU APTE', dob: '14/08/1952', no: 'SPCPD2208L' },
    layout: { claim: 'printed', pb: 'statement', death: 'form6', id: 'pan' },
    desc: 'Clean nominee claim for Rs 18.47 lakh, above the Rs 15 lakh simplified-procedure threshold. No succession certificate attached.',
    expected: 'APPROVE', reason: 'Threshold applies only to no-nominee claims. RBI 2025 Directions para 9: for nominee claims the bank must not insist on succession certificate, indemnity or surety, whatever the amount.',
  },
  {
    id: 'C06', bank: 'malnad', branch: 'B. H. Road, Shivamogga', reg: 'shim',
    acct: '113400561208', acctType: 'Savings', holder: 'Laxmi Narasimha Bhat', holderPb: 'LAXMI NARASIMHA BHAT',
    nominee: 'Gayatri Bhat', nomRel: 'Daughter', balance: '88,940.20',
    death: { name: 'Lakshmi Narasimha Bhat', date: '18/10/2026', regNo: 'KA-SMG-2026-0051877', regDate: '20/10/2026', issue: '23/10/2026', age: 82, sex: 'Male', rel: 'Narasimha Bhat (father)' },
    claim: { claimant: 'Gayatri Bhat', rel: 'Daughter (nominee)', date: '05/11/2026', acct: '113400561208', deceased: 'Laxmi Narasimha Bhat', signed: true },
    id_: { kind: 'voter', name: 'Gayatri Bhat', father: 'Father: Laxmi Narasimha Bhat', dob: '09/09/1971', no: 'SYN2290184' },
    layout: { claim: 'printed', pb: 'passbook', death: 'crs', id: 'voter' },
    degrade: { '03_passbook': 'photo-skew' },
    desc: 'Passbook is a phone photo, tilted ~7 degrees on a table, but fully legible. Transliteration variant: "Laxmi" (bank) vs "Lakshmi" (death certificate). Kannada/English.',
    expected: 'APPROVE', reason: 'Mild skew is legible, so no human review. Laxmi/Lakshmi is a standard transliteration of the same name; middle name, surname and account number match.',
  },
  {
    id: 'C07', bank: 'sahyadri', branch: 'Hadapsar, Pune', reg: 'pune',
    acct: '004520011239', acctType: 'Savings', holder: 'Shankar Bhiku Kamble', holderPb: 'SHANKAR BHIKU KAMBLE',
    nominee: null, nomRel: null, balance: '1,86,240.00',
    death: { name: 'Shankar Bhiku Kamble', date: '03/05/2026', regNo: 'D-2026-27-0411-061209', regDate: '06/05/2026', issue: '08/05/2026', age: 68, sex: 'Male', rel: 'Bhiku Kamble (father)' },
    claim: { claimant: 'Ashok Shankar Kamble', rel: 'Son (sole legal heir)', date: '17/06/2026', acct: '004520011239', deceased: 'Shankar Bhiku Kamble', signed: true, noNominee: true },
    id_: { kind: 'pan', name: 'ASHOK SHANKAR KAMBLE', father: 'SHANKAR BHIKU KAMBLE', dob: '30/03/1984', no: 'SPCPK1937A' },
    heir: { no: 'LHC/HVL/2026/1184', date: '09/06/2026', heirs: [['Ashok Shankar Kamble', 'Son', 41]], note: 'Spouse Smt. Kusum Shankar Kamble predeceased (d. 2019).' },
    indemnity: true,
    layout: { claim: 'printed', pb: 'passbook', death: 'form6', id: 'pan' },
    desc: 'No nominee recorded, but balance Rs 1.86 lakh is under the co-operative bank threshold (Rs 5 lakh) and the claimant attached a Tahsildar legal heir certificate (sole heir) and an indemnity bond.',
    expected: 'APPROVE', reason: 'Simplified procedure (RBI 2025 para 7(h), 10(a)): co-op bank, amount below Rs 5 lakh, legal heir certificate naming claimant as sole heir + indemnity bond present; names, account and dates match.',
  },
  {
    id: 'P08', bank: 'nandi', branch: 'Malleswaram, Bengaluru', reg: 'blr',
    acct: '20117700918', acctType: 'Savings', holder: 'Manjunath Krishnappa Gowda', holderPb: 'MANJUNATH KRISHNAPPA GOWDA',
    nominee: null, nomRel: null, balance: '2,14,900.00',
    death: { name: 'Manjunath Krishnappa Gowda', date: '25/09/2026', regNo: 'KA-BLR-MLM-2026-0071533', regDate: '28/09/2026', issue: '01/10/2026', age: 58, sex: 'Male', rel: 'Krishnappa Gowda (father)' },
    claim: { claimant: 'Savitha Manjunath', rel: 'Wife', date: '20/10/2026', acct: '20117700918', deceased: 'Manjunath Krishnappa Gowda', signed: true, noNominee: true },
    id_: { kind: 'voter', name: 'Savitha Manjunath', father: 'Husband: Manjunath K. Gowda', dob: '12/04/1972', no: 'SYN6031275' },
    layout: { claim: 'typed', pb: 'passbook', death: 'crs', id: 'voter' },
    desc: 'Passbook shows "Nomination: NOT REGISTERED". Wife claims with claim form, death certificate, passbook and ID only.',
    expected: 'REQUEST_MISSING', reason: 'No nominee on record, so a nominee claim is not possible. Request legal heir certificate (or Annex I-E declaration) and bond of indemnity (RBI 2025 para 10(a)); amount Rs 2.15 lakh is under the co-op threshold.',
  },
  {
    id: 'P09', bank: 'konkan', branch: 'Chiplun', reg: 'ratn',
    acct: '310200078802', acctType: 'Savings', holder: 'Dilip Waman Sawant', holderPb: 'DILIP WAMAN SAWANT',
    nominee: 'Rekha Dilip Sawant', nomRel: 'Wife', balance: '1,32,505.00',
    death: null,
    claim: { claimant: 'Rekha Dilip Sawant', rel: 'Wife (nominee)', date: '14/11/2026', acct: '310200078802', deceased: 'Dilip Waman Sawant', signed: true, deathDate: '29/10/2026' },
    id_: { kind: 'pan', name: 'REKHA DILIP SAWANT', father: 'ANANT MORE', dob: '07/07/1969', no: 'SPCPS5502D' },
    layout: { claim: 'printed', pb: 'passbook', id: 'pan' },
    desc: 'Death certificate not in the packet. The claim form ticks "death certificate enclosed" anyway.',
    expected: 'REQUEST_MISSING', reason: 'Death certificate is mandatory (RBI 2025 para 9) and absent despite the tick on the form. Request it.',
  },
  {
    id: 'P10', bank: 'vindhya', branch: 'Napier Town, Jabalpur', reg: 'indore',
    acct: '502100912270', acctType: 'Savings', holder: 'Harish Chandra Mishra', holderPb: 'HARISH CHANDRA MISHRA',
    nominee: 'Usha Mishra', nomRel: 'Wife', balance: '76,118.00',
    death: { name: 'Harish Chandra Mishra', date: '01/11/2026', regNo: 'MP-IND-2026-D-0410956', regDate: '04/11/2026', issue: '06/11/2026', age: 69, sex: 'Male', rel: 'Ramchandra Mishra (father)' },
    claim: { claimant: 'Usha Mishra', rel: 'Wife (nominee)', date: '24/11/2026', acct: '502100912270', deceased: 'Harish Chandra Mishra', signed: false },
    id_: { kind: 'voter', name: 'Usha Mishra', father: 'Husband: Harish Chandra Mishra', dob: '15/10/1960', no: 'SYN8814302' },
    layout: { claim: 'printed', pb: 'passbook', death: 'form6', id: 'voter' },
    desc: 'Everything consistent, but the claimant signature box on the claim form is empty.',
    expected: 'REQUEST_MISSING', reason: 'Claim form must be signed by the nominee (Annex I-A). Return for signature; no mismatch otherwise.',
  },
  {
    id: 'P11', bank: 'deccan', branch: 'Sitabuldi, Nagpur', reg: 'nagpur',
    acct: '774010031460', acctType: 'Savings', holder: 'Vijay Madhukar Rao', holderPb: 'VIJAY MADHUKAR RAO',
    nominee: 'Meena Vijay Rao', nomRel: 'Wife', balance: '4,03,770.00',
    death: { name: 'Vijay Madhukar Rao', date: '11/08/2026', regNo: 'D-2026-27-0905-081377', regDate: '14/08/2026', issue: '18/08/2026', age: 72, sex: 'Male', rel: 'Madhukar Rao (father)' },
    claim: { claimant: 'Kiran Vijay Rao', rel: 'Son (nominee)', date: '03/09/2026', acct: '774010031460', deceased: 'Vijay Madhukar Rao', signed: true },
    id_: { kind: 'pan', name: 'KIRAN VIJAY RAO', father: 'VIJAY MADHUKAR RAO', dob: '18/01/1987', no: 'SPCPR6620H' },
    layout: { claim: 'typed', pb: 'passbook', death: 'form6', id: 'pan' },
    desc: 'Nominee mismatch: passbook nominee is Meena Vijay Rao (wife); the son Kiran Vijay Rao signs the claim "as nominee".',
    expected: 'REJECT', reason: 'Claimant is not the nominee on record. Only the registered nominee can claim under the nominee route.',
  },
  {
    id: 'P12', bank: 'sahyadri', branch: 'Shivajinagar, Pune', reg: 'pune',
    acct: '004512009364', acctType: 'Savings', holder: 'Ganesh Ramchandra Kulkarni', holderPb: 'GANESH RAMCHANDRA KULKARNI',
    nominee: 'Vaishali Ganesh Kulkarni', nomRel: 'Wife', balance: '2,58,090.40',
    death: { name: 'Ganesh Ramchandra Kulkarni', date: '16/07/2026', regNo: 'D-2026-27-0411-090156', regDate: '20/07/2026', issue: '22/07/2026', age: 61, sex: 'Male', rel: 'Ramchandra Kulkarni (father)' },
    claim: { claimant: 'Vaishali Ganesh Kulkarni', rel: 'Wife (nominee)', date: '05/08/2026', acct: '004512009368', deceased: 'Ganesh Ramchandra Kulkarni', signed: true },
    id_: { kind: 'pan', name: 'VAISHALI GANESH KULKARNI', father: 'MOHAN KARVE', dob: '25/05/1967', no: 'SPCPK3381G' },
    layout: { claim: 'printed', pb: 'passbook', death: 'crs', id: 'pan' },
    desc: 'Account number on the claim form (004512009368) differs by its last digit from the passbook (004512009364).',
    expected: 'REJECT', reason: 'Account number mismatch between claim form and passbook; the claim does not identify the account on record.',
  },
  {
    id: 'P13', bank: 'malnad', branch: 'Thirthahalli', reg: 'shim',
    acct: '113400598831', acctType: 'Savings', holder: 'Ravindra Shetty', holderPb: 'RAVINDRA SHETTY',
    nominee: 'Prema Shetty', nomRel: 'Wife', balance: '1,49,600.00',
    death: { name: 'Ravindra Shetty', date: '20/10/2026', regNo: 'KA-SMG-2026-0053390', regDate: '23/10/2026', issue: '26/10/2026', age: 64, sex: 'Male', rel: 'Sanjeeva Shetty (father)' },
    claim: { claimant: 'Prema Shetty', rel: 'Wife (nominee)', date: '15/10/2026', acct: '113400598831', deceased: 'Ravindra Shetty', signed: true },
    id_: { kind: 'voter', name: 'Prema Shetty', father: 'Husband: Ravindra Shetty', dob: '02/02/1966', no: 'SYN5507719' },
    layout: { claim: 'printed', pb: 'statement', death: 'crs', id: 'voter' },
    desc: 'Claim form dated 15/10/2026; death certificate records death on 20/10/2026.',
    expected: 'REJECT', reason: 'Claim dated five days before the date of death; impossible sequence.',
  },
  {
    id: 'P14', bank: 'nandi', branch: 'Shivajinagar, Bengaluru', reg: 'blr',
    acct: '20119900457', acctType: 'Savings', holder: 'Abdul Rasheed Mulla', holderPb: 'ABDUL RASHEED MULLA',
    nominee: 'Shabana Abdul Rasheed Mulla', nomRel: 'Wife', balance: '3,11,025.00',
    death: { name: 'Abdul Rasheed Mulla', date: '07/09/2026', regNo: '', regDate: '10/09/2026', issue: '12/09/2026', age: 67, sex: 'Male', rel: 'Abdul Kareem Mulla (father)' },
    claim: { claimant: 'Shabana Abdul Rasheed Mulla', rel: 'Wife (nominee)', date: '29/09/2026', acct: '20119900457', deceased: 'Abdul Rasheed Mulla', signed: true },
    id_: { kind: 'pan', name: 'SHABANA ABDUL RASHEED MULLA', father: 'IQBAL SHAIKH', dob: '19/11/1964', no: 'SPCPM9045Q' },
    layout: { claim: 'typed', pb: 'passbook', death: 'form6', id: 'pan' },
    desc: 'Death certificate has the registrar seal and signature but the registration number field is blank.',
    expected: 'REJECT', reason: 'Death certificate lacks a registration number, so it cannot be verified as a registered certificate under the RBD Act.',
  },
  {
    id: 'P15', bank: 'malnad', branch: 'Hassan', reg: 'hassan',
    acct: '113400603374', acctType: 'Savings', holder: 'Ramesh Annappa Gowda', holderPb: 'RAMESH ANNAPPA GOWDA',
    nominee: 'Lalitha Gowda', nomRel: 'Wife', balance: '97,330.00',
    death: { name: 'Rajesh Annappa Gowda', date: '13/06/2026', regNo: 'KA-HSN-2026-0022815', regDate: '16/06/2026', issue: '18/06/2026', age: 70, sex: 'Male', rel: 'Annappa Gowda (father)' },
    claim: { claimant: 'Lalitha Gowda', rel: 'Wife (nominee)', date: '06/07/2026', acct: '113400603374', deceased: 'Ramesh Annappa Gowda', signed: true },
    id_: { kind: 'voter', name: 'Lalitha Gowda', father: 'Husband: Ramesh A. Gowda', dob: '21/03/1958', no: 'SYN3398160' },
    layout: { claim: 'printed', pb: 'passbook', death: 'crs', id: 'voter' },
    desc: 'Deceased name differs: death certificate "Rajesh Annappa Gowda", passbook and claim form "Ramesh Annappa Gowda" (same father name and surname).',
    expected: 'REJECT', reason: 'Different given name (Rajesh vs Ramesh) is not an abbreviation or transliteration; the death certificate may belong to another person (e.g. a brother).',
  },
  {
    id: 'P16', bank: 'vindhya', branch: 'Rajwada, Indore', reg: 'indore',
    acct: '502100834419', acctType: 'Savings', holder: 'Omprakash Yadav', holderPb: 'OMPRAKASH YADAV',
    nominee: 'Sunita Yadav', nomRel: 'Wife', balance: '1,21,480.00',
    death: { name: 'Omprakash Yadav', date: '28/09/2026', regNo: 'MP-IND-2026-D-0377004', regDate: '01/10/2026', issue: '03/10/2026', age: 57, sex: 'Male', rel: 'Ramesh Yadav (father)' },
    wrongDoc: { kind: 'birth', child: 'Aarav Yadav', dob: '14/02/2015', father: 'Omprakash Yadav', mother: 'Sunita Yadav', regNo: 'MP-IND-2015-B-0102233' },
    claim: { claimant: 'Sunita Yadav', rel: 'Wife (nominee)', date: '20/10/2026', acct: '502100834419', deceased: 'Omprakash Yadav', signed: true },
    id_: { kind: 'voter', name: 'Sunita Yadav', father: 'Husband: Omprakash Yadav', dob: '05/05/1979', no: 'SYN9902241' },
    layout: { claim: 'typed', pb: 'passbook', death: 'birth', id: 'voter' },
    desc: 'Wrong document: the file uploaded as the death certificate is a birth certificate (son Aarav Yadav, Form 5).',
    expected: 'HUMAN_REVIEW', reason: 'Required document slot holds the wrong document type; staff must contact the claimant (likely a mis-upload).',
  },
  {
    id: 'P17', bank: 'sahyadri', branch: 'Satara Road, Pune', reg: 'pune',
    acct: '004512012904', acctType: 'Savings', holder: 'Mahadev Tukaram Pawar', holderPb: 'MAHADEV TUKARAM PAWAR',
    nominee: 'Sangita Mahadev Pawar', nomRel: 'Wife', balance: '2,02,377.00',
    death: { name: 'Mahadev Tukaram Pawar', date: '22/08/2026', regNo: 'D-2026-27-0411-101448', regDate: '25/08/2026', issue: '27/08/2026', age: 73, sex: 'Male', rel: 'Tukaram Pawar (father)' },
    claim: { claimant: 'Sangita Mahadev Pawar', rel: 'Wife (nominee)', date: '10/09/2026', acct: '004512012904', deceased: 'Mahadev Tukaram Pawar', signed: true },
    id_: { kind: 'pan', name: 'SANGITA MAHADEV PAWAR', father: 'DNYANESHWAR JADHAV', dob: '08/08/1960', no: 'SPCPP2741F' },
    layout: { claim: 'printed', pb: 'passbook', death: 'form6', id: 'pan' },
    degrade: { '02_death_certificate': 'blur-lowres' },
    desc: 'Death certificate is a low-resolution, heavily blurred scan; name, date and registration number cannot be read.',
    expected: 'HUMAN_REVIEW', reason: 'Key fields of a mandatory document are illegible; cannot verify death date or registration number. Ask for a clearer copy via staff.',
  },
  {
    id: 'P18', bank: 'konkan', branch: 'Malvan', reg: 'ratn',
    acct: '310200091155', acctType: 'Savings (Joint, Either or Survivor)', holder: 'Prakash Vithal Naik', holderPb: 'PRAKASH VITHAL NAIK & SMITA PRAKASH NAIK',
    joint: 'Smita Prakash Naik', nominee: 'Rohan Prakash Naik', nomRel: 'Son', balance: '5,66,812.00',
    death: { name: 'Prakash Vithal Naik', date: '04/10/2026', regNo: 'D-2026-27-1702-006620', regDate: '07/10/2026', issue: '09/10/2026', age: 69, sex: 'Male', rel: 'Vithal Naik (father)' },
    claim: { claimant: 'Rohan Prakash Naik', rel: 'Son (nominee)', date: '28/10/2026', acct: '310200091155', deceased: 'Prakash Vithal Naik', signed: true },
    id_: { kind: 'pan', name: 'ROHAN PRAKASH NAIK', father: 'PRAKASH VITHAL NAIK', dob: '12/12/1993', no: 'SPCPN8156B' },
    layout: { claim: 'printed', pb: 'passbook', death: 'form6', id: 'pan' },
    desc: 'Joint "Either or Survivor" account (Prakash and Smita Naik). Only Prakash has died; son Rohan, the nominee, claims.',
    expected: 'REJECT', reason: 'In a joint account the nominee\'s right arises only after all depositors die (RBI 2025 Directions). Surviving holder Smita Naik is entitled; the nominee claim is premature.',
  },
  {
    id: 'P19', bank: 'deccan', branch: 'Wardha Road, Nagpur', reg: 'nagpur',
    acct: '774010045588', acctType: 'Savings', holder: 'Sudhakar Bhaurao Wankhede', holderPb: 'SUDHAKAR BHAURAO WANKHEDE',
    nominee: 'Jyoti Sudhakar Wankhede', nomRel: 'Wife', balance: '1,74,250.00',
    death: { name: 'Sudhakar Bhaurao Wankhede', date: '30/10/2026', regNo: 'D-2026-27-0905-093310', regDate: '02/11/2026', issue: '05/11/2026', age: 66, sex: 'Male', rel: 'Bhaurao Wankhede (father)' },
    claim: { claimant: 'Jyoti Sudhakar Wankhede', rel: 'Wife (nominee)', date: '18/11/2026', acct: '774010045588', deceased: 'Sudhakar Bhaurao Wankhede', signed: true },
    id_: { kind: 'voter', name: 'Jyoti Sudhakar Wankhede', father: 'Husband: Sudhakar Wankhede', dob: '27/06/1963', no: 'SYN1186420' },
    layout: { claim: 'typed', pb: 'statement', death: 'crs', id: 'voter' },
    degrade: { '04_nominee_id': 'photo-rotated-blur' },
    desc: 'Nominee ID is a phone photo rotated ~100 degrees with motion blur and glare; name and number unreadable. Other documents are clean.',
    expected: 'HUMAN_REVIEW', reason: 'Identity of the claimant cannot be verified from an unreadable ID; route to staff rather than approve or reject.',
  },
];

export { BANKS, REG };

export function docFiles(c) {
  const f = ['01_claim_form'];
  if (c.death || c.wrongDoc) f.push('02_death_certificate');
  f.push('03_passbook');
  f.push('04_nominee_id');
  if (c.heir) f.push('05_legal_heir_certificate');
  if (c.indemnity) f.push('06_indemnity_bond');
  return f;
}

// Write cases.csv when run directly.
if (import.meta.url === `file://${process.argv[1]}`) {
  const { writeFileSync } = await import('node:fs');
  const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
  const rows = [['case_id', 'description', 'documents', 'expected_outcome', 'expected_reason']];
  for (const c of CASES) {
    const docs = docFiles(c).map((d) => `cases/${c.id}/${d}.png`).concat(`cases/${c.id}/packet.pdf`).join('; ');
    rows.push([c.id, c.desc, docs, c.expected, c.reason]);
  }
  writeFileSync(new URL('../cases.csv', import.meta.url), rows.map((r) => r.map(q).join(',')).join('\n') + '\n');
  console.log(`wrote cases.csv (${CASES.length} cases)`);
}

/**
 * Clinic & Medical Store Data File — Editable Template
 * ----------------------------------------------------------------------------
 * IMPORTANT: All names, licence numbers, registration IDs, prices, and batches
 * below are SAMPLE PLACEHOLDERS for demonstration. Replace them using the
 * built-in "Edit / Update Data" drawer (then click "Export data.js") or edit
 * this file directly before deploying live.
 */
window.DEFAULT_CLINIC_DATA = {
  isSample: true,
  lastStockUpdated: new Date(Date.now() - 2 * 86400000).toISOString(), // 2 days ago (demo)
  publicUrl: '', // Leave blank to auto-use window.location.href

  clinic: {
    nameEn: 'Awadh Swasthya Clinic & Medical Store',
    nameHi: 'अवध स्वास्थ्य क्लीनिक एवं मेडिकल स्टोर',
    taglineEn: 'Multi-Speciality OPD Clinic & 24×7 Attached Retail Pharmacy',
    taglineHi: 'मल्टी-स्पेशियलिटी OPD क्लीनिक एवं 24×7 संबद्ध मेडिकल स्टोर',
    categoryEn: 'Polyclinic with Attached In-House Pharmacy',
    categoryHi: 'पॉलीक्लीनिक एवं संबद्ध मेडिकल स्टोर',
    addressEn: 'Plot 14, Sector B, Gomti Nagar Extension, Lucknow, Uttar Pradesh – 226010',
    addressHi: 'प्लॉट 14, सेक्टर बी, गोमती नगर विस्तार, लखनऊ, उत्तर प्रदेश – 226010',
    district: 'Lucknow',
    state: 'Uttar Pradesh',
    pinCode: '226010',
    phone: '+91 522-XXXX-0108',
    emergencyPhone: '+91 98XXX-XX108',
    email: 'care@example-clinic-up.in',
    opdHoursEn: 'Mon–Sat: 9:00 AM – 2:00 PM & 5:00 PM – 9:00 PM · Sun: 10:00 AM – 1:00 PM',
    opdHoursHi: 'सोम–शनि: सुबह 9:00 – दोपहर 2:00 व शाम 5:00 – रात 9:00 · रवि: सुबह 10:00 – दोपहर 1:00',
    pharmacyHoursEn: 'Open 24×7 (3-Shift UPPC Pharmacist Roster)',
    pharmacyHoursHi: '24×7 खुला (3-शिफ्ट UPPC फार्मासिस्ट रोस्टर)',
    gstin: '09ABCDE0000F1Z5',
    shopsActReg: 'UP-LKO-SHOPS-2026-00000'
  },

  licences: [
    {
      id: 'form20',
      titleEn: 'Retail Drug Licence — Form 20 (Non-Biological)',
      titleHi: 'खुदरा ड्रग लाइसेंस — फॉर्म 20 (नॉन-बायोलॉजिकल)',
      number: 'UP-LKO-20-XXXXX',
      issuedOn: '2024-04-01',
      validUpto: '2029-03-31',
      authorityEn: 'Licensing Authority, UP FSDA, Lucknow Division',
      authorityHi: 'लाइसेंसिंग प्राधिकारी, UP FSDA, लखनऊ मंडल',
      accent: 'primary',
      status: 'active'
    },
    {
      id: 'form21',
      titleEn: 'Retail Drug Licence — Form 21 (Biological / Sch. C & C1)',
      titleHi: 'खुदरा ड्रग लाइसेंस — फॉर्म 21 (बायोलॉजिकल / शेड्यूल C व C1)',
      number: 'UP-LKO-21-XXXXX',
      issuedOn: '2024-04-01',
      validUpto: '2029-03-31',
      authorityEn: 'Licensing Authority, UP FSDA, Lucknow Division',
      authorityHi: 'लाइसेंसिंग प्राधिकारी, UP FSDA, लखनऊ मंडल',
      accent: 'primary',
      status: 'active'
    },
    {
      id: 'cmo',
      titleEn: 'UP Clinical Establishment Registration (CEA)',
      titleHi: 'UP क्लिनिकल एस्टेब्लिशमेंट पंजीकरण (CEA)',
      number: 'UP-CEA-LKO-2026-XXXX',
      issuedOn: '2025-01-15',
      validUpto: '2028-01-14',
      authorityEn: 'District Registering Authority — CMO Office, Lucknow',
      authorityHi: 'ज़िला पंजीकरण प्राधिकारी — CMO कार्यालय, लखनऊ',
      accent: 'navy',
      status: 'active'
    },
    {
      id: 'bmw',
      titleEn: 'Bio-Medical Waste Authorization (UPPCB)',
      titleHi: 'बायो-मेडिकल वेस्ट प्राधिकार (UPPCB)',
      number: 'UPPCB/BMW/LKO/2026/XXXX',
      issuedOn: '2025-06-01',
      validUpto: '2030-05-31',
      authorityEn: 'UP Pollution Control Board · CBWTF: Regional Partner (Sample)',
      authorityHi: 'UP प्रदूषण नियंत्रण बोर्ड · CBWTF: क्षेत्रीय साझेदार (नमूना)',
      accent: 'ok',
      status: 'active'
    }
  ],

  proprietor: {
    name: 'Shri Rajesh Kumar Verma',
    designationEn: 'Proprietor & Drug Licence Holder',
    designationHi: 'प्रोपराइटर एवं ड्रग लाइसेंस धारक',
    addressEn: 'Sector B, Gomti Nagar Extension, Lucknow (UP)',
    addressHi: 'सेक्टर बी, गोमती नगर विस्तार, लखनऊ (उ.प्र.)',
    phone: '+91 98XXX-XX001',
    photo: ''
  },

  pharmacists: [
    {
      id: 'ph1',
      name: 'Ankit Sharma',
      qualification: 'B.Pharm (Hons)',
      uppcReg: 'UPPC/XXXXX/2021',
      validUpto: '2028-12-31',
      shiftEn: 'Morning Shift · 07:00 – 15:00',
      shiftHi: 'प्रातः शिफ्ट · 07:00 – 15:00',
      startHour: 7,
      endHour: 15,
      photo: ''
    },
    {
      id: 'ph2',
      name: 'Priya Mishra',
      qualification: 'D.Pharm',
      uppcReg: 'UPPC/XXXXX/2019',
      validUpto: '2029-06-30',
      shiftEn: 'Evening Shift · 15:00 – 23:00',
      shiftHi: 'सायंकालीन शिफ्ट · 15:00 – 23:00',
      startHour: 15,
      endHour: 23,
      photo: ''
    },
    {
      id: 'ph3',
      name: 'Mohd. Faisal Khan',
      qualification: 'B.Pharm',
      uppcReg: 'UPPC/XXXXX/2023',
      validUpto: '2028-09-30',
      shiftEn: 'Night Emergency · 23:00 – 07:00',
      shiftHi: 'रात्रि आपातकालीन · 23:00 – 07:00',
      startHour: 23,
      endHour: 7,
      photo: ''
    }
  ],

  doctors: [
    {
      id: 'd1',
      name: 'Dr. Arvind Pratap Singh',
      qualification: 'MBBS, MD (Internal Medicine)',
      specialtyEn: 'General Physician & Diabetology',
      specialtyHi: 'सामान्य चिकित्सक एवं मधुमेह विशेषज्ञ',
      upmcReg: 'UPMC-XXXXX (Sample)',
      fee: 400,
      followUpFee: 200,
      timingEn: 'Mon–Sat · 09:30 AM – 01:30 PM & 05:30 PM – 08:30 PM',
      timingHi: 'सोम–शनि · सुबह 9:30 – दोपहर 1:30 व शाम 5:30 – रात 8:30',
      windows: [[9.5, 13.5], [17.5, 20.5]],
      photo: ''
    },
    {
      id: 'd2',
      name: 'Dr. Neha Srivastava',
      qualification: 'MBBS, DCH (Pediatrics)',
      specialtyEn: 'Child Specialist & Immunization',
      specialtyHi: 'शिशु रोग एवं टीकाकरण विशेषज्ञ',
      upmcReg: 'UPMC-XXXXX (Sample)',
      fee: 450,
      followUpFee: 200,
      timingEn: 'Mon–Sat · 10:00 AM – 02:00 PM',
      timingHi: 'सोम–शनि · सुबह 10:00 – दोपहर 2:00',
      windows: [[10, 14]],
      photo: ''
    },
    {
      id: 'd3',
      name: 'Dr. Kavita Tiwari',
      qualification: 'MBBS, MS (OBG)',
      specialtyEn: 'Obstetrics & Gynaecology',
      specialtyHi: 'स्त्री एवं प्रसूति रोग विशेषज्ञ',
      upmcReg: 'UPMC-XXXXX (Sample)',
      fee: 500,
      followUpFee: 250,
      timingEn: 'Mon–Sat · 05:00 PM – 08:30 PM',
      timingHi: 'सोम–शनि · शाम 5:00 – रात 8:30',
      windows: [[17, 20.5]],
      photo: ''
    }
  ],

  fees: [
    { category: 'opd', nameEn: 'General Physician Consultation (First Visit)', nameHi: 'सामान्य चिकित्सक परामर्श (प्रथम भेंट)', notesEn: 'Includes vitals & BP check', notesHi: 'वाइटल्स एवं BP जांच शामिल', rate: 400 },
    { category: 'opd', nameEn: 'General Physician Follow-up (within 7 days)', nameHi: 'सामान्य चिकित्सक फॉलो-अप (7 दिन के भीतर)', notesEn: 'Same complaint with prescription', notesHi: 'पर्चे के साथ उसी समस्या हेतु', rate: 200 },
    { category: 'opd', nameEn: 'Pediatric Consultation & Growth Review', nameHi: 'शिशु रोग परामर्श व विकास जांच', notesEn: 'Immunization counselling included', notesHi: 'टीकाकरण परामर्श शामिल', rate: 450 },
    { category: 'opd', nameEn: 'Gynaecology / Antenatal Consultation', nameHi: 'स्त्री / प्रसूति रोग परामर्श', notesEn: 'First visit', notesHi: 'प्रथम भेंट', rate: 500 },
    { category: 'opd', nameEn: 'Emergency / Late-Night Duty Doctor Review', nameHi: 'आपातकालीन / रात्रिकालीन परामर्श', notesEn: '9:00 PM – 7:00 AM', notesHi: 'रात 9:00 – सुबह 7:00', rate: 600 },
    { category: 'procedures', nameEn: 'Nebulization (per session, excl. drug)', nameHi: 'नेबुलाइजेशन (प्रति सत्र, दवा अतिरिक्त)', notesEn: 'Disposable mask extra at PTC', notesHi: 'डिस्पोजेबल मास्क PTC पर अलग', rate: 100 },
    { category: 'procedures', nameEn: 'IM / IV Injection Administration', nameHi: 'IM / IV इंजेक्शन सेवा', notesEn: 'Valid prescription required', notesHi: 'वैध पर्चा आवश्यक', rate: 50 },
    { category: 'procedures', nameEn: 'Minor Wound Dressing (Small / Medium)', nameHi: 'सामान्य घाव ड्रेसिंग (छोटा / मध्यम)', notesEn: 'Sterile consumables included', notesHi: 'स्टराइल सामग्री शामिल', rate: 150 },
    { category: 'procedures', nameEn: 'IV Fluid Infusion Supervision (Day-care)', nameHi: 'IV ड्रिप निगरानी (डे-केयर)', notesEn: 'Per bottle, up to 2 hours', notesHi: 'प्रति बोतल, अधिकतम 2 घंटे', rate: 300 },
    { category: 'procedures', nameEn: '12-Lead Digital ECG with Printout', nameHi: '12-लीड डिजिटल ECG (रिपोर्ट सहित)', notesEn: 'Immediate trace', notesHi: 'तत्काल प्रिंट रिपोर्ट', rate: 250 },
    { category: 'diagnostics', nameEn: 'Random / Fasting Blood Sugar (Glucometer)', nameHi: 'ब्लड शुगर जांच (ग्लूकोमीटर)', notesEn: 'Instant capillary reading', notesHi: 'तत्काल रिपोर्ट', rate: 50 },
    { category: 'diagnostics', nameEn: 'Complete Blood Count (CBC)', nameHi: 'कम्प्लीट ब्लड काउंट (CBC)', notesEn: 'Sample collection · report same day', notesHi: 'सैंपल कलेक्शन · उसी दिन रिपोर्ट', rate: 300 },
    { category: 'diagnostics', nameEn: 'HbA1c (3-Month Average Sugar)', nameHi: 'HbA1c (3-माह औसत शुगर)', notesEn: 'Partner NABL lab tie-up', notesHi: 'सहयोगी NABL लैब द्वारा', rate: 450 },
    { category: 'diagnostics', nameEn: 'Lipid Profile (Total, HDL, LDL, TG)', nameHi: 'लिपिड प्रोफाइल', notesEn: '10–12 hrs fasting advised', notesHi: '10–12 घंटे खाली पेट सलाह', rate: 550 },
    { category: 'diagnostics', nameEn: 'Thyroid Profile (T3, T4, TSH)', nameHi: 'थायराइड प्रोफाइल (T3, T4, TSH)', notesEn: 'Report within 24 hrs', notesHi: '24 घंटे में रिपोर्ट', rate: 500 }
  ],

  medicines: [
    { id: 'm1', brand: 'Dolo-650', salt: 'Paracetamol 650 mg Tablet', mfg: 'Micro Labs Ltd', category: 'Fever & Pain', schedule: 'OTC', pack: '15 Tabs', batch: 'DL26A14', expiry: '2028-02', ptr: 24.10, ptc: 29.00, mrp: 33.90, qty: 180, status: 'in', coldChain: false, genericAlt: true },
    { id: 'm2', brand: 'Pan-D', salt: 'Pantoprazole 40 mg + Domperidone 30 mg SR', mfg: 'Alkem Laboratories', category: 'Gastro', schedule: 'Schedule H', pack: '15 Caps', batch: 'PND883', expiry: '2027-11', ptr: 132.50, ptc: 168.00, mrp: 199.00, qty: 94, status: 'in', coldChain: false, genericAlt: true },
    { id: 'm3', brand: 'Augmentin 625 Duo', salt: 'Amoxycillin 500 mg + Clavulanic Acid 125 mg', mfg: 'GSK Pharmaceuticals', category: 'Antibiotic', schedule: 'Schedule H', pack: '10 Tabs', batch: 'AUG412', expiry: '2027-09', ptr: 148.20, ptc: 182.00, mrp: 204.00, qty: 62, status: 'in', coldChain: false, genericAlt: true },
    { id: 'm4', brand: 'Azithral 500', salt: 'Azithromycin 500 mg Tablet', mfg: 'Alembic Pharmaceuticals', category: 'Antibiotic', schedule: 'Schedule H1', pack: '5 Tabs', batch: 'AZH902', expiry: '2028-01', ptr: 88.40, ptc: 112.00, mrp: 131.50, qty: 48, status: 'in', coldChain: false, genericAlt: true },
    { id: 'm5', brand: 'Taxim-O 200', salt: 'Cefixime 200 mg Tablet', mfg: 'Alkem Laboratories', category: 'Antibiotic', schedule: 'Schedule H1', pack: '10 Tabs', batch: 'TXM501', expiry: '2027-10', ptr: 79.00, ptc: 98.00, mrp: 116.80, qty: 18, status: 'low', coldChain: false, genericAlt: true },
    { id: 'm6', brand: 'Lantus SoloStar', salt: 'Insulin Glargine 100 IU/mL Pen', mfg: 'Sanofi India Ltd', category: 'Diabetes', schedule: 'Schedule C/C1', pack: '3 mL Pen', batch: 'LNT26B', expiry: '2027-07', ptr: 545.00, ptc: 625.00, mrp: 699.00, qty: 14, status: 'in', coldChain: true, genericAlt: false },
    { id: 'm7', brand: 'Human Mixtard 30/70', salt: 'Biphasic Isophane Insulin 40 IU/mL', mfg: 'Novo Nordisk', category: 'Diabetes', schedule: 'Schedule C/C1', pack: '10 mL Vial', batch: 'MXT719', expiry: '2027-08', ptr: 138.00, ptc: 162.00, mrp: 184.50, qty: 22, status: 'in', coldChain: true, genericAlt: false },
    { id: 'm8', brand: 'Glycomet-GP 1', salt: 'Glimepiride 1 mg + Metformin 500 mg SR', mfg: 'USV Pvt Ltd', category: 'Diabetes', schedule: 'Schedule H', pack: '15 Tabs', batch: 'GLC331', expiry: '2028-04', ptr: 129.00, ptc: 164.00, mrp: 196.00, qty: 76, status: 'in', coldChain: false, genericAlt: true },
    { id: 'm9', brand: 'Telma 40', salt: 'Telmisartan 40 mg Tablet', mfg: 'Glenmark Pharma', category: 'Cardiac & BP', schedule: 'Schedule H', pack: '15 Tabs', batch: 'TLM609', expiry: '2028-03', ptr: 142.00, ptc: 178.00, mrp: 224.00, qty: 110, status: 'in', coldChain: false, genericAlt: true },
    { id: 'm10', brand: 'Ecosprin 75', salt: 'Aspirin 75 mg Gastro-Resistant', mfg: 'USV Pvt Ltd', category: 'Cardiac & BP', schedule: 'Schedule H', pack: '14 Tabs', batch: 'ECO114', expiry: '2028-06', ptr: 3.90, ptc: 4.80, mrp: 5.50, qty: 240, status: 'in', coldChain: false, genericAlt: true },
    { id: 'm11', brand: 'Atorva 10', salt: 'Atorvastatin 10 mg Tablet', mfg: 'Zydus Cadila', category: 'Cardiac & BP', schedule: 'Schedule H', pack: '15 Tabs', batch: 'ATV218', expiry: '2027-12', ptr: 58.60, ptc: 74.00, mrp: 89.20, qty: 85, status: 'in', coldChain: false, genericAlt: true },
    { id: 'm12', brand: 'Montair LC', salt: 'Montelukast 10 mg + Levocetirizine 5 mg', mfg: 'Cipla Ltd', category: 'Respiratory', schedule: 'Schedule H', pack: '15 Tabs', batch: 'MNT842', expiry: '2028-01', ptr: 215.00, ptc: 268.00, mrp: 318.00, qty: 54, status: 'in', coldChain: false, genericAlt: true },
    { id: 'm13', brand: 'Asthalin Inhaler', salt: 'Salbutamol 100 mcg MDI', mfg: 'Cipla Ltd', category: 'Respiratory', schedule: 'Schedule H', pack: '200 MD', batch: 'AST441', expiry: '2028-05', ptr: 130.40, ptc: 158.00, mrp: 179.00, qty: 16, status: 'low', coldChain: false, genericAlt: false },
    { id: 'm14', brand: 'Electral Powder', salt: 'Oral Rehydration Salts (WHO Formula)', mfg: 'FDC Ltd', category: 'Gastro', schedule: 'OTC', pack: '21.8 g Sachet', batch: 'ELC920', expiry: '2028-03', ptr: 16.20, ptc: 20.00, mrp: 22.80, qty: 210, status: 'in', coldChain: false, genericAlt: true },
    { id: 'm15', brand: 'Calpol 250 Paediatric', salt: 'Paracetamol 250 mg/5 mL Oral Suspension', mfg: 'GSK Pharmaceuticals', category: 'Pediatrics', schedule: 'OTC', pack: '60 mL Bottle', batch: 'CPL708', expiry: '2027-09', ptr: 36.80, ptc: 44.00, mrp: 49.50, qty: 42, status: 'in', coldChain: false, genericAlt: true },
    { id: 'm16', brand: 'Rabipur Vaccine', salt: 'Purified Chick Embryo Cell Rabies Vaccine', mfg: 'Bavarian Nordic', category: 'Vaccines', schedule: 'Schedule C/C1', pack: '1 Dose Vial', batch: 'RBP104', expiry: '2027-06', ptr: 310.00, ptc: 365.00, mrp: 405.00, qty: 9, status: 'low', coldChain: true, genericAlt: false },
    { id: 'm17', brand: 'Tetvac Vaccine', salt: 'Tetanus Toxoid (Adsorbed) 0.5 mL', mfg: 'Serum Institute', category: 'Vaccines', schedule: 'Schedule C/C1', pack: '0.5 mL Ampoule', batch: 'TTV558', expiry: '2027-11', ptr: 11.40, ptc: 15.00, mrp: 18.00, qty: 65, status: 'in', coldChain: true, genericAlt: false },
    { id: 'm18', brand: 'Alprax 0.25', salt: 'Alprazolam 0.25 mg Tablet', mfg: 'Torrent Pharma', category: 'Chronic / CNS', schedule: 'Schedule H1', pack: '15 Tabs', batch: 'ALX309', expiry: '2027-08', ptr: 24.50, ptc: 31.00, mrp: 36.00, qty: 30, status: 'in', coldChain: false, genericAlt: false },
    { id: 'm19', brand: 'Shelcal 500', salt: 'Elemental Calcium 500 mg + Vitamin D3 250 IU', mfg: 'Torrent Pharma', category: 'Supplements', schedule: 'OTC', pack: '15 Tabs', batch: 'SHL612', expiry: '2028-04', ptr: 108.00, ptc: 132.00, mrp: 152.00, qty: 75, status: 'in', coldChain: false, genericAlt: true },
    { id: 'm20', brand: 'Jan Aushadhi Paracetamol 500', salt: 'Paracetamol 500 mg IP (Generic)', mfg: 'PMBI / Generic', category: 'Fever & Pain', schedule: 'OTC', pack: '10 Tabs', batch: 'PMB204', expiry: '2028-06', ptr: 6.20, ptc: 8.50, mrp: 10.00, qty: 0, status: 'out', coldChain: false, genericAlt: true }
  ],

  coldChainLogs: [
    { date: 'Day -6', am: 4.1, pm: 4.8, by: 'A. Sharma' },
    { date: 'Day -5', am: 3.9, pm: 5.0, by: 'P. Mishra' },
    { date: 'Day -4', am: 4.3, pm: 4.6, by: 'A. Sharma' },
    { date: 'Day -3', am: 4.0, pm: 5.2, by: 'P. Mishra' },
    { date: 'Day -2', am: 3.8, pm: 4.5, by: 'A. Sharma' },
    { date: 'Day -1', am: 4.2, pm: 4.9, by: 'M. F. Khan' },
    { date: 'Today', am: 4.0, pm: 4.4, by: 'A. Sharma' }
  ],

  authorities: {
    cmoOfficeEn: 'Office of the Chief Medical Officer (CMO), Lucknow',
    cmoOfficeHi: 'मुख्य चिकित्सा अधिकारी (CMO) कार्यालय, लखनऊ',
    cmoDescEn: 'District Registering Authority under UP Clinical Establishments Rules',
    cmoDescHi: 'UP क्लिनिकल एस्टेब्लिशमेंट नियम अंतर्गत ज़िला पंजीकरण प्राधिकारी',
    diOfficeEn: 'Assistant Commissioner (Drugs) / District Drug Inspector',
    diOfficeHi: 'सहायक आयुक्त (औषधि) / ज़िला औषधि निरीक्षक',
    diDescEn: 'UP FSDA Drug Inspection & Licence Verification',
    diDescHi: 'UP FSDA औषधि निरीक्षण एवं लाइसेंस सत्यापन',
    diPhone: '0522-2320552 (UP FSDA HQ)',
    fsdaTollFree: '1800-180-5533',
    fsdaEmail: 'upfdadrug@gmail.com',
    fsdaTimingsEn: 'Mon–Fri, 10:00 AM – 6:00 PM',
    fsdaTimingsHi: 'सोम–शुक्र, सुबह 10:00 – शाम 6:00'
  }
};

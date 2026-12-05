/* ===================== ANALYTICS (anonymous only) ===================== */
function track(event, params){ try{ if(typeof window.gtag==="function") window.gtag("event", event, params||{}); }catch(e){} }

/* ===================== CONFIG ===================== */
const CONFIG = {
  phone:"+916235769975", phoneDisplay:"+91 62357 69975", whatsapp:"916235769975", email:"care@esens.in",
  leadWebhook:"https://script.google.com/macros/s/AKfycbw1d_Y051GYzPbIYrFkFfnYu-S3YZ5rnALkLFTgjUVokvAxARrA7kkoPeKG4JSRjfXg/exec",   // Apps Script "Esens website forms" in esenshospital@gmail.com (see SETUP.md)
  // Google Business Profile (Maps place id 16714360541218253651, plus code 7J4Q48Q2+GV9)
  mapsUrl:"https://maps.google.com/?cid=16714360541218253651",
  mapsEmbed:"https://maps.google.com/maps?q=12.138787,75.302234&z=16&output=embed",
  reviewsUrl:"https://share.google/K1xltCVwCmiqwHIum",
  googleRating:{stars:"4.7",count:29}, // update from the Google profile now and then; set to null to hide
  heroPhoto:"photos/esens-hospital-1600.webp", heroPhotoSmall:"photos/esens-hospital-900.webp",
  photos:[]          // more approved photos for the "Inside Esens" gallery
};

/* ===================== DATA ===================== */
const DAY_EN=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const DAY_ML=["ഞായർ","തിങ്കൾ","ചൊവ്വ","ബുധൻ","വ്യാഴം","വെള്ളി","ശനി"];
// paused:true hides a department everywhere. Delete it to bring the department back.
const DEPTS=[
 {id:"casualty",en:"24×7 Casualty & Emergency",ml:"24×7 കാഷ്വാലിറ്റി & അത്യാഹിതം",meta:"Open 24×7",d:"Casualty medical officer and nurses on duty day and night for injuries, acute illness and emergencies.",treats:["Accidents and injuries","High fever and acute illness","Breathing difficulty","Chest pain (stabilisation and referral)"]},
 {id:"gm",en:"General Medicine",ml:"ജനറൽ മെഡിസിൻ",meta:"Tue, Thu, Sat, Sun · 4–6 PM",d:"Consultant physicians for fever, infections, blood pressure, diabetes and other adult conditions.",treats:["Fever and infections","Blood pressure","Diabetes","Asthma and long-lasting cough"]},
 {id:"fm",paused:true,en:"Family Medicine",ml:"ഫാമിലി മെഡിസിൻ",d:"",treats:[]},
 {id:"paed",en:"Paediatrics",ml:"ശിശുരോഗ വിഭാഗം",meta:"Mon–Sat, morning & evening",d:"Two consultant paediatricians for infants, children and adolescents.",treats:["Vaccination","Growth monitoring","Nutritional guidance","Newborn care"]},
 {id:"ortho",en:"Orthopaedics",ml:"ഓർത്തോപീഡിക്സ്",meta:"Mon & Fri · 6–7:30 PM",d:"Bones, joints, spine and sports injuries.",treats:["Joint replacement","Sports-related injuries","Spine-related problems","Fractures","Joint pain","Back and neck pain","Arthritis"]},
 {id:"neuro",en:"Neurology",ml:"ന്യൂറോളജി",d:"Brain, spine and nerve conditions — visiting neurologist from Indiana Hospital, Mangalore.",treats:["Headache and migraine","Seizures","Stroke follow-up","Numbness or weakness"]},
 {id:"pulmo",paused:true,en:"Pulmonology",ml:"പൾമണോളജി",d:"",treats:[]},
 {id:"ent",paused:true,en:"ENT",ml:"ഇ.എൻ.ടി",d:"",treats:[]},
 {id:"nephro",en:"Nephrology",ml:"നെഫ്രോളജി",meta:"KMC Mangalore · selected dates",d:"Kidney diseases, kidney stones and kidney-related blood pressure.",treats:["Kidney diseases","Hypertension","Kidney stones","Urinary tract infections","Chronic kidney disease"]},
 {id:"endo",en:"Endocrinology & Diabetology",ml:"എൻഡോക്രൈനോളജി & ഡയബറ്റോളജി",meta:"KMC Mangalore · selected dates",d:"Diabetes, thyroid, PCOD and other hormone conditions.",treats:["Diabetes","Thyroid disorders","PCOD","Hormonal disorders"]},
 {id:"gastro",en:"Gastroenterology",ml:"ഗ്യാസ്ട്രോഎന്ററോളജി",meta:"KMC Mangalore · twice a month",d:"Stomach, intestine and digestive conditions.",treats:["Digestive disorders","Abdominal pain","Acidity and heartburn","Bloating","Constipation","Intestinal disorders"]},
 {id:"onco",en:"Oncology",ml:"ഓങ്കോളജി",meta:"Visiting specialist · selected dates",d:"Consultations for breast, gastrointestinal, head and neck, thyroid and other solid tumours.",treats:["Breast diseases","Gastrointestinal cancers","Head and neck cancers","Thyroid diseases","Gynaecological tumours","Other solid tumours"]},
 {id:"physio",service:true,en:"Physiotherapy",ml:"ഫിസിയോതെറാപ്പി",meta:"Every day · 10 AM – 5 PM",d:"Recovery after injury, joint and back pain, and rehabilitation.",treats:["Back and neck pain","Recovery after fractures","Joint stiffness","Rehabilitation"]}
];
const DEPT=Object.fromEntries(DEPTS.map(d=>[d.id,d]));
// Malayalam text for departments, designations and services
const DEPT_ML={
 casualty:{d:"പരിക്കുകൾ, പെട്ടെന്നുള്ള അസുഖങ്ങൾ, അടിയന്തര സാഹചര്യങ്ങൾ എന്നിവയ്ക്കായി രാവും പകലും കാഷ്വാലിറ്റി മെഡിക്കൽ ഓഫീസറും നഴ്സുമാരും.",meta:"24×7 തുറന്നിരിക്കുന്നു",treats:["അപകടങ്ങളും പരിക്കുകളും","കടുത്ത പനിയും പെട്ടെന്നുള്ള അസുഖങ്ങളും","ശ്വാസതടസ്സം","നെഞ്ചുവേദന (പ്രാഥമിക ചികിത്സയും റഫറലും)"]},
 gm:{d:"പനി, അണുബാധ, രക്തസമ്മർദ്ദം, പ്രമേഹം തുടങ്ങിയ മുതിർന്നവരുടെ അസുഖങ്ങൾക്ക് കൺസൾട്ടന്റ് ഫിസിഷ്യൻമാർ.",meta:"ചൊവ്വ, വ്യാഴം, ശനി, ഞായർ · 4–6 PM",treats:["പനിയും അണുബാധകളും","രക്തസമ്മർദ്ദം","പ്രമേഹം","ആസ്ത്മയും നീണ്ടുനിൽക്കുന്ന ചുമയും"]},
 paed:{d:"ശിശുക്കൾക്കും കുട്ടികൾക്കും കൗമാരക്കാർക്കുമായി രണ്ട് കൺസൾട്ടന്റ് പീഡിയാട്രീഷ്യൻമാർ.",meta:"തിങ്കൾ–ശനി, രാവിലെയും വൈകിട്ടും",treats:["കുത്തിവെപ്പ്","വളർച്ചാ നിരീക്ഷണം","പോഷകാഹാര നിർദേശങ്ങൾ","നവജാതശിശു പരിചരണം"]},
 ortho:{d:"എല്ല്, സന്ധി, നട്ടെല്ല് പ്രശ്നങ്ങളും കായിക പരിക്കുകളും.",meta:"തിങ്കൾ & വെള്ളി · 6–7:30 PM",treats:["സന്ധി മാറ്റിവെക്കൽ","കായിക പരിക്കുകൾ","നട്ടെല്ല് സംബന്ധമായ പ്രശ്നങ്ങൾ","ഒടിവുകൾ","സന്ധിവേദന","നടുവേദനയും കഴുത്തുവേദനയും","ആർത്രൈറ്റിസ്"]},
 neuro:{d:"തലച്ചോർ, നട്ടെല്ല്, നാഡി സംബന്ധമായ അസുഖങ്ങൾ — മംഗലാപുരം ഇന്ത്യാന ഹോസ്പിറ്റലിൽ നിന്നുള്ള ന്യൂറോളജിസ്റ്റ്.",treats:["തലവേദനയും മൈഗ്രേനും","അപസ്മാരം","സ്ട്രോക്ക് ഫോളോ-അപ്പ്","മരവിപ്പും ബലക്ഷയവും"]},
 nephro:{d:"വൃക്കരോഗങ്ങൾ, വൃക്കയിലെ കല്ല്, വൃക്കയുമായി ബന്ധപ്പെട്ട രക്തസമ്മർദ്ദം.",meta:"KMC മംഗലാപുരം · നിശ്ചിത തീയതികൾ",treats:["വൃക്കരോഗങ്ങൾ","രക്തസമ്മർദ്ദം","വൃക്കയിലെ കല്ല്","മൂത്രാശയ അണുബാധ","ദീർഘകാല വൃക്കരോഗം"]},
 endo:{d:"പ്രമേഹം, തൈറോയ്ഡ്, പിസിഒഡി, മറ്റ് ഹോർമോൺ പ്രശ്നങ്ങൾ.",meta:"KMC മംഗലാപുരം · നിശ്ചിത തീയതികൾ",treats:["പ്രമേഹം","തൈറോയ്ഡ് രോഗങ്ങൾ","പിസിഒഡി","ഹോർമോൺ തകരാറുകൾ"]},
 gastro:{d:"വയർ, കുടൽ, ദഹന സംബന്ധമായ അസുഖങ്ങൾ.",meta:"KMC മംഗലാപുരം · മാസത്തിൽ രണ്ടുതവണ",treats:["ദഹന പ്രശ്നങ്ങൾ","വയറുവേദന","അസിഡിറ്റിയും നെഞ്ചെരിച്ചിലും","വയർ വീർക്കൽ","മലബന്ധം","കുടൽ രോഗങ്ങൾ"]},
 onco:{d:"സ്തനം, ദഹനനാളം, തലയും കഴുത്തും, തൈറോയ്ഡ് എന്നിവിടങ്ങളിലെ മുഴകൾക്കും മറ്റ് സോളിഡ് ട്യൂമറുകൾക്കും കൺസൾട്ടേഷൻ.",meta:"സന്ദർശക സ്പെഷ്യലിസ്റ്റ് · നിശ്ചിത തീയതികൾ",treats:["സ്തന രോഗങ്ങൾ","ദഹനനാളത്തിലെ കാൻസറുകൾ","തലയിലെയും കഴുത്തിലെയും കാൻസറുകൾ","തൈറോയ്ഡ് രോഗങ്ങൾ","ഗർഭാശയ സംബന്ധമായ മുഴകൾ","മറ്റ് സോളിഡ് ട്യൂമറുകൾ"]},
 physio:{d:"പരിക്കിന് ശേഷമുള്ള വീണ്ടെടുക്കൽ, സന്ധി–നടുവേദന, പുനരധിവാസം.",meta:"എല്ലാ ദിവസവും · 10 AM – 5 PM",treats:["നടുവേദനയും കഴുത്തുവേദനയും","ഒടിവിന് ശേഷമുള്ള വീണ്ടെടുക്കൽ","സന്ധികളുടെ മുറുക്കം","പുനരധിവാസം"]}
};
const TITLE_ML={"Casualty Medical Officer":"കാഷ്വാലിറ്റി മെഡിക്കൽ ഓഫീസർ","Consultant Physician":"കൺസൾട്ടന്റ് ഫിസിഷ്യൻ","Consultant Paediatrician":"കൺസൾട്ടന്റ് പീഡിയാട്രീഷ്യൻ","Consultant Orthopaedic Specialist":"കൺസൾട്ടന്റ് ഓർത്തോപീഡിക് സ്പെഷ്യലിസ്റ്റ്","Consultant Neurologist":"കൺസൾട്ടന്റ് ന്യൂറോളജിസ്റ്റ്","Consultant Nephrologist":"കൺസൾട്ടന്റ് നെഫ്രോളജിസ്റ്റ്","Consultant Endocrinologist":"കൺസൾട്ടന്റ് എൻഡോക്രൈനോളജിസ്റ്റ്","Consultant Gastroenterologist":"കൺസൾട്ടന്റ് ഗ്യാസ്ട്രോഎന്ററോളജിസ്റ്റ്","Consultant Oncology Specialist":"കൺസൾട്ടന്റ് ഓങ്കോളജി സ്പെഷ്യലിസ്റ്റ്","Consultant Surgical Oncologist":"കൺസൾട്ടന്റ് സർജിക്കൽ ഓങ്കോളജിസ്റ്റ്"};
const SVC_ML={lab:["രക്തം, ഷുഗർ, മൂത്രം തുടങ്ങിയ പതിവ് പരിശോധനകൾ.","24×7 · രാത്രിയിലും ടെക്നീഷ്യൻ"],bed:["20 കിടക്കകൾ — ജനറൽ വാർഡുകളും അഞ്ച് പ്രൈവറ്റ് സ്യൂട്ടുകളും.","അഡ്മിഷൻ 24×7"],xray:["എക്സ്-റേ ടെക്നീഷ്യനോടുകൂടിയ ഡിജിറ്റൽ റേഡിയോഗ്രഫി.","24×7"],pill:["നിർദേശിച്ച മരുന്നുകൾക്കായി ആശുപത്രിക്കുള്ളിൽ ഫാർമസി.","24×7"],ecg:["പോർട്ടബിൾ ഇ.സി.ജി ഉൾപ്പെടെ ഇലക്ട്രോകാർഡിയോഗ്രഫി.","ആവശ്യാനുസരണം"],move:["പരിക്കിന് ശേഷമുള്ള വീണ്ടെടുക്കൽ, സന്ധി–നടുവേദന, പുനരധിവാസം.","ദിവസവും · 10 AM – 5 PM"]};
const dDesc=id=>L(DEPT[id].d,DEPT_ML[id]&&DEPT_ML[id].d);
const dMeta=id=>L(DEPT[id].meta||"",DEPT_ML[id]&&DEPT_ML[id].meta);
const dTreats=id=>LANG==="ml"&&DEPT_ML[id]&&DEPT_ML[id].treats?DEPT_ML[id].treats:DEPT[id].treats;
const dTitle=t=>L(t,TITLE_ML[t]);

const ACTIVE_DEPTS=DEPTS.filter(d=>!d.paused);
const isActive=id=>DEPT[id]&&!DEPT[id].paused;
// Department-level OPD (any of the department's doctors may be on duty)
const DEPT_SCHEDULE={gm:{days:[0,2,4,6],from:"16:00",to:"18:00"}};
// photo: path to an approved headshot, e.g. "photos/dr-swetha.webp". Initials are shown until then.
const ALL_DOCTORS=[
 {name:"Dr. Salihe Muhammed",dept:["casualty"],qual:"MBBS",title:"Casualty Medical Officer",type:"resident",note:"24×7 casualty — call to confirm"},
 {name:"Dr. S. J. Gopu",dept:["gm"],qual:"MD (General Medicine)",title:"Consultant Physician",type:"resident",deptSlots:"gm"},
 {name:"Dr. Yasin Jawahar",dept:["gm"],qual:"MD (General Medicine)",title:"Consultant Physician",type:"resident",deptSlots:"gm"},
 {name:"Dr. Shinil V",dept:["fm","pulmo"],type:"resident",slots:[{days:[1,3,5],from:"18:00",to:"20:00"}]},
 {name:"Dr. Swetha U. K.",dept:["paed"],qual:"MBBS, DNB (Paediatrics), MRCPCH (UK)",title:"Consultant Paediatrician",type:"resident",slots:[{days:[1,2,3,4,5,6],from:"09:00",to:"11:00"}]},
 {name:"Dr. Afsal Ameen V. P.",dept:["paed"],qual:"MBBS, MD (Paediatrics) · PALS & NALS (USA)",title:"Consultant Paediatrician",type:"resident",slots:[{days:[1,2,3,4,5,6],from:"16:30",to:"19:00"}]},
 {name:"Dr. Gerard Savio",dept:["ortho"],qual:"MBBS (Bombay), D'Ortho, DNB (Orthopaedics), MCh (Ortho)",title:"Consultant Orthopaedic Specialist",type:"resident",slots:[{days:[1,5],from:"18:00",to:"19:30"}]},
 {name:"Dr. Hardeep Haridas",dept:["ent"],type:"resident",slots:[{days:[1,3,5],from:"16:30",to:"18:00"}]},
 {name:"Dr. Shaheer V. K.",dept:["neuro"],qual:"MBBS, MD (General Medicine), DrNB (Neurology)",title:"Consultant Neurologist",type:"visiting",from:"Indiana Hospital, Mangalore",monthly:{rule:"firstSunday",from:"07:30",to:"13:00"}},
 {name:"Dr. Mayoor Vasanth Prabhu",dept:["nephro"],qual:"MD, DNB (Nephrology), FASN",title:"Consultant Nephrologist",type:"visiting",from:"KMC, Mangalore"},
 {name:"Dr. Shrinath P. Shetty",dept:["endo"],qual:"MD, DM",title:"Consultant Endocrinologist",type:"visiting",from:"KMC, Mangalore"},
 {name:"Dr. Anurag Shetty",dept:["gastro"],qual:"MD (Medicine), DM (Gastroenterology)",title:"Consultant Gastroenterologist",type:"visiting",from:"KMC, Mangalore",freq:["Twice a month — call reception for dates","മാസത്തിൽ രണ്ടുതവണ — തീയതിക്ക് റിസപ്ഷനിൽ വിളിക്കുക"],
  // Confirmed visiting-clinic dates (YYYY-MM-DD). Add each new date here; past dates are ignored.
  dates:[{date:"2026-12-06",from:"13:30",to:"14:30"}]},
 {name:"Dr. Karthik K. S.",dept:["onco"],qual:"MBBS, MS (General Surgery), MCh (Surgical Oncology)",title:"Consultant Surgical Oncologist",type:"visiting"}
];
const DOCTORS=ALL_DOCTORS.filter(d=>d.dept.some(isActive)).map(d=>({...d,dept:d.dept.filter(isActive)}));
// Date-specific changes, e.g. {date:"2026-12-08", doctor:"Dr. Gerard Savio", cancelled:true, note:"On leave"}
// or {date:"2026-12-09", doctor:"Dr. Afsal Ameen V. P.", from:"17:00", to:"19:00", note:"Starts late"}
const CHANGES=[];

const SYMPTOMS=[
 {k:"emergency",en:"Accident, chest pain or severe illness",ml:"അപകടം, നെഞ്ചുവേദന, ഗുരുതര അസുഖം",to:["casualty"],urgent:true},
 {k:"fever",en:"Fever or infection",ml:"പനി / അണുബാധ",to:["gm"]},
 {k:"child",en:"My child is unwell",ml:"കുട്ടിക്ക് അസുഖം",to:["paed"]},
 {k:"bone",en:"Joint, back or sports injury",ml:"സന്ധി / നടുവേദന / പരിക്ക്",to:["ortho","physio"]},
 {k:"breath",en:"Asthma or long-lasting cough",ml:"ആസ്ത്മ / നീണ്ട ചുമ",to:["gm"]},
 {k:"stomach",en:"Acidity, stomach or liver",ml:"അസിഡിറ്റി / വയർ / കരൾ",to:["gastro","gm"]},
 {k:"kidney",en:"Kidney problem",ml:"വൃക്ക പ്രശ്നം",to:["nephro"]},
 {k:"sugar",en:"Diabetes or thyroid",ml:"പ്രമേഹം / തൈറോയ്ഡ്",to:["endo","gm"]},
 {k:"neuro",en:"Headache, seizures or numbness",ml:"തലവേദന / അപസ്മാരം / മരവിപ്പ്",to:["neuro"]},
 {k:"onco",en:"Cancer concern or follow-up",ml:"കാൻസർ സംബന്ധമായ സംശയം / ഫോളോ-അപ്പ്",to:["onco"]},
 {k:"bp",en:"Blood pressure",ml:"രക്തസമ്മർദ്ദം",to:["gm"]}
].map(s=>({...s,to:s.to.filter(isActive)})).filter(s=>s.to.length);

const SERVICES=[
 {t:"Inpatient care",ml:"കിടത്തിച്ചികിത്സ",d:"20 beds — general wards and five private suites.",h:"Admissions 24×7",i:"bed"},
 {t:"Laboratory",ml:"ലബോറട്ടറി",d:"Blood, sugar, urine and other routine tests.",h:"24×7 · technician on night duty",i:"lab"},
 {t:"Digital X-ray",ml:"ഡിജിറ്റൽ എക്സ്-റേ",d:"Digital radiography with an X-ray technician.",h:"24×7",i:"xray"},
 {t:"Pharmacy",ml:"ഫാർമസി",d:"In-house pharmacy for prescribed medicines.",h:"24×7",i:"pill"},
 {t:"ECG",ml:"ഇ.സി.ജി",d:"Electrocardiography, including portable ECG.",h:"On request",i:"ecg"},
 {t:"Physiotherapy",ml:"ഫിസിയോതെറാപ്പി",d:"Recovery after injury, joint and back pain, rehabilitation.",h:"Daily · 10 AM – 5 PM",i:"move"}
];
const ICONS={
 bed:'<path d="M3 18V7M3 13h18v5M21 18v-3a3 3 0 0 0-3-3h-7v3"/><circle cx="7" cy="11" r="2"/>',
 lab:'<path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/>',
 pill:'<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="m8.5 8.5 7 7"/>',
 xray:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 6v12M9 8h6M8.5 11h7M9 14h6"/>',
 ecg:'<path d="M2 12h4l2-5 4 10 2-5h8"/>',
 move:'<circle cx="13" cy="4" r="2"/><path d="m8 21 3-7 3 3v4M7 12l3-4h5l2 4"/>'
};
const LEAD_SERVICES=[
 ...ACTIVE_DEPTS.filter(d=>d.id!=="casualty").map(d=>({v:d.id,en:d.en,ml:d.ml})),
 {v:"lab",en:"Lab tests",ml:"ലാബ് പരിശോധനകൾ"},{v:"xray",en:"X-ray / ECG",ml:"എക്സ്-റേ / ഇ.സി.ജി"},
 {v:"inpatient",en:"Admission / private suite",ml:"അഡ്മിഷൻ / പ്രൈവറ്റ് സ്യൂട്ട്"},{v:"other",en:"Something else",ml:"മറ്റെന്തെങ്കിലും"}
];

/* ===================== i18n ===================== */
const ML={
 skip:"പ്രധാന ഉള്ളടക്കത്തിലേക്ക് പോകുക",
 cas_long:"24×7 കാഷ്വാലിറ്റി — രാവും പകലും ഡോക്ടറും നഴ്സുമാരും",cas_short:"24×7 കാഷ്വാലിറ്റി",
 nav_doctors:"ഡോക്ടർമാർ",nav_depts:"വിഭാഗങ്ങൾ",nav_services:"സേവനങ്ങൾ",nav_contact:"ബന്ധപ്പെടുക",
 book:"അപ്പോയിന്റ്മെന്റ് ബുക്ക് ചെയ്യുക",call_hosp:"ആശുപത്രിയിലേക്ക് വിളിക്കുക",call_rec:"റിസപ്ഷനിൽ വിളിക്കുക",directions:"വഴി കാണുക",casualty_btn:"24×7 കാഷ്വാലിറ്റി",
 hero_over:"ന്യൂ ബസ് സ്റ്റാൻഡിന് സമീപം, മാതമംഗലം, കണ്ണൂർ",
 hero_h:"വിദഗ്ധ ചികിത്സ, വീടിനടുത്ത്",
 hero_sub:"കാഷ്വാലിറ്റി, ലാബ്, ഡിജിറ്റൽ എക്സ്-റേ, ഫാർമസി എന്നിവ രാവും പകലും പ്രവർത്തിക്കുന്നു. സ്പെഷ്യലിസ്റ്റ് ഡോക്ടർമാർ ദിവസവും; മംഗലാപുരം KMC, ഇന്ത്യാന ഹോസ്പിറ്റൽ എന്നിവിടങ്ങളിൽ നിന്ന് സന്ദർശക ഡോക്ടർമാരും.",
 f_where:"സ്ഥലം",f_where_v:"ന്യൂ ബസ് സ്റ്റാൻഡിന് സമീപം, മാതമംഗലം",f_open:"പ്രവർത്തന സമയം",f_open_v:"24 മണിക്കൂറും, വർഷം മുഴുവൻ",f_beds:"കിടത്തിച്ചികിത്സ",f_beds_v:"20 കിടക്കകൾ · 5 പ്രൈവറ്റ് സ്യൂട്ടുകൾ",
 photo_cap_t:"എസെൻസ് ഹോസ്പിറ്റൽ",photo_cap:"ന്യൂ ബസ് സ്റ്റാൻഡിന് സമീപം, മാതമംഗലം (എം.എം. ബസാർ), കണ്ണൂർ 670306",
 today_h:"ഇന്നത്തെ ഒ.പി.",hc_h:"ഇന്ന് എസെൻസിൽ",hc_247:"24×7",hc_addr:"ന്യൂ ബസ് സ്റ്റാൻഡിന് സമീപം, മാതമംഗലം",view_sched:"ഒ.പി. സമയക്രമം കാണുക",cas_name:"കാഷ്വാലിറ്റി & അത്യാഹിതം",cas_sub:"ഡോക്ടറും നഴ്സുമാരും ഡ്യൂട്ടിയിൽ",open_247:"24×7 തുറന്നിരിക്കുന്നു",
 diag_name:"ലാബ് · എക്സ്-റേ · ഫാർമസി",diag_sub:"രാത്രിയിലും ലഭ്യം",physio_name:"ഫിസിയോതെറാപ്പി",
 today_note:"അവധി ദിവസങ്ങളിലോ പെട്ടെന്നോ സമയം മാറാം. യാത്രയ്ക്ക് മുമ്പ് റിസപ്ഷനിൽ വിളിച്ച് ഉറപ്പാക്കുക.",
 doc_h:"ഡോക്ടർമാർ",doc_sub:"സ്ഥിരം ഡോക്ടർമാരും മംഗലാപുരം KMC, ഇന്ത്യാന ഹോസ്പിറ്റൽ എന്നിവിടങ്ങളിൽ നിന്നുള്ള സന്ദർശക ഡോക്ടർമാരും.",
 filter_dept:"വിഭാഗം",filter_search:"പേര് തിരയുക",filter_type:"ഡോക്ടർ",t_all:"എല്ലാവരും",t_res:"സ്ഥിരം",t_vis:"സന്ദർശകർ",
 sch_h:"ഒ.പി. സമയക്രമം",sch_sub:"അടുത്ത ഏഴ് ദിവസം. സന്ദർശക സ്പെഷ്യലിസ്റ്റ് ക്ലിനിക്കുകൾ നിശ്ചിത തീയതികളിൽ മാത്രം — വിളിച്ച് ഉറപ്പാക്കുക.",
 dept_h:"വിഭാഗങ്ങൾ",dept_sub:"ഡോക്ടർമാർ, സമയം, അടുത്ത ഒ.പി. എന്നിവ കാണാൻ ഒരു വിഭാഗം തിരഞ്ഞെടുക്കുക.",
 finder_h:"ഏത് വിഭാഗം എന്ന് ഉറപ്പില്ലേ?",finder_sub:"നിങ്ങളുടെ ആവശ്യം തിരഞ്ഞെടുക്കുക. ഇത് ഒരു മാർഗനിർദേശം മാത്രമാണ്, രോഗനിർണയമല്ല.",
 svc_h:"സേവനങ്ങളും സൗകര്യങ്ങളും",svc_sub:"പരിശോധനകൾ, ഫാർമസി, കിടത്തിച്ചികിത്സ — എല്ലാം ഒരിടത്ത്.",bed_enq:"ബെഡ് / സ്യൂട്ട് അന്വേഷിക്കുക",
 amen_h:"മറ്റ് സൗകര്യങ്ങൾ:",amen:"ലിഫ്റ്റ്, പാർക്കിംഗ്, കാന്റീൻ, വെയിറ്റിംഗ് & റിസപ്ഷൻ ഏരിയ.",gallery_h:"എസെൻസിനുള്ളിൽ",
 book_h:"അപ്പോയിന്റ്മെന്റ് ബുക്ക് ചെയ്യുക",book_sub:"ഓൺലൈനായി അഭ്യർത്ഥന അയയ്ക്കുക. റിസപ്ഷനിൽ നിന്ന് സമയം അറിയിച്ച് വിളിക്കുമ്പോഴോ വാട്സ്ആപ്പ് ചെയ്യുമ്പോഴോ മാത്രമേ അപ്പോയിന്റ്മെന്റ് ഉറപ്പാകൂ.",
 st1:"അഭ്യർത്ഥന അയയ്ക്കുക",st1s:"വിഭാഗം, ഡോക്ടർ, തീയതി എന്നിവ തിരഞ്ഞെടുക്കുക.",st2:"അഭ്യർത്ഥന ലഭിച്ചു",st2s:"ഒരു റഫറൻസ് നമ്പർ ലഭിക്കും. ഇത് ഉറപ്പായ സമയമല്ല.",st3:"അപ്പോയിന്റ്മെന്റ് ഉറപ്പായി",st3s:"ഉറപ്പായ തീയതിയും സമയവും റിസപ്ഷൻ അറിയിക്കും.",
 em_h:"അടിയന്തര സാഹചര്യമാണോ? ഈ ഫോം ഉപയോഗിക്കരുത്.",em_t:"നേരിട്ട് 24×7 കാഷ്വാലിറ്റിയിൽ എത്തുക അല്ലെങ്കിൽ വിളിക്കുക",
 l_pname:"രോഗിയുടെ പേര്",l_mobile:"മൊബൈൽ നമ്പർ",h_mobile:"10 അക്ക നമ്പർ. ഉറപ്പാക്കാൻ റിസപ്ഷൻ ഈ നമ്പറിൽ വിളിക്കും.",l_age:"രോഗിയുടെ പ്രായം",l_who:"ആർക്കുവേണ്ടി",o_self:"എനിക്ക്",o_child:"എന്റെ കുട്ടിക്ക്",o_family:"കുടുംബാംഗത്തിന്",
 l_dept:"വിഭാഗം",l_doc:"ഡോക്ടർ",l_date:"തീയതി",l_notes:"സന്ദർശന കാരണം (ഓപ്ഷണൽ)",
 book_consent:'ഈ അപ്പോയിന്റ്മെന്റിനെക്കുറിച്ച് എസെൻസ് ഹോസ്പിറ്റൽ എന്നെ വിളിക്കുന്നതിനോ വാട്സ്ആപ്പ് ചെയ്യുന്നതിനോ ഞാൻ സമ്മതിക്കുന്നു. <a href="/privacy/" data-open="privacy">സ്വകാര്യതാ അറിയിപ്പ്</a>',
 send_req:"അപ്പോയിന്റ്മെന്റ് അഭ്യർത്ഥന അയയ്ക്കുക",
 wa_h:"വാട്സ്ആപ്പിൽ വിവരങ്ങൾ നേടുക",wa_sub:"ഡോക്ടറുടെ സമയം, ക്ലിനിക് തീയതികൾ, സേവനങ്ങൾ എന്നിവയെക്കുറിച്ച് ചോദിക്കൂ. റിസപ്ഷൻ വാട്സ്ആപ്പിൽ മറുപടി നൽകും.",
 wa_t1:"ഡോക്ടർമാരുടെ സമയവും അടുത്ത ഒ.പി.യും",wa_t2:"സന്ദർശക സ്പെഷ്യലിസ്റ്റുകളുടെ ക്ലിനിക് തീയതികൾ",wa_t3:"നിങ്ങൾ ചോദിച്ചത് മാത്രം. എപ്പോൾ വേണമെങ്കിലും STOP എന്ന് മറുപടി നൽകാം.",
 l_name:"നിങ്ങളുടെ പേര്",l_wa:"വാട്സ്ആപ്പ് നമ്പർ",l_service:"വിഷയം",l_lang:"മറുപടി ഭാഷ",
 lead_consent:'ഞാൻ തിരഞ്ഞെടുത്ത കാര്യത്തെക്കുറിച്ച് എസെൻസ് ഹോസ്പിറ്റൽ വാട്സ്ആപ്പ് / ഫോൺ വഴി ബന്ധപ്പെടുന്നതിന് ഞാൻ സമ്മതിക്കുന്നു. എപ്പോൾ വേണമെങ്കിലും STOP എന്ന് മറുപടി നൽകാം. <a href="/privacy/" data-open="privacy">സ്വകാര്യതാ അറിയിപ്പ്</a>',
 send_wa:"വിവരങ്ങൾ വാട്സ്ആപ്പിൽ അയയ്ക്കുക",
 info_h:"വരുന്നതിന് മുമ്പ്",i1h:"അപ്പോയിന്റ്മെന്റ്",i1:"+91 62357 69975 ൽ വിളിക്കുക / വാട്സ്ആപ്പ് ചെയ്യുക, അല്ലെങ്കിൽ ഈ പേജിൽ അഭ്യർത്ഥന അയയ്ക്കുക.",
 i2h:"സന്ദർശക സ്പെഷ്യലിസ്റ്റുകൾ",i2:"ക്ലിനിക്കുകൾ നിശ്ചിത തീയതികളിൽ. യാത്രയ്ക്ക് മുമ്പ് തീയതി ഉറപ്പാക്കുക.",i3h:"അടിയന്തര ചികിത്സ",i3:"കാഷ്വാലിറ്റി 24 മണിക്കൂറും. ഉയർന്ന ചികിത്സ ആവശ്യമുള്ളവരെ സ്ഥിരപ്പെടുത്തി റഫർ ചെയ്യും.",
 i4h:"കൊണ്ടുവരേണ്ടവ",i4:"പഴയ കുറിപ്പടികൾ, പരിശോധനാ റിപ്പോർട്ടുകൾ, ഡിസ്ചാർജ് സമ്മറി, ഇപ്പോൾ കഴിക്കുന്ന മരുന്നുകൾ.",
 faq_h:"പതിവ് ചോദ്യങ്ങൾ",faq1q:"എസെൻസ് ഹോസ്പിറ്റൽ 24 മണിക്കൂറും തുറന്നിരിക്കുമോ?",faq1a:"അതെ. കാഷ്വാലിറ്റി വർഷത്തിലെ 365 ദിവസവും 24 മണിക്കൂറും പ്രവർത്തിക്കുന്നു; ഡോക്ടറും നഴ്സുമാരും എപ്പോഴും ഡ്യൂട്ടിയിലുണ്ടാകും. ലബോറട്ടറി, ഡിജിറ്റൽ എക്സ്-റേ, ഫാർമസി എന്നിവയും രാത്രിയിൽ ലഭ്യമാണ്.",faq2q:"എസെൻസ് ഹോസ്പിറ്റൽ എവിടെയാണ്?",faq2a:"ന്യൂ ബസ് സ്റ്റാൻഡിന് സമീപം, മാതമംഗലം (എം.എം. ബസാർ), കണ്ണൂർ, കേരളം 670306.",faq3q:"ശിശുരോഗ വിദഗ്ധൻ എപ്പോഴാണ് ലഭ്യമാകുക?",faq3a:"തിങ്കൾ മുതൽ ശനി വരെ: Dr. Swetha U. K. രാവിലെ 9:00 മുതൽ 11:00 വരെയും Dr. Afsal Ameen V. P. വൈകിട്ട് 4:30 മുതൽ 7:00 വരെയും. കുത്തിവെപ്പ്, വളർച്ചാ നിരീക്ഷണം, പോഷകാഹാര നിർദേശങ്ങൾ, നവജാതശിശു പരിചരണം എന്നിവയും ശിശുരോഗ വിഭാഗത്തിൽ ലഭ്യമാണ്.",faq4q:"ജനറൽ മെഡിസിൻ ഒ.പി. എപ്പോഴാണ്?",faq4a:"ചൊവ്വ, വ്യാഴം, ശനി, ഞായർ ദിവസങ്ങളിൽ വൈകിട്ട് 4:00 മുതൽ 6:00 വരെ. കൺസൾട്ടന്റ് ഫിസിഷ്യൻമാർ: Dr. S. J. Gopu, Dr. Yasin Jawahar.",faq5q:"ഓർത്തോപീഡിക് വിദഗ്ധൻ എപ്പോഴാണ് ലഭ്യമാകുക?",faq5a:"Dr. Gerard Savio തിങ്കൾ, വെള്ളി ദിവസങ്ങളിൽ വൈകിട്ട് 6:00 മുതൽ 7:30 വരെ.",faq6q:"ന്യൂറോളജിസ്റ്റ് എപ്പോഴാണ് വരുന്നത്?",faq6a:"മംഗലാപുരം ഇന്ത്യാന ഹോസ്പിറ്റലിലെ Dr. Shaheer V. K. എല്ലാ മാസവും ആദ്യ ഞായറാഴ്ച രാവിലെ 7:30 മുതൽ ഉച്ചയ്ക്ക് 1:00 വരെ.",faq7q:"മംഗലാപുരത്തുനിന്ന് സ്പെഷ്യലിസ്റ്റുകൾ വരാറുണ്ടോ?",faq7a:"ഉണ്ട്. ന്യൂറോളജി, നെഫ്രോളജി, എൻഡോക്രൈനോളജി & ഡയബറ്റോളജി, ഗ്യാസ്ട്രോഎന്ററോളജി, ഓങ്കോളജി വിഭാഗങ്ങളിൽ സന്ദർശക ഡോക്ടർമാരുടെ ക്ലിനിക്കുകൾ നടക്കുന്നു. അടുത്ത തീയതി അറിയാൻ റിസപ്ഷനിൽ വിളിക്കുക.",faq8q:"ഓൺലൈനായി അയച്ച അഭ്യർത്ഥന ഉറപ്പായ അപ്പോയിന്റ്മെന്റ് ആണോ?",faq8a:"അല്ല. ഓൺലൈൻ അഭ്യർത്ഥനയ്ക്ക് ഒരു റഫറൻസ് നമ്പർ ലഭിക്കും. റിസപ്ഷനിൽ നിന്ന് സമയം അറിയിച്ച് വിളിക്കുമ്പോഴോ വാട്സ്ആപ്പ് ചെയ്യുമ്പോഴോ ആണ് അപ്പോയിന്റ്മെന്റ് ഉറപ്പാകുന്നത്.",faq9q:"കിടത്തിച്ചികിത്സയ്ക്ക് മുറികളുണ്ടോ?",faq9a:"ഉണ്ട് — ജനറൽ വാർഡുകളും അഞ്ച് പ്രൈവറ്റ് സ്യൂട്ടുകളും ഉൾപ്പെടെ 20 കിടക്കകൾ. അഡ്മിഷനായി റിസപ്ഷനിൽ വിളിക്കുക.",contact_h:"ബന്ധപ്പെടാനും വഴിയും",c_addr:"വിലാസം",c_addr_v:"എസെൻസ് ഹോസ്പിറ്റൽ, ന്യൂ ബസ് സ്റ്റാൻഡിന് സമീപം,<br>ചെറുതാഴം – കുറ്റൂർ – പെരിങ്ങോം റോഡ്,<br>മാതമംഗലം (എം.എം. ബസാർ), കണ്ണൂർ, കേരളം 670306",c_phone:"ഫോൺ & വാട്സ്ആപ്പ്",c_land:"ലാൻഡ്‌ലൈൻ",c_email:"ഇമെയിൽ",c_hours:"സമയം",
 c_hours_v:"കാഷ്വാലിറ്റി, ലാബ്, എക്സ്-റേ, ഫാർമസി: 24×7 · ഫിസിയോതെറാപ്പി: ദിവസവും 10 AM – 5 PM · സ്പെഷ്യലിസ്റ്റ് ഒ.പി.: സമയക്രമം കാണുക",
 reviews:"ഗൂഗിൾ റിവ്യൂകൾ",enq:"അന്വേഷണം അയയ്ക്കുക",ft_patients:"രോഗികൾക്ക്",ft_hospital:"ആശുപത്രി",careers:"ജോലി ഒഴിവുകൾ",feedback:"അഭിപ്രായങ്ങളും അന്വേഷണങ്ങളും",
 m_call:"വിളിക്കുക",m_dir:"വഴി",m_book:"ബുക്ക് ചെയ്യുക"
};
let LANG="en"; const EN={};
const L=(en,ml)=>LANG==="ml"&&ml?ml:en;
function applyLang(lang){
  LANG=lang; document.documentElement.lang=lang;
  document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n; if(!(k in EN)) EN[k]=el.textContent; el.textContent=lang==="ml"&&ML[k]?ML[k]:EN[k];});
  document.querySelectorAll("[data-i18n-html]").forEach(el=>{const k="h:"+el.dataset.i18nHtml; if(!(k in EN)) EN[k]=el.innerHTML; el.innerHTML=lang==="ml"&&ML[el.dataset.i18nHtml]?ML[el.dataset.i18nHtml]:EN[k];});
  document.querySelectorAll(".lang button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.lang===lang)));
  try{localStorage.setItem("esens-lang",lang);}catch(e){}
  renderAll();
}

/* ===================== HELPERS ===================== */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const deptName=id=>L(DEPT[id].en,DEPT[id].ml);
const dayName=i=>L(DAY_EN[i],DAY_ML[i]);
function nowIST(){const p=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date());const g=k=>+p.find(x=>x.type===k).value;return new Date(g("year"),g("month")-1,g("day"),g("hour")%24,g("minute"));}
function fmt12(t){let[h,m]=t.split(":").map(Number);const ap=h>=12?"PM":"AM";h=h%12||12;return h+":"+String(m).padStart(2,"0")+" "+ap;}
const mins=t=>{const[h,m]=t.split(":").map(Number);return h*60+m;};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const isFirstSunday=d=>d.getDay()===0&&d.getDate()<=7;
function nextFirstSunday(f){const d=new Date(f.getFullYear(),f.getMonth(),f.getDate());for(let i=0;i<70;i++){if(isFirstSunday(d))return new Date(d);d.setDate(d.getDate()+1);}}
const loc=()=>LANG==="ml"?"ml-IN":"en-IN";
const fmtDate=d=>d.toLocaleDateString(loc(),{weekday:"short",day:"numeric",month:"short"});
const initials=n=>n.replace(/^Dr\.?\s*/,"").split(/\s+/).filter(w=>/^[A-Za-z]/.test(w)).slice(0,2).map(w=>w[0]).join("").toUpperCase();
function avatar(d,cls=""){return `<span class="avatar ${cls}" aria-hidden="true">${d.photo?`<img src="${esc(d.photo)}" alt="">`:d.abbr||initials(d.name)}</span>`;}
function daysText(days){const s=[...days].sort((a,b)=>a-b);if(s.join()==="1,2,3,4,5,6")return L("Mon – Sat","തിങ്കൾ – ശനി");return s.map(i=>LANG==="ml"?DAY_ML[i]:DAY_EN[i].slice(0,3)).join(", ");}
function hoursText(doc){
  if(doc.deptSlots){const x=DEPT_SCHEDULE[doc.deptSlots];return `${daysText(x.days)} · ${fmt12(x.from)} – ${fmt12(x.to)}<div class="xs muted" style="font-weight:500">${L("Department OPD — call to check who is consulting","വിഭാഗം ഒ.പി. — ഏത് ഡോക്ടർ എന്ന് വിളിച്ച് ചോദിക്കുക")}</div>`;}
  if(doc.slots&&doc.slots.length) return doc.slots.map(s=>`${daysText(s.days)} · ${fmt12(s.from)} – ${fmt12(s.to)}`).join("<br>");
  if(doc.monthly) return `${L("First Sunday of every month","എല്ലാ മാസവും ആദ്യ ഞായർ")} · ${fmt12(doc.monthly.from)} – ${fmt12(doc.monthly.to)}`;
  const up=(doc.dates||[]).filter(x=>x.date>=iso(nowIST())).sort((a,b)=>a.date.localeCompare(b.date))[0];
  if(up) return `${L("Next clinic","അടുത്ത ക്ലിനിക്")}: ${fmtDate(new Date(up.date+"T00:00"))} · ${fmt12(up.from)} – ${fmt12(up.to)}${doc.freq?`<div class="xs muted" style="font-weight:500">${esc(L(doc.freq[0].split(" — ")[0],doc.freq[1].split(" — ")[0]))}</div>`:""}`;
  if(doc.freq) return esc(L(doc.freq[0],doc.freq[1]));
  if(doc.note) return esc(L(doc.note,"24×7 കാഷ്വാലിറ്റി — വിളിച്ച് ഉറപ്പാക്കുക"));
  if(doc.type==="visiting") return L("Selected dates — call reception","നിശ്ചിത തീയതികൾ — റിസപ്ഷനിൽ വിളിക്കുക");
  return L("Call reception for OPD timings","ഒ.പി. സമയത്തിന് റിസപ്ഷനിൽ വിളിക്കുക");
}
function changeFor(doc,d){return CHANGES.find(c=>c.doctor===doc.name&&c.date===iso(d));}
function sessionsOn(d){
  const out=[],dow=d.getDay();
  DOCTORS.forEach(doc=>{
    const add=(from,to)=>{const ch=changeFor(doc,d);out.push({doc,from:ch&&ch.from||from,to:ch&&ch.to||to,change:ch});};
    (doc.slots||[]).forEach(s=>{if(s.days.includes(dow))add(s.from,s.to);});
    if(doc.monthly&&isFirstSunday(d))add(doc.monthly.from,doc.monthly.to);
    (doc.dates||[]).forEach(x=>{if(x.date===iso(d))add(x.from,x.to);});
  });
  Object.entries(DEPT_SCHEDULE).forEach(([id,x])=>{
    if(!isActive(id)||!x.days.includes(dow))return;
    const docs=DOCTORS.filter(o=>o.deptSlots===id);
    const pseudo={name:docs.map(o=>o.name).join(" / "),dept:[id],combined:true,abbr:id.toUpperCase().slice(0,2),type:"resident"};
    const ch=CHANGES.find(c=>c.doctor===deptName(id)&&c.date===iso(d));
    out.push({doc:pseudo,from:ch&&ch.from||x.from,to:ch&&ch.to||x.to,change:ch});
  });
  return out.sort((a,b)=>mins(a.from)-mins(b.from));
}
function nextSession(doc){
  const now=nowIST(),cur=now.getHours()*60+now.getMinutes();
  for(let i=0;i<45;i++){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i);
    const s=sessionsOn(d).find(x=>(x.doc.name===doc.name||(doc.deptSlots&&x.doc.combined&&x.doc.dept[0]===doc.deptSlots))&&!(x.change&&x.change.cancelled)&&(i>0||mins(x.to)>cur));
    if(s)return{d,s,i};}
  return null;
}
function nextForDepts(ids){
  const now=nowIST(),cur=now.getHours()*60+now.getMinutes();
  for(let i=0;i<45;i++){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i);
    const s=sessionsOn(d).find(x=>x.doc.dept.some(id=>ids.includes(id))&&!(x.change&&x.change.cancelled)&&(i>0||mins(x.to)>cur));
    if(s)return{d,s,i};}
  return null;
}
const dayWord=n=>n.i===0?L("Today","ഇന്ന്"):n.i===1?L("Tomorrow","നാളെ"):fmtDate(n.d);
function waUrl(t){return "https://wa.me/"+CONFIG.whatsapp+"?text="+encodeURIComponent(t);}
// When a form could not be sent to the hospital directly, open WhatsApp with the request already typed.
function openWA(url){let w=null;try{w=window.open(url,"_blank");}catch(e){}if(!w)location.href=url;}
const genRef=p=>p+"-"+Date.now().toString(36).slice(-5).toUpperCase();
function statusBadge(s,cur,isToday){
  if(s.change&&s.change.cancelled) return `<span class="badge b-red">${L("Not available","ലഭ്യമല്ല")}</span>`;
  if(!isToday) return s.change?`<span class="badge b-amber">${L("Time changed","സമയം മാറി")}</span>`:`<span class="badge b-gray">${L("Scheduled","ഷെഡ്യൂൾ")}</span>`;
  if(cur>=mins(s.from)&&cur<mins(s.to)) return `<span class="badge b-green">${L("Consulting now","ഇപ്പോൾ ലഭ്യം")}</span>`;
  if(cur<mins(s.from)) return `<span class="badge b-blue">${L("Later today","ഇന്ന് പിന്നീട്")}</span>`;
  return `<span class="badge b-gray">${L("Finished for today","ഇന്ന് കഴിഞ്ഞു")}</span>`;
}

/* ===================== RENDER ===================== */
function opdRows(list,d,isToday){
  const now=nowIST(),cur=now.getHours()*60+now.getMinutes();
  const head=`<div class="opd-row opd-head" aria-hidden="true"><span>${L("Doctor","ഡോക്ടർ")}</span><span class="c-dept">${L("Department","വിഭാഗം")}</span><span>${L("Hours","സമയം")}</span><span>${L("Status","നില")}</span><span></span></div>`;
  if(!list.length) return head+`<div class="empty"><p class="h4">${L("No specialist OPD on this day","ഈ ദിവസം സ്പെഷ്യലിസ്റ്റ് ഒ.പി. ഇല്ല")}</p><p style="margin:0">${L("Casualty, lab, X-ray and pharmacy are open 24×7. Physiotherapy is open 10 AM – 5 PM.","കാഷ്വാലിറ്റി, ലാബ്, എക്സ്-റേ, ഫാർമസി 24×7. ഫിസിയോതെറാപ്പി 10 AM – 5 PM.")}</p></div>`;
  return head+list.map(s=>{
    const cancelled=s.change&&s.change.cancelled;
    return `<div class="opd-row">
      <div class="who">${avatar(s.doc,"sm")}<div><b>${esc(s.doc.combined?deptName(s.doc.dept[0])+" OPD":s.doc.name)}</b><span>${s.doc.combined?esc(s.doc.name):s.doc.dept.map(deptName).join(" · ")+(s.doc.from?` · ${esc(s.doc.from)}`:"")}</span></div></div>
      <div class="c-dept small">${s.doc.dept.map(deptName).join(" · ")}</div>
      <div class="c-hours hours">${cancelled?`<s>${fmt12(s.from)} – ${fmt12(s.to)}</s>`:`${fmt12(s.from)} – ${fmt12(s.to)}`}${s.change&&s.change.note?`<div class="xs muted" style="font-weight:500">${esc(s.change.note)}</div>`:""}</div>
      <div class="c-status">${statusBadge(s,cur,isToday)}</div>
      <div class="c-act">${cancelled?"":`<a class="btn btn-secondary btn-sm" href="#book" ${s.doc.combined?`data-book-dept="${s.doc.dept[0]}"`:`data-book-doc="${esc(s.doc.name)}"`} data-book-date="${iso(d)}">${L("Book","ബുക്ക് ചെയ്യുക")}<span class="sr-only"> ${esc(s.doc.name)}</span></a>`}</div>
    </div>`;}).join("");
}
function renderHeroCard(){
  if(!$("#hero-card"))return;
  const now=nowIST(),cur=now.getHours()*60+now.getMinutes();
  $("#hc-date").textContent=now.toLocaleDateString(loc(),{weekday:"long",day:"numeric",month:"long"});
  let items=sessionsOn(now).filter(s=>!(s.change&&s.change.cancelled)&&mins(s.to)>cur).map(s=>({s,d:now,i:0}));
  let label=L("Coming up today","ഇന്ന് ഇനി");
  if(!items.length){const t=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);items=sessionsOn(t).filter(s=>!(s.change&&s.change.cancelled)).map(s=>({s,d:t,i:1}));label=L("Tomorrow's OPD","നാളത്തെ ഒ.പി.")+" · "+fmtDate(t);}
  $("#hc-label").textContent=label;
  $("#hc-list").innerHTML=items.length?items.slice(0,4).map(({s,i})=>{
    const live=i===0&&cur>=mins(s.from);
    return `<li><span class="t">${fmt12(s.from)}</span><span class="n"><b>${esc(s.doc.combined?deptName(s.doc.dept[0])+" OPD":s.doc.name)}</b><span>${s.doc.combined?esc(s.doc.name):s.doc.dept.map(deptName).join(" · ")}</span></span>${live?`<span class="badge b-green">${L("Now","ഇപ്പോൾ")}</span>`:`<span class="small muted">${L("till","വരെ")} ${fmt12(s.to)}</span>`}</li>`;}).join("")+(items.length>4?`<li><a href="#today" class="small" style="font-weight:600">${L(`+${items.length-4} more — view OPD`,`+${items.length-4} കൂടി — ഒ.പി. കാണുക`)}</a></li>`:"")
    :`<li><span class="n"><b>${L("No specialist OPD scheduled","സ്പെഷ്യലിസ്റ്റ് ഒ.പി. ഇല്ല")}</b><span>${L("Casualty is open 24×7","കാഷ്വാലിറ്റി 24×7")}</span></span></li>`;
  const open=cur>=600&&cur<1020,p=$("#hc-physio");p.textContent=open?L("Open now · till 5 PM","ഇപ്പോൾ തുറന്നിരിക്കുന്നു"):L("10 AM – 5 PM","10 AM – 5 PM");p.className=open?"":"closed";
}
function renderToday(){
  const now=nowIST(),cur=now.getHours()*60+now.getMinutes();
  $("#today-date").textContent=now.toLocaleDateString(loc(),{weekday:"long",day:"numeric",month:"long",year:"numeric"});
  $("#today-list").innerHTML=opdRows(sessionsOn(now),now,true);
  const open=cur>=600&&cur<1020;
  const pb=$("#physio-badge"); pb.className="badge "+(open?"b-green":"b-gray"); pb.textContent=open?L("Open now","ഇപ്പോൾ തുറന്നിരിക്കുന്നു"):L("Closed now","ഇപ്പോൾ അടച്ചു");
}
let schedOffset=0;
function renderSchedule(){
  const now=nowIST();
  $("#days").innerHTML=[0,1,2,3,4,5,6].map(o=>{const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+o);
    return `<button role="tab" type="button" aria-selected="${o===schedOffset}" data-off="${o}">${o===0?L("Today","ഇന്ന്"):dayName(d.getDay())}<small>${d.toLocaleDateString(loc(),{day:"numeric",month:"short"})}</small></button>`;}).join("");
  const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+schedOffset);
  $("#sched-list").innerHTML=opdRows(sessionsOn(d),d,schedOffset===0);
}
let docType="all",docQ="",docDept="";
function renderDoctors(){
  const sel=$("#doc-dept"),v=sel.value||docDept;
  sel.innerHTML=`<option value="">${L("All departments","എല്ലാ വിഭാഗങ്ങളും")}</option>`+ACTIVE_DEPTS.filter(d=>DOCTORS.some(x=>x.dept.includes(d.id))).map(d=>`<option value="${d.id}">${esc(deptName(d.id))}</option>`).join("");
  sel.value=v; docDept=sel.value;
  $("#doc-search").placeholder=L("e.g. Swetha","ഉദാ: Swetha");
  const q=docQ.trim().toLowerCase();
  const list=DOCTORS.filter(d=>(docType==="all"||d.type===docType)&&(!docDept||d.dept.includes(docDept))&&(!q||d.name.toLowerCase().includes(q)));
  $("#doc-count").textContent=L(`Showing ${list.length} of ${DOCTORS.length} doctors`,`${DOCTORS.length} ഡോക്ടർമാരിൽ ${list.length} പേർ`);
  $("#doc-grid").innerHTML=list.length?list.map(d=>{
    const nx=nextSession(d);
    return `<article class="card doc">
      <div class="doc-top">${avatar(d,"lg")}<div style="min-width:0"><div class="doc-spec">${d.dept.map(deptName).join(" & ")}</div><h3 class="doc-name">${esc(d.name)}</h3>${d.title?`<div class="doc-qual doc-title" style="color:var(--text-2);font-weight:500">${esc(dTitle(d.title))}</div>`:""}${d.qual?`<div class="doc-qual doc-quals">${esc(d.qual)}</div>`:""}${d.from?`<div class="doc-qual doc-from">${L("Visiting from ","സന്ദർശനം: ")}${esc(d.from)}</div>`:""}</div></div>
      <div class="doc-sum"><span class="nx">${L("Next OPD","അടുത്ത ഒ.പി.")}: <b>${nx?`${dayWord(nx)}, ${fmt12(nx.s.from)}`:L("Call to confirm","വിളിച്ച് ഉറപ്പാക്കുക")}</b></span></div>
      <dl class="doc-more">
        <div><dt>${L("Consults","സമയം")}</dt><dd>${hoursText(d)}</dd></div>
        <div><dt>${L("Next OPD","അടുത്ത ഒ.പി.")}</dt><dd>${nx?`${dayWord(nx)}, ${fmt12(nx.s.from)}`:L("Call to confirm","വിളിച്ച് ഉറപ്പാക്കുക")}</dd></div>
        <div><dt>${L("Type","തരം")}</dt><dd>${d.type==="visiting"?L("Visiting","സന്ദർശകൻ")+(d.from?` — ${esc(d.from)}`:""):L("Resident","സ്ഥിരം")}</dd></div>
      </dl>
      <div class="doc-acts">${d.dept.includes("casualty")?`<a class="btn btn-danger-outline" href="tel:${CONFIG.phone}">${L("Call Casualty","കാഷ്വാലിറ്റിയിലേക്ക് വിളിക്കുക")}</a>`:`<a class="btn btn-primary" href="#book" data-book-doc="${esc(d.name)}">${L("Book","ബുക്ക് ചെയ്യുക")}<span class="bk-name">&nbsp;${L("with ","· ")}${esc(d.name.replace(/^Dr\.\s*/,"Dr "))}</span></a>`}<button type="button" class="btn btn-secondary doc-toggle" aria-expanded="false">${L("Details","വിവരങ്ങൾ")}</button></div>
    </article>`;}).join(""):`<div class="card empty" style="grid-column:1/-1"><p class="h4">${L("No doctor matches these filters","ഈ തിരച്ചിലിൽ ഡോക്ടർമാരില്ല")}</p><button class="btn btn-secondary btn-sm" type="button" id="clear-doc">${L("Clear filters","ഫിൽട്ടർ മാറ്റുക")}</button></div>`;
}
function renderDepts(){
  $("#dept-grid").innerHTML=ACTIVE_DEPTS.filter(d=>!d.service).map(d=>{
    let meta=dMeta(d.id);
    const dd=DOCTORS.filter(x=>x.dept.includes(d.id)&&x.dates).flatMap(x=>x.dates).filter(x=>x.date>=iso(nowIST())).sort((a,b)=>a.date.localeCompare(b.date))[0];
    if(dd) meta=L(`KMC Mangalore · next ${fmtDate(new Date(dd.date+"T00:00"))}, ${fmt12(dd.from)}`,`KMC മംഗലാപുരം · അടുത്തത് ${fmtDate(new Date(dd.date+"T00:00"))}`);
    if(d.id==="neuro"){const n=nextFirstSunday(nowIST());meta=L(`First Sunday monthly · next ${fmtDate(n)}`,`എല്ലാ മാസവും ആദ്യ ഞായർ · അടുത്തത് ${fmtDate(n)}`);}
    return `<button class="dept" type="button" data-dept="${d.id}"><span class="h4">${esc(deptName(d.id))}</span><p>${esc(dDesc(d.id))}</p>${meta?`<span class="meta">${esc(meta)}</span>`:""}</button>`;}).join("");
  $("#foot-depts").innerHTML=ACTIVE_DEPTS.filter(d=>!d.service).slice(0,6).map(d=>`<li><a href="#" data-dept="${d.id}">${esc(deptName(d.id))}</a></li>`).join("")+`<li><a href="#departments">${L("All departments","എല്ലാ വിഭാഗങ്ങളും")}</a></li>`;
}
let activeSym=null;
function renderFinder(){
  $("#sym").innerHTML=SYMPTOMS.map(s=>`<button type="button" class="${s.urgent?"urgent":""}" aria-pressed="${activeSym===s.k}" data-k="${s.k}">${esc(L(s.en,s.ml))}</button>`).join("");
  const s=SYMPTOMS.find(x=>x.k===activeSym),out=$("#finder-out");
  if(!s){out.innerHTML="";return;}
  if(s.urgent){out.innerHTML=`<div class="alert alert-danger"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg><div><strong>${L("Come to Casualty now","ഉടൻ കാഷ്വാലിറ്റിയിൽ എത്തുക")}</strong>${L("Casualty is open 24×7 with a doctor on duty. Call on the way.","കാഷ്വാലിറ്റി 24×7. വരുന്ന വഴിയിൽ വിളിക്കുക.")}<div class="btn-group" style="margin-top:10px"><a class="btn btn-danger btn-sm" href="tel:${CONFIG.phone}">${L("Call","വിളിക്കുക")} ${CONFIG.phoneDisplay}</a><a class="btn btn-secondary btn-sm maps-link" href="${CONFIG.mapsUrl}" target="_blank" rel="noopener">${L("Get Directions","വഴി കാണുക")}</a></div></div></div>`;return;}
  const nx=nextForDepts(s.to);
  out.innerHTML=`<div class="alert alert-info"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg><div><strong>${L("Suggested","നിർദ്ദേശിക്കുന്നത്")}: ${s.to.map(deptName).join(L(" or "," / "))}</strong>${nx?`${L("Next OPD","അടുത്ത ഒ.പി.")}: ${dayWord(nx)}, ${fmt12(nx.s.from)} – ${fmt12(nx.s.to)} · ${esc(nx.s.doc.name)}`:L("Call reception for the next clinic date.","അടുത്ത ക്ലിനിക് തീയതിക്ക് റിസപ്ഷനിൽ വിളിക്കുക.")}<div class="btn-group" style="margin-top:10px"><a class="btn btn-primary btn-sm" href="#book" data-book-dept="${s.to[0]}">${L("Book Appointment","അപ്പോയിന്റ്മെന്റ് ബുക്ക് ചെയ്യുക")}</a><button class="btn btn-secondary btn-sm" type="button" data-dept="${s.to[0]}">${L("About this department","വിഭാഗത്തെക്കുറിച്ച്")}</button></div></div></div>`;
}
function renderServices(){
  $("#svc-grid").innerHTML=SERVICES.map(s=>`<div class="card svc"><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[s.i]}</svg></span><div><h3 class="h4">${esc(L(s.t,s.ml))}</h3><p>${esc(L(s.d,SVC_ML[s.i]&&SVC_ML[s.i][0]))}</p><span class="hrs">${esc(L(s.h,SVC_ML[s.i]&&SVC_ML[s.i][1]))}</span></div></div>`).join("");
  if(CONFIG.photos.length){$("#gallery-wrap").hidden=false;$("#gallery").innerHTML=CONFIG.photos.map((p,i)=>`<img src="${esc(p)}" alt="Esens Hospital photo ${i+1}" loading="lazy" style="aspect-ratio:4/3;object-fit:cover;border-radius:12px;width:100%">`).join("");}
}
function renderBookSelects(){
  const ds=$("#b-dept"),v=ds.value;
  ds.innerHTML=`<option value="">${L("Select a department","വിഭാഗം തിരഞ്ഞെടുക്കുക")}</option>`+ACTIVE_DEPTS.filter(d=>d.id!=="casualty").map(d=>`<option value="${d.id}">${esc(deptName(d.id))}</option>`).join("")+`<option value="unsure">${L("Not sure — reception will help","ഉറപ്പില്ല — റിസപ്ഷൻ സഹായിക്കും")}</option>`;
  ds.value=v; renderBookDocs();
  const ls=$("#l-service"),lv=ls.value;
  ls.innerHTML=`<option value="">${L("Select","തിരഞ്ഞെടുക്കുക")}</option>`+LEAD_SERVICES.map(s=>`<option value="${s.v}">${esc(L(s.en,s.ml))}</option>`).join("");
  ls.value=lv;
}
function renderBookDocs(){
  const dept=$("#b-dept").value,sel=$("#b-doc"),v=sel.value;
  const docs=DOCTORS.filter(d=>!d.dept.includes("casualty")&&(!dept||dept==="unsure"||d.dept.includes(dept)));
  sel.innerHTML=`<option value="">${L("Any available doctor","ലഭ്യമായ ഡോക്ടർ")}</option>`+docs.map(d=>`<option value="${esc(d.name)}">${esc(d.name)}</option>`).join("");
  sel.value=docs.some(d=>d.name===v)?v:""; dateHint();
}
const docByName=n=>DOCTORS.find(d=>d.name===n);
function dateHint(){const d=docByName($("#b-doc").value);$("#b-date-h").innerHTML=d?`${L("Consults","സമയം")}: ${hoursText(d)}`:($("#b-dept").value==="physio"?L("Every day, 10 AM – 5 PM","ദിവസവും 10 AM – 5 PM"):"");}
function dateOk(doc,v){
  if(!doc||!v)return true;
  const[y,m,dd]=v.split("-").map(Number),d=new Date(y,m-1,dd);
  const ch=changeFor(doc,d); if(ch&&ch.cancelled) return false;
  if(doc.dates&&doc.dates.length) return doc.dates.some(x=>x.date===v);
  if(doc.deptSlots) return DEPT_SCHEDULE[doc.deptSlots].days.includes(d.getDay());
  if(doc.slots&&doc.slots.length) return doc.slots.some(s=>s.days.includes(d.getDay()));
  if(doc.monthly) return isFirstSunday(d);
  return true;
}
// First date from today (IST) on which the chosen doctor consults; today when no doctor is chosen.
function nextValidDate(doc){const t=nowIST();t.setHours(0,0,0,0);for(let i=0;i<120;i++){const d=new Date(t);d.setDate(t.getDate()+i);const v=iso(d);if(dateOk(doc,v))return v;}return iso(t);}
function setDefaultDate(){const el=$("#b-date"),doc=docByName($("#b-doc").value);if(!el.value||!dateOk(doc,el.value)||el.value<iso(nowIST()))el.value=nextValidDate(doc);}
function bindLinks(){
  const WA={general:"Hello Esens Hospital, I'd like to book an appointment.",inpatient:"Hello Esens Hospital, I'd like to ask about inpatient admission / a private suite."};
  $$("[data-wa]").forEach(a=>{a.href=waUrl(WA[a.dataset.wa]||WA.general);a.target="_blank";a.rel="noopener";});
  $$(".maps-link").forEach(a=>{a.href=CONFIG.mapsUrl;a.target="_blank";a.rel="noopener";});
  $$(".reviews-link").forEach(a=>{a.href=CONFIG.reviewsUrl;a.target="_blank";a.rel="noopener";});
}
function renderAll(){renderHeroCard();renderToday();renderSchedule();renderDoctors();renderDepts();renderFinder();renderServices();renderBookSelects();bindLinks();}

/* ===================== MODALS ===================== */
let lastFocus=null;
const PAGES={
 privacy:["Privacy notice",`<p>When you fill in a form, Esens Hospital receives only what you type: name, mobile number, the department or service you choose and any notes. We use it to reply to your request by phone or WhatsApp.</p><h3 class="h4">Website analytics</h3><p>We use Google Analytics to count visits and see which pages and buttons are used. It does not tell us who you are, and we never send your name, number or form details to Google.</p><h3 class="h4">Your choices</h3><p>Reply STOP to any WhatsApp message to stop further messages. To see, correct or delete your details, email care@esens.in or call +91 62357 69975.</p><p class="small muted">Written with India's Digital Personal Data Protection Act, 2023 in mind. To be reviewed by the hospital's legal adviser.</p>`],
 terms:["Terms of use",`<p>Doctor timings and clinic dates on this website can change, particularly on holidays. Confirm with reception before travelling. An online request is not a confirmed appointment.</p>`],
 disclaimer:["Medical disclaimer",`<p>Information on this website, including the department guide, is general information and not medical advice or a diagnosis. In an emergency come directly to Casualty or call +91 62357 69975.</p>`],
 careers:["Careers",`<p>We hire doctors, nurses, lab and X-ray technicians, pharmacists, physiotherapists and front-office staff from time to time. Email your CV to <a href="mailto:care@esens.in">care@esens.in</a> with the role in the subject line.</p>`],
 enquiry:["Send an Enquiry",`<form id="enq-form" class="form-grid" novalidate>
   <div class="field"><label for="e-name">Your name <span class="req" aria-hidden="true">*</span></label><input class="input" id="e-name" name="name" maxlength="80" aria-describedby="e-name-e"><span class="error-text" id="e-name-e"></span></div>
   <div class="field"><label for="e-phone">Mobile number <span class="req" aria-hidden="true">*</span></label><div class="input-group"><span class="addon">+91</span><input class="input" id="e-phone" name="phone" type="tel" inputmode="numeric" maxlength="10" aria-describedby="e-phone-e"></div><span class="error-text" id="e-phone-e"></span></div>
   <div class="field"><label for="e-kind">Type</label><select class="select" id="e-kind" name="kind"><option>General enquiry</option><option>Feedback</option><option>Complaint</option><option>Suggestion</option></select></div>
   <div class="field"><label for="e-msg">Message <span class="req" aria-hidden="true">*</span></label><textarea class="textarea" id="e-msg" name="message" maxlength="800" aria-describedby="e-msg-e"></textarea><span class="error-text" id="e-msg-e"></span></div>
   <div class="field"><label class="check"><input type="checkbox" name="consent" id="e-consent"><span>I agree that Esens Hospital may contact me about this message.</span></label><span class="error-text" id="e-consent-e"></span></div>
   <button class="btn btn-primary" type="submit">Send Enquiry</button></form><div class="result" id="enq-result" tabindex="-1"></div>`]
};
function openModal(title,html){
  lastFocus=document.activeElement;
  $("#modal-title").innerHTML=`<h2 class="h2" id="modal-h">${title}</h2>`;
  $("#modal-body").innerHTML=html;
  $("#modal").classList.add("show"); document.body.style.overflow="hidden";
  setTimeout(()=>($("#modal-body input,#modal-body a,#modal-body button")||$("#modal [data-close]")).focus(),20);
  const f=$("#enq-form"); if(f) f.addEventListener("submit",onEnquiry);
}
function closeModal(){if(!$("#modal").classList.contains("show"))return;$("#modal").classList.remove("show");document.body.style.overflow="";lastFocus&&lastFocus.focus&&lastFocus.focus();}
function openDept(id){
  const d=DEPT[id],docs=DOCTORS.filter(x=>x.dept.includes(id)),nx=nextForDepts([id]);
  openModal(esc(deptName(id)),`<p style="margin-top:0">${esc(dDesc(id))}</p>
   ${d.treats.length?`<h3 class="h4">${id==="paed"?L("Services","സേവനങ്ങൾ"):L("Areas of care","ചികിത്സാ മേഖലകൾ")}</h3><ul>${dTreats(id).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}
   ${docs.length?`<h3 class="h4" style="margin-top:16px">${L("Doctors","ഡോക്ടർമാർ")}</h3><div class="stack-2" style="margin-top:8px">${docs.map(x=>`<div class="row" style="align-items:flex-start">${avatar(x,"sm")}<div><b>${esc(x.name)}</b>${x.title?`<div class="small muted">${esc(dTitle(x.title))}</div>`:""}${x.qual?`<div class="small muted">${esc(x.qual)}</div>`:""}<div class="small">${hoursText(x)}</div></div></div>`).join("")}</div>`:""}
   ${DEPT_SCHEDULE[id]?`<p><b>${L("Department OPD","വിഭാഗം ഒ.പി.")}: ${daysText(DEPT_SCHEDULE[id].days)} · ${fmt12(DEPT_SCHEDULE[id].from)} – ${fmt12(DEPT_SCHEDULE[id].to)}</b></p>`:""}${id==="physio"?`<p><b>${L("Every day, 10 AM – 5 PM","ദിവസവും 10 AM – 5 PM")}</b></p>`:""}
   <div class="alert alert-info" style="margin-top:16px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><div>${nx?`<strong>${L("Next OPD","അടുത്ത ഒ.പി.")}</strong>${dayWord(nx)}, ${fmt12(nx.s.from)} – ${fmt12(nx.s.to)} · ${esc(nx.s.doc.name)}`:id==="casualty"?`<strong>${L("Open 24×7","24×7 തുറന്നിരിക്കുന്നു")}</strong>`:`<strong>${L("Clinic dates","ക്ലിനിക് തീയതികൾ")}</strong>${L("Call reception to confirm the next date.","അടുത്ത തീയതിക്ക് റിസപ്ഷനിൽ വിളിക്കുക.")}`}</div></div>
   <div class="btn-group" style="margin-top:20px">${id==="casualty"?`<a class="btn btn-danger" href="tel:${CONFIG.phone}">${L("Call Casualty","കാഷ്വാലിറ്റിയിലേക്ക് വിളിക്കുക")}</a>`:`<a class="btn btn-primary" href="#book" data-book-dept="${id}">${L("Book Appointment","അപ്പോയിന്റ്മെന്റ് ബുക്ക് ചെയ്യുക")}</a>`}<a class="btn btn-secondary" href="${waUrl(`Hello Esens Hospital, I'd like details about ${d.en}.`)}" target="_blank" rel="noopener">${L("Ask on WhatsApp","വാട്സ്ആപ്പിൽ ചോദിക്കുക")}</a></div>`);
}

/* ===================== FORMS ===================== */
const ERR={name:()=>L("Enter the name","പേര് നൽകുക"),phone:()=>L("Enter a 10-digit mobile number starting with 6, 7, 8 or 9","6, 7, 8, 9 ൽ തുടങ്ങുന്ന 10 അക്ക നമ്പർ നൽകുക"),pick:()=>L("Choose an option","ഒന്ന് തിരഞ്ഞെടുക്കുക"),consent:()=>L("Tick this box so we can contact you","ബന്ധപ്പെടാൻ ഈ ബോക്സ് ടിക്ക് ചെയ്യുക"),msg:()=>L("Write your message","സന്ദേശം എഴുതുക")};
function setErr(id,msg){const el=$("#"+id),e=$("#"+id+"-e");if(e)e.textContent=msg||"";const f=el&&el.closest(".field");if(f)f.classList.toggle("invalid",!!msg);if(el)el.setAttribute("aria-invalid",msg?"true":"false");return !msg;}
const validPhone=v=>/^[6-9]\d{9}$/.test(v);
$$('input[type="tel"]').forEach(i=>i.addEventListener("input",()=>{i.value=i.value.replace(/\D/g,"").slice(0,10);}));
async function post(payload){if(!CONFIG.leadWebhook)return false;try{await fetch(CONFIG.leadWebhook,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload)});return true;}catch(e){return false;}}
function focusFirstError(form){const f=form.querySelector('[aria-invalid="true"]');if(f)f.focus();}

async function onBook(e){
  e.preventDefault(); const f=e.target,fd=new FormData(f); if(fd.get("company"))return;
  const name=fd.get("name").trim(),phone=fd.get("phone").trim(),dept=fd.get("dept"),doctor=fd.get("doctor"),date=fd.get("date");
  let ok=setErr("b-name",name?"":ERR.name());
  ok=setErr("b-phone",validPhone(phone)?"":ERR.phone())&&ok;
  ok=setErr("b-dept",dept?"":ERR.pick())&&ok;
  let de="";
  if(date){const t=nowIST();t.setHours(0,0,0,0);const[y,m,dd]=date.split("-").map(Number);
    if(new Date(y,m-1,dd)<t) de=L("Choose today or a later date","ഇന്നോ പിന്നീടോ ഉള്ള തീയതി തിരഞ്ഞെടുക്കുക");
    else if(!dateOk(docByName(doctor),date)) de=L(`${doctor} does not consult on that date. ${docByName(doctor).dates?"Choose a confirmed clinic date shown above, or call reception for other dates.":"See the consulting days above."}`,"ഈ തീയതിയിൽ ഡോക്ടർ ലഭ്യമല്ല.");}
  ok=setErr("b-date",de)&&ok;
  ok=setErr("b-consent",f.consent.checked?"":ERR.consent())&&ok;
  if(!ok){focusFirstError(f);return;}
  const btn=f.querySelector("[type=submit]");btn.disabled=true;btn.textContent=L("Sending…","അയയ്ക്കുന്നു…");
  const ref=genRef("AP"),deptLabel=dept==="unsure"?"Not sure":DEPT[dept].en;
  const payload={type:"appointment",ref,name,phone:"+91"+phone,age:fd.get("age")||"",patient:fd.get("who"),department:deptLabel,doctor:doctor||"Any",date:date||"Flexible",notes:(fd.get("notes")||"").trim(),lang:LANG,consent:true,ts:new Date().toISOString()};
  const msg=`Appointment request\nRef: ${ref}\nName: ${name}\nMobile: +91 ${phone}${payload.age?`\nAge: ${payload.age}`:""}\nDepartment: ${deptLabel}\nDoctor: ${payload.doctor}\nPreferred date: ${payload.date}${payload.notes?`\nReason: ${payload.notes}`:""}`;
  let waOpened=false;try{waOpened=!!window.open(waUrl(msg),"_blank");}catch(err){}
  const sent=await post(payload);
  track("appointment_request",{form:"appointment",department:dept,doctor_selected:doctor?"yes":"no"});
  f.hidden=true;
  $$("#book-steps li").forEach((li,i)=>{li.className=i===0?"done":i===1?"current":"";});
  const r=$("#book-result");r.classList.add("show");
  r.innerHTML=`<span class="badge b-blue">${L("Request received — not yet confirmed","അഭ്യർത്ഥന ലഭിച്ചു — ഇനിയും ഉറപ്പായിട്ടില്ല")}</span>
   <h3 class="h2" style="margin:12px 0 6px;font-size:24px">${sent?L("We've received your request","നിങ്ങളുടെ അഭ്യർത്ഥന ലഭിച്ചു"):L("One more step: press Send in WhatsApp","ഒരു ചുവട് കൂടി: വാട്സ്ആപ്പിൽ Send അമർത്തുക")}</h3>
   <p class="muted" style="margin:0 0 12px">${sent?(L("Reception will call or WhatsApp you to confirm a time. Your appointment is confirmed only after that.","സമയം ഉറപ്പാക്കാൻ റിസപ്ഷൻ വിളിക്കും / വാട്സ്ആപ്പ് ചെയ്യും. അതിന് ശേഷം മാത്രമേ അപ്പോയിന്റ്മെന്റ് ഉറപ്പാകൂ.")+" "+(waOpened?L("WhatsApp has also opened with your request typed in: press Send there too.","നിങ്ങളുടെ അഭ്യർത്ഥന ടൈപ്പ് ചെയ്ത നിലയിൽ വാട്സ്ആപ്പും തുറന്നിട്ടുണ്ട്: അവിടെയും Send അമർത്തുക."):L("You can also send it on WhatsApp below.","താഴെയുള്ള ബട്ടൺ വഴി വാട്സ്ആപ്പിലും അയയ്ക്കാം."))):L("WhatsApp has opened with your request already typed. Press Send so reception receives it; they will reply to confirm a time. If WhatsApp did not open, tap the button below.","നിങ്ങളുടെ അഭ്യർത്ഥന ടൈപ്പ് ചെയ്ത നിലയിൽ വാട്സ്ആപ്പ് തുറന്നിട്ടുണ്ട്. റിസപ്ഷനിൽ ലഭിക്കാൻ Send അമർത്തുക; സമയം ഉറപ്പാക്കി മറുപടി ലഭിക്കും. വാട്സ്ആപ്പ് തുറന്നില്ലെങ്കിൽ താഴെയുള്ള ബട്ടൺ അമർത്തുക.")}</p>
   <dl class="stack-2" style="margin:0 0 16px;padding:12px 16px;background:var(--gray-50);border:1px solid var(--border);border-radius:8px;font-size:14.5px">
     <div class="row between"><dt class="muted">${L("Reference","റഫറൻസ്")}</dt><dd style="margin:0"><span class="ref">${ref}</span></dd></div>
     <div class="row between"><dt class="muted">${L("Patient","രോഗി")}</dt><dd style="margin:0;font-weight:600">${esc(name)}</dd></div>
     <div class="row between"><dt class="muted">${L("Department","വിഭാഗം")}</dt><dd style="margin:0;font-weight:600">${esc(dept==="unsure"?L("Not sure","ഉറപ്പില്ല"):deptName(dept))}</dd></div>
     <div class="row between"><dt class="muted">${L("Doctor","ഡോക്ടർ")}</dt><dd style="margin:0;font-weight:600">${esc(doctor||L("Any available","ലഭ്യമായ ഡോക്ടർ"))}</dd></div>
     <div class="row between"><dt class="muted">${L("Preferred date","തീയതി")}</dt><dd style="margin:0;font-weight:600">${date?fmtDate(new Date(date+"T00:00")):L("Flexible","ഏത് ദിവസവും")}</dd></div>
   </dl>
   <div class="btn-group"><a class="btn ${sent?"btn-secondary":"btn-primary"}" href="${waUrl(msg)}" target="_blank" rel="noopener">${sent?L("Send on WhatsApp","വാട്സ്ആപ്പിൽ അയയ്ക്കുക"):L("Send on WhatsApp","വാട്സ്ആപ്പിൽ അയയ്ക്കുക")}</a><button class="btn btn-secondary" type="button" id="book-again">${L("Book another appointment","മറ്റൊരു അപ്പോയിന്റ്മെന്റ് ബുക്ക് ചെയ്യുക")}</button></div>`;
  r.focus();
  $("#book-again").onclick=()=>{f.reset();$("#b-name").value=name;$("#b-phone").value=phone;btn.disabled=false;btn.textContent=L("Send Appointment Request","അപ്പോയിന്റ്മെന്റ് അഭ്യർത്ഥന അയയ്ക്കുക");f.hidden=false;r.classList.remove("show");r.innerHTML="";$$("#book-steps li").forEach((li,i)=>li.className=i===0?"current":"");renderBookDocs();setDefaultDate();setErr("b-date","");$("#b-dept").focus();};
}
async function onLead(e){
  e.preventDefault(); const f=e.target,fd=new FormData(f); if(fd.get("company"))return;
  const name=fd.get("name").trim(),phone=fd.get("phone").trim(),svc=fd.get("service");
  let ok=setErr("l-name",name?"":ERR.name());
  ok=setErr("l-phone",validPhone(phone)?"":ERR.phone())&&ok;
  ok=setErr("l-service",svc?"":ERR.pick())&&ok;
  ok=setErr("l-consent",f.consent.checked?"":ERR.consent())&&ok;
  if(!ok){focusFirstError(f);return;}
  const s=LEAD_SERVICES.find(x=>x.v===svc),ref=genRef("ES");
  const sent=await post({type:"lead",ref,name,phone:"+91"+phone,service:s.en,serviceId:svc,lang:fd.get("lang"),consent:true,consentText:"Agreed to be contacted on WhatsApp/phone about the selected service; can reply STOP.",ts:new Date().toISOString()});
  track("generate_lead",{form:"whatsapp_info",service:svc});
  if(!sent)openWA(waUrl(`Hello Esens Hospital, I'm ${name}. I'd like details about: ${s.en}. (Ref ${ref})`));
  f.hidden=true; const r=$("#lead-result"); r.classList.add("show");
  r.innerHTML=`<span class="badge b-blue">${L("Request received","അഭ്യർത്ഥന ലഭിച്ചു")}</span><h3 class="h2" style="margin:12px 0 6px;font-size:24px">${sent?L("Thank you — check your WhatsApp","നന്ദി — വാട്സ്ആപ്പ് നോക്കൂ"):L("One more step","ഒരു ചുവട് കൂടി")}</h3>
   <p class="muted" style="margin:0 0 16px">${sent?L(`Reception will send details about ${esc(s.en)} to +91 ${phone}.`,`വിവരങ്ങൾ +91 ${phone} ലേക്ക് അയയ്ക്കും.`):L("WhatsApp has opened with your question typed. Press Send so reception receives it. If it did not open, tap below.","നിങ്ങളുടെ ചോദ്യം ടൈപ്പ് ചെയ്ത നിലയിൽ വാട്സ്ആപ്പ് തുറന്നിട്ടുണ്ട്. റിസപ്ഷനിൽ ലഭിക്കാൻ Send അമർത്തുക. തുറന്നില്ലെങ്കിൽ താഴെ ടാപ്പ് ചെയ്യുക.")}</p>
   <div class="btn-group"><a class="btn ${sent?"btn-secondary":"btn-primary"}" href="${waUrl(`Hello Esens Hospital, I'm ${name}. I'd like details about: ${s.en}. (Ref ${ref})`)}" target="_blank" rel="noopener">${L("Open WhatsApp","വാട്സ്ആപ്പ് തുറക്കുക")}</a><button class="btn btn-ghost" type="button" id="lead-again">${L("Ask something else","മറ്റൊന്ന് ചോദിക്കുക")}</button></div>`;
  r.focus();
  $("#lead-again").onclick=()=>{f.reset();f.hidden=false;r.classList.remove("show");r.innerHTML="";$("#l-name").focus();};
}
async function onEnquiry(e){
  e.preventDefault(); const f=e.target,fd=new FormData(f);
  const name=fd.get("name").trim(),phone=fd.get("phone").trim(),msg=fd.get("message").trim();
  let ok=setErr("e-name",name?"":ERR.name()); ok=setErr("e-phone",validPhone(phone)?"":ERR.phone())&&ok; ok=setErr("e-msg",msg?"":ERR.msg())&&ok; ok=setErr("e-consent",f.consent.checked?"":ERR.consent())&&ok;
  if(!ok){focusFirstError(f);return;}
  const ref=genRef("EQ"),sent=await post({type:"enquiry",ref,name,phone:"+91"+phone,kind:fd.get("kind"),message:msg,consent:true,ts:new Date().toISOString()});
  track("enquiry_submit",{form:"enquiry",type:fd.get("kind")});
  if(!sent)openWA(waUrl(`${fd.get("kind")} from ${name} (+91 ${phone}):\n${msg}\nRef: ${ref}`));
  f.hidden=true; const r=$("#enq-result"); r.classList.add("show");
  r.innerHTML=`<div class="alert alert-success"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12l5 5 9-10"/></svg><div><strong>${sent?"Enquiry received":"Almost done"}</strong>Reference <span class="ref">${ref}</span>. ${sent?"We'll get back to you.":"WhatsApp has opened with your message typed. Press Send so we receive it, or tap below if it did not open."}</div></div><a class="btn btn-primary" style="margin-top:12px" href="${waUrl(`${fd.get("kind")} from ${name} (+91 ${phone}):\n${msg}\nRef: ${ref}`)}" target="_blank" rel="noopener">${sent?"Also send on WhatsApp":"Send on WhatsApp"}</a>`;
  r.focus();
}

/* ===================== EVENTS ===================== */
document.addEventListener("click",e=>{
  const a=e.target.closest("a,button"); if(!a) return;
  const href=a.getAttribute("href")||"";
  // analytics (anonymous)
  if(href.startsWith("tel:"))track("call_click",{link_location:(a.closest("section,header,footer,nav,.modal")||{}).id||"page"});
  else if(href.includes("wa.me/"))track("whatsapp_click",{});
  else if(a.classList.contains("maps-link"))track("directions_click",{});
  else if(a.classList.contains("reviews-link"))track("reviews_click",{});
  if(a.matches("[data-lang]")){applyLang(a.dataset.lang);track("language_switch",{language:a.dataset.lang});return;}
  if(a.matches("[data-open]")){e.preventDefault();const[t,h]=PAGES[a.dataset.open];openModal(t,h);return;}
  if(a.matches("[data-dept]")){e.preventDefault();openDept(a.dataset.dept);track("department_view",{department:a.dataset.dept});return;}
  if(a.matches("[data-k]")){activeSym=activeSym===a.dataset.k?null:a.dataset.k;renderFinder();bindLinks();if(activeSym)track("symptom_select",{symptom:activeSym});return;}
  if(a.matches("[data-close]")){closeModal();return;}
  if(a.matches("[data-book-dept]")){closeModal();$("#b-dept").value=a.dataset.bookDept;renderBookDocs();if(a.dataset.bookDate)$("#b-date").value=a.dataset.bookDate;}
  if(a.matches("[data-book-doc]")){closeModal();const d=docByName(a.dataset.bookDoc);if(d){$("#b-dept").value=d.dept[0];renderBookDocs();$("#b-doc").value=d.name;dateHint();if(a.dataset.bookDate)$("#b-date").value=a.dataset.bookDate;}}
  if(a.matches(".doc-toggle")){const c=a.closest(".doc"),o=c.classList.toggle("open");a.setAttribute("aria-expanded",String(o));a.textContent=o?L("Hide","മറയ്ക്കുക"):L("Details","വിവരങ്ങൾ");return;}
  if(a.matches("#clear-doc")){docType="all";docQ="";docDept="";$("#doc-search").value="";$("#doc-dept").value="";$$("#doc-type button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.type==="all")));renderDoctors();return;}
  if(a.matches(".menu-btn")){const o=$("#nav").classList.toggle("open");a.setAttribute("aria-expanded",String(o));a.setAttribute("aria-label",o?"Close menu":"Open menu");return;}
  if(a.closest("#nav")){$("#nav").classList.remove("open");$(".menu-btn").setAttribute("aria-expanded","false");}
});
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal();});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){closeModal();if($("#nav").classList.contains("open")){$("#nav").classList.remove("open");$(".menu-btn").setAttribute("aria-expanded","false");$(".menu-btn").focus();}}
  if(e.key==="Tab"&&$("#modal").classList.contains("show")){const f=$$("#modal a,#modal button,#modal input,#modal select,#modal textarea").filter(x=>!x.disabled&&x.offsetParent);if(!f.length)return;const first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
});
$("#days").addEventListener("click",e=>{const b=e.target.closest("[data-off]");if(!b)return;schedOffset=+b.dataset.off;renderSchedule();$(`#days [data-off="${schedOffset}"]`).focus();});
$("#days").addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight"].includes(e.key))return;schedOffset=(schedOffset+(e.key==="ArrowRight"?1:6))%7;renderSchedule();$(`#days [data-off="${schedOffset}"]`).focus();});
$("#doc-type").addEventListener("click",e=>{const b=e.target.closest("[data-type]");if(!b)return;docType=b.dataset.type;$$("#doc-type button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));renderDoctors();});
$("#doc-search").addEventListener("input",e=>{docQ=e.target.value;renderDoctors();});
$("#doc-dept").addEventListener("change",e=>{docDept=e.target.value;renderDoctors();});
$("#b-dept").addEventListener("change",()=>{renderBookDocs();setDefaultDate();dateHint();setErr("b-dept","");setErr("b-date","");});
$("#b-doc").addEventListener("change",()=>{setDefaultDate();dateHint();setErr("b-date","");});
$("#b-date").addEventListener("change",()=>{const d=docByName($("#b-doc").value),v=$("#b-date").value;setErr("b-date",dateOk(d,v)?"":L(`${d.name} does not consult on that date. ${d.dates?"Choose a confirmed clinic date shown above, or call reception for other dates.":"See the consulting days above."}`,"ഈ തീയതിയിൽ ഡോക്ടർ ലഭ്യമല്ല."));});
$("#book-form").addEventListener("submit",onBook);
$("#lead-form").addEventListener("submit",onLead);
// keep the mobile action bar out of the way while typing
document.addEventListener("focusin",e=>{if(e.target.matches("input:not([type=checkbox]),select,textarea"))document.body.classList.add("typing");});
document.addEventListener("focusout",()=>setTimeout(()=>{if(!document.activeElement||!document.activeElement.matches("input:not([type=checkbox]),select,textarea"))document.body.classList.remove("typing");},50));

/* ===================== INIT ===================== */
(function(){
  $("#yr").textContent=new Date().getFullYear();
  $("#b-date").min=iso(nowIST());setDefaultDate();
  if(CONFIG.googleRating){const r=$("#g-rating");r.hidden=false;r.innerHTML=`<a class="reviews-link" href="${CONFIG.reviewsUrl}" style="color:var(--text-2);text-decoration:none"><span aria-hidden="true" style="color:#B54708">★</span> <b style="color:var(--text)">${CONFIG.googleRating.stars}</b> on Google · <span style="text-decoration:underline">${CONFIG.googleRating.count} reviews</span></a>`;bindLinks();}
  if(CONFIG.heroPhoto){$("#hero-side").innerHTML=`<figure class="photo hero-photo" style="margin:0"><img src="${esc(CONFIG.heroPhoto)}" srcset="${esc(CONFIG.heroPhotoSmall||CONFIG.heroPhoto)} 900w, ${esc(CONFIG.heroPhoto)} 1600w" sizes="(max-width: 900px) 100vw, 560px" width="1600" height="900" fetchpriority="high" alt="Esens Hospital building near the New Bus Stand, Mathamangalam"><figcaption class="photo-cap"><b data-i18n="photo_cap_t">Esens Hospital</b><span data-i18n="photo_cap">Near New Bus Stand, Mathamangalam (M.M. Bazar), Kannur 670306</span></figcaption></figure>`;}
  let embedded=true;try{embedded=window.self!==window.top;}catch(e){}
  if(!embedded&&CONFIG.mapsEmbed){const i=document.createElement("iframe");i.src=CONFIG.mapsEmbed;i.loading="lazy";i.title="Map showing Esens Hospital";i.referrerPolicy="no-referrer-when-downgrade";$("#map").appendChild(i);}
  let saved="en";try{saved=localStorage.getItem("esens-lang")||"en";}catch(e){}
  applyLang(saved);
  setInterval(()=>{renderToday();renderHeroCard();},60000);
})();

import { useState, useMemo, useRef } from "react";
import { CAREER_DATA, PATHWAY_DATA, ABROAD_DATA } from "./careerData";
import AdvancedAnalysis from "./AdvancedAnalysis";

import PlatformStatus from "./components/PlatformStatus.jsx";
import AuthPanel from "./components/AuthPanel.jsx";
import CompanyWorkspace from "./components/CompanyWorkspace.jsx";
import AdminWorkspace from "./components/AdminWorkspace.jsx";
import AIResumeAnalyzer from "./components/AIResumeAnalyzer.jsx";
import AICareerMentor from "./components/AICareerMentor.jsx";
import EligibilityWorkspace from "./components/EligibilityWorkspace.jsx";
import JobBoard from "./components/JobBoard.jsx";
import StudentCareerHub from "./components/StudentCareerHub.jsx";
import { useAuth } from "./contexts/AuthContext.jsx";
// ── Theme system ──────────────────────────────────────────────────────────────
const DARK_THEME = {
  bg:"#171a1f", card:"#20252c", cardBorder:"#343b45",
  accent:"#e07865", teal:"#67b6a8", gold:"#d7ad69",
  lavender:"#b6a3d6", mint:"#79bd9b", sky:"#8ab3d2",
  pink:"#d99aaa", orange:"#d79b70",
  textPrimary:"#f2eee9", textSecondary:"#b8b4ae", textMuted:"#858b94",
  navBg:"#1b2026", inputBg:"#171a1f", isDark:true,
};
const LIGHT_THEME = {
  bg:"#f7f5f1", card:"#ffffff", cardBorder:"#e6e1d9",
  accent:"#c44d3d", teal:"#327a72", gold:"#a97732",
  lavender:"#7861a8", mint:"#39856a", sky:"#4c779d",
  pink:"#b86c83", orange:"#b9784b",
  textPrimary:"#202a35", textSecondary:"#586474", textMuted:"#8a929c",
  navBg:"#fffdfb", inputBg:"#f8f6f2", isDark:false,
};


const CATEGORIES = [...new Set(CAREER_DATA.map(c=>c.Category))].sort();

const SESSIONS = [
  {id:"home",       label:"🏠 Home"},
  {id:"careerhub",  label:"✨ Career Hub"},
  {id:"assessment", label:"🧠 Career Test"},
  {id:"coursetest", label:"📚 Course Test"},
  {id:"results",    label:"📊 My Results"},
  {id:"eligibility",label:"✓ Eligibility"},
  {id:"advanced",   label:"🔬 Advanced Analysis"},
  {id:"advresults", label:"⭐ Adv. Results"},
  {id:"dashboard",  label:"📈 Dashboard"},
  {id:"explore",    label:"🔍 Explore Careers"},
  {id:"pathway",    label:"🛤 Career Pathway"},
  {id:"compare",    label:"⚖️ Compare Roles"},
  {id:"colleges",   label:"🏛 Top Colleges"},
  {id:"simulation", label:"💼 Job Simulation"},
  {id:"jobmarket5", label:"📉 5-Year Forecast"},
  {id:"govtjobs",   label:"🏛 Govt & Exams"},
  {id:"abroad",     label:"✈️ Study Abroad"},
  {id:"jobs",       label:"💼 Job Market"},
  {id:"opportunities",label:"🧭 Find Jobs"},
  {id:"resume",     label:"📄 Resume Builder"},
  {id:"planner",    label:"📅 Study Planner"},
  {id:"internship", label:"🎓 Courses"},
  {id:"platform",   label:"⚙️ Platform"},
];

const ASSESSMENT_MODULES = [
  {id:"analytical",title:"Analytical Reasoning",subtitle:"Logic & Pattern Recognition",color:"#60a5fa",
    _allQuestions:[
      // ── Level 1: Basic ──
      {q:"If A > B and B > C, which is definitely true?",opts:["A > C","C > A","A = C","Cannot determine"],ans:0},
      {q:"Complete: 2, 6, 12, 20, 30, ?",opts:["40","42","44","46"],ans:1},
      {q:"All cats are animals. Some animals are pets. Therefore:",opts:["All cats are pets","Some cats may be pets","No cats are pets","Cannot be determined"],ans:1},
      {q:"Next in series: △ ◇ △△ ◇◇ △△△ ◇◇◇ ?",opts:["△△△△","◇◇◇◇","△◇","◇△△"],ans:0},
      {q:"If ROSE = 6521, CHAIR = 73456. What is RICE?",opts:["6432","6452","6532","6542"],ans:1},
      {q:"Dog is to Kennel as Bird is to?",opts:["Cage","Forest","Nest","Tree"],ans:2},
      {q:"Pointing to a photo, a man says 'His mother is the only daughter of my mother.' How is the man related to the person in photo?",opts:["Father","Uncle","Grandfather","Brother"],ans:0},
      {q:"Find the missing number: 2, 4, 8, 16, ?, 64",opts:["24","28","32","36"],ans:2},
      {q:"Choose the odd one: Monday, Thursday, Sunday, October",opts:["Monday","Thursday","Sunday","October"],ans:3},
      {q:"If South-East becomes North, then West becomes?",opts:["South-East","North-East","South-West","North-West"],ans:1},
      // ── Level 2: Medium ──
      {q:"Find the odd one out: 16, 25, 36, 48, 64, 81",opts:["25","48","64","81"],ans:1},
      {q:"A is B's sister. B is C's brother. C is D's father. How is A related to D?",opts:["Aunt","Mother","Sister","Grandmother"],ans:0},
      {q:"In a row of 40 students, Riya is 11th from left and Priya is 31st from right. How many students are between them?",opts:["0","1","2","3"],ans:0},
      {q:"Series: 1, 4, 9, 16, 25, 36, ? (pattern: n²)",opts:["42","49","48","56"],ans:1},
      {q:"If 5 workers build 5 houses in 5 days, how many days for 1 worker to build 1 house?",opts:["1","5","10","25"],ans:1},
      {q:"A man walks 5km North, 3km East, 5km South, 3km West. Where is he relative to start?",opts:["Back at start","3km East","5km North","3km West"],ans:0},
      {q:"6 people shake hands with each other exactly once. Total handshakes?",opts:["12","15","18","21"],ans:1},
      {q:"Series: 3, 6, 10, 15, 21, ?",opts:["26","27","28","30"],ans:2},
      {q:"If COMPUTER = 73458692, what is MUTE?",opts:["4892","4296","4592","4962"],ans:0},
      {q:"Statements: All roses are flowers. Some flowers fade. Conclusion: Some roses fade.",opts:["Definitely true","Possibly true","Definitely false","Cannot determine"],ans:3},
      // ── Level 3: Hard ──
      {q:"A clock shows 3:15. What is the angle between hour and minute hands?",opts:["0°","7.5°","15°","22.5°"],ans:1},
      {q:"Series: 2, 3, 5, 8, 13, 21, ? (Fibonacci-like but starts at 2)",opts:["29","33","34","35"],ans:2},
      {q:"If 'TRAIN' is coded as 'GIZVA' (T→G, R→I, A→Z, I→V, N→A), what is 'BRAIN'?",opts:["YIZVA","YRIVA","BZIVA","BIAVA"],ans:0},
      {q:"In a competition, if you overtake the person in 3rd place, what position are you in?",opts:["1st","2nd","3rd","4th"],ans:2},
      {q:"All P are Q. Some Q are R. No R is S. Which is definitely true?",opts:["Some P are R","No P is S","Some Q are not S","All Q are P"],ans:2},
      {q:"A mirror is placed at 3 o'clock position. The image of 8:20 on a clock is?",opts:["3:40","4:40","3:20","4:20"],ans:0},
      {q:"Series: 1, 3, 7, 15, 31, ? (pattern: 2n+1)",opts:["57","61","63","65"],ans:2},
      {q:"How many triangles in a 4-row triangle (1+2+3+4 rows)?",opts:["10","13","16","18"],ans:2},
      {q:"In a family photo: A is B's mother; D is A's sister; E is D's son. How is B related to E?",opts:["Cousin","Uncle/Aunt","Nephew","Brother"],ans:0},
      {q:"Find missing term: QAR, RAS, SAT, TAU, ?",opts:["UAV","UAT","TAS","UVA"],ans:0},
      // ── Level 4: Very Hard ──
      {q:"A snail climbs 3m up a 10m pole each day but slips 2m each night. On which day does it reach the top?",opts:["7th day","8th day","9th day","10th day"],ans:1},
      {q:"Series: 1, 2, 6, 24, 120, ? (pattern: n!)",opts:["600","720","840","960"],ans:1},
      {q:"If DECEMBER has 5 vowels and 8 letters, which month has ratio vowels:consonants = 1:1?",opts:["JUNE","JULY","MARCH","AUGUST"],ans:0},
      {q:"3 boxes each contain 10 balls: Box A all red, Box B all blue, Box C mixed. Labels are ALL wrong. You pick 1 ball from 'Mixed' box and it's red. What's in Box C?",opts:["All red","All blue","Mixed","Cannot determine"],ans:1},
      {q:"P says Q is lying. Q says R is lying. R says both P and Q are lying. Who is telling truth?",opts:["P only","Q only","R only","Cannot determine"],ans:0},
      {q:"A, B, C, D, E sit in a row. B is right of D. E is left of A. C is between A and B. D is at left end. Who sits in the middle?",opts:["A","B","C","E"],ans:2},
      {q:"If all Bloops are Razzles and all Razzles are Lazzles, then all Bloops are definitely Lazzles?",opts:["True","False","Only sometimes","Cannot determine"],ans:0},
      {q:"Series: 2, 5, 11, 23, 47, ? (multiply by 2 and add 1)",opts:["94","95","96","97"],ans:1},
      {q:"A code uses: A=2, B=3, C=5, D=7... (prime numbers). What is BAD?",opts:["3+2+7=12","3×2×7=42","3,2,7","Cannot determine"],ans:0},
      {q:"There are 7 days in a week. If 1st Jan is Monday, what day is 31st Dec (non-leap year)?",opts:["Monday","Tuesday","Wednesday","Thursday"],ans:0},
    ],
    get questions() { return this._allQuestions.slice(0,10); },
    },
  {id:"numeric",title:"Numerical Ability",subtitle:"Math & Data Interpretation",color:"#2dd4bf",
    _allQuestions:[
      // ── Level 1: Basic ──
      {q:"15% of 240 = ?",opts:["32","36","38","40"],ans:1},
      {q:"300 km in 4 hours. Speed in km/h?",opts:["65","70","75","80"],ans:2},
      {q:"x² = 144, x = ?",opts:["10","11","12","14"],ans:2},
      {q:"Mode of: 4, 7, 9, 7, 5, 7, 4 = ?",opts:["4","5","7","9"],ans:2},
      {q:"(3×4) + (6÷2) − 5 = ?",opts:["10","12","14","16"],ans:0},
      {q:"What is 12.5% of 800?",opts:["80","90","100","120"],ans:2},
      {q:"If a = 3, b = 4, then √(a² + b²) = ?",opts:["5","6","7","8"],ans:0},
      {q:"Ratio of 250ml to 1 litre = ?",opts:["1:2","1:4","2:5","1:5"],ans:1},
      {q:"Next prime number after 23 = ?",opts:["25","27","29","31"],ans:2},
      {q:"₹420 shared in ratio 3:4. Smaller share = ?",opts:["₹140","₹160","₹180","₹200"],ans:2},
      // ── Level 2: Medium ──
      {q:"A train 120m long passes a pole in 12 sec. Speed in km/h?",opts:["32","36","40","45"],ans:1},
      {q:"Simple interest on ₹5000 at 8% per year for 3 years?",opts:["₹1000","₹1200","₹1500","₹1800"],ans:1},
      {q:"If 40% of a number is 120, what is 25% of that number?",opts:["60","70","75","80"],ans:2},
      {q:"LCM of 12, 18, and 24 = ?",opts:["48","60","72","96"],ans:2},
      {q:"A can complete work in 10 days, B in 15 days. Working together, days needed?",opts:["5","6","7","8"],ans:1},
      {q:"A car covers 180km at 45km/h. How many hours?",opts:["3","4","5","6"],ans:1},
      {q:"Profit % if cost = ₹400, selling = ₹500?",opts:["20%","25%","30%","35%"],ans:1},
      {q:"HCF of 36 and 48?",opts:["6","8","12","16"],ans:2},
      {q:"If 3 pens cost ₹45, cost of 7 pens?",opts:["₹95","₹100","₹105","₹110"],ans:2},
      {q:"Median of: 3, 7, 1, 5, 9, 4, 6 = ?",opts:["4","5","6","7"],ans:1},
      // ── Level 3: Hard ──
      {q:"Compound interest on ₹8000 at 10% per annum for 2 years?",opts:["₹1600","₹1680","₹1720","₹1800"],ans:1},
      {q:"In a class, ratio of boys to girls is 3:2. If 10 more boys join, ratio becomes 2:1. Total students originally?",opts:["40","50","60","70"],ans:1},
      {q:"A mixture has milk:water = 3:1. How much water added to 40L mixture to make ratio 3:2?",opts:["5L","10L","12L","15L"],ans:1},
      {q:"Two pipes fill a tank in 20 and 30 min. A drain empties in 15 min. All open: time to fill?",opts:["60 min","90 min","120 min","Never fills"],ans:2},
      {q:"Train A leaves at 6AM at 60km/h. Train B leaves same station at 8AM at 90km/h. When does B catch A?",opts:["10 AM","11 AM","12 PM","1 PM"],ans:2},
      {q:"A number is increased by 20% then decreased by 20%. Net change?",opts:["0%","−4%","+4%","−2%"],ans:1},
      {q:"Speed of stream = 3km/h. Boat speed = 15km/h. Time upstream for 24km?",opts:["2 hr","2.5 hr","3 hr","4 hr"],ans:0},
      {q:"In how many ways can 4 books be arranged on a shelf?",opts:["16","24","36","48"],ans:1},
      {q:"A sum doubles in 8 years at simple interest. Rate per annum?",opts:["10%","12%","12.5%","15%"],ans:2},
      {q:"Average of 10 numbers = 15. One number 12 is replaced by 22. New average?",opts:["16","17","15.5","16.5"],ans:0},
      // ── Level 4: Very Hard ──
      {q:"A shopkeeper marks price 40% above cost. Gives 25% discount. Profit or loss %?",opts:["Profit 5%","Loss 5%","Profit 10%","No profit/loss"],ans:0},
      {q:"The sum of first n natural numbers is 210. Find n.",opts:["18","19","20","21"],ans:2},
      {q:"Average of 5 numbers is 18. If one number is excluded, average drops to 16. Excluded number?",opts:["24","26","28","30"],ans:1},
      {q:"A boat goes 15km upstream in 5 hr and 15km downstream in 3 hr. Speed of stream?",opts:["1 km/h","1.5 km/h","2 km/h","2.5 km/h"],ans:0},
      {q:"In how many ways can 5 students be arranged in a row if 2 specific students must always be together?",opts:["24","48","72","120"],ans:1},
      {q:"A mixture of 60L has spirit:water = 2:1. How much spirit added to make ratio 3:1?",opts:["15L","20L","25L","30L"],ans:1},
      {q:"₹6000 invested at 5% CI annually. Amount after 3 years?",opts:["₹6945.75","₹6750","₹6900","₹7000"],ans:0},
      {q:"A can do a job in 12 days, B in 18 days, C in 24 days. All together, days to finish?",opts:["5","6","7","8"],ans:2},
      {q:"Two numbers differ by 3, product is 54. Larger number?",opts:["6","7","8","9"],ans:3},
      {q:"Train 200m long, speed 72 km/h. Time to cross a 400m bridge?",opts:["25 sec","30 sec","35 sec","40 sec"],ans:1},
    ],
    get questions() { return this._allQuestions.slice(0,10); },
    },
  {id:"verbal",title:"Verbal & Communication",subtitle:"Language & Expression",color:"#c084fc",
    questions:[
      {q:"Opposite of 'Benevolent'?",opts:["Kind","Malevolent","Generous","Caring"],ans:1},
      {q:"Grammatically correct?",opts:["Him and me went.","He and I went.","He and me went.","Him and I went."],ans:1},
      {q:"'Loquacious' means?",opts:["Silent","Talkative","Wise","Thoughtful"],ans:1},
      {q:"Best definition of 'empathy'?",opts:["Sympathy","Understanding another's feelings","Detachment","Self-awareness"],ans:1},
      {q:"'The team __ working hard.'",opts:["are","is","were","has"],ans:1},
    ]},
  {id:"creative",title:"Creative Thinking",subtitle:"Innovation & Problem Solving",color:"#f04060",
    questions:[
      {q:"Uses for a brick? (closest)",opts:["2-3","4-6","7-10","10+"],ans:3},
      {q:"When facing a problem, you first:",opts:["Follow steps","Ask others","Create new solutions","Avoid it"],ans:2},
      {q:"You prefer projects that:",opts:["Have clear guidelines","Let you improvise","Follow templates","Have strict rules"],ans:1},
      {q:"Ideal work environment:",opts:["Quiet & structured","Dynamic & flexible","Remote & solo","Team & collaborative"],ans:1},
      {q:"When reading, you prefer:",opts:["Textbooks","Fiction","News","Visual infographics"],ans:3},
    ]},
  {id:"social",title:"Social & Leadership",subtitle:"Teamwork & Interpersonal Skills",color:"#4ade80",
    questions:[
      {q:"In a group project, you usually:",opts:["Lead & delegate","Support others","Work alone","Coordinate & mediate"],ans:0},
      {q:"How do you handle conflict?",opts:["Avoid it","Address directly","Seek compromise","Ask someone else"],ans:2},
      {q:"You feel most energized when:",opts:["Alone","With close friends","In large groups","On stage"],ans:2},
      {q:"Others describe you as:",opts:["Reserved","Outgoing","Thoughtful","Unpredictable"],ans:1},
      {q:"Explaining something difficult?",opts:["Use analogies","Use data","Show visuals","All of these"],ans:3},
    ]},
];

const HOBBY_OPTIONS = ["Coding","Gaming","Reading","Writing","Music","Drawing/Art","Sports","Cooking","Photography","Travel","Science Experiments","Volunteering","Debating","Robotics","Fashion","Business/Trading"];
const SUBJECT_OPTIONS = ["Mathematics","Physics","Chemistry","Biology","Computer Science","Literature","History","Geography","Economics","Psychology","Fine Arts","Physical Education","Philosophy","Sociology"];

const GOVT_EXAMS = [
  {category:"Engineering",color:"#60a5fa",exams:[
    {name:"JEE Main",body:"NTA",elig:"12th PCM",level:"National",for:"NITs / IIITs / CFTIs"},
    {name:"JEE Advanced",body:"IITs",elig:"JEE Main top 2.5L",level:"National",for:"IITs"},
    {name:"BITSAT",body:"BITS Pilani",elig:"12th PCM 75%+",level:"National",for:"BITS Pilani/Goa/Hyderabad"},
    {name:"VITEEE",body:"VIT",elig:"12th PCM",level:"National",for:"VIT campuses"},
    {name:"KEAM",body:"CEE Kerala",elig:"12th PCM",level:"State",for:"Kerala Engineering Colleges"},
    {name:"KCET",body:"KEA",elig:"12th PCM",level:"State",for:"Karnataka Engineering"},
    {name:"MHT CET",body:"Maharashtra",elig:"12th PCM",level:"State",for:"Maharashtra Engineering"},
    {name:"GATE",body:"IIT/IISc",elig:"B.Tech/B.E.",level:"National",for:"M.Tech / PSU Jobs"},
  ]},
  {category:"GATE & Research",color:"#6366f1",exams:[
    {name:"GATE (Graduate Aptitude Test in Engineering)",elig:"B.Tech/B.Sc/B.Arch final yr or pass",pattern:"65 Qs — MCQ + NAT (Numerical Answer Type) — 3 hrs",prep:"Subject-wise GATE syllabus | Previous year papers | NPTEL videos | Made Easy / ACE",desc:"GATE score is used for: (1) PSU jobs like BHEL/NTPC/ONGC/HPCL/IOCL/BSNL/BEL/HAL/DRDO/ISRO (2) M.Tech admissions at IITs/NITs/IISc (3) PhD research fellowships. Score valid for 3 years.",subjects:["CS/IT — GATE CS","Electrical — GATE EE","Mechanical — GATE ME","Civil — GATE CE","Electronics — GATE EC","Chemical — GATE CH","Aerospace — GATE AE","Biotechnology — GATE BT","Physics — GATE PH","Chemistry — GATE CY","Maths — GATE MA","Environmental — GATE ES","Data Science — GATE DA (new)","All 30 papers available"]},
    {name:"CSIR NET (Junior Research Fellowship)",elig:"M.Sc or final yr in Life/Physical/Chemical/Math/Earth Science",pattern:"3 Papers — MCQ — 3 hrs — June & December",prep:"Standard reference books | CSIR NET previous papers | Coaching if needed",desc:"Qualifies you for: JRF research fellowship (₹37k-42k/month) and Lectureship eligibility. CSIR-NET is THE gateway for research careers in Indian national labs (CSIR, ICMR, DBT, DRDO).",subjects:["Life Sciences","Chemical Sciences","Physical Sciences","Mathematical Sciences","Earth Sciences"]},
    {name:"DRDO CEPTAM (Scientist B)",elig:"B.Tech/M.Sc in relevant discipline",pattern:"CBT-I (General Awareness+Reasoning) + CBT-II (Technical) + Document Verification",prep:"GATE preparation helps | DRDO previous papers | Domain knowledge essential",desc:"Direct recruitment as Scientist B in DRDO labs across India. One of the best scientist jobs for fresh graduates — good salary, research freedom and national importance work.",subjects:["Electronics","Computer Science","Mechanical","Chemical","Biotechnology","Physics","All engineering/science disciplines"]},
    {name:"ISRO Scientist/Engineer SC",elig:"B.Tech/B.E. in relevant discipline (minimum 65% marks)",pattern:"Written test (objective) + Interview",prep:"GATE preparation | Domain technical topics | Aptitude | ISRO previous papers",desc:"Direct entry as Scientist/Engineer in India's space agency. Dream job for aerospace, electronics, CS and mechanical engineers. Exam held for specific streams when vacancies open.",subjects:["Avionics/Electronics","Computer Science","Mechanical","Electrical","Chemical","Aerospace","Materials Science"]},
    {name:"IIT JAM (Joint Admission Test for Masters)",elig:"Bachelor's degree with qualifying subjects | Final year students eligible",pattern:"60 Qs — MCQ + MSQ + NAT — 3 hrs",prep:"IIT JAM syllabus | Previous papers | Standard textbooks for each subject",desc:"Gateway to M.Sc, Joint M.Sc-PhD and MSc-MTech at IITs, IISc and NITs. Essential for those wanting to pursue science research at premier institutions without GATE scores.",subjects:["Mathematics","Physics","Chemistry","Geology","Statistics","Biotechnology","Mathematical Statistics","Environmental Science (new)"]},
    {name:"BARC OCES (Outstanding Scientists)",elig:"B.Tech/M.Sc in Engineering/Science | Min 60% marks",pattern:"GATE score used for shortlisting + Interview",prep:"GATE preparation is sufficient | Nuclear/Physics domain knowledge helps",desc:"Join Bhabha Atomic Research Centre as Scientific Officer. India's premier nuclear research centre. GATE is mandatory. After selection, 1-year training at BARC school.",subjects:["Chemical","Metallurgical","Mechanical","Electrical","Electronics","Computer Science","Physics","Chemistry"]},
  ]},
  {category:"Medical",color:"#4ade80",exams:[
    {name:"NEET UG",body:"NTA",elig:"12th PCB min 50%",level:"National",for:"MBBS / BDS / BAMS / BHMS"},
    {name:"NEET PG",body:"NBE",elig:"MBBS + internship",level:"National",for:"MD / MS specializations"},
    {name:"AIIMS PG",body:"AIIMS",elig:"MBBS",level:"National",for:"AIIMS super specialty"},
    {name:"JIPMER",body:"JIPMER",elig:"12th PCB 60%+",level:"National",for:"JIPMER MBBS"},
  ]},
  {category:"UPSC",color:"#fbbf24",exams:[
    {name:"UPSC CSE",body:"UPSC",elig:"Any degree, age 21-32",level:"National",for:"IAS / IPS / IFS / IRS — 24 services"},
    {name:"UPSC CDS",body:"UPSC",elig:"Graduate, age 19-25",level:"National",for:"IMA / OTA / AFA / INA officer"},
    {name:"UPSC NDA",body:"UPSC",elig:"12th PCM, age 16.5-19.5",level:"National",for:"National Defence Academy cadet"},
    {name:"UPSC CAPF AC",body:"UPSC",elig:"Graduate",level:"National",for:"BSF/CRPF/CISF/ITBP/SSB Asst Commandant"},
    {name:"UPSC ESE / IES",body:"UPSC",elig:"B.Tech/B.E.",level:"National",for:"Engineering Services Civil/Mech/Elec/E&T"},
    {name:"UPSC CMS",body:"UPSC",elig:"MBBS",level:"National",for:"Central Health Services doctor"},
    {name:"UPSC CISF AC",body:"UPSC",elig:"B.Tech / Graduate",level:"National",for:"CISF Assistant Commandant"},
    {name:"UPSC SO/Steno",body:"UPSC",elig:"Graduate",level:"National",for:"Section Officer / Stenographer Grade B"},
    {name:"UPSC SCRA",body:"UPSC",elig:"12th PCM, age 17-21",level:"National",for:"Special Class Railway Apprentice"},
  ]},
  {category:"State PSC",color:"#2dd4bf",exams:[
    {name:"Kerala PSC",body:"KPSC",elig:"Varies by post",level:"State",for:"All Kerala Government posts"},
    {name:"TNPSC Group 1",body:"TNPSC",elig:"Graduate",level:"State",for:"TN Deputy Collector / DSP"},
    {name:"TNPSC Group 2",body:"TNPSC",elig:"Graduate/12th",level:"State",for:"TN sub-officer posts"},
    {name:"MPPSC",body:"MPPSC",elig:"Graduate",level:"State",for:"MP Civil Services"},
    {name:"UPPSC PCS",body:"UPPSC",elig:"Graduate",level:"State",for:"UP Civil Services SDM/DSP"},
    {name:"BPSC",body:"BPSC",elig:"Graduate",level:"State",for:"Bihar Civil Services"},
    {name:"KPSC Karnataka",body:"KPSC",elig:"Graduate",level:"State",for:"Karnataka Admin Service KAS"},
    {name:"RPSC RAS",body:"RPSC",elig:"Graduate",level:"State",for:"Rajasthan Administrative Service"},
  ]},
  {category:"Defence",color:"#ef4444",exams:[
    {name:"NDA",body:"UPSC",elig:"12th, age 16.5-19.5",level:"National",for:"National Defence Academy"},
    {name:"CDS",body:"UPSC",elig:"Graduate",level:"National",for:"IMA / OTA / AFA / INA officer"},
    {name:"AFCAT",body:"IAF",elig:"Graduate",level:"National",for:"Air Force officer Flying/GD/Edu"},
    {name:"SSC GD",body:"SSC",elig:"10th pass",level:"National",for:"BSF/CISF/CRPF constable"},
    {name:"SSC CPO SI",body:"SSC",elig:"Graduate",level:"National",for:"Delhi Police / CAPF Sub-Inspector"},
    {name:"Indian Coast Guard",body:"CG HQ",elig:"12th/B.Tech",level:"National",for:"Navik / Yantrik / Asst Commandant"},
    {name:"Agniveer Army",body:"Indian Army",elig:"10th/12th, age 17.5-21",level:"National",for:"4-year Army service Soldier"},
    {name:"Agniveer Navy",body:"Indian Navy",elig:"10th/12th",level:"National",for:"4-year Navy service Sailor"},
    {name:"Agniveer Air Force",body:"IAF",elig:"12th PCM",level:"National",for:"4-year Air Force service"},
  ]},
  {category:"Banking",color:"#c084fc",exams:[
    {name:"SBI PO",body:"SBI",elig:"Graduate, age 21-30",level:"National",for:"State Bank of India Probationary Officer"},
    {name:"SBI Clerk",body:"SBI",elig:"Graduate",level:"National",for:"SBI Junior Associate"},
    {name:"IBPS PO",body:"IBPS",elig:"Graduate",level:"National",for:"All nationalised banks PO"},
    {name:"IBPS Clerk",body:"IBPS",elig:"Graduate",level:"National",for:"Bank clerk posts"},
    {name:"IBPS SO",body:"IBPS",elig:"Graduate + specialisation",level:"National",for:"Specialist Officer IT/Law/HR/Marketing"},
    {name:"RBI Grade B",body:"RBI",elig:"Graduate 60%+",level:"National",for:"Reserve Bank of India Officer"},
    {name:"NABARD Grade A",body:"NABARD",elig:"Graduate/PG",level:"National",for:"Agricultural dev bank officer"},
    {name:"LIC AAO",body:"LIC",elig:"Graduate",level:"National",for:"Life Insurance Corporation Asst Officer"},
    {name:"SEBI Grade A",body:"SEBI",elig:"Graduate",level:"National",for:"Securities & Exchange Board officer"},
  ]},
  {category:"Railways & SSC",color:"#fb923c",exams:[
    {name:"RRB NTPC",body:"RRB",elig:"Graduate/12th",level:"National",for:"Station Master / Clerk / Goods Guard"},
    {name:"RRB JE",body:"RRB",elig:"Diploma/B.Tech",level:"National",for:"Junior Engineer"},
    {name:"RRB ALP",body:"RRB",elig:"ITI/Diploma",level:"National",for:"Loco Pilot / Technician"},
    {name:"RRB Group D",body:"RRB",elig:"10th/ITI",level:"National",for:"Track Maintainer / Helper / Porter"},
    {name:"SSC CGL",body:"SSC",elig:"Graduate",level:"National",for:"Central Govt Group B & C posts"},
    {name:"SSC CHSL",body:"SSC",elig:"12th pass",level:"National",for:"LDC / DEO / PA / SA"},
    {name:"SSC MTS",body:"SSC",elig:"10th pass",level:"National",for:"Multi Tasking Staff"},
    {name:"SSC JE",body:"SSC",elig:"Diploma/B.Tech",level:"National",for:"Junior Engineer Civil/Mech/Elec"},
    {name:"SSC Steno",body:"SSC",elig:"12th pass",level:"National",for:"Stenographer Grade C & D"},
  ]},
  {category:"Law & Judiciary",color:"#f472b6",exams:[
    {name:"CLAT",body:"Consortium",elig:"12th any stream 45%+",level:"National",for:"NLU BA LLB / LLM"},
    {name:"AILET",body:"NLU Delhi",elig:"12th any stream",level:"National",for:"NLU Delhi BA LLB"},
    {name:"LSAT India",body:"LSAC",elig:"12th/Graduate",level:"National",for:"Private law schools LLB/LLM"},
    {name:"PCS-J",body:"State HCs",elig:"LLB",level:"State",for:"Civil Judge / Munsiff all states"},
    {name:"APO",body:"State PSC",elig:"LLB, age 21-35",level:"State",for:"Assistant Public Prosecutor"},
    {name:"Bar Enrollment",body:"Bar Council",elig:"LLB pass",level:"State",for:"Advocate license to practice"},
  ]},
  {category:"Teaching",color:"#a855f7",exams:[
    {name:"CTET",body:"CBSE",elig:"Grad + B.Ed or D.El.Ed",level:"National",for:"Central school teacher Class 1-8"},
    {name:"TET State",body:"State Boards",elig:"Grad + B.Ed",level:"State",for:"State government school teacher"},
    {name:"KVS TGT/PGT",body:"KVS",elig:"Grad/PG + B.Ed",level:"National",for:"Kendriya Vidyalaya teacher"},
    {name:"NVS TGT/PGT",body:"NVS",elig:"Grad/PG + B.Ed",level:"National",for:"Navodaya Vidyalaya teacher"},
    {name:"UGC NET",body:"NTA",elig:"PG 55%+",level:"National",for:"Assistant Professor / JRF PhD fellowship"},
    {name:"DSSSB TGT/PGT",body:"DSSSB",elig:"Grad/PG + B.Ed",level:"State",for:"Delhi Govt school teacher"},
  ]},
];

const Badge=({text,col})=>(<span style={{fontSize:"10px",padding:"2px 8px",borderRadius:"20px",background:`${col}20`,color:col,fontWeight:600}}>{text}</span>);
const splitPipe=v=>v?String(v).split("|").map(s=>s.trim()).filter(Boolean):[];
const splitSemi=v=>v?String(v).split(";").map(s=>s.trim()).filter(Boolean):[];

export default function App() {
  const { account } = useAuth();
  const isWorkspaceRole = ["company", "admin"].includes(account?.profile?.role);
  const mentorAccountKey = account?.user?.id ?? "guest";
  const mentorDialogRef = useRef(null);
  const [mentorOpenedFor, setMentorOpenedFor] = useState(null);
  const [session,setSession]=useState("home");
  const [isDark,setIsDark]=useState(false);
  const [fontSize,setFontSize]=useState(15); // base font size px
  // Apply theme globally
  const C = isDark ? DARK_THEME : LIGHT_THEME;
  // Theme-aware heading colors (computed after C is assigned)
  const headingPrimary = isDark ? "#e0e7ff" : "#1e293b";
  const headingAccent  = isDark ? C.accent   : "#b91c1c";
  const cardTextPri    = isDark ? "#f0f0ff"  : "#1a1a2e";
  const cardTextSec    = isDark ? "#9999bb"  : "#44446a";

  // ── Category metadata (inside component so C is always current) ────────────
  const CAT_META = {
    "Technology":        {color:C.sky,      icon:"💻"},
    "Healthcare":        {color:C.mint,     icon:"🩺"},
    "Engineering":       {color:C.teal,     icon:"⚙️"},
    "Business & Finance":{color:C.gold,     icon:"💼"},
    "Arts & Media":      {color:C.lavender, icon:"🎨"},
    "Education":         {color:C.orange,   icon:"📚"},
    "Government":        {color:C.accent,   icon:"🏛️"},
    "Law":               {color:"#f97316",  icon:"⚖️"},
    "Science":           {color:"#818cf8",  icon:"🔬"},
    "Agriculture":       {color:C.mint,     icon:"🌾"},
    "Hospitality":       {color:C.gold,     icon:"🏨"},
    "Trades":            {color:C.teal,     icon:"🔧"},
    "Aviation":          {color:C.sky,      icon:"✈️"},
    "Sports":            {color:C.accent,   icon:"🏅"},
    "Social Services":   {color:C.lavender, icon:"🤝"},
    "IT & Computer":     {color:C.sky,      icon:"💻"},
    "Media & Creative":  {color:C.lavender, icon:"🎨"},
    "Law & Government":  {color:C.accent,   icon:"⚖️"},
    "Design":            {color:C.pink,     icon:"✏️"},
    "Biotech":           {color:C.teal,     icon:"🧬"},
    "Sports / Fitness":  {color:C.accent,   icon:"🏅"},
    "Fashion":           {color:C.pink,     icon:"👗"},
    "Marine":            {color:C.teal,     icon:"⚓"},
    "Research":          {color:"#818cf8",  icon:"🔭"},
    "Defense":           {color:C.accent,   icon:"🛡️"},
    "Forensics":         {color:C.lavender, icon:"🔍"},
  };
  // ── Style helpers (inside component — C and isDark in scope) ─────────────
  const st = {
    card:(bl=C.cardBorder)=>({background:C.card,border:`1.5px solid ${bl}`,
      borderRadius:"18px",padding:"20px",marginBottom:"14px",
      boxShadow:isDark?"none":"0 1px 4px rgba(0,0,0,0.06)"}),
    btn:(col=C.accent)=>({background:col,color:"#fff",border:"none",
      borderRadius:"12px",padding:"11px 22px",fontSize:"13.5px",fontWeight:700,
      cursor:"pointer",fontFamily:"inherit",letterSpacing:"0.01em",
      boxShadow:`0 2px 10px ${col}44`,transition:"all 0.18s ease"}),
    btnOut:{background:"transparent",color:C.textSecondary,
      border:`1.5px solid ${C.cardBorder}`,borderRadius:"12px",
      padding:"9px 18px",fontSize:"13px",cursor:"pointer",
      fontFamily:"inherit",fontWeight:500,transition:"all 0.18s ease"},
    tag:(on,col=C.accent)=>({padding:"6px 14px",borderRadius:"20px",
      fontSize:"12px",cursor:"pointer",
      border:`1.5px solid ${on?col:C.cardBorder}`,
      background:on?`${col}18`:"transparent",
      color:on?col:C.textSecondary,
      fontWeight:on?700:500,fontFamily:"inherit",letterSpacing:"0.01em"}),
    input:{background:C.inputBg||C.bg,border:`1.5px solid ${C.cardBorder}`,
      borderRadius:"12px",padding:"10px 14px",color:C.textPrimary,
      fontSize:"14px",width:"100%",outline:"none",fontFamily:"inherit"},
    navBtn:{background:"transparent",border:"none",padding:"6px 10px",
      fontSize:"11px",cursor:"pointer",fontFamily:"inherit",
      whiteSpace:"nowrap",color:C.textSecondary},
  };
  const PBar=({pct,col=C.accent})=>(
    <div style={{height:"4px",background:C.cardBorder,borderRadius:"2px",
      overflow:"hidden",marginBottom:"18px"}}>
      <div style={{height:"100%",width:`${pct}%`,
        background:`linear-gradient(90deg,${col},"#8b5cf6")`,
        transition:"width .5s",borderRadius:"2px"}}/>
    </div>
  );



  // ── Basic career assessment state ──
  const [step,setStep]=useState(-1);
  const [modIdx,setModIdx]=useState(0);
  const [qIdx,setQIdx]=useState(0);
  const [answers,setAnswers]=useState({});
  const [scores,setScores]=useState({});   // {analytical:85, numeric:70, ...}
  const [shuffledMods,setShuffledMods]=useState(null);
  const shuffledModsRef=useRef(null);
  const shuffledCourseModsRef=useRef(null);
  // Compare page state
  const [compareRoleA,setCompareRoleA]=useState("");
  const [compareRoleB,setCompareRoleB]=useState("");
  // Colleges page state
  const [collegesCat,setCollegesCat]=useState("All");
  // Simulation page state
  const [simSel,setSimSel]=useState("");
  // JobMarket5 — no state needed    // shuffled questions per module for career test
  const [shuffledCourseMods,setShuffledCourseMods]=useState(null); // shuffled questions per module for course test
  const [hobbies,setHobbies]=useState([]);
  const [subjects,setSubjects]=useState([]);
  const [grades,setGrades]=useState({math:75,science:75,lang:75,social:75,cs:75});
  const [careerResults,setCareerResults]=useState([]);  // basic career matches

  // ── Basic course test state (separate from career) ──
  const [courseStep,setCourseStep]=useState(-1);
  const [courseModIdx,setCourseModIdx]=useState(0);
  const [courseQIdx,setCourseQIdx]=useState(0);
  const [courseAnswers,setCourseAnswers]=useState({});
  const [courseScores,setCourseScores]=useState({});
  const [courseResults,setCourseResults]=useState([]);  // basic abroad matches

  // ── Advanced analysis state (separate for career vs course) ──
  const [advCareerResults,setAdvCareerResults]=useState([]);   // adv career
  const [advCourseResults,setAdvCourseResults]=useState([]);   // adv abroad
  const [advCareerTraits,setAdvCareerTraits]=useState({});
  const [advCourseTraits,setAdvCourseTraits]=useState({});

  // ── Results tab sub-tab ──
  const [resultsTab,setResultsTab]=useState("career");     // "career" | "course"
  const [advResultsTab,setAdvResultsTab]=useState("career"); // "career" | "course"

  // ── Explore / pathway / other state ──
  const [expCat,setExpCat]=useState("all");
  const [expSearch,setExpSearch]=useState("");
  const [pathSearch,setPathSearch]=useState("");
  const [pathCareer,setPathCareer]=useState(null);
  const [abroadField,setAbroadField]=useState("all");
  const [abroadLevel,setAbroadLevel]=useState("all");
  const [govtTab,setGovtTab]=useState("exams");
  const [govtExamCat,setGovtExamCat]=useState("all");
  const [govtSearch,setGovtSearch]=useState("");
  const [jobCat,setJobCat]=useState("all");
  const [resume,setResume]=useState({name:"",email:"",phone:"",dob:"",address:"",objective:"",edu:"",skills:"",expType:"fresher",experience:"",projects:"",achievements:"",languages:"",jd:""});
  const [resumeSaved,setResumeSaved]=useState(false);
  const [atsScore,setAtsScore]=useState(null);
  const [atsMatched,setAtsMatched]=useState([]);
  const [atsMissing,setAtsMissing]=useState([]);
  const [resumeGenerated,setResumeGenerated]=useState(false);
  const [generatingResume,setGeneratingResume]=useState(false);

  // ── Study Planner state (top-level so hooks rules are satisfied) ──────────
  const [planTab,setPlanTab]=useState("goals");
  const [goals,setGoals]=useState([
    {id:1,text:"Complete Career Assessment",done:true,period:"daily",priority:"high"},
    {id:2,text:"Study Mathematics for 2 hours",done:false,period:"daily",priority:"high"},
    {id:3,text:"Read 20 pages of chosen book",done:false,period:"daily",priority:"medium"},
    {id:4,text:"Revise Physics notes",done:false,period:"weekly",priority:"medium"},
  ]);
  const [newGoal,setNewGoal]=useState("");
  const [newPeriod,setNewPeriod]=useState("daily");
  const [newPriority,setNewPriority]=useState("high");
  const [planExams,setPlanExams]=useState([
    {id:1,name:"JEE Main 2025",date:"2025-04-02",color:C.sky},
    {id:2,name:"NEET 2025",date:"2025-05-04",color:C.mint},
    {id:3,name:"Kerala PSC Prelim",date:"2025-06-15",color:C.gold},
  ]);
  const [newExam,setNewExam]=useState({name:"",date:""});
  const [schedule,setSchedule]=useState([
    {id:1,day:"Monday",    subject:"Mathematics",time:"06:00",dur:"2h",col:C.sky},
    {id:2,day:"Monday",    subject:"Physics",    time:"08:00",dur:"1.5h",col:C.teal},
    {id:3,day:"Tuesday",   subject:"Chemistry",  time:"06:00",dur:"2h",col:C.mint},
    {id:4,day:"Tuesday",   subject:"English",    time:"08:00",dur:"1h",col:C.lavender},
    {id:5,day:"Wednesday", subject:"Mathematics",time:"06:00",dur:"2h",col:C.sky},
    {id:6,day:"Thursday",  subject:"Biology",    time:"06:00",dur:"2h",col:C.gold},
    {id:7,day:"Friday",    subject:"Revision",   time:"06:00",dur:"3h",col:C.accent},
    {id:8,day:"Saturday",  subject:"Mock Test",  time:"09:00",dur:"3h",col:C.orange},
  ]);
  const [newSched,setNewSched]=useState({day:"Monday",subject:"",time:"06:00",dur:"1h"});
  const [habits,setHabits]=useState([
    {id:1,name:"Morning Study",icon:"📖",streak:5,target:7,days:[1,1,1,1,1,0,0]},
    {id:2,name:"Exercise",icon:"🏃",streak:3,target:5,days:[1,1,1,0,0,0,0]},
    {id:3,name:"Revise Notes",icon:"📝",streak:7,target:7,days:[1,1,1,1,1,1,1]},
    {id:4,name:"No Social Media",icon:"📵",streak:2,target:5,days:[1,1,0,0,0,0,0]},
    {id:5,name:"Sleep by 10PM",icon:"😴",streak:4,target:7,days:[1,1,1,1,0,0,0]},
  ]);
  const [newHabit,setNewHabit]=useState({name:"",icon:"📖",target:7});

  // field filter for career & course tests
  const [careerFieldFilter,setCareerFieldFilter]=useState("all");   // category filter for career test
  const [courseFieldFilter,setCourseFieldFilter]=useState("all");   // field filter for course test

  const progressPct=step===4?Math.round(((modIdx*5+qIdx)/25)*100):step>=5?100:Math.round((step/5)*100);

  // ── Career matching (basic) ───────────────────────────────────────────────
  // ── Shuffle helper — Fisher-Yates ───────────────────────────────────────────
  const shuffleArr=(arr)=>{
    const a=[...arr];
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  };

  const buildShuffledMods=()=>{
    return ASSESSMENT_MODULES.map(m=>{
      const pool=m._allQuestions||m.questions||[];
      const picked=shuffleArr([...pool]).slice(0,10);
      return{...m,questions:picked};
    });
  };

  const matchCareers=(sc,hob,catFilter="all")=>{
    const fs={analytical:(sc.analytical||50)/100,numeric:(sc.numeric||50)/100,verbal:(sc.verbal||50)/100,creative:(sc.creative||50)/100,social:(sc.social||50)/100};
    const pool=catFilter&&catFilter!=="all"?CAREER_DATA.filter(c=>c.Category===catFilter):CAREER_DATA;
    return pool.map(career=>{
      const diff=Math.abs(fs.analytical-(career.analytical_required||0.5))+Math.abs(fs.numeric-(career.numerical_required||0.5))+Math.abs(fs.verbal-(career.communication_required||0.5))+Math.abs(fs.creative-(career.creativity_required||0.5))+Math.abs(fs.social-(career.social_required||0.5));
      const hb=hob.filter(h=>{const cat=career.Category;if(cat==="IT & Computer")return["Coding","Robotics","Gaming"].includes(h);if(cat==="Media & Creative")return["Drawing/Art","Music","Photography","Writing"].includes(h);if(cat==="Business & Finance")return["Business/Trading","Debating"].includes(h);return false;}).length*0.05;
      return{...career,match:Math.min(99,Math.round((1-diff/5)*100+hb*100))};
    }).sort((a,b)=>b.match-a.match);
  };

  // ── Abroad matching (basic) ───────────────────────────────────────────────
  const matchAbroad=(sc,fieldFilter="all")=>{
    const fs={analytical:(sc.analytical||50)/100,numeric:(sc.numeric||50)/100,verbal:(sc.verbal||50)/100,creative:(sc.creative||50)/100,social:(sc.social||50)/100};
    const pool=fieldFilter&&fieldFilter!=="all"?ABROAD_DATA.filter(p=>p.field===fieldFilter):ABROAD_DATA;
    return pool.map((prog,i)=>{
      const analDiff=Math.abs(fs.analytical-(prog.analytical_score||5)/10);
      const mathDiff=Math.abs(fs.numeric-(prog.math_score||5)/10);
      const creatDiff=Math.abs(fs.creative-(prog.creativity_score||5)/10);
      const commDiff=Math.abs(fs.verbal-(prog.communication_score||5)/10);
      const socDiff=Math.abs(fs.social-(prog.social_score||5)/10);
      const avg=(analDiff+mathDiff+creatDiff+commDiff+socDiff)/5;
      const match=Math.min(99,Math.round((1-avg)*80+((prog.demand_score||5)/10)*10+5));
      return{...prog,id:`abroad_${i}`,match};
    }).sort((a,b)=>b.match-a.match);
  };

  // ── Save CSV ──────────────────────────────────────────────────────────────
  const saveCareerCSV=(sc,matched)=>{
    const top=matched.slice(0,5).map(c=>c.Career_name||"");
    while(top.length<5)top.push("");
    const row=[grades.math,grades.science,grades.lang,grades.social,grades.cs,
      sc.analytical||0,sc.numeric||0,sc.verbal||0,sc.creative||0,sc.social||0,
      top[0],top[1],top[2],top[3],top[4]].join(",");
    const hdr="grade_math,grade_science,grade_lang,grade_social,grade_cs,score_analytical,score_numeric,score_verbal,score_creative,score_social,top_career_1,top_career_2,top_career_3,top_career_4,top_career_5";
    const existing=localStorage.getItem("cc_career")||hdr;
    localStorage.setItem("cc_career",existing+"\n"+row);
  };

  const saveCourseCSV=(sc,matched)=>{
    const top=matched.slice(0,5).map(c=>c.degree_name||"");
    while(top.length<5)top.push("");
    const row=[grades.math,grades.science,grades.lang,grades.social,grades.cs,
      sc.analytical||0,sc.numeric||0,sc.verbal||0,sc.creative||0,sc.social||0,
      top[0],top[1],top[2],top[3],top[4]].join(",");
    const hdr="grade_math,grade_science,grade_lang,grade_social,grade_cs,score_analytical,score_numeric,score_verbal,score_creative,score_social,top_course_1,top_course_2,top_course_3,top_course_4,top_course_5";
    const existing=localStorage.getItem("cc_course")||hdr;
    localStorage.setItem("cc_course",existing+"\n"+row);
  };

  const downloadCareerCSV=()=>{
    const d=localStorage.getItem("cc_career")||"No career assessment data yet.";
    const b=new Blob([d],{type:"text/csv"});const u=URL.createObjectURL(b);
    const a=document.createElement("a");a.href=u;a.download="career_results.csv";a.click();
  };

  const downloadCourseCSV=()=>{
    const d=localStorage.getItem("cc_course")||"No course test data yet.";
    const b=new Blob([d],{type:"text/csv"});const u=URL.createObjectURL(b);
    const a=document.createElement("a");a.href=u;a.download="course_results.csv";a.click();
  };

  // ── BASIC CAREER ASSESSMENT ───────────────────────────────────────────────
  const handleAnswer=(optIdx)=>{
    const rawMod=(shuffledMods||ASSESSMENT_MODULES)[modIdx];
    const mod=rawMod.questions?rawMod:{...rawMod,questions:(rawMod._allQuestions||[]).slice(0,10)};
    const key=`${mod.id}_${qIdx}`;
    // No correct answer highlighting — just record selection
    const newAns={...answers,[key]:{selected:optIdx,correct:optIdx===mod.questions[qIdx].ans}};
    setAnswers(newAns);
    setTimeout(()=>{
      if(qIdx<mod.questions.length-1){setQIdx(q=>q+1);return;}
      const modScore=Object.entries(newAns).filter(([k])=>k.startsWith(mod.id)).filter(([,v])=>v.correct).length;
      const newScores={...scores,[mod.id]:Math.round((modScore/mod.questions.length)*100)};
      setScores(newScores);
      if(modIdx<ASSESSMENT_MODULES.length-1){setModIdx(m=>m+1);setQIdx(0);}
      else{
        const matched=matchCareers(newScores,hobbies,careerFieldFilter);
        setCareerResults(matched);
        saveCareerCSV(newScores,matched);
        setStep(5);setSession("results");setResultsTab("career");
      }
    },350);
  };

  // ── BASIC COURSE TEST (reuses same questions for now) ────────────────────
  const handleCourseAnswer=(optIdx)=>{
    const rawMod2=(shuffledCourseMods||ASSESSMENT_MODULES)[courseModIdx];
    const mod=rawMod2.questions?rawMod2:{...rawMod2,questions:(rawMod2._allQuestions||[]).slice(0,10)};
    const key=`${mod.id}_${courseQIdx}`;
    const newAns={...courseAnswers,[key]:{selected:optIdx,correct:optIdx===mod.questions[courseQIdx].ans}};
    setCourseAnswers(newAns);
    setTimeout(()=>{
      if(courseQIdx<mod.questions.length-1){setCourseQIdx(q=>q+1);return;}
      const modScore=Object.entries(newAns).filter(([k])=>k.startsWith(mod.id)).filter(([,v])=>v.correct).length;
      const newScores={...courseScores,[mod.id]:Math.round((modScore/mod.questions.length)*100)};
      setCourseScores(newScores);
      if(courseModIdx<ASSESSMENT_MODULES.length-1){setCourseModIdx(m=>m+1);setCourseQIdx(0);}
      else{
        const matched=matchAbroad(newScores,courseFieldFilter);
        setCourseResults(matched);
        saveCourseCSV(newScores,matched);
        setCourseStep(5);setSession("results");setResultsTab("course");
      }
    },350);
  };

  // ── Resume download as txt ────────────────────────────────────────────────
  const downloadResume=()=>{
    const expLabel=resume.expType==="fresher"?"FRESHER":resume.expType==="internship"?"INTERNSHIP EXPERIENCE":"WORK EXPERIENCE";
    const txt=`CAREER COMPASS — STUDENT RESUME\n${"=".repeat(50)}\nNAME: ${resume.name}\nEMAIL: ${resume.email}  |  PHONE: ${resume.phone}\nDOB: ${resume.dob}  |  ADDRESS: ${resume.address}\n\nCAREER OBJECTIVE\n${"-".repeat(30)}\n${resume.objective||"Not provided"}\n\nEDUCATION\n${"-".repeat(30)}\n${resume.edu}\n\nSKILLS\n${"-".repeat(30)}\n${resume.skills}\n\n${expLabel}\n${"-".repeat(30)}\n${resume.expType==="fresher"?"Fresher — seeking first opportunity.":resume.experience||"–"}\n\nPROJECTS\n${"-".repeat(30)}\n${resume.projects||"–"}\n\nACHIEVEMENTS\n${"-".repeat(30)}\n${resume.achievements}\n\nLANGUAGES\n${"-".repeat(30)}\n${resume.languages}\n\n${resume.jd?`TARGET JOB DESCRIPTION\n${"-".repeat(30)}\n${resume.jd}`:""}\n`;
    const b=new Blob([txt],{type:"text/plain"});const u=URL.createObjectURL(b);
    const a=document.createElement("a");a.href=u;a.download=`resume_${resume.name||"student"}.txt`;a.click();
    setResumeSaved(true);
  };

  // ── ATS keyword extractor ────────────────────────────────────────────────
  const escapeRTF=(str)=>{
    if(!str)return"";
    return String(str).replace(/\\/g,"\\\\").replace(/\{/g,"\\{").replace(/\}/g,"\\}").replace(/[\u0080-\uffff]/g,c=>`\\u${c.charCodeAt(0)}?`);
  };

  const extractKeywords=(jdText)=>{
    if(!jdText)return[];
    const SKILLS=new Set([
      // Programming languages
      "python","java","javascript","typescript","c","ruby","golang","swift","kotlin","php","scala","rust","dart","perl","bash","matlab","r",
      // Web & frameworks
      "html","css","react","angular","vue","nextjs","nodejs","express","django","flask","fastapi","spring","jquery","bootstrap","tailwind","redux","graphql","webpack","vite","sass",
      // Mobile
      "android","ios","flutter","reactnative","xamarin",
      // Databases
      "sql","mysql","postgresql","mongodb","sqlite","oracle","redis","firebase","cassandra","dynamodb","elasticsearch","nosql",
      // Cloud & DevOps
      "aws","azure","gcp","docker","kubernetes","jenkins","git","github","gitlab","linux","terraform","ansible","nginx","heroku","vercel","devops",
      // Data / ML / AI
      "machine learning","deep learning","nlp","computer vision","tensorflow","pytorch","keras","scikit-learn","pandas","numpy","matplotlib","tableau","powerbi","hadoop","spark","airflow","llm","langchain","data analysis","data science",
      // Design
      "figma","photoshop","illustrator","canva","ux","ui","wireframe","adobe","sketch",
      // Office & tools
      "excel","word","powerpoint","ms office","jira","confluence","notion","slack","trello","asana","postman","swagger","selenium","pytest","jest","cypress",
      // Soft skills
      "leadership","communication","teamwork","collaboration","problem solving","critical thinking","analytical","creativity","adaptability","time management","project management","presentation","negotiation","mentoring","research","documentation","multitasking","decision making","public speaking","attention to detail","interpersonal","planning","coordination",
      // Domain
      "finance","accounting","marketing","sales","operations","supply chain","logistics","healthcare","legal","business analysis","product management","customer service","content writing","seo","digital marketing","social media","auditing","investment","banking","insurance","pharmaceutical","manufacturing","civil","mechanical","electrical","electronics","telecommunications","cybersecurity","networking","encryption","testing","qa","automation","agile","scrum","kanban","microservices","api","blockchain","iot","embedded",
    ]);
    const text=jdText.toLowerCase().replace(/[^a-z0-9\s\+\#\.\-\/]/g," ");
    const found=new Set();
    // Multi-word skills first
    SKILLS.forEach(skill=>{if(skill.includes(" ")&&text.includes(skill))found.add(skill);});
    // Single word skills
    text.split(/\s+/).forEach(w=>{const c=w.replace(/[^a-z0-9\+\#\.]/g,"");if(c.length>1&&SKILLS.has(c))found.add(c);});
    // Uppercase abbreviations (AWS, SQL, API etc)
    const abbrs=[...jdText.matchAll(/\b([A-Z]{2,8})\b/g)].map(m=>m[1].toLowerCase());
    abbrs.forEach(a=>{if(SKILLS.has(a))found.add(a);});
    return[...found].slice(0,40);
  };

  const generateATS=()=>{
    setGeneratingResume(true);
    setTimeout(()=>{
      const jdKws=extractKeywords(resume.jd);
      const resumeText=[resume.objective,resume.skills,resume.experience,resume.projects,resume.achievements,resume.edu].join(" ").toLowerCase();
      const matched=jdKws.filter(kw=>resumeText.includes(kw));
      const missing=jdKws.filter(kw=>!resumeText.includes(kw)).slice(0,12);
      const score=jdKws.length>0?Math.min(98,Math.round((matched.length/jdKws.length)*100)):null;
      setAtsScore(score);
      setAtsMatched(matched);
      setAtsMissing(missing);
      setResumeGenerated(true);
      setGeneratingResume(false);
    },600);
  };

  const downloadResumeDOCX=()=>{
    const expLabel=resume.expType==="fresher"?"Fresher (Seeking First Opportunity)":resume.expType==="internship"?"Internship Experience":"Work Experience";
    const skillsArr=resume.skills.split(",").map(s=>s.trim()).filter(Boolean);
    const jdKws=extractKeywords(resume.jd);
    const resumeText=[resume.objective,resume.skills,resume.experience,resume.projects,resume.achievements].join(" ").toLowerCase();
    const matchedKws=jdKws.filter(kw=>resumeText.includes(kw));

    const e=escapeRTF;
    const secHeader=(t)=>`\\pard\\sb200\\brdrb\\brdrs\\brdrw8\\brdrclr2 {\\f0\\fs22\\b\\cf2 ${e(t)}}\\par\\pard\\sb0`;
    const bullet=(t)=>`\\pard\\sb40\\li360\\fi-240{\\f0\\fs20 \\bullet  ${e(t)}}\\par`;
    const para=(t)=>`\\pard\\sb50{\\f0\\fs20 ${e(t)}}\\par`;

    const expLines=resume.expType==="fresher"
      ?[`Fresher — seeking first professional opportunity. Strong academic foundation with project experience.`]
      :(resume.experience||"").split("\n").filter(Boolean);

    const lines=[
      "{\\rtf1\\ansi\\deff0",
      "{\\fonttbl{\\f0 Calibri;}}",
      "{\\colortbl ;\\red27\\green58\\blue107;\\red14\\green116\\blue161;\\red22\\green163\\blue74;}",
      "\\paperw12240\\paperh15840\\margl1440\\margr1440\\margt1000\\margb1000",
      // Header block
      `\\pard\\qc\\sb60{\\f0\\fs52\\b\\cf1 ${e(resume.name||"Your Name")}}\\par`,
      resume.objective?`\\pard\\qc\\sb40{\\f0\\fs20\\i\\cf2 ${e(resume.objective.slice(0,120)+"...")}}\\par`:"",
      `\\pard\\qc\\sb40{\\f0\\fs18 ${[resume.phone,resume.email,resume.address,resume.dob].filter(Boolean).map(e).join("   |   ")}}\\par`,
      `\\pard\\sb60\\brdrb\\brdrs\\brdrw20\\brdrclr1 \\par`,
      // Objective
      resume.objective?secHeader("CAREER OBJECTIVE")+para(resume.objective)+"\\pard\\sb60\\brdrb\\brdrs\\brdrw6\\brdrclr2 \\par":"",
      // Education
      secHeader("EDUCATION"),
      ...resume.edu.split("\n").filter(Boolean).map(l=>para(l)),
      `\\pard\\sb60\\brdrb\\brdrs\\brdrw6\\brdrclr2 \\par`,
      // Skills
      skillsArr.length?secHeader("SKILLS")+`\\pard\\sb50{\\f0\\fs20 ${skillsArr.map(e).join("   \\u8226?   ")}}\\par\\pard\\sb60\\brdrb\\brdrs\\brdrw6\\brdrclr2 \\par`:"",
      // Experience
      secHeader(expLabel.toUpperCase()),
      ...expLines.map(l=>l.trim().startsWith("-")||l.trim().startsWith("•")||l.trim().startsWith("*")?bullet(l.replace(/^[-•*]\s*/,"")): para(l)),
      `\\pard\\sb60\\brdrb\\brdrs\\brdrw6\\brdrclr2 \\par`,
      // Projects
      resume.projects?secHeader("PROJECTS")+resume.projects.split("\n").filter(Boolean).map((l,i)=>{
        const isBullet=l.trim().startsWith("-")||l.trim().startsWith("•")||l.trim().startsWith("*");
        const isNum=/^\d+\./.test(l.trim());
        return isBullet?bullet(l.replace(/^[-•*]\s*/,"")):isNum?`\\pard\\sb80\\li0{\\f0\\fs20\\b ${e(l)}}\\par`:para(l);
      }).join("")+`\\pard\\sb60\\brdrb\\brdrs\\brdrw6\\brdrclr2 \\par`:"",
      // Achievements
      resume.achievements?secHeader("ACHIEVEMENTS & EXTRACURRICULARS")+resume.achievements.split("\n").filter(Boolean).map(l=>bullet(l.replace(/^[-•*]\s*/,""))).join("")+`\\pard\\sb60\\brdrb\\brdrs\\brdrw6\\brdrclr2 \\par`:"",
      // Languages
      resume.languages?secHeader("LANGUAGES")+para(resume.languages)+`\\pard\\sb60\\brdrb\\brdrs\\brdrw6\\brdrclr2 \\par`:"",
      // ATS Keywords section
      matchedKws.length?secHeader("CORE COMPETENCIES")+`\\pard\\sb50{\\f0\\fs20 ${matchedKws.map(k=>k.charAt(0).toUpperCase()+k.slice(1)).map(e).join("   |   ")}}\\par`:"",
      "}"
    ].filter(Boolean).join("\n");

    const blob=new Blob([lines],{type:"application/rtf"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url;
    a.download=`ATS_Resume_${(resume.name||"Student").replace(/\s+/g,"_")}.rtf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ── Derived data ──────────────────────────────────────────────────────────
  const abroadFields=useMemo(()=>["all",...new Set(ABROAD_DATA.map(a=>a.field))].sort(),[]);
  const abroadLevels=useMemo(()=>["all",...new Set(ABROAD_DATA.map(a=>a.program_level))].sort(),[]);
  const filteredAbroad=useMemo(()=>ABROAD_DATA.filter(a=>(abroadField==="all"||a.field===abroadField)&&(abroadLevel==="all"||a.program_level===abroadLevel)),[abroadField,abroadLevel]);
  // Search aliases — common terms that map to career names
  const SEARCH_ALIASES={
    "doctor":["General Physician","Surgeon","Cardiologist","Neurologist","Psychiatrist","Paediatrician","Dermatologist","Radiologist","Anesthesiologist","Emergency Medicine Physician","Family Medicine Physician"],
    "mbbs":["General Physician","Surgeon","Cardiologist","Neurologist","Psychiatrist","Paediatrician","Dermatologist"],
    "engineer":["Software Engineer","Civil Engineer","Mechanical Engineer","Electrical Engineer","Electronics Engineer","Chemical Engineer","Aerospace Engineer","Biomedical Engineer","Environmental Engineer"],
    "lawyer":["Corporate Lawyer","Criminal Lawyer","Civil Rights Lawyer","Intellectual Property Lawyer","Family Lawyer","Public Defender","Legal Aid Lawyer","Immigration Lawyer","Tax Lawyer","Environmental Lawyer"],
    "advocate":["Corporate Lawyer","Criminal Lawyer","Civil Rights Lawyer","Family Lawyer","Public Defender"],
    "ca":["Chartered Accountant","Cost Accountant","Forensic Accountant"],
    "ias":["IAS Officer","Government Administrator","Policy Analyst"],
    "pilot":["Commercial Airline Pilot","Military Pilot","Flight Instructor","Test Pilot","Drone Pilot"],
    "nurse":["Registered Nurse","Nurse Practitioner","Midwife","Critical Care Nurse","Pediatric Nurse"],
    "teacher":["School Teacher","College Professor","Special Education Teacher","Online Course Instructor","Curriculum Developer"],
    "architect":["Architect","Urban Planner","Landscape Architect","Interior Designer","Structural Engineer"],
    "designer":["Graphic Designer","UX/UI Designer","Product Designer","Fashion Designer","Interior Designer","Game Designer","Industrial Designer"],
    "coder":["Software Engineer","Web Developer","Mobile App Developer","Data Scientist","Machine Learning Engineer"],
    "programmer":["Software Engineer","Web Developer","Mobile App Developer","Data Scientist","Machine Learning Engineer"],
    "developer":["Software Engineer","Web Developer","Mobile App Developer","Full Stack Developer","DevOps Engineer"],
    "scientist":["Data Scientist","Research Scientist","Environmental Scientist","Materials Scientist","Nuclear Scientist"],
    "analyst":["Data Analyst","Financial Analyst","Business Analyst","Policy Analyst","Market Research Analyst"],
    "manager":["Project Manager","Product Manager","Marketing Manager","Operations Manager","HR Manager"],
    "accountant":["Chartered Accountant","Cost Accountant","Forensic Accountant","Tax Accountant","Financial Controller"],
    "artist":["Graphic Designer","Animator","Illustrator","Film Director","Photographer","Sculptor","Art Teacher"],
    "writer":["Content Writer","Journalist","Technical Writer","Copywriter","Author / Novelist","Screenwriter"],
    "chef":["Executive Chef","Pastry Chef","Nutritionist","Food Scientist","Restaurant Manager"],
    "psychologist":["Clinical Psychologist","Psychiatrist","Counselling Psychologist","School Psychologist","Industrial Psychologist"],
    "army":["Military Officer","Defence Scientist","Military Intelligence Analyst","Combat Medic","Logistics Officer"],
    "police":["Police Officer","Detective","Forensic Scientist","Criminal Lawyer","Intelligence Analyst"],
    "journalist":["Journalist","News Anchor","Photojournalist","Broadcast Journalist","Investigative Journalist"],
  };
  const searchCareers=(data,q)=>{
    if(!q||q.length<1)return data;
    const ql=q.toLowerCase().trim();
    const aliasMatches=SEARCH_ALIASES[ql]||[];
    // For short terms (≤3 chars) use alias-only + exact word match to avoid false positives
    const useExactOnly=ql.length<=3&&aliasMatches.length>0;
    return data.filter(c=>{
      if(aliasMatches.includes(c.Career_name))return true;
      if(useExactOnly)return false;
      const name=c.Career_name.toLowerCase();
      const cat=(c.Category||"").toLowerCase();
      const skills=(c.key_skills||"").toLowerCase();
      return name.includes(ql)||cat.includes(ql)||
             skills.split(" | ").some(s=>s.startsWith(ql));
    });
  };
  const filteredCareers=useMemo(()=>{let d=CAREER_DATA;if(expCat!=="all")d=d.filter(c=>c.Category===expCat);if(expSearch)d=searchCareers(d,expSearch);return d;},[expCat,expSearch]);
  const pathResults=useMemo(()=>{if(!pathSearch||pathSearch.length<2)return[];const ql=pathSearch.toLowerCase();const aliases=Object.entries(SEARCH_ALIASES).find(([k])=>k===ql)?.[1]||[];return PATHWAY_DATA.filter(p=>p.Career_name.toLowerCase().includes(ql)||aliases.includes(p.Career_name)).slice(0,8);},[pathSearch]);
  const jobData=useMemo(()=>{let d=CAREER_DATA.filter(c=>c.demand_score);if(jobCat!=="all")d=d.filter(c=>c.Category===jobCat);return[...d].sort((a,b)=>b.demand_score-a.demand_score).slice(0,30);},[jobCat]);

  const openMentor = () => {
    mentorDialogRef.current?.showModal();
    setMentorOpenedFor(mentorAccountKey);
  };

  const navTo=(sess,careerName)=>{
    if (sess === "mentor") {
      openMentor();
      return;
    }
    if(careerName){const pw=PATHWAY_DATA.find(p=>p.Career_name===careerName)||null;setPathCareer(pw);setPathSearch(careerName);}
    setSession(sess);
  };

  // ════════ RENDERS ════════════════════════════════════════════════════════

  // ── HOME ──────────────────────────────────────────────────────────────────
  // ── PAGE INFO DESCRIPTIONS ──────────────────────────────────────────────────
  const PAGE_INFO = {
    home:"Welcome to CareerCompass AI! Take career or course assessments, explore 214+ careers, check study abroad programs, build your resume, plan your studies, and get guidance on govt exams.",
    assessment:"Career Assessment tests your Analytical, Numerical, Verbal, Creative and Social skills. You get 10 randomised questions per module from a pool of 40. Results show your top 5 matching careers.",
    coursetest:"Course Test works like Career Assessment but matches you to Study Abroad programmes. Complete it to unlock Advanced Analysis for the Study Abroad track.",
    results:"My Results shows your Career and Course test results. If you've done both Basic and Advanced tests, scores combine (40% Basic + 60% Advanced) for a more accurate match.",
    advanced:"Advanced Analysis has 15 skill modules — Spatial, Verbal, Creative, Memory, Empathy, Leadership and more. Results carry 60% weight in combined scoring.",
    advresults:"Advanced Results shows your top 10 career or course matches from Advanced Analysis. Click any career to see its full pathway.",
    dashboard:"Your personal dashboard summarises all four test results in one place. Download CSV reports from here.",
    explore:"Explore 214+ career roles. Filter by category or search by name. Click any career to go to its full Career Pathway page.",
    pathway:"Career Pathway gives the complete roadmap — stream, subjects, degrees, entrance exams (JEE/NEET/GATE/UPSC/CLAT), govt jobs, companies, salary, study abroad, PG and PhD options.",
    compare:"Compare any two career roles side by side — entrance exams, salary, demand score, skills, govt jobs, study abroad options and more.",
    colleges:"Top Colleges lists ranked institutions by category — IITs, IIMs, AIIMS, NLUs, NID, NIFT, NITs and more — with location and key courses.",
    simulation:"Job Simulation gives you a taste of a typical work day in different careers, what the role feels like, realistic tasks and promotion timelines.",
    jobmarket5:"5-Year Job Market Forecast shows projected demand trends, emerging roles and automation impact for each career category based on current industry data.",
    govtjobs:"Govt & Exams lists all major Indian entrance and recruitment exams across 9 categories — Engineering, Medical, UPSC, State PSC, Defence, Banking, Railways & SSC, Law & Judiciary, Teaching.",
    abroad:"Study Abroad shows 354+ international programmes. Filter by field and degree level. Each card shows skill match scores and estimated salary abroad.",
    jobs:"Job Market gives a view of demand by category, future scope and hiring trends across all career fields.",
    resume:"Resume Builder creates an ATS-optimised resume. Fill your details, paste the job description, click Generate ATS Resume to see your match score. Download as RTF.",
    planner:"Study Planner has four tabs: Goals (study targets), Exam Countdown (days until exams), Schedule (weekly timetable), and Habits (streak tracking).",
    internship:"Courses & Internship — coming soon! Curated courses and internship opportunities matched to your career results.",
  };

  const InfoButton=({page})=>{
    const [open,setOpen]=useState(false);
    const info=PAGE_INFO[page]||"Information about this page.";
    return (
      <span style={{position:"relative",display:"inline-block"}}>
        <button onClick={()=>setOpen(o=>!o)}
          style={{background:C.card,border:`1px solid ${C.sky}`,color:C.sky,
            borderRadius:"50%",width:"30px",height:"30px",cursor:"pointer",
            fontSize:"14px",fontWeight:700,lineHeight:"28px",padding:0,flexShrink:0}}>ℹ</button>
        {open&&<div onClick={()=>setOpen(false)}
          style={{position:"fixed",inset:0,zIndex:200,background:"rgba(0,0,0,0.6)",
            display:"flex",alignItems:"center",justifyContent:"center",padding:"20px"}}>
          <div onClick={e=>e.stopPropagation()}
            style={{background:C.card,border:`1px solid ${C.cardBorder}`,borderRadius:"16px",
              padding:"24px",maxWidth:"480px",width:"100%"}}>
            <div style={{fontWeight:700,fontSize:"16px",color:C.textPrimary,marginBottom:"12px"}}>ℹ️ About this page</div>
            <p style={{color:C.textSecondary,lineHeight:1.7,margin:0,fontSize:"14px"}}>{info}</p>
            <button onClick={()=>setOpen(false)}
              style={{marginTop:"16px",background:C.accent,color:"#fff",border:"none",
                borderRadius:"8px",padding:"8px 20px",cursor:"pointer",fontWeight:600}}>Got it</button>
          </div>
        </div>}
      </span>
    );
  };

  const PageHeader=({title,subtitle,page,color})=>(
    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",
      marginBottom:"28px",gap:"12px",paddingBottom:"20px",borderBottom:`1.5px solid ${C.cardBorder}`}}>
      <div style={{flex:1,minWidth:0}}>
        <h1 style={{margin:0,fontSize:"24px",fontWeight:800,color:color||headingPrimary,
          lineHeight:1.2,letterSpacing:"-0.02em"}}>{title}</h1>
        {subtitle&&<p style={{margin:"6px 0 0",color:C.textSecondary,fontSize:"14px",
          lineHeight:1.6,maxWidth:"520px"}}>{subtitle}</p>}
      </div>
      <div style={{display:"flex",gap:"8px",alignItems:"center",flexShrink:0,marginTop:"2px"}}>
        <button onClick={()=>setSession("home")}
          style={{background:C.card,border:`1.5px solid ${C.cardBorder}`,color:C.textMuted,
            borderRadius:"10px",padding:"7px 12px",cursor:"pointer",fontSize:"13px",fontWeight:500}}>🧭</button>
        <InfoButton page={page}/>
      </div>
    </div>
  );

  const renderHome=()=>(
    <div style={{maxWidth:"860px",margin:"0 auto"}}>

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <div style={{padding:"12px 0 36px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"24px"}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:"8px",
            background:`${C.accent}12`,border:`1.5px solid ${C.accent}28`,
            borderRadius:"100px",padding:"5px 14px"}}>
            <span style={{width:"6px",height:"6px",borderRadius:"50%",background:C.accent,display:"inline-block",flexShrink:0}}/>
            <span style={{color:C.accent,fontSize:"11px",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase"}}>India's Career Discovery Platform</span>
          </div>
          <InfoButton page="home"/>
        </div>

        <h1 style={{fontSize:"clamp(26px,5vw,44px)",fontWeight:800,lineHeight:1.12,
          letterSpacing:"-0.03em",color:headingPrimary,margin:"0 0 10px",maxWidth:"560px"}}>
          Know yourself.<br/>
          <span style={{background:`linear-gradient(135deg,${C.accent} 0%,${C.lavender} 100%)`,
            WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>
            Find your career.
          </span>
        </h1>

        <p style={{color:C.textSecondary,fontSize:"15px",lineHeight:1.75,maxWidth:"480px",
          margin:"0 0 28px",fontWeight:400}}>
          Take a skill assessment, explore 500+ career paths, compare roles,
          check study abroad options and build your ATS resume — all built for Indian students.
        </p>

        <div style={{display:"flex",gap:"10px",flexWrap:"wrap",marginBottom:"36px"}}>
          <button onClick={()=>{setSession("assessment");setStep(-1);}}
            style={{background:`linear-gradient(135deg,${C.accent},${C.lavender})`,
              color:"#fff",border:"none",borderRadius:"12px",padding:"13px 26px",
              fontSize:"14px",fontWeight:700,cursor:"pointer",letterSpacing:"0.01em",
              boxShadow:`0 4px 20px ${C.accent}44`,transition:"all 0.18s ease"}}>
            Take Career Test →
          </button>
          <button onClick={()=>{setSession("coursetest");setCourseStep(-1);}}
            style={{background:"transparent",color:C.textPrimary,
              border:`1.5px solid ${C.cardBorder}`,borderRadius:"12px",padding:"13px 24px",
              fontSize:"14px",fontWeight:600,cursor:"pointer",transition:"all 0.18s ease"}}>
            Study Abroad Test
          </button>
        </div>

        {/* Stats row */}
        <div style={{display:"flex",gap:"28px",flexWrap:"wrap",paddingTop:"4px"}}>
          {[["500+","Career roles",C.sky],["350+","Abroad programmes",C.lavender],["15","Skill modules",C.teal],["10","Exam categories",C.gold]].map(([num,label,col])=>(
            <div key={label} style={{borderLeft:`3px solid ${col}`,paddingLeft:"12px"}}>
              <div style={{fontSize:"22px",fontWeight:800,color:headingPrimary,
                letterSpacing:"-0.02em",lineHeight:1}}>{num}</div>
              <div style={{fontSize:"12px",color:C.textMuted,marginTop:"3px",fontWeight:500}}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Divider ───────────────────────────────────────────────── */}
      <div style={{height:"1.5px",background:C.cardBorder,margin:"0 0 28px"}}/>

      {/* ── What you can do ───────────────────────────────────────── */}
      <div style={{marginBottom:"10px"}}>
        <h2 style={{fontSize:"13px",fontWeight:700,color:C.textMuted,letterSpacing:"0.08em",
          textTransform:"uppercase",margin:"0 0 16px"}}>Everything in one place</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:"10px"}}>
          {[
            {icon:"🧠",title:"Career Assessment",desc:"5 skill modules matched to 500+ real careers",col:C.sky,sid:"assessment"},
            {icon:"✈️",title:"Study Abroad Test",desc:"Match with 350+ global programmes",col:C.lavender,sid:"coursetest"},
            {icon:"🔬",title:"Advanced Analysis",desc:"15-module deep cognitive & personality test",col:C.lavender,sid:"advanced"},
            {icon:"⚖️",title:"Compare Roles",desc:"Side-by-side comparison of any two careers",col:C.gold,sid:"compare"},
            {icon:"🛤",title:"Career Pathway",desc:"Full roadmap — degree, exams, jobs, salary",col:C.teal,sid:"pathway"},
            {icon:"🏛️",title:"Govt & Exams",desc:"JEE, NEET, GATE, UPSC, Banking & more",col:C.accent,sid:"govtjobs"},
            {icon:"🏛",title:"Top Colleges",desc:"Ranked IITs, IIMs, AIIMS, NLUs & more",col:C.sky,sid:"colleges"},
            {icon:"💼",title:"Job Simulation",desc:"A real day in the life of 7 careers",col:C.teal,sid:"simulation"},
            {icon:"📉",title:"5-Year Forecast",desc:"AI & automation impact on every field",col:C.accent,sid:"jobmarket5"},
            {icon:"📄",title:"Resume Builder",desc:"ATS-optimised resume with keyword scoring",col:C.mint,sid:"resume"},
            {icon:"📅",title:"Study Planner",desc:"Goals, exam countdown, schedule & habits",col:C.mint,sid:"planner"},
            {icon:"📊",title:"My Results",desc:"All your test scores in one dashboard",col:C.gold,sid:"results"},
          ].map(({icon,title,desc,col,sid})=>(
            <div key={title} onClick={()=>setSession(sid)}
              style={{background:C.card,border:`1.5px solid ${C.cardBorder}`,borderRadius:"16px",
                padding:"16px",cursor:"pointer",transition:"all 0.18s ease",
                boxShadow:isDark?"none":"0 1px 4px rgba(0,0,0,0.05)"}}>
              <div style={{fontSize:"22px",marginBottom:"10px",lineHeight:1}}>{icon}</div>
              <div style={{fontWeight:700,fontSize:"13.5px",color:headingPrimary,
                marginBottom:"5px",letterSpacing:"-0.01em"}}>{title}</div>
              <div style={{color:C.textMuted,fontSize:"12px",lineHeight:1.55}}>{desc}</div>
              <div style={{marginTop:"12px",height:"2px",borderRadius:"2px",
                background:`linear-gradient(90deg,${col},${col}44)`,width:"40px"}}/>
            </div>
          ))}
        </div>
      </div>

    </div>
  );

  // ── GENERIC ASSESSMENT RENDERER ───────────────────────────────────────────
  const renderAssessmentFlow=(isCourse)=>{
    const curStep=isCourse?courseStep:step;
    const setS=isCourse?setCourseStep:setStep;
    const curModIdx=isCourse?courseModIdx:modIdx;
    const curQIdx=isCourse?courseQIdx:qIdx;
    const curAnswers=isCourse?courseAnswers:answers;
    const handleAns=isCourse?handleCourseAnswer:handleAnswer;
    const totalQ=25; const doneQ=curModIdx*5+curQIdx;
    const pct=curStep===4?Math.round((doneQ/totalQ)*100):curStep>=5?100:Math.round((curStep/5)*100);
    const accentCol=isCourse?C.teal:C.accent;
    const typeLabel=isCourse?"Course Test":"Career Assessment";

    // Field filter step (optional — step -1 means we show field picker first)
    const fieldFilter=isCourse?courseFieldFilter:careerFieldFilter;
    const setFieldFilter=isCourse?setCourseFieldFilter:setCareerFieldFilter;
    const fieldOptions=isCourse
      ?["all",...new Set(ABROAD_DATA.map(a=>a.field).filter(Boolean))].sort()
      :["all",...CATEGORIES];

    if(curStep===-1)return(<div>
      <div style={{display:"inline-flex",alignItems:"center",gap:"7px",
        background:`${accentCol}12`,border:`1.5px solid ${accentCol}28`,
        borderRadius:"100px",padding:"4px 12px",marginBottom:"14px"}}>
        <span style={{width:"5px",height:"5px",borderRadius:"50%",background:accentCol,display:"inline-block"}}/>
        <span style={{color:accentCol,fontSize:"10px",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase"}}>Step 1 of 2 — {typeLabel}</span>
      </div>
      <h2 style={{fontSize:"22px",fontWeight:800,margin:"0 0 8px",color:headingPrimary,letterSpacing:"-0.02em"}}>
        Which field interests you?
      </h2>
      <p style={{color:C.textSecondary,fontSize:"13px",marginBottom:"20px",lineHeight:1.65}}>
        Pick a field to focus your results. Or skip to explore all {isCourse?"350+ programmes":"500+ careers"}.
      </p>
      <div style={{display:"flex",flexWrap:"wrap",gap:"6px",marginBottom:"18px"}}>
        {fieldOptions.map(f=>(
          <button key={f} style={st.tag(fieldFilter===f,accentCol)} onClick={()=>setFieldFilter(f)}>
            {f==="all"?"🌐 All Fields (no filter)":f}
          </button>
        ))}
      </div>
      {fieldFilter!=="all"&&(
        <div style={{...st.card(`${accentCol}44`),marginBottom:"14px",background:`${accentCol}10`,padding:"10px 14px"}}>
          <div style={{fontSize:"12px",color:accentCol,fontWeight:600}}>
            ✓ Filtered: Results will only show from <strong>{fieldFilter}</strong>
          </div>
        </div>
      )}
      <div style={{display:"flex",gap:"8px",flexWrap:"wrap"}}>
        <button style={st.btn(accentCol)} onClick={()=>{
          const sm=buildShuffledMods();
          if(isCourse){shuffledCourseModsRef.current=sm;setShuffledCourseMods(sm);}
          else{shuffledModsRef.current=sm;setShuffledMods(sm);}
          setS(0);
        }}>
          {fieldFilter==="all"?"Continue with All Fields →":`Continue with ${fieldFilter} →`}
        </button>
      </div>
    </div>);

    if(curStep===0)return(<div>
      <div style={{fontSize:"10px",letterSpacing:"2px",color:accentCol,textTransform:"uppercase",marginBottom:"6px"}}>Step 1 of 5 — {typeLabel}</div>
      <h2 style={{fontSize:"20px",fontWeight:700,margin:"0 0 6px"}}>Your Hobbies</h2>
      <p style={{color:C.textSecondary,fontSize:"12px",marginBottom:"16px"}}>Select all you genuinely enjoy.</p>
      <PBar pct={pct} col={accentCol}/>
      <div style={{display:"flex",flexWrap:"wrap",gap:"6px",marginBottom:"16px"}}>
        {HOBBY_OPTIONS.map(h=><button key={h} style={st.tag(hobbies.includes(h),accentCol)} onClick={()=>setHobbies(p=>p.includes(h)?p.filter(x=>x!==h):[...p,h])}>{h}</button>)}
      </div>
      <button style={st.btn(accentCol)} onClick={()=>setS(1)}>Continue →</button>
    </div>);

    if(curStep===1)return(<div>
      <div style={{fontSize:"10px",letterSpacing:"2px",color:C.teal,textTransform:"uppercase",marginBottom:"6px"}}>Step 2 of 5 — {typeLabel}</div>
      <h2 style={{fontSize:"20px",fontWeight:700,margin:"0 0 6px"}}>Favourite Subjects</h2>
      <PBar pct={pct} col={C.teal}/>
      <div style={{display:"flex",flexWrap:"wrap",gap:"6px",marginBottom:"16px"}}>
        {SUBJECT_OPTIONS.map(s=><button key={s} style={st.tag(subjects.includes(s),C.teal)} onClick={()=>setSubjects(p=>p.includes(s)?p.filter(x=>x!==s):[...p,s])}>{s}</button>)}
      </div>
      <div style={{display:"flex",gap:"8px"}}><button style={st.btnOut} onClick={()=>setS(0)}>← Back</button><button style={st.btn(C.teal)} onClick={()=>setS(2)}>Continue →</button></div>
    </div>);

    if(curStep===2)return(<div>
      <div style={{fontSize:"10px",letterSpacing:"2px",color:C.lavender,textTransform:"uppercase",marginBottom:"6px"}}>Step 3 of 5 — {typeLabel}</div>
      <h2 style={{fontSize:"20px",fontWeight:700,margin:"0 0 6px"}}>Academic Marks</h2>
      <PBar pct={pct} col={C.lavender}/>
      <div style={st.card()}>
        {[["math","Mathematics",C.sky],["science","Science",C.teal],["lang","Languages",C.lavender],["social","Social Studies",C.gold],["cs","Computer Science",C.accent]].map(([k,l,col])=>(
          <div key={k} style={{marginBottom:"14px"}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}><span style={{fontSize:"12px"}}>{l}</span><span style={{fontSize:"12px",fontWeight:600,color:col}}>{grades[k]}%</span></div>
            <input type="range" min="0" max="100" step="1" value={grades[k]} onChange={e=>setGrades(g=>({...g,[k]:+e.target.value}))} style={{width:"100%",accentColor:col}}/>
          </div>
        ))}
      </div>
      <div style={{display:"flex",gap:"8px"}}><button style={st.btnOut} onClick={()=>setS(1)}>← Back</button><button style={st.btn(C.lavender)} onClick={()=>setS(3)}>Continue →</button></div>
    </div>);

    if(curStep===3)return(<div>
      <div style={{fontSize:"10px",letterSpacing:"2px",color:C.gold,textTransform:"uppercase",marginBottom:"6px"}}>Step 4 of 5 — {typeLabel}</div>
      <h2 style={{fontSize:"20px",fontWeight:700,margin:"0 0 6px"}}>Skill Assessments</h2>
      <p style={{color:C.textSecondary,fontSize:"12px",marginBottom:"16px"}}>5 modules · 5 questions each · ~10 min</p>
      <PBar pct={pct} col={C.gold}/>
      <div style={{display:"flex",flexDirection:"column",gap:"7px",marginBottom:"16px"}}>
        {ASSESSMENT_MODULES.map((m,i)=>(
          <div key={m.id} style={{...st.card(m.color),display:"flex",alignItems:"center",gap:"10px",padding:"11px 14px",borderLeft:`3px solid ${m.color}`,marginBottom:0}}>
            <div style={{width:"26px",height:"26px",borderRadius:"50%",background:`${m.color}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"11px",fontWeight:700,color:m.color,flexShrink:0}}>{i+1}</div>
            <div><div style={{fontWeight:600,fontSize:"12px"}}>{m.title}</div><div style={{color:C.textSecondary,fontSize:"10px"}}>{m.subtitle}</div></div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",gap:"8px"}}>
        <button style={st.btnOut} onClick={()=>setS(2)}>← Back</button>
        <button style={st.btn(C.gold)} onClick={()=>{
          const sm=buildShuffledMods();
          if(isCourse){
            shuffledCourseModsRef.current=sm;
            setShuffledCourseMods(sm);
            setCourseModIdx(0);setCourseQIdx(0);setCourseAnswers({});
          } else {
            shuffledModsRef.current=sm;
            setShuffledMods(sm);
            setModIdx(0);setQIdx(0);setAnswers({});
          }
          setS(4);
        }}>Start Tests →</button>
      </div>
    </div>);

    if(curStep===4){
      // Ensure mods always have .questions — build them if missing
      const safeMods=(mods)=>mods.map(m=>m.questions?m:{...m,questions:(m._allQuestions||[]).slice(0,10)});
      // Use refs first (synchronous), fall back to state, then ASSESSMENT_MODULES
      const rawMods=isCourse
        ?(shuffledCourseModsRef.current||shuffledCourseMods||ASSESSMENT_MODULES)
        :(shuffledModsRef.current||shuffledMods||ASSESSMENT_MODULES);
      const activeMods=safeMods(rawMods);
      const mod=activeMods[curModIdx]||activeMods[0];
      if(!mod||!mod.questions||mod.questions.length===0)return(<div style={{padding:"20px",color:C.textPrimary}}><p>Loading questions... <button style={st.btn()} onClick={()=>setS(3)}>← Back</button></p></div>);
      const q=mod.questions[curQIdx]||mod.questions[0];
      const answered=curAnswers[`${mod.id}_${curQIdx}`];
      return(<div>
        <PageHeader title={isCourse?"📚 Course Test":"🧠 Career Test"} subtitle={`Answer honestly — there's no right or wrong here, just what suits you.`} page={isCourse?"coursetest":"assessment"} color={C.sky}/>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:"5px"}}>
          <div style={{fontSize:"10px",letterSpacing:"2px",textTransform:"uppercase",color:mod.color}}>{mod.title}</div>
          <div style={{fontSize:"10px",color:C.textSecondary}}>M{curModIdx+1}/5 · Q{curQIdx+1}/5</div>
        </div>
        <PBar pct={pct} col={mod.color}/>
        <div style={{...st.card(mod.color+"55"),borderLeft:`3px solid ${mod.color}`,marginBottom:"12px"}}>
          <div style={{fontSize:"14px",fontWeight:600,lineHeight:1.5}}>{q.q}</div>
        </div>
        <div>
          {q.opts.map((opt,i)=>{
            // NO correct answer color — only show selected highlight
            const sel=answered?.selected===i;
            const bg=sel?`${mod.color}22`:C.bg;
            const border=sel?`1px solid ${mod.color}`:`1px solid ${C.cardBorder}`;
            const col=sel?mod.color:C.textPrimary;
            return(<button key={i} disabled={!!answered} onClick={()=>handleAns(i)}
              style={{background:bg,border,borderRadius:"12px",padding:"11px 14px",fontSize:"13px",color:col,cursor:answered?"default":"pointer",textAlign:"left",fontFamily:"inherit",width:"100%",marginBottom:"7px"}}>
              <span style={{opacity:0.4,marginRight:"8px"}}>{["A","B","C","D"][i]}.</span>{opt}
            </button>);
          })}
        </div>
        <div style={{display:"flex",gap:"4px",justifyContent:"center",marginTop:"12px",flexWrap:"wrap"}}>
          {ASSESSMENT_MODULES.map((m,i)=>(
            <div key={m.id} style={{width:"6px",height:"6px",borderRadius:"50%",background:i<curModIdx?C.mint:i===curModIdx?m.color:C.cardBorder}}/>
          ))}
        </div>
      </div>);
    }

    // ── Step 5: Already completed screen ──────────────────────────────────
    if(curStep>=5){
      const doneResults=isCourse?courseResults:careerResults;
      const doneScores=isCourse?courseScores:scores;
      const col=isCourse?C.teal:C.accent;
      const top3=doneResults.slice(0,3);
      return(<div>
        <div style={{textAlign:"center",padding:"14px 0 10px"}}>
          <div style={{fontSize:"36px",marginBottom:"6px"}}>{isCourse?"✈":"🎯"}</div>
          <h2 style={{fontSize:"18px",fontWeight:700,margin:"0 0 4px"}}>{typeLabel} Completed!</h2>
          <p style={{color:C.textSecondary,fontSize:"12px",margin:"0 0 6px"}}>You have already completed this test.</p>
          {(isCourse?courseFieldFilter:careerFieldFilter)!=="all"&&(
            <div style={{display:"inline-block",fontSize:"10px",padding:"3px 10px",borderRadius:"20px",background:`${accentCol}20`,color:accentCol,marginBottom:"8px"}}>
              🎯 Filtered: {isCourse?courseFieldFilter:careerFieldFilter}
            </div>
          )}
        </div>
        {/* Mini score strip */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:"5px",marginBottom:"14px"}}>
          {[["Analytical",doneScores.analytical||0,C.sky],["Numerical",doneScores.numeric||0,C.teal],["Verbal",doneScores.verbal||0,C.lavender],["Creative",doneScores.creative||0,C.accent],["Social",doneScores.social||0,C.mint]].map(([l,v,c])=>(
            <div key={l} style={{background:C.card,border:`1px solid ${c}44`,borderRadius:"10px",padding:"8px 4px",textAlign:"center"}}>
              <div style={{fontSize:"14px",fontWeight:700,color:c}}>{v}%</div>
              <div style={{fontSize:"8px",color:C.textSecondary,marginTop:"1px"}}>{l}</div>
            </div>
          ))}
        </div>
        {/* Top 3 quick view */}
        <div style={{...st.card(),marginBottom:"14px"}}>
          <div style={{fontWeight:600,fontSize:"11px",marginBottom:"8px",color:col}}>Top 3 Matches</div>
          {top3.map((item,i)=>{
            const name=isCourse?item.degree_name:item.Career_name;
            const sub=isCourse?`${item.major||""} · ${item.field||""}`:`${item.Category} · ${item.salary_range_india||""}`;
            const match=item.match||0;
            const meta=!isCourse&&(CAT_META[item.Category]||{color:col,icon:"◉"});
            return(
              <div key={i} style={{display:"flex",alignItems:"center",gap:"8px",padding:"7px 0",borderBottom:i<2?`1px solid ${C.cardBorder}`:"none"}}>
                <div style={{width:"20px",height:"20px",borderRadius:"50%",background:`${col}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"9px",fontWeight:700,color:col,flexShrink:0}}>{i+1}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontWeight:600,fontSize:"11px",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{name}</div>
                  <div style={{fontSize:"9px",color:C.textSecondary,marginTop:"1px",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{sub}</div>
                </div>
                <div style={{fontSize:"14px",fontWeight:700,color:col,flexShrink:0}}>{match}%</div>
              </div>
            );
          })}
        </div>
        {/* Action buttons */}
        <div style={{display:"flex",gap:"8px",flexWrap:"wrap"}}>
          <button style={st.btn(col)} onClick={()=>setSession("results")}>My Results →</button>
          <button style={st.btnOut} onClick={()=>{
            if(isCourse){setCourseResults([]);setCourseScores({});setCourseStep(-1);setCourseModIdx(0);setCourseQIdx(0);setCourseAnswers({});setCourseFieldFilter("all");}
            else{setCareerResults([]);setScores({});setStep(-1);setModIdx(0);setQIdx(0);setAnswers({});setCareerFieldFilter("all");}
          }}>Redo Test ↺</button>
          <button style={st.btn(C.lavender)} onClick={()=>setSession("advanced")}>Advanced Analysis →</button>
        </div>
      </div>);
    }
    return null;
  };

  // ── RESULTS (with 2 sub-tabs: career / course) ───────────────────────────
  const renderResults=()=>{
    const hasCareer=careerResults.length>0;
    const hasCourse=courseResults.length>0;
    if(!hasCareer&&!hasCourse)return(
      <div style={{textAlign:"center",padding:"60px 20px"}}>
        <PageHeader title="📊 My Results" subtitle="Your career and course test results, combined when you've done both." page="results" color={C.mint}/>
        <div style={{fontSize:"44px",marginBottom:"12px"}}>📊</div>
        <h2 style={{fontSize:"20px",fontWeight:700,margin:"0 0 8px"}}>No Tests Completed Yet</h2>
        <p style={{color:C.textSecondary,fontSize:"13px",maxWidth:"360px",margin:"0 auto 20px",lineHeight:1.7}}>Complete the Career Assessment or Course Test to see your results here.</p>
        <div style={{display:"flex",gap:"10px",justifyContent:"center",flexWrap:"wrap"}}>
          <button style={st.btn()} onClick={()=>{setSession("assessment");setStep(-1);}}>Career Assessment →</button>
          <button style={st.btn(C.teal)} onClick={()=>{setSession("coursetest");setCourseStep(-1);}}>Course Test →</button>
        </div>
      </div>
    );

    return(<div>
      <PageHeader title="📊 My Results" subtitle="Your career and course test results, combined when you've done both." page="results" color={C.mint}/>

      {/* Sub-tabs */}
      <div style={{display:"flex",gap:"0",marginBottom:"18px",background:C.bg,borderRadius:"12px",padding:"3px",border:`1px solid ${C.cardBorder}`}}>
        {[["career","💼 Career Results",hasCareer],["course","✈ Course Results",hasCourse]].map(([id,label,has])=>(
          <button key={id} onClick={()=>has?setResultsTab(id):null} style={{flex:1,padding:"9px",fontSize:"12px",fontWeight:resultsTab===id?600:400,color:resultsTab===id?C.textPrimary:has?C.textSecondary:C.textMuted,background:resultsTab===id?C.card:"transparent",border:"none",borderRadius:"10px",cursor:has?"pointer":"default",fontFamily:"inherit",opacity:has?1:0.5}}>
            {label}{!has&&" (not done)"}
          </button>
        ))}
      </div>

      {resultsTab==="career"&&(!hasCareer?(
        <div style={{textAlign:"center",padding:"32px",color:C.textMuted}}>
          <p style={{marginBottom:"14px"}}>Career Assessment not done yet.</p>
          <button style={st.btn()} onClick={()=>{setSession("assessment");setStep(-1);}}>Start Career Assessment →</button>
        </div>
      ):(()=>{
        const hasAdv=advCareerResults.length>0;
        // Merge: if both done, combine using weighted average (40% basic + 60% adv)
        // Build a lookup map from Career_name → advMatch for reliable matching
        const advCareerMap={};
        advCareerResults.forEach(a=>{advCareerMap[a.Career_name]=a.advMatch||0;});
        const combined=hasAdv
          ? careerResults.map(c=>{
              const advMatch=advCareerMap[c.Career_name];
              const combinedScore=advMatch!=null
                ?Math.round(c.match*0.4+advMatch*0.6)
                :c.match;
              return{...c,combinedScore,advMatch:advMatch||null};
            }).sort((a,b)=>b.combinedScore-a.combinedScore)
          : careerResults.map(c=>({...c,combinedScore:c.match}));
        const scoreKey=hasAdv?"combinedScore":"match";
        const modeLabel=hasAdv?"Combined (Basic + Advanced)":"Basic Test Only";
        const modeCol=hasAdv?C.lavender:C.sky;
        return(<div>
          {/* Mode + filter badges */}
          <div style={{display:"flex",gap:"6px",flexWrap:"wrap",marginBottom:"12px",alignItems:"center"}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:"6px",background:`${modeCol}18`,border:`1px solid ${modeCol}44`,borderRadius:"20px",padding:"4px 12px",fontSize:"10px",color:modeCol,fontWeight:600}}>
              {hasAdv?"🧠 Combined Basic + Advanced":"📊 Basic Test Only"}
              {!hasAdv&&<span style={{color:C.textMuted,fontWeight:400}}>— take advanced for better accuracy</span>}
            </div>
            {careerFieldFilter!=="all"&&(
              <div style={{display:"inline-flex",alignItems:"center",gap:"4px",background:`${C.gold}18`,border:`1px solid ${C.gold}44`,borderRadius:"20px",padding:"4px 10px",fontSize:"10px",color:C.gold,fontWeight:600}}>
                🎯 {careerFieldFilter}
              </div>
            )}
          </div>
          {/* Score bars */}
          <div style={{...st.card(),marginBottom:"12px"}}>
            <div style={{fontWeight:600,fontSize:"11px",marginBottom:"8px"}}>Skill Scores — Basic Test</div>
            {ASSESSMENT_MODULES.map(m=>(<div key={m.id} style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"7px"}}>
              <div style={{width:"70px",fontSize:"10px",color:C.textSecondary,flexShrink:0}}>{m.title.split(" ")[0]}</div>
              <div style={{flex:1,height:"5px",background:C.bg,borderRadius:"3px",overflow:"hidden"}}><div style={{height:"100%",width:`${scores[m.id]||0}%`,background:m.color,borderRadius:"3px"}}/></div>
              <div style={{width:"28px",fontSize:"10px",fontWeight:600,color:m.color,textAlign:"right"}}>{scores[m.id]||0}%</div>
            </div>))}
            {hasAdv&&(<>
              <div style={{fontWeight:600,fontSize:"11px",marginBottom:"8px",marginTop:"10px",color:C.lavender}}>Top Cognitive Traits — Advanced</div>
              {Object.entries(advCareerTraits).slice(0,5).map(([trait,score])=>(
                <div key={trait} style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"6px"}}>
                  <div style={{width:"70px",fontSize:"10px",color:C.textSecondary,flexShrink:0,textTransform:"capitalize"}}>{trait}</div>
                  <div style={{flex:1,height:"4px",background:C.bg,borderRadius:"3px",overflow:"hidden"}}><div style={{height:"100%",width:`${score}%`,background:C.lavender,borderRadius:"3px"}}/></div>
                  <div style={{width:"28px",fontSize:"10px",fontWeight:600,color:C.lavender,textAlign:"right"}}>{score}%</div>
                </div>
              ))}
            </>)}
          </div>
          {/* Career list */}
          <div style={{fontWeight:600,fontSize:"12px",marginBottom:"8px",color:modeCol}}>
            Top Career Matches — {modeLabel}
          </div>
          {combined.slice(0,10).map(career=>{
            const meta=CAT_META[career.Category]||{color:C.textMuted,icon:"◉"};
            return(<div key={career.id} style={{...st.card(meta.color+"44"),display:"flex",alignItems:"center",gap:"10px",borderLeft:`3px solid ${meta.color}`,cursor:"pointer",marginBottom:"7px",padding:"11px 14px"}}
              onClick={()=>navTo("pathway",career.Career_name)}>
              <div style={{width:"24px",height:"24px",borderRadius:"50%",background:`${meta.color}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"11px",flexShrink:0}}>{meta.icon}</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:600,fontSize:"12px"}}>{career.Career_name}</div>
                <div style={{fontSize:"10px",color:C.textSecondary,marginTop:"1px"}}>{career.Category} · {career.salary_range_india||"–"}</div>
                {hasAdv&&career.advMatch&&<div style={{fontSize:"9px",color:C.textMuted,marginTop:"1px"}}>Basic {career.match}% · Adv {career.advMatch}%</div>}
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <div style={{fontSize:"17px",fontWeight:700,color:hasAdv?C.lavender:meta.color}}>{career[scoreKey]}%</div>
                <div style={{fontSize:"9px",color:C.textMuted}}>tap → pathway</div>
              </div>
            </div>);
          })}
          <div style={{display:"flex",gap:"8px",marginTop:"10px",flexWrap:"wrap"}}>
            <button style={st.btn(C.sky)} onClick={downloadCareerCSV}>⬇ Career CSV (Top 5)</button>
            {!hasAdv&&<button style={st.btn(C.lavender)} onClick={()=>setSession("advanced")}>Take Advanced →</button>}
            <button style={st.btnOut} onClick={()=>{setCareerResults([]);setScores({});setStep(-1);setCareerFieldFilter("all");setShuffledMods(null);setSession("assessment");}}>Redo ↺</button>
          </div>
        </div>);
      })())}

      {resultsTab==="course"&&(!hasCourse?(
        <div style={{textAlign:"center",padding:"32px",color:C.textMuted}}>
          <p style={{marginBottom:"14px"}}>Course Test not done yet.</p>
          <button style={st.btn(C.teal)} onClick={()=>{setSession("coursetest");setCourseStep(-1);}}>Start Course Test →</button>
        </div>
      ):(()=>{
        const hasAdv=advCourseResults.length>0;
        // Merge abroad: match by index position since ids differ
        // Build lookup map from degree_name+field → advMatch
        const advCourseMap={};
        advCourseResults.forEach(a=>{
          const key=(a.degree_name||"")+"__"+(a.field||"");
          advCourseMap[key]=a.advMatch||0;
        });
        const combined=hasAdv
          ? courseResults.map(c=>{
              const key=(c.degree_name||"")+"__"+(c.field||"");
              const advMatch=advCourseMap[key];
              const combinedScore=advMatch!=null
                ?Math.round(c.match*0.4+advMatch*0.6)
                :c.match;
              return{...c,combinedScore,advMatch:advMatch||null};
            }).sort((a,b)=>b.combinedScore-a.combinedScore)
          : courseResults.map(c=>({...c,combinedScore:c.match}));
        const scoreKey=hasAdv?"combinedScore":"match";
        const modeLabel=hasAdv?"Combined (Basic + Advanced)":"Basic Test Only";
        const modeCol=hasAdv?C.lavender:C.teal;
        return(<div>
          <div style={{display:"flex",gap:"6px",flexWrap:"wrap",marginBottom:"12px",alignItems:"center"}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:"6px",background:`${modeCol}18`,border:`1px solid ${modeCol}44`,borderRadius:"20px",padding:"4px 12px",fontSize:"10px",color:modeCol,fontWeight:600}}>
              {hasAdv?"🧠 Combined Basic + Advanced":"📊 Basic Test Only"}
              {!hasAdv&&<span style={{color:C.textMuted,fontWeight:400}}>— take advanced for better accuracy</span>}
            </div>
            {courseFieldFilter!=="all"&&(
              <div style={{display:"inline-flex",alignItems:"center",gap:"4px",background:`${C.teal}18`,border:`1px solid ${C.teal}44`,borderRadius:"20px",padding:"4px 10px",fontSize:"10px",color:C.teal,fontWeight:600}}>
                🎯 {courseFieldFilter}
              </div>
            )}
          </div>
          {hasAdv&&(<div style={{...st.card(),marginBottom:"12px"}}>
            <div style={{fontWeight:600,fontSize:"11px",marginBottom:"8px",color:C.lavender}}>Top Cognitive Traits — Advanced</div>
            {Object.entries(advCourseTraits).slice(0,5).map(([trait,score])=>(
              <div key={trait} style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"6px"}}>
                <div style={{width:"70px",fontSize:"10px",color:C.textSecondary,flexShrink:0,textTransform:"capitalize"}}>{trait}</div>
                <div style={{flex:1,height:"4px",background:C.bg,borderRadius:"3px",overflow:"hidden"}}><div style={{height:"100%",width:`${score}%`,background:C.lavender,borderRadius:"3px"}}/></div>
                <div style={{width:"28px",fontSize:"10px",fontWeight:600,color:C.lavender,textAlign:"right"}}>{score}%</div>
              </div>
            ))}
          </div>)}
          {/* Score radar mini chart */}
          <div style={{...st.card(),marginBottom:"12px"}}>
            <div style={{fontWeight:600,fontSize:"11px",marginBottom:"10px"}}>Skill Scores — Course Test</div>
            {[["Analytical",courseScores.analytical||0,C.sky],["Numerical",courseScores.numeric||0,C.teal],["Verbal",courseScores.verbal||0,C.lavender],["Creative",courseScores.creative||0,C.accent],["Social",courseScores.social||0,C.mint]].map(([l,v,c])=>(
              <div key={l} style={{marginBottom:"8px"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:"3px"}}>
                  <span style={{fontSize:"11px",color:C.textSecondary}}>{l}</span>
                  <span style={{fontSize:"11px",fontWeight:700,color:c}}>{v}%</span>
                </div>
                <div style={{height:"7px",background:C.bg,borderRadius:"4px",overflow:"hidden",position:"relative"}}>
                  <div style={{height:"100%",width:`${v}%`,background:`linear-gradient(90deg,${c}88,${c})`,borderRadius:"4px",transition:"width .6s"}}/>
                  {[25,50,75].map(mark=><div key={mark} style={{position:"absolute",top:0,left:`${mark}%`,width:"1px",height:"100%",background:C.cardBorder,opacity:0.5}}/>)}
                </div>
              </div>
            ))}
            {/* Mini SVG radar chart */}
            {Object.keys(courseScores).length>=4&&(()=>{
              const vals=[courseScores.analytical||0,courseScores.numeric||0,courseScores.verbal||0,courseScores.creative||0,courseScores.social||0];
              const labels=["Analytical","Numerical","Verbal","Creative","Social"];
              const cols=[C.sky,C.teal,C.lavender,C.accent,C.mint];
              const cx=80,cy=80,r=60;
              const angles=vals.map((_,i)=>((i/5)*2*Math.PI)-Math.PI/2);
              const pts=vals.map((v,i)=>{const dist=(v/100)*r;return[cx+dist*Math.cos(angles[i]),cy+dist*Math.sin(angles[i])];});
              const polyPts=pts.map(p=>p.join(",")).join(" ");
              return(
                <div style={{display:"flex",alignItems:"center",gap:"16px",marginTop:"10px",flexWrap:"wrap"}}>
                  <svg width="160" height="160" style={{flexShrink:0}}>
                    {/* Grid circles */}
                    {[20,40,60].map(rr=><circle key={rr} cx={cx} cy={cy} r={rr} fill="none" stroke={C.cardBorder} strokeWidth="1"/>)}
                    {/* Axis lines */}
                    {angles.map((a,i)=><line key={i} x1={cx} y1={cy} x2={cx+r*Math.cos(a)} y2={cy+r*Math.sin(a)} stroke={C.cardBorder} strokeWidth="1"/>)}
                    {/* Data polygon */}
                    <polygon points={polyPts} fill={`${C.teal}33`} stroke={C.teal} strokeWidth="2"/>
                    {/* Data points */}
                    {pts.map(([x,y],i)=><circle key={i} cx={x} cy={y} r="4" fill={cols[i]}/>)}
                    {/* Labels */}
                    {angles.map((a,i)=>{
                      const lx=cx+(r+14)*Math.cos(a);const ly=cy+(r+14)*Math.sin(a);
                      return<text key={i} x={lx} y={ly+3} textAnchor="middle" fontSize="9" fill={cols[i]}>{labels[i].slice(0,3)}</text>;
                    })}
                  </svg>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"5px",flex:1}}>
                    {vals.map((v,i)=>(
                      <div key={i} style={{background:C.bg,borderRadius:"8px",padding:"6px 8px",display:"flex",alignItems:"center",gap:"5px"}}>
                        <div style={{width:"8px",height:"8px",borderRadius:"50%",background:cols[i],flexShrink:0}}/>
                        <div>
                          <div style={{fontSize:"9px",color:C.textSecondary}}>{labels[i]}</div>
                          <div style={{fontSize:"12px",fontWeight:700,color:cols[i]}}>{v}%</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>

          <div style={{fontWeight:600,fontSize:"12px",marginBottom:"8px",color:modeCol}}>
            Top Study Abroad Matches — {modeLabel}
          </div>
          {combined.slice(0,10).map((prog,i)=>(
            <div key={i} style={{...st.card(`${modeCol}44`),display:"flex",alignItems:"center",gap:"10px",borderLeft:`3px solid ${modeCol}`,cursor:"pointer",marginBottom:"7px",padding:"11px 14px"}}
              onClick={()=>setSession("abroad")}>
              <div style={{width:"24px",height:"24px",borderRadius:"50%",background:`${modeCol}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"11px",flexShrink:0}}>✈</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:600,fontSize:"12px"}}>{prog.degree_name}</div>
                <div style={{fontSize:"10px",color:C.textSecondary,marginTop:"1px"}}>{prog.major} · {prog.field} · {prog.program_level}</div>
                <div style={{display:"flex",gap:"8px",marginTop:"2px"}}>
                  <span style={{fontSize:"10px",color:C.mint,fontWeight:600}}>{prog.estimated_salary}</span>
                  {hasAdv&&prog.advMatch&&<span style={{fontSize:"9px",color:C.textMuted}}>Basic {prog.match}% · Adv {prog.advMatch}%</span>}
                </div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <div style={{fontSize:"17px",fontWeight:700,color:modeCol}}>{prog[scoreKey]}%</div>
                <div style={{fontSize:"9px",color:C.textMuted}}>tap → abroad</div>
              </div>
            </div>
          ))}
          <div style={{display:"flex",gap:"8px",marginTop:"10px",flexWrap:"wrap"}}>
            <button style={st.btn(C.sky)} onClick={downloadCourseCSV}>⬇ Course CSV (Top 5)</button>
            {!hasAdv&&<button style={st.btn(C.lavender)} onClick={()=>setSession("advanced")}>Take Advanced →</button>}
            <button style={st.btnOut} onClick={()=>{setCourseResults([]);setCourseScores({});setCourseStep(-1);setCourseFieldFilter("all");setShuffledCourseMods(null);setSession("coursetest");}}>Redo ↺</button>
          </div>
        </div>);
      })())}
    </div>);
  };

  // ── ADV RESULTS (with 2 sub-tabs) ─────────────────────────────────────────
  const renderAdvResults=()=>{
    const hasAdvCareer=advCareerResults.length>0;
    const hasAdvCourse=advCourseResults.length>0;

    if(!hasAdvCareer&&!hasAdvCourse)return(
      <div style={{textAlign:"center",padding:"60px 20px"}}>
        <PageHeader title="⭐ Advanced Analysis Results" subtitle="Deep skill-based matches from your Advanced Analysis." page="advresults" color={C.lavender}/>
        <div style={{fontSize:"44px",marginBottom:"12px"}}>🧠</div>
        <h2 style={{fontSize:"20px",fontWeight:700,margin:"0 0 8px"}}>Advanced Analysis Not Done</h2>
        <p style={{color:C.textSecondary,fontSize:"13px",maxWidth:"360px",margin:"0 auto 20px",lineHeight:1.7}}>Complete the Advanced Analysis to get a deeper, more accurate career and course match.</p>
        <button style={st.btn(C.lavender)} onClick={()=>setSession("advanced")}>Start Advanced Analysis →</button>
      </div>
    );

    const downloadAdvCareerCSV=()=>{
      const top=advCareerResults.slice(0,5).map(c=>c.Career_name||"");
      while(top.length<5)top.push("");
      const traits=Object.values(advCareerTraits);
      const row=[...traits,...top].join(",");
      const traitKeys=Object.keys(advCareerTraits).join(",");
      const hdr=traitKeys+",top_career_1,top_career_2,top_career_3,top_career_4,top_career_5";
      const existing=localStorage.getItem("cc_adv_career")||hdr;
      localStorage.setItem("cc_adv_career",existing+"\n"+row);
      const b=new Blob([existing+"\n"+row],{type:"text/csv"});const u=URL.createObjectURL(b);
      const a=document.createElement("a");a.href=u;a.download="advanced_career_results.csv";a.click();
    };

    const downloadAdvCourseCSV=()=>{
      const top=advCourseResults.slice(0,5).map(c=>c.degree_name||"");
      while(top.length<5)top.push("");
      const traits=Object.values(advCourseTraits);
      const row=[...traits,...top].join(",");
      const traitKeys=Object.keys(advCourseTraits).join(",");
      const hdr=traitKeys+",top_course_1,top_course_2,top_course_3,top_course_4,top_course_5";
      const existing=localStorage.getItem("cc_adv_course")||hdr;
      localStorage.setItem("cc_adv_course",existing+"\n"+row);
      const b=new Blob([existing+"\n"+row],{type:"text/csv"});const u=URL.createObjectURL(b);
      const a=document.createElement("a");a.href=u;a.download="advanced_course_results.csv";a.click();
    };

    return(<div>
      <h2 style={{fontSize:"19px",fontWeight:700,marginBottom:"4px"}}>Advanced Analysis Results</h2>
      <p style={{color:C.textSecondary,fontSize:"12px",marginBottom:"14px"}}>Cognitive & personality-based career and course matches</p>

      {/* Sub-tabs */}
      <div style={{display:"flex",gap:"0",marginBottom:"18px",background:C.bg,borderRadius:"12px",padding:"3px",border:`1px solid ${C.cardBorder}`}}>
        {[["career","💼 Career Results",hasAdvCareer],["course","✈ Course Results",hasAdvCourse]].map(([id,label,has])=>(
          <button key={id} onClick={()=>has?setAdvResultsTab(id):null} style={{flex:1,padding:"9px",fontSize:"12px",fontWeight:advResultsTab===id?600:400,color:advResultsTab===id?C.textPrimary:has?C.textSecondary:C.textMuted,background:advResultsTab===id?C.card:"transparent",border:"none",borderRadius:"10px",cursor:has?"pointer":"default",fontFamily:"inherit",opacity:has?1:0.5}}>
            {label}{!has&&" (not done)"}
          </button>
        ))}
      </div>

      {advResultsTab==="career"&&(!hasAdvCareer?(
        <div style={{textAlign:"center",padding:"32px",color:C.textMuted}}>
          <p style={{marginBottom:"14px"}}>Run Advanced Analysis → Career Roles to see results here.</p>
          <button style={st.btn(C.lavender)} onClick={()=>setSession("advanced")}>Go to Advanced Analysis →</button>
        </div>
      ):(
        <div>
          <div style={{fontWeight:600,fontSize:"13px",marginBottom:"8px"}}>Top Career Matches — Advanced Score</div>
          {advCareerResults.slice(0,10).map(career=>{
            const meta=CAT_META[career.Category]||{color:C.textMuted,icon:"◉"};
            return(<div key={career.id} style={{...st.card(meta.color+"44"),display:"flex",alignItems:"center",gap:"10px",borderLeft:`3px solid ${meta.color}`,cursor:"pointer",marginBottom:"8px",padding:"12px 15px"}}
              onClick={()=>navTo("pathway",career.Career_name)}>
              <div style={{width:"24px",height:"24px",borderRadius:"50%",background:`${meta.color}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"11px",flexShrink:0}}>{meta.icon}</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:600,fontSize:"12px"}}>{career.Career_name}</div>
                <div style={{fontSize:"10px",color:C.textSecondary,marginTop:"1px"}}>{career.Category} · {career.salary_range_india||"–"}</div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <div style={{fontSize:"17px",fontWeight:700,color:meta.color}}>{career.advMatch}%</div>
                <div style={{fontSize:"9px",color:C.textMuted}}>tap → pathway</div>
              </div>
            </div>);
          })}
          <div style={{display:"flex",gap:"8px",marginTop:"10px",flexWrap:"wrap"}}>
            <button style={st.btn(C.sky)} onClick={downloadAdvCareerCSV}>⬇ Adv Career CSV (Top 5)</button>
            <button style={st.btnOut} onClick={()=>setAdvCareerResults([])}>Redo Career ↺</button>
          </div>
        </div>
      ))}

      {advResultsTab==="course"&&(!hasAdvCourse?(
        <div style={{textAlign:"center",padding:"32px",color:C.textMuted}}>
          <p style={{marginBottom:"14px"}}>Run Advanced Analysis → Study Abroad to see results here.</p>
          <button style={st.btn(C.lavender)} onClick={()=>setSession("advanced")}>Go to Advanced Analysis →</button>
        </div>
      ):(
        <div>
          <div style={{fontWeight:600,fontSize:"13px",marginBottom:"8px"}}>Top Study Abroad Matches — Advanced Score</div>
          {advCourseResults.slice(0,10).map((prog,i)=>(
            <div key={i} style={{...st.card(`${C.lavender}44`),display:"flex",alignItems:"center",gap:"10px",borderLeft:`3px solid ${C.lavender}`,cursor:"pointer",marginBottom:"8px",padding:"12px 15px"}}
              onClick={()=>setSession("abroad")}>
              <div style={{width:"24px",height:"24px",borderRadius:"50%",background:`${C.lavender}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"11px",flexShrink:0}}>✈</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:600,fontSize:"12px"}}>{prog.degree_name}</div>
                <div style={{fontSize:"10px",color:C.textSecondary,marginTop:"1px"}}>{prog.major} · {prog.field} · {prog.program_level}</div>
                <div style={{fontSize:"10px",color:C.mint,marginTop:"1px",fontWeight:600}}>{prog.estimated_salary}</div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <div style={{fontSize:"17px",fontWeight:700,color:C.lavender}}>{prog.advMatch}%</div>
                <div style={{fontSize:"9px",color:C.textMuted}}>tap → study abroad</div>
              </div>
            </div>
          ))}
          <div style={{display:"flex",gap:"8px",marginTop:"10px",flexWrap:"wrap"}}>
            <button style={st.btn(C.sky)} onClick={downloadAdvCourseCSV}>⬇ Adv Course CSV (Top 5)</button>
            <button style={st.btnOut} onClick={()=>setAdvCourseResults([])}>Redo Course ↺</button>
          </div>
        </div>
      ))}
    </div>);
  };

  // ── DASHBOARD ────────────────────────────────────────────────────────────
  const renderDashboard=()=>{
    const hasCareer   = careerResults.length>0;
    const hasCourse   = courseResults.length>0;
    const hasAdvCar   = advCareerResults.length>0;
    const hasAdvCou   = advCourseResults.length>0;
    const anyDone     = hasCareer||hasCourse||hasAdvCar||hasAdvCou;

    const ScoreBar=({label,val,col,max=100})=>(
      <div style={{display:"flex",alignItems:"center",gap:"7px",marginBottom:"7px"}}>
        <div style={{width:"85px",fontSize:"10px",color:C.textSecondary,flexShrink:0,lineHeight:1.3}}>{label}</div>
        <div style={{flex:1,height:"6px",background:C.bg,borderRadius:"3px",overflow:"hidden"}}>
          <div style={{height:"100%",width:`${Math.round((val/max)*100)}%`,background:col,borderRadius:"3px",transition:"width .6s"}}/>
        </div>
        <div style={{width:"30px",fontSize:"10px",fontWeight:700,color:col,textAlign:"right",flexShrink:0}}>{val}{max===100?"%":""}</div>
      </div>
    );

    const Section=({title,col,icon,children})=>(
      <div style={{...st.card(col+"44"),borderLeft:`3px solid ${col}`,marginBottom:"10px"}}>
        <div style={{display:"flex",alignItems:"center",gap:"7px",marginBottom:"12px"}}>
          <span style={{fontSize:"16px"}}>{icon}</span>
          <div style={{fontWeight:700,fontSize:"13px",color:col}}>{title}</div>
        </div>
        {children}
      </div>
    );

    const TopCareerList=({items,scoreKey,col,isAbroad=false,onTap})=>(
      <div style={{display:"flex",flexDirection:"column",gap:"5px",marginTop:"8px"}}>
        {items.slice(0,5).map((item,i)=>{
          const name=isAbroad?(item.degree_name||item.Career_name):item.Career_name;
          const sub=isAbroad?`${item.major||""} · ${item.field||item.program_level||""}`:item.Category;
          const score=item[scoreKey]||0;
          const meta=!isAbroad&&(CAT_META[item.Category]||{color:col,icon:"◉"});
          return(
            <div key={i} style={{background:C.bg,borderRadius:"10px",padding:"8px 11px",display:"flex",alignItems:"center",gap:"8px",cursor:onTap?"pointer":"default",border:`1px solid ${C.cardBorder}`}}
              onClick={()=>onTap&&onTap(item)}>
              <div style={{width:"18px",height:"18px",borderRadius:"50%",background:`${col}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"9px",flexShrink:0,fontWeight:700,color:col}}>{i+1}</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:600,fontSize:"11px",color:C.textPrimary,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{name}</div>
                <div style={{fontSize:"9px",color:C.textSecondary,marginTop:"1px",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{sub}</div>
              </div>
              <div style={{fontSize:"14px",fontWeight:700,color:col,flexShrink:0}}>{score}%</div>
            </div>
          );
        })}
      </div>
    );

    return(<div>
      <PageHeader title="📈 Dashboard" subtitle="All your test results at a glance — download reports here." page="dashboard" color={C.gold}/>
      <h2 style={{fontSize:"19px",fontWeight:700,marginBottom:"4px"}}>Dashboard</h2>
      <p style={{color:C.textSecondary,fontSize:"12px",marginBottom:"16px"}}>All your test results and scores in one place</p>

      {!anyDone&&(
        <div style={{textAlign:"center",padding:"50px 20px"}}>
          <div style={{fontSize:"40px",marginBottom:"10px"}}>📋</div>
          <h3 style={{fontSize:"16px",fontWeight:700,marginBottom:"6px"}}>No tests completed yet</h3>
          <p style={{color:C.textSecondary,fontSize:"12px",maxWidth:"320px",margin:"0 auto 18px",lineHeight:1.7}}>Complete the Career Assessment or Course Test to see your dashboard.</p>
          <div style={{display:"flex",gap:"8px",justifyContent:"center",flexWrap:"wrap"}}>
            <button style={st.btn()} onClick={()=>{setSession("assessment");setStep(-1);}}>Career Assessment</button>
            <button style={st.btn(C.teal)} onClick={()=>{setSession("coursetest");setCourseStep(-1);}}>Course Test</button>
          </div>
        </div>
      )}

      {anyDone&&(<>

        {/* ── Summary strip ── */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(110px,1fr))",gap:"7px",marginBottom:"14px"}}>
          {[
            ["Career Test",    hasCareer  ?"Done":"Pending", hasCareer  ?C.mint:C.textMuted,   "◈"],
            ["Course Test",    hasCourse  ?"Done":"Pending", hasCourse  ?C.mint:C.textMuted,   "✈"],
            ["Adv Career",     hasAdvCar  ?"Done":"Pending", hasAdvCar  ?C.lavender:C.textMuted,"🧠"],
            ["Adv Course",     hasAdvCou  ?"Done":"Pending", hasAdvCou  ?C.lavender:C.textMuted,"✈"],
          ].map(([label,status,col,icon])=>(
            <div key={label} style={{...st.card(col+"33"),textAlign:"center",padding:"10px 8px",marginBottom:0}}>
              <div style={{fontSize:"14px",marginBottom:"3px"}}>{icon}</div>
              <div style={{fontSize:"10px",color:C.textSecondary,marginBottom:"3px"}}>{label}</div>
              <div style={{fontSize:"11px",fontWeight:700,color:col}}>{status}</div>
            </div>
          ))}
        </div>

        {/* ── BASIC CAREER TEST ── */}
        {hasCareer&&(
          <Section title="Career Assessment — Skill Scores" col={C.sky} icon="◈">
            {[["Analytical", scores.analytical||0, C.sky],
              ["Numerical",  scores.numeric   ||0, C.teal],
              ["Verbal",     scores.verbal    ||0, C.lavender],
              ["Creative",   scores.creative  ||0, C.accent],
              ["Social",     scores.social    ||0, C.mint],
            ].map(([l,v,c])=><ScoreBar key={l} label={l} val={v} col={c}/>)}
            <div style={{marginTop:"6px",fontSize:"10px",color:C.textMuted}}>Academic Grades</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(80px,1fr))",gap:"5px",marginTop:"5px"}}>
              {[["Math",grades.math,C.sky],["Science",grades.science,C.teal],["Language",grades.lang,C.lavender],["Social",grades.social,C.gold],["CS",grades.cs,C.accent]].map(([l,v,c])=>(
                <div key={l} style={{background:C.bg,borderRadius:"8px",padding:"6px",textAlign:"center"}}>
                  <div style={{fontSize:"9px",color:C.textSecondary,marginBottom:"2px"}}>{l}</div>
                  <div style={{fontSize:"13px",fontWeight:700,color:c}}>{v}%</div>
                </div>
              ))}
            </div>
            <div style={{fontWeight:600,fontSize:"11px",marginTop:"10px",marginBottom:"5px",color:C.sky}}>Top 5 Career Matches</div>
            <TopCareerList items={careerResults} scoreKey="match" col={C.sky} onTap={item=>navTo("pathway",item.Career_name)}/>
            <div style={{display:"flex",gap:"6px",marginTop:"8px",flexWrap:"wrap"}}>
              <button style={{...st.btn(C.sky),fontSize:"11px",padding:"7px 13px"}} onClick={downloadCareerCSV}>⬇ Career CSV</button>
              <button style={{...st.btnOut,fontSize:"11px",padding:"6px 12px"}} onClick={()=>{setCareerResults([]);setScores({});setStep(-1);setCareerFieldFilter("all");setShuffledMods(null);setSession("assessment");}}>Redo ↺</button>
            </div>
          </Section>
        )}

        {/* ── BASIC COURSE TEST ── */}
        {hasCourse&&(
          <Section title="Course Test — Skill Scores" col={C.teal} icon="✈">
            {[["Analytical", courseScores.analytical||0, C.sky],
              ["Numerical",  courseScores.numeric   ||0, C.teal],
              ["Verbal",     courseScores.verbal    ||0, C.lavender],
              ["Creative",   courseScores.creative  ||0, C.accent],
              ["Social",     courseScores.social    ||0, C.mint],
            ].map(([l,v,c])=><ScoreBar key={l} label={l} val={v} col={c}/>)}
            <div style={{fontWeight:600,fontSize:"11px",marginTop:"10px",marginBottom:"5px",color:C.teal}}>Top 5 Abroad Matches</div>
            <TopCareerList items={courseResults} scoreKey="match" col={C.teal} isAbroad={true} onTap={()=>setSession("abroad")}/>
            <div style={{display:"flex",gap:"6px",marginTop:"8px",flexWrap:"wrap"}}>
              <button style={{...st.btn(C.teal),fontSize:"11px",padding:"7px 13px"}} onClick={downloadCourseCSV}>⬇ Course CSV</button>
              <button style={{...st.btnOut,fontSize:"11px",padding:"6px 12px"}} onClick={()=>{setCourseResults([]);setCourseScores({});setCourseStep(-1);setCourseFieldFilter("all");setShuffledCourseMods(null);setSession("coursetest");}}>Redo ↺</button>
            </div>
          </Section>
        )}

        {/* ── ADVANCED CAREER ── */}
        {hasAdvCar&&(
          <Section title="Advanced Analysis — Career Results" col={C.lavender} icon="🧠">
            {Object.entries(advCareerTraits).length>0&&(<>
              <div style={{fontWeight:600,fontSize:"10px",color:C.textMuted,marginBottom:"6px"}}>COGNITIVE TRAIT SCORES</div>
              {Object.entries(advCareerTraits).map(([trait,score])=>(
                <ScoreBar key={trait} label={trait.charAt(0).toUpperCase()+trait.slice(1)} val={score} col={C.lavender}/>
              ))}
            </>)}
            <div style={{fontWeight:600,fontSize:"11px",marginTop:"10px",marginBottom:"5px",color:C.lavender}}>Top 5 Career Matches (Advanced)</div>
            <TopCareerList items={advCareerResults} scoreKey="advMatch" col={C.lavender} onTap={item=>navTo("pathway",item.Career_name)}/>
            <div style={{display:"flex",gap:"6px",marginTop:"8px",flexWrap:"wrap"}}>
              <button style={{...st.btn(C.lavender),fontSize:"11px",padding:"7px 13px"}} onClick={()=>{
                const top=advCareerResults.slice(0,5).map(c=>c.Career_name||"");
                while(top.length<5)top.push("");
                const traits=Object.values(advCareerTraits);
                const row=[...traits,...top].join(",");
                const traitKeys=Object.keys(advCareerTraits).join(",");
                const hdr=traitKeys+",top_career_1,top_career_2,top_career_3,top_career_4,top_career_5";
                const existing=localStorage.getItem("cc_adv_career")||hdr;
                localStorage.setItem("cc_adv_career",existing+"\n"+row);
                const b=new Blob([existing+"\n"+row],{type:"text/csv"});const u=URL.createObjectURL(b);
                const a=document.createElement("a");a.href=u;a.download="advanced_career_results.csv";a.click();
              }}>⬇ Adv Career CSV</button>
              <button style={{...st.btnOut,fontSize:"11px",padding:"6px 12px"}} onClick={()=>setAdvCareerResults([])}>Redo ↺</button>
            </div>
          </Section>
        )}

        {/* ── ADVANCED COURSE ── */}
        {hasAdvCou&&(
          <Section title="Advanced Analysis — Study Abroad Results" col={C.pink} icon="✈">
            {Object.entries(advCourseTraits).length>0&&(<>
              <div style={{fontWeight:600,fontSize:"10px",color:C.textMuted,marginBottom:"6px"}}>COGNITIVE TRAIT SCORES</div>
              {Object.entries(advCourseTraits).map(([trait,score])=>(
                <ScoreBar key={trait} label={trait.charAt(0).toUpperCase()+trait.slice(1)} val={score} col={C.pink}/>
              ))}
            </>)}
            <div style={{fontWeight:600,fontSize:"11px",marginTop:"10px",marginBottom:"5px",color:C.pink}}>Top 5 Abroad Matches (Advanced)</div>
            <TopCareerList items={advCourseResults} scoreKey="advMatch" col={C.pink} isAbroad={true} onTap={()=>setSession("abroad")}/>
            <div style={{display:"flex",gap:"6px",marginTop:"8px",flexWrap:"wrap"}}>
              <button style={{...st.btn(C.pink),fontSize:"11px",padding:"7px 13px"}} onClick={()=>{
                const top=advCourseResults.slice(0,5).map(c=>c.degree_name||"");
                while(top.length<5)top.push("");
                const traits=Object.values(advCourseTraits);
                const row=[...traits,...top].join(",");
                const traitKeys=Object.keys(advCourseTraits).join(",");
                const hdr=traitKeys+",top_course_1,top_course_2,top_course_3,top_course_4,top_course_5";
                const existing=localStorage.getItem("cc_adv_course")||hdr;
                localStorage.setItem("cc_adv_course",existing+"\n"+row);
                const b=new Blob([existing+"\n"+row],{type:"text/csv"});const u=URL.createObjectURL(b);
                const a=document.createElement("a");a.href=u;a.download="advanced_course_results.csv";a.click();
              }}>⬇ Adv Course CSV</button>
              <button style={{...st.btnOut,fontSize:"11px",padding:"6px 12px"}} onClick={()=>setAdvCourseResults([])}>Redo ↺</button>
            </div>
          </Section>
        )}

      </>)}
    </div>);
  };

  // ── EXPLORE ───────────────────────────────────────────────────────────────
  const renderExplore=()=>(<div>
    <PageHeader title="🔍 Explore Careers" subtitle="Browse all 214+ career roles. Filter by category or search." page="explore" color={C.teal}/>
    <input value={expSearch} onChange={e=>setExpSearch(e.target.value)} placeholder="Search career..." style={{...st.input,marginBottom:"10px"}}/>
    <div style={{display:"flex",flexWrap:"wrap",gap:"5px",marginBottom:"12px"}}>
      <button style={st.tag(expCat==="all")} onClick={()=>setExpCat("all")}>All ({CAREER_DATA.length})</button>
      {CATEGORIES.map(cat=>{const meta=CAT_META[cat]||{color:C.textMuted};return<button key={cat} style={st.tag(expCat===cat,meta.color)} onClick={()=>setExpCat(expCat===cat?"all":cat)}>{cat}</button>;})}
    </div>
    <div style={{fontSize:"10px",color:C.textMuted,marginBottom:"8px"}}>Showing {Math.min(filteredCareers.length,50)} of {filteredCareers.length}</div>
    <div style={{display:"flex",flexDirection:"column",gap:"7px"}}>
      {filteredCareers.slice(0,50).map(career=>{
        const meta=CAT_META[career.Category]||{color:C.textMuted,icon:"◉"};
        const bMatch=careerResults.find(t=>t.id===career.id);
        return(<div key={career.id}
          onClick={()=>navTo("pathway",career.Career_name)}
          style={{background:C.card,border:`1.5px solid ${C.cardBorder}`,borderRadius:"14px",
            padding:"14px 16px",cursor:"pointer",marginBottom:0,
            transition:"all 0.15s ease",
            boxShadow:isDark?"none":"0 1px 3px rgba(0,0,0,0.05)"}}>
          <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"6px"}}>
            <div style={{width:"32px",height:"32px",borderRadius:"10px",
              background:`${meta.color}18`,display:"flex",alignItems:"center",
              justifyContent:"center",fontSize:"15px",flexShrink:0}}>{meta.icon}</div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontWeight:700,fontSize:"13px",color:headingPrimary,
                letterSpacing:"-0.01em"}}>{career.Career_name}</div>
              <div style={{fontSize:"11px",color:C.textMuted,marginTop:"1px"}}>{career.Category}</div>
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"8px"}}>
            <span style={{fontSize:"12px",color:C.mint,fontWeight:600}}>{career.salary_range_india||"–"}</span>
            <div style={{display:"flex",gap:"5px"}}>
              {bMatch&&<Badge text={`${bMatch.match}% match`} col={meta.color}/>}
              <Badge text={career.future_scope||"–"} col={career.future_scope==="Very High"?C.mint:career.future_scope==="High"?C.gold:C.textMuted}/>
            </div>
          </div>
        </div>);
      })}
    </div>
  </div>);

  // ── PATHWAY ───────────────────────────────────────────────────────────────
  const renderPathway=()=>(<div>
    <PageHeader title="🛤 Career Pathway" subtitle="Full roadmap for any career — degrees, exams, jobs, salary and more." page="pathway" color={C.accent}/>
    <input value={pathSearch} onChange={e=>{setPathSearch(e.target.value);setPathCareer(null);}} placeholder="Search career... e.g. Doctor, Software Engineer" style={{...st.input,marginBottom:"8px"}}/>
    {pathResults.length>0&&!pathCareer&&(<div style={{display:"flex",flexDirection:"column",gap:"5px",marginBottom:"12px"}}>
      {pathResults.map(p=>{const meta=CAT_META[p.Category]||{color:C.textMuted,icon:"◉"};return(
        <div key={p.id} style={{...st.card(meta.color+"44"),display:"flex",alignItems:"center",gap:"8px",padding:"10px 14px",cursor:"pointer",borderLeft:`3px solid ${meta.color}`,marginBottom:0}}
          onClick={()=>{setPathCareer(p);setPathSearch(p.Career_name);}}>
          <span style={{fontSize:"13px"}}>{meta.icon}</span>
          <div style={{flex:1}}><div style={{fontWeight:600,fontSize:"12px"}}>{p.Career_name}</div><div style={{fontSize:"10px",color:C.textSecondary}}>{p.Category}</div></div>
          <Badge text={p.future_scope||"–"} col={p.future_scope==="Very High"?C.mint:C.gold}/>
        </div>
      );})}
    </div>)}
    {!pathCareer&&!pathResults.length&&<div style={{textAlign:"center",padding:"28px",color:C.textMuted,fontSize:"12px"}}>Type a career name above to see its full pathway</div>}
    {pathCareer&&(()=>{
      const meta=CAT_META[pathCareer.Category]||{color:C.teal,icon:"◉"};
      const sp=(v,sep=";")=>v?v.split(sep).map(s=>s.trim()).filter(Boolean):[];
      const pp=(v)=>v?v.split("|").map(s=>s.trim()).filter(Boolean):[];
      return(<div>
        <div style={{...st.card(meta.color+"55"),borderLeft:`3px solid ${meta.color}`,marginBottom:"8px"}}>
          <div style={{display:"flex",gap:"8px",alignItems:"center",marginBottom:"6px"}}>
            <div style={{fontSize:"18px"}}>{meta.icon}</div>
            <div><div style={{fontWeight:700,fontSize:"14px"}}>{pathCareer.Career_name}</div><div style={{fontSize:"10px",color:C.textSecondary}}>{pathCareer.Category} · {pathCareer.salary_range_india}</div></div>
            <div style={{marginLeft:"auto"}}><Badge text={pathCareer.future_scope} col={pathCareer.future_scope==="Very High"?C.mint:C.gold}/></div>
          </div>
        </div>
        {[[meta.color,"12th Stream",<><div style={{fontSize:"12px",marginBottom:"5px"}}>{pathCareer.required_stream}</div><div style={{display:"flex",flexWrap:"wrap",gap:"4px"}}>{sp(pathCareer.required_subjects_12th).map(s=><span key={s} style={{fontSize:"10px",color:C.textSecondary,background:C.bg,padding:"2px 6px",borderRadius:"6px"}}>{s}</span>)}</div></>],
          [C.sky,"Degree / Entrance",<><div style={{fontSize:"12px",marginBottom:"4px"}}>{pathCareer.degree}</div><div style={{display:"flex",flexWrap:"wrap",gap:"4px"}}>{sp(pathCareer.entrance_exams,"/").map(e=><span key={e} style={{fontSize:"10px",color:C.gold,background:`${C.gold}15`,padding:"2px 7px",borderRadius:"8px"}}>{e}</span>)}</div></>],
        ].map(([col,title,content])=>(<div key={title} style={{...st.card(col+"44"),borderLeft:`3px solid ${col}`,marginBottom:"7px"}}><div style={{fontWeight:600,fontSize:"11px",color:col,marginBottom:"5px"}}>{title}</div>{content}</div>))}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"7px",marginBottom:"7px"}}>
          {[[C.teal,"Post Graduation",pathCareer.postgraduate_options],[C.lavender,"PhD",pathCareer.phd_options]].map(([col,t,v])=>(<div key={t} style={{...st.card(col+"44"),borderLeft:`3px solid ${col}`,marginBottom:0}}><div style={{fontWeight:600,fontSize:"10px",color:col,marginBottom:"4px"}}>{t}</div><div style={{fontSize:"10px",color:C.textSecondary}}>{v||"–"}</div></div>))}
        </div>
        {pathCareer.certifications&&<div style={{...st.card(),marginBottom:"7px"}}><div style={{fontWeight:600,fontSize:"11px",marginBottom:"5px"}}>Certifications</div><div style={{display:"flex",flexWrap:"wrap",gap:"4px"}}>{pp(pathCareer.certifications).map(c=><span key={c} style={{fontSize:"10px",color:C.mint,background:`${C.mint}15`,padding:"3px 8px",borderRadius:"20px"}}>{c}</span>)}</div></div>}
        {pathCareer.career_levels&&<div style={{...st.card(),marginBottom:"7px"}}><div style={{fontWeight:600,fontSize:"11px",marginBottom:"6px"}}>Career Progression</div><div style={{display:"flex",flexWrap:"wrap",gap:"4px",alignItems:"center"}}>{pathCareer.career_levels.split("->").map((l,i,arr)=>(<span key={i} style={{display:"flex",alignItems:"center",gap:"4px"}}><span style={{fontSize:"10px",color:meta.color,background:`${meta.color}15`,padding:"3px 9px",borderRadius:"20px"}}>{l.trim()}</span>{i<arr.length-1&&<span style={{color:C.textMuted,fontSize:"10px"}}>→</span>}</span>))}</div></div>}
        {pathCareer.key_skills&&<div style={{...st.card(),marginBottom:"7px"}}><div style={{fontWeight:600,fontSize:"11px",marginBottom:"5px"}}>Key Skills</div><div style={{display:"flex",flexWrap:"wrap",gap:"4px"}}>{pp(pathCareer.key_skills).map(k=><span key={k} style={{fontSize:"10px",color:C.sky,background:`${C.sky}15`,padding:"3px 8px",borderRadius:"20px"}}>{k}</span>)}</div></div>}
        {pathCareer.government_jobs&&<div style={{...st.card(`${C.gold}44`),borderLeft:`3px solid ${C.gold}`,marginBottom:"7px"}}><div style={{fontWeight:600,fontSize:"11px",color:C.gold,marginBottom:"5px"}}>Govt Jobs</div><div style={{display:"flex",flexWrap:"wrap",gap:"4px"}}>{sp(pathCareer.government_jobs).map(g=><span key={g} style={{fontSize:"10px",color:C.gold,background:`${C.gold}15`,padding:"3px 8px",borderRadius:"20px"}}>{g}</span>)}</div></div>}
        {(pathCareer.study_abroad_courses||pathCareer.study_abroad_countries)&&<div style={{...st.card(`${C.lavender}44`),borderLeft:`3px solid ${C.lavender}`,marginBottom:"7px"}}><div style={{fontWeight:600,fontSize:"11px",color:C.lavender,marginBottom:"5px"}}>Study Abroad</div><div style={{fontSize:"11px",color:C.textSecondary,marginBottom:"4px"}}>{pathCareer.study_abroad_courses}</div><div style={{display:"flex",flexWrap:"wrap",gap:"4px"}}>{sp(pathCareer.study_abroad_countries).map(c=><span key={c} style={{fontSize:"10px",color:C.lavender,background:`${C.lavender}15`,padding:"2px 7px",borderRadius:"20px"}}>{c}</span>)}</div></div>}
        <div style={{...st.card(`${C.mint}44`),borderLeft:`3px solid ${C.mint}`}}><div style={{fontWeight:600,fontSize:"11px",color:C.mint,marginBottom:"4px"}}>Salary in India</div><div style={{fontSize:"15px",fontWeight:700,color:C.mint}}>{pathCareer.salary_range_india||"–"}</div><div style={{fontSize:"9px",color:C.textMuted,marginTop:"2px"}}>Demand: {pathCareer.demand_score}/100 · {pathCareer.future_scope}</div></div>
      </div>);
    })()}
  </div>);

  // ── GOVT JOBS ─────────────────────────────────────────────────────────────
  const renderGovtJobs=()=>{
    const govtRoles=(()=>{let d=CAREER_DATA.filter(c=>c.government_jobs&&c.government_jobs!=="");if(govtSearch)d=d.filter(c=>c.Career_name.toLowerCase().includes(govtSearch.toLowerCase())||c.government_jobs.toLowerCase().includes(govtSearch.toLowerCase()));return d.slice(0,40);})();
    const filteredExams=govtExamCat==="all"?GOVT_EXAMS:GOVT_EXAMS.filter(g=>g.category===govtExamCat);
    return(<div>
      <PageHeader title="🏛 Govt & Entrance Exams" subtitle="All major Indian exams — JEE, NEET, GATE, UPSC, Banking and more." page="govtjobs" color={C.gold}/>
      <div style={{display:"flex",gap:"0",marginBottom:"16px",background:C.bg,borderRadius:"12px",padding:"3px",border:`1.5px solid ${C.cardBorder}`}}>
        {[["exams","📋 Entrance Exams"],["roles","👔 Govt Job Roles"]].map(([id,label])=>(
          <button key={id} onClick={()=>setGovtTab(id)} style={{flex:1,padding:"9px",fontSize:"12px",fontWeight:govtTab===id?600:400,color:govtTab===id?C.textPrimary:C.textSecondary,background:govtTab===id?C.card:"transparent",border:"none",borderRadius:"10px",cursor:"pointer",fontFamily:"inherit"}}>{label}</button>
        ))}
      </div>
      {govtTab==="exams"&&(<div>
        <div style={{display:"flex",flexWrap:"wrap",gap:"5px",marginBottom:"14px"}}>
          <button style={st.tag(govtExamCat==="all",C.gold)} onClick={()=>setGovtExamCat("all")}>All</button>
          {GOVT_EXAMS.map(g=><button key={g.category} style={st.tag(govtExamCat===g.category,g.color)} onClick={()=>setGovtExamCat(govtExamCat===g.category?"all":g.category)}>{g.category}</button>)}
        </div>
        {filteredExams.map(group=>(<div key={group.category} style={{marginBottom:"16px"}}>
          <div style={{fontWeight:600,fontSize:"12px",color:group.color,marginBottom:"7px",borderLeft:`3px solid ${group.color}`,paddingLeft:"10px"}}>{group.category}</div>
          {group.exams.map(exam=>(<div key={exam.name} style={{...st.card(group.color+"33"),display:"flex",flexWrap:"wrap",gap:"10px",alignItems:"flex-start",padding:"10px 13px",marginBottom:"6px"}}>
            <div style={{flex:1,minWidth:"120px"}}><div style={{fontWeight:600,fontSize:"12px"}}>{exam.name}</div><div style={{fontSize:"10px",color:C.textSecondary}}>by {exam.body}</div></div>
            <div style={{flex:2,minWidth:"140px"}}><div style={{fontSize:"11px",color:C.textSecondary,marginBottom:"2px"}}><span style={{color:C.textMuted}}>Elig: </span>{exam.elig}</div><div style={{fontSize:"11px",color:C.textSecondary}}><span style={{color:C.textMuted}}>For: </span>{exam.for}</div></div>
            <span style={{fontSize:"10px",padding:"3px 9px",borderRadius:"20px",background:exam.level==="National"?`${C.sky}20`:`${C.teal}20`,color:exam.level==="National"?C.sky:C.teal}}>{exam.level}</span>
          </div>))}
        </div>))}
      </div>)}
      {govtTab==="roles"&&(<div>
        <input value={govtSearch} onChange={e=>setGovtSearch(e.target.value)} placeholder="Search career or govt role..." style={{...st.input,marginBottom:"10px"}}/>
        {govtRoles.map(career=>{const meta=CAT_META[career.Category]||{color:C.gold,icon:"◉"};return(
          <div key={career.id} style={{...st.card(meta.color+"44"),borderLeft:`3px solid ${meta.color}`,padding:"11px 14px",marginBottom:"7px"}}>
            <div style={{display:"flex",gap:"8px",alignItems:"flex-start",marginBottom:"6px"}}><span style={{fontSize:"13px"}}>{meta.icon}</span><div style={{flex:1}}><div style={{fontWeight:600,fontSize:"12px"}}>{career.Career_name}</div><div style={{fontSize:"10px",color:C.textSecondary}}>{career.Category}</div></div><Badge text={career.future_scope||"–"} col={career.future_scope==="Very High"?C.mint:C.gold}/></div>
            <div style={{display:"flex",flexWrap:"wrap",gap:"4px"}}>{career.government_jobs.split(";").map(g=>g.trim()).filter(Boolean).map(g=><span key={g} style={{fontSize:"10px",color:C.gold,background:`${C.gold}15`,padding:"3px 8px",borderRadius:"20px"}}>{g}</span>)}</div>
          </div>
        );})}
      </div>)}
    </div>);
  };

  // ── STUDY ABROAD ──────────────────────────────────────────────────────────
  const renderAbroad=()=>(<div>
    <h2 style={{fontSize:"19px",fontWeight:700,marginBottom:"4px"}}>Study Abroad Programs</h2>
    <p style={{color:C.textSecondary,fontSize:"12px",marginBottom:"12px"}}><strong style={{color:C.textPrimary}}>354 programs</strong> worldwide</p>
    <div style={{marginBottom:"8px"}}><div style={{fontSize:"10px",color:C.textMuted,marginBottom:"4px"}}>Field</div><div style={{display:"flex",flexWrap:"wrap",gap:"5px"}}>{abroadFields.map(f=><button key={f} style={st.tag(abroadField===f,C.lavender)} onClick={()=>setAbroadField(f)}>{f}</button>)}</div></div>
    <div style={{marginBottom:"12px"}}><div style={{fontSize:"10px",color:C.textMuted,marginBottom:"4px"}}>Level</div><div style={{display:"flex",flexWrap:"wrap",gap:"5px"}}>{abroadLevels.map(l=><button key={l} style={st.tag(abroadLevel===l,C.pink)} onClick={()=>setAbroadLevel(l)}>{l}</button>)}</div></div>
    <div style={{fontSize:"10px",color:C.textMuted,marginBottom:"8px"}}>Showing {Math.min(filteredAbroad.length,60)} of {filteredAbroad.length}</div>
    <div style={{display:"flex",flexDirection:"column",gap:"7px"}}>
      {filteredAbroad.slice(0,60).map((a,i)=>(<div key={i} style={{...st.card(`${C.lavender}44`),borderLeft:`3px solid ${C.lavender}`,padding:"11px 14px",marginBottom:0}}>
        <PageHeader title="✈️ Study Abroad" subtitle="354+ international programmes matched to your scores." page="abroad" color={C.sky}/>
        <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:"6px",marginBottom:"5px"}}>
          <div><div style={{fontWeight:600,fontSize:"12px"}}>{a.degree_name}</div><div style={{fontSize:"10px",color:C.textSecondary,marginTop:"1px"}}>{a.major} · {a.field}</div></div>
          <div style={{display:"flex",gap:"5px",alignItems:"center"}}><Badge text={a.program_level} col={C.lavender}/><span style={{fontSize:"10px",color:C.mint,fontWeight:600}}>{a.estimated_salary}</span></div>
        </div>
        <div style={{fontSize:"10px",color:C.textMuted,marginBottom:"5px"}}>Eligible: {a.eligible_stream_or_degree}</div>
        <div style={{display:"flex",gap:"10px",flexWrap:"wrap"}}>
          {[["Analytical",a.analytical_score,C.sky],["Math",a.math_score,C.teal],["Creative",a.creativity_score,C.lavender],["Comm",a.communication_score,C.accent],["Social",a.social_score,C.mint],["Demand",a.demand_score,C.gold]].map(([lbl,val,col])=>(<div key={lbl} style={{textAlign:"center"}}><div style={{fontSize:"9px",color:C.textMuted}}>{lbl}</div><div style={{fontSize:"11px",fontWeight:600,color:col}}>{val}/10</div></div>))}
        </div>
      </div>))}
    </div>
  </div>);

  // ── JOB MARKET ────────────────────────────────────────────────────────────
  const renderJobs=()=>(<div>
    <h2 style={{fontSize:"19px",fontWeight:700,marginBottom:"4px"}}>Job Market Insights</h2>
    <p style={{color:C.textSecondary,fontSize:"12px",marginBottom:"12px"}}>Demand scores & salary from 214 career dataset</p>
    <div style={{display:"flex",flexWrap:"wrap",gap:"5px",marginBottom:"12px"}}>
      <button style={st.tag(jobCat==="all")} onClick={()=>setJobCat("all")}>All</button>
      {CATEGORIES.map(cat=>{const meta=CAT_META[cat]||{color:C.textMuted};return<button key={cat} style={st.tag(jobCat===cat,meta.color)} onClick={()=>setJobCat(jobCat===cat?"all":cat)}>{cat}</button>;})}
    </div>
    <div style={{display:"flex",flexDirection:"column",gap:"6px"}}>
      {jobData.map(job=>{const meta=CAT_META[job.Category]||{color:C.textMuted};return(
        <div key={job.id} style={{...st.card(meta.color+"33"),padding:"11px 14px",marginBottom:0}}>
        <PageHeader title="💼 Job Market" subtitle="Demand levels, future scope and hiring trends across all career fields." page="jobs" color={C.mint}/>
          <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:"6px"}}>
            <div><div style={{fontWeight:600,fontSize:"12px"}}>{job.Career_name}</div><div style={{fontSize:"10px",color:C.textSecondary,marginTop:"1px"}}>{job.Category} · {job.salary_range_india||"–"}</div></div>
            <Badge text={job.future_scope||"–"} col={job.future_scope==="Very High"?C.mint:job.future_scope==="High"?C.gold:C.textMuted}/>
          </div>
          <div style={{marginTop:"6px"}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:"9px",marginBottom:"2px",color:C.textSecondary}}><span>Demand</span><span style={{fontWeight:600,color:C.textPrimary}}>{job.demand_score}/100</span></div>
            <div style={{height:"4px",background:C.bg,borderRadius:"2px",overflow:"hidden"}}><div style={{height:"100%",width:`${job.demand_score}%`,background:`linear-gradient(90deg,${C.teal},${C.sky})`,borderRadius:"2px"}}/></div>
          </div>
        </div>
      );})}
    </div>
  </div>);

  // ── RESUME BUILDER ────────────────────────────────────────────────────────
  const renderResume=()=>{
    const EXP_TYPES=[{id:"fresher",label:"🎓 Fresher",desc:"No work experience"},{id:"internship",label:"📋 Internship",desc:"Done internship(s)"},{id:"experience",label:"💼 Experience",desc:"Have work experience"}];
    return(<div>
      <h2 style={{fontSize:"19px",fontWeight:700,marginBottom:"4px"}}>Resume Builder</h2>
      <p style={{color:C.textSecondary,fontSize:"12px",marginBottom:"16px"}}>Fill your details and download an ATS-optimized resume</p>
      <AIResumeAnalyzer />
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:"12px"}}>
        <div style={st.card()}>
          <div style={{fontWeight:600,fontSize:"11px",color:C.sky,marginBottom:"9px"}}>👤 Personal Information</div>
          {[["name","Full Name","text"],["email","Email","email"],["phone","Phone","tel"],["dob","Date of Birth","date"],["address","City / Address","text"]].map(([k,l,t])=>(
            <div key={k} style={{marginBottom:"8px"}}><div style={{fontSize:"9px",color:C.textSecondary,marginBottom:"3px"}}>{l}</div><input type={t} value={resume[k]} onChange={e=>setResume(r=>({...r,[k]:e.target.value}))} style={st.input} placeholder={l}/></div>
          ))}
        </div>
        <div style={st.card()}>
          <div style={{fontWeight:600,fontSize:"11px",color:C.accent,marginBottom:"6px"}}>🎯 Career Objective</div>
          <div style={{fontSize:"9px",color:C.textSecondary,marginBottom:"6px"}}>2–3 sentences: your goal, field and top strength</div>
          <textarea value={resume.objective} onChange={e=>setResume(r=>({...r,objective:e.target.value}))} rows={5} placeholder="A motivated CS student seeking internship in software development to apply skills in Python and web development..." style={{...st.input,resize:"vertical"}}/>
          <div style={{fontSize:"9px",color:C.textMuted,marginTop:"4px"}}>💡 Mention field, goal, and key strength</div>
        </div>
        <div style={st.card()}>
          <div style={{fontWeight:600,fontSize:"11px",color:C.teal,marginBottom:"9px"}}>🎓 Education & Skills</div>
          <div style={{marginBottom:"8px"}}><div style={{fontSize:"9px",color:C.textSecondary,marginBottom:"3px"}}>Education</div><textarea value={resume.edu} onChange={e=>setResume(r=>({...r,edu:e.target.value}))} rows={3} placeholder={"12th - CBSE - 92% (2024)\nB.Tech CSE - XYZ College - 2nd Year"} style={{...st.input,resize:"vertical"}}/></div>
          <div style={{marginBottom:"8px"}}><div style={{fontSize:"9px",color:C.textSecondary,marginBottom:"3px"}}>Skills (comma separated)</div><input value={resume.skills} onChange={e=>setResume(r=>({...r,skills:e.target.value}))} style={st.input} placeholder="Python, Communication, Leadership, MS Office"/></div>
          <div><div style={{fontSize:"9px",color:C.textSecondary,marginBottom:"3px"}}>Languages Known</div><input value={resume.languages} onChange={e=>setResume(r=>({...r,languages:e.target.value}))} style={st.input} placeholder="Malayalam, English, Hindi"/></div>
        </div>
        <div style={st.card()}>
          <div style={{fontWeight:600,fontSize:"11px",color:C.lavender,marginBottom:"9px"}}>💼 Experience</div>
          <div style={{display:"flex",gap:"6px",marginBottom:"10px",flexWrap:"wrap"}}>
            {EXP_TYPES.map(t=>(
              <div key={t.id} onClick={()=>setResume(r=>({...r,expType:t.id}))} style={{flex:1,minWidth:"75px",padding:"7px 8px",borderRadius:"10px",cursor:"pointer",border:`1px solid ${resume.expType===t.id?C.lavender:C.cardBorder}`,background:resume.expType===t.id?`${C.lavender}18`:C.bg,textAlign:"center",transition:"all .15s"}}>
        <PageHeader title="📄 Resume Builder" subtitle="Build an ATS-optimised resume and check your keyword match score." page="resume" color={C.accent}/>
                <div style={{fontSize:"12px",marginBottom:"1px"}}>{t.label.split(" ")[0]}</div>
                <div style={{fontSize:"9px",fontWeight:600,color:resume.expType===t.id?C.lavender:C.textSecondary}}>{t.label.split(" ").slice(1).join(" ")}</div>
                <div style={{fontSize:"8px",color:C.textMuted,marginTop:"1px"}}>{t.desc}</div>
              </div>
            ))}
          </div>
          {resume.expType==="fresher"
            ?<div style={{background:`${C.mint}10`,border:`1px solid ${C.mint}33`,borderRadius:"9px",padding:"9px 12px",fontSize:"11px",color:C.mint,textAlign:"center"}}>✓ Fresher — education, skills & projects will highlight your profile.</div>
            :<><div style={{fontSize:"9px",color:C.textSecondary,marginBottom:"3px"}}>{resume.expType==="internship"?"Internship Details":"Work Experience Details"}</div>
              <textarea value={resume.experience} onChange={e=>setResume(r=>({...r,experience:e.target.value}))} rows={4} placeholder={resume.expType==="internship"?"e.g.\nSoftware Intern — XYZ Company (Jun–Aug 2024)\n• Built REST APIs using Python Flask":"e.g.\nJunior Developer — ABC Pvt Ltd\n• Developed web applications"} style={{...st.input,resize:"vertical"}}/></>}
        </div>
        <div style={st.card()}>
          <div style={{fontWeight:600,fontSize:"11px",color:C.sky,marginBottom:"6px"}}>🛠 Projects</div>
          <div style={{fontSize:"9px",color:C.textSecondary,marginBottom:"6px"}}>Personal, academic or open-source projects</div>
          <textarea value={resume.projects} onChange={e=>setResume(r=>({...r,projects:e.target.value}))} rows={5} placeholder={"1. CareerCompass AI — Django + React\n   Tech: Python, Django, React, SQLite\n\n2. Attendance System — Python + MySQL"} style={{...st.input,resize:"vertical"}}/>
          <div style={{fontSize:"9px",color:C.textMuted,marginTop:"4px"}}>💡 Include name, tech stack and impact</div>
        </div>
        <div style={st.card()}>
          <div style={{fontWeight:600,fontSize:"11px",color:C.gold,marginBottom:"6px"}}>🏆 Achievements & Extracurriculars</div>
          <textarea value={resume.achievements} onChange={e=>setResume(r=>({...r,achievements:e.target.value}))} rows={4} placeholder="Sports captain, NSS, Hackathon winner, State-level debate..." style={{...st.input,resize:"vertical"}}/>
        </div>
        <div style={st.card()}>
          <div style={{fontWeight:600,fontSize:"11px",color:C.gold,marginBottom:"6px"}}>📄 Target Job Description</div>
          <div style={{fontSize:"9px",color:C.textSecondary,marginBottom:"6px"}}>Paste the JD — used to generate ATS-optimized keywords</div>
          <textarea value={resume.jd} onChange={e=>setResume(r=>({...r,jd:e.target.value}))} rows={6} placeholder="Looking for a software engineer with 0–2 yrs experience in Python, REST APIs..." style={{...st.input,resize:"vertical"}}/>
        </div>
      </div>
      {/* ── Step 1: Generate ATS Resume ─────────────────────────── */}
      <div style={{...st.card(`${C.lavender}44`),marginTop:"14px",background:`${C.lavender}08`}}>
        <div style={{fontWeight:700,fontSize:"13px",color:C.lavender,marginBottom:"5px"}}>🧠 Step 1 — Generate ATS Resume</div>
        <div style={{fontSize:"11px",color:C.textSecondary,marginBottom:"10px",lineHeight:1.6}}>
          Click below to analyse your resume against the job description and generate an ATS-optimised version.
          {resume.jd?"":(" — ")} {!resume.jd&&<span style={{color:C.gold}}>Paste a JD above for keyword matching</span>}
        </div>
        <button style={{...st.btn(C.lavender),opacity:generatingResume?0.6:1}} onClick={generateATS} disabled={generatingResume}>
          {generatingResume?"⏳ Analysing...":"🧠 Generate ATS Resume"}
        </button>
      </div>

      {/* ── ATS Score + Download ──────────────────────────────────── */}
      {resumeGenerated&&(<div style={{...st.card(`${atsScore>=85?C.mint:atsScore>=70?C.gold:C.accent}44`),marginTop:"8px",background:`${atsScore>=85?C.mint:atsScore>=70?C.gold:C.accent}08`}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"8px",marginBottom:"10px"}}>
          <div>
            <div style={{fontWeight:700,fontSize:"13px"}}>
              {resume.jd
                ?<>ATS Score: <span style={{color:atsScore>=85?C.mint:atsScore>=70?C.gold:C.accent,fontSize:"20px"}}>{atsScore}%</span></>
                :"✓ Resume Generated (no JD — paste one for ATS score)"}
            </div>
            {resume.jd&&<div style={{fontSize:"10px",color:C.textSecondary,marginTop:"2px"}}>
              {atsScore>=85?"Excellent — strong JD match":atsScore>=70?"Good — consider adding missing keywords":"Needs improvement — add missing keywords below"}
            </div>}
          </div>
          {resume.jd&&atsScore!==null&&(
            <div style={{width:"52px",height:"52px",borderRadius:"50%",background:`${atsScore>=85?C.mint:atsScore>=70?C.gold:C.accent}22`,border:`3px solid ${atsScore>=85?C.mint:atsScore>=70?C.gold:C.accent}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <span style={{fontSize:"13px",fontWeight:800,color:atsScore>=85?C.mint:atsScore>=70?C.gold:C.accent}}>{atsScore}%</span>
            </div>
          )}
        </div>

        {/* Matched keywords */}
        {atsMatched.length>0&&(<div style={{marginBottom:"8px"}}>
          <div style={{fontSize:"10px",color:C.mint,fontWeight:600,marginBottom:"4px"}}>✓ Matched Keywords ({atsMatched.length})</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:"4px"}}>
            {atsMatched.slice(0,20).map(kw=><span key={kw} style={{fontSize:"10px",padding:"2px 8px",borderRadius:"20px",background:`${C.mint}18`,color:C.mint}}>{kw}</span>)}
          </div>
        </div>)}

        {/* Missing keywords */}
        {atsMissing.length>0&&(<div style={{marginBottom:"10px"}}>
          <div style={{fontSize:"10px",color:C.gold,fontWeight:600,marginBottom:"4px"}}>⚠ Add these to improve score ({atsMissing.length})</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:"4px"}}>
            {atsMissing.map(kw=><span key={kw} style={{fontSize:"10px",padding:"2px 8px",borderRadius:"20px",background:`${C.gold}18`,color:C.gold}}>{kw}</span>)}
          </div>
        </div>)}

        {/* Step 2: Download */}
        <div style={{borderTop:`1.5px solid ${C.cardBorder}`,paddingTop:"10px",marginTop:"4px"}}>
          <div style={{fontWeight:600,fontSize:"11px",marginBottom:"7px"}}>📄 Step 2 — Download Your Resume</div>
          <div style={{display:"flex",gap:"8px",flexWrap:"wrap"}}>
            <button style={st.btn(C.mint)} onClick={downloadResumeDOCX}>⬇ Download ATS Resume (.rtf)</button>
            <button style={{...st.btnOut,fontSize:"12px"}} onClick={downloadResume}>⬇ Plain Text (.txt)</button>
          </div>
          <div style={{fontSize:"9px",color:C.textMuted,marginTop:"6px"}}>
            .rtf opens in Microsoft Word, Google Docs and LibreOffice — ATS scanners read it perfectly
          </div>
        </div>
      </div>)}
    </div>);
  };


  // ── STUDY PLANNER ────────────────────────────────────────────────────────
  const renderPlanner=()=>{

    const DAYS_SHORT=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
    const DAYS_FULL=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
    const priorityCol={high:C.accent,medium:C.gold,low:C.teal};

    const daysUntil=(dateStr)=>{
      // Parse YYYY-MM-DD directly as LOCAL date (not UTC) to avoid timezone shift
      const [y,m,d]=dateStr.split("-").map(Number);
      const examDate=new Date(y,m-1,d);          // local midnight
      const today=new Date();today.setHours(0,0,0,0); // local today midnight
      return Math.round((examDate-today)/(1000*60*60*24));
    };

    const tabs=[
      {id:"goals",    icon:"🎯",label:"Goals"},
      {id:"exams",    icon:"⏰",label:"Exam Countdown"},
      {id:"schedule", icon:"📅",label:"Schedule"},
      {id:"habits",   icon:"✅",label:"Habits"},
    ];

    return(<div>
      <h2 style={{fontSize:"19px",fontWeight:700,marginBottom:"4px"}}>Study Planner</h2>
      <p style={{color:C.textSecondary,fontSize:"12px",marginBottom:"14px"}}>Your personal study execution tool — goals, countdowns, schedule & habits</p>

      {/* Tab switcher */}
      <div style={{display:"flex",gap:"4px",marginBottom:"16px",background:C.bg,borderRadius:"12px",padding:"3px",border:`1px solid ${C.cardBorder}`}}>
        <PageHeader title="📅 Study Planner" subtitle="Set goals, countdown to exams, plan your weekly schedule and track habits." page="planner" color={C.teal}/>
        {tabs.map(t=>(
          <button key={t.id} onClick={()=>setPlanTab(t.id)} style={{flex:1,padding:"8px 4px",fontSize:"11px",fontWeight:planTab===t.id?700:400,color:planTab===t.id?C.textPrimary:C.textSecondary,background:planTab===t.id?C.card:"transparent",border:"none",borderRadius:"10px",cursor:"pointer",fontFamily:"inherit"}}>
            <span style={{fontSize:"13px",display:"block",marginBottom:"1px"}}>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      {/* ── GOALS ── */}
      {planTab==="goals"&&(<div>
        <div style={{display:"flex",gap:"7px",marginBottom:"12px",flexWrap:"wrap"}}>
          {["daily","weekly"].map(p=>(
            <div style={{display:"flex",flexDirection:"column",gap:"5px"}}>
              <div style={{fontSize:"10px",color:C.textSecondary,fontWeight:600,textTransform:"uppercase",letterSpacing:"1px"}}>{p} goals</div>
              {goals.filter(g=>g.period===p).map(g=>(
                <div key={g.id} style={{...st.card(priorityCol[g.priority]+"44"),display:"flex",alignItems:"center",gap:"9px",padding:"10px 13px",borderLeft:`3px solid ${priorityCol[g.priority]}`,marginBottom:0,minWidth:"280px"}}>
                  <input type="checkbox" checked={g.done} onChange={()=>setGoals(gs=>gs.map(x=>x.id===g.id?{...x,done:!x.done}:x))}
                    style={{width:"16px",height:"16px",accentColor:priorityCol[g.priority],cursor:"pointer",flexShrink:0}}/>
                  <div style={{flex:1,textDecoration:g.done?"line-through":"none",color:g.done?C.textMuted:C.textPrimary,fontSize:"13px"}}>{g.text}</div>
                  <span style={{fontSize:"9px",padding:"2px 7px",borderRadius:"20px",background:`${priorityCol[g.priority]}22`,color:priorityCol[g.priority],fontWeight:600,flexShrink:0}}>{g.priority}</span>
                  <button onClick={()=>setGoals(gs=>gs.filter(x=>x.id!==g.id))} style={{background:"none",border:"none",color:C.textMuted,cursor:"pointer",fontSize:"14px",padding:"0 2px",flexShrink:0}}>×</button>
                </div>
              ))}
              {goals.filter(g=>g.period===p).length===0&&<div style={{fontSize:"11px",color:C.textMuted,padding:"8px 0"}}>No {p} goals yet</div>}
            </div>
          ))}
        </div>
        <div style={{...st.card(),marginTop:"6px"}}>
          <div style={{fontWeight:600,fontSize:"11px",marginBottom:"9px",color:C.sky}}>+ Add New Goal</div>
          <input value={newGoal} onChange={e=>setNewGoal(e.target.value)} placeholder="e.g. Solve 30 maths problems" style={{...st.input,marginBottom:"7px"}}
            onKeyDown={e=>{if(e.key==="Enter"&&newGoal.trim()){setGoals(gs=>[...gs,{id:Date.now(),text:newGoal.trim(),done:false,period:newPeriod,priority:newPriority}]);setNewGoal("");}}}/>
          <div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>
            {["daily","weekly"].map(p=><button key={p} onClick={()=>setNewPeriod(p)} style={{...st.tag(newPeriod===p,C.sky),fontSize:"11px"}}>{p}</button>)}
            <div style={{flex:1}}/>
            {["high","medium","low"].map(p=><button key={p} onClick={()=>setNewPriority(p)} style={{...st.tag(newPriority===p,priorityCol[p]),fontSize:"11px"}}>{p}</button>)}
            <button onClick={()=>{if(newGoal.trim()){setGoals(gs=>[...gs,{id:Date.now(),text:newGoal.trim(),done:false,period:newPeriod,priority:newPriority}]);setNewGoal("");}}} style={st.btn(C.sky)}>Add</button>
          </div>
        </div>
        <div style={{display:"flex",gap:"8px",marginTop:"8px",flexWrap:"wrap",fontSize:"11px",color:C.textSecondary,alignItems:"center"}}>
          <span>✓ {goals.filter(g=>g.done).length}/{goals.length} done</span>
          <button onClick={()=>setGoals(gs=>gs.map(g=>({...g,done:false})))} style={{...st.btnOut,fontSize:"10px",padding:"4px 10px"}}>Reset Daily</button>
        </div>
      </div>)}

      {/* ── EXAM COUNTDOWN ── */}
      {planTab==="exams"&&(<div>
        <div style={{display:"flex",flexDirection:"column",gap:"8px",marginBottom:"14px"}}>
          {planExams.sort((a,b)=>new Date(a.date)-new Date(b.date)).map(exam=>{
            const days=daysUntil(exam.date);
            const urgent=days>0&&days<=30;const soon=days>0&&days<=90;
            const col=urgent?C.accent:soon?C.gold:exam.color;
            const pct=Math.max(0,Math.min(100,Math.round((1-(days/365))*100)));
            return(
              <div key={exam.id} style={{...st.card(col+"44"),borderLeft:`3px solid ${col}`,padding:"14px 16px",marginBottom:0}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"8px"}}>
                  <div>
                    <div style={{fontWeight:700,fontSize:"14px"}}>{exam.name}</div>
                    <div style={{fontSize:"10px",color:C.textSecondary,marginTop:"2px"}}>{(()=>{const[y,m,d]=exam.date.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"});})()}</div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:"26px",fontWeight:800,color:col,lineHeight:1}}>{days<0?"Completed ✓":days===0?"Today!":days}</div>
                    {days>0&&<div style={{fontSize:"10px",color:C.textMuted}}>days left</div>}
                  </div>
                </div>
                <div style={{height:"5px",background:C.bg,borderRadius:"3px",overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${col}88,${col})`,borderRadius:"3px"}}/>
                </div>
                {urgent&&days>0&&<div style={{fontSize:"10px",color:C.accent,marginTop:"5px",fontWeight:600}}>⚠ Less than 30 days — increase study intensity!</div>}
                <button onClick={()=>setPlanExams(es=>es.filter(e=>e.id!==exam.id))} style={{...st.btnOut,fontSize:"10px",padding:"4px 10px",marginTop:"8px"}}>Remove</button>
              </div>
            );
          })}
          {planExams.length===0&&<div style={{textAlign:"center",padding:"24px",color:C.textMuted,fontSize:"12px"}}>No exams added yet</div>}
        </div>
        <div style={st.card()}>
          <div style={{fontWeight:600,fontSize:"11px",color:C.accent,marginBottom:"9px"}}>+ Add Exam</div>
          <input value={newExam.name} onChange={e=>setNewExam(x=>({...x,name:e.target.value}))} placeholder="Exam name e.g. JEE Main 2026" style={{...st.input,marginBottom:"7px"}}/>
          <input type="date" value={newExam.date} onChange={e=>setNewExam(x=>({...x,date:e.target.value}))}
            style={{...st.input,marginBottom:"7px",colorScheme:"dark",color:C.textPrimary,background:C.bg}}/>
          {newExam.name&&!newExam.date&&<div style={{fontSize:"10px",color:C.gold,marginBottom:"5px"}}>⚠ Please pick a date above</div>}
          <button onClick={()=>{
            if(newExam.name&&newExam.date){
              setPlanExams(es=>[...es,{id:Date.now(),name:newExam.name,date:newExam.date,color:C.sky}]);
              setNewExam({name:"",date:""});
            }
          }} style={{...st.btn(C.accent),opacity:newExam.name&&newExam.date?1:0.5}}>Add Exam</button>
        </div>
      </div>)}

      {/* ── SCHEDULE ── */}
      {planTab==="schedule"&&(<div>
        <div style={{marginBottom:"12px"}}>
          {DAYS_FULL.map(day=>{
            const dayItems=schedule.filter(s=>s.day===day);
            if(dayItems.length===0)return null;
            return(<div key={day} style={{marginBottom:"10px"}}>
              <div style={{fontWeight:600,fontSize:"12px",color:C.sky,marginBottom:"5px",borderLeft:`3px solid ${C.sky}`,paddingLeft:"9px"}}>{day}</div>
              <div style={{display:"flex",flexDirection:"column",gap:"5px"}}>
                {dayItems.map(s=>(
                  <div key={s.id} style={{background:C.bg,border:`1px solid ${s.col}44`,borderLeft:`3px solid ${s.col}`,borderRadius:"10px",padding:"8px 12px",display:"flex",alignItems:"center",gap:"10px"}}>
                    <div style={{width:"52px",fontSize:"10px",color:C.textSecondary,flexShrink:0}}>{(()=>{const [h,m]=s.time.split(":");const hr=parseInt(h);return `${hr===0?12:hr>12?hr-12:hr}:${m} ${hr<12?"AM":"PM"}`})()}</div>
                    <div style={{flex:1,fontWeight:600,fontSize:"12px"}}>{s.subject}</div>
                    <span style={{fontSize:"10px",padding:"2px 7px",borderRadius:"20px",background:`${s.col}22`,color:s.col}}>{s.dur}</span>
                    <button onClick={()=>setSchedule(ss=>ss.filter(x=>x.id!==s.id))} style={{background:"none",border:"none",color:C.textMuted,cursor:"pointer",fontSize:"14px"}}>×</button>
                  </div>
                ))}
              </div>
            </div>);
          })}
        </div>
        <div style={st.card()}>
          <div style={{fontWeight:600,fontSize:"11px",color:C.teal,marginBottom:"9px"}}>+ Add Session</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"7px",marginBottom:"7px"}}>
            <select value={newSched.day} onChange={e=>setNewSched(s=>({...s,day:e.target.value}))} style={{...st.input,padding:"9px 12px"}}>
              {DAYS_FULL.map(d=><option key={d} value={d}>{d}</option>)}
            </select>
            <input type="time" id="sched-time"
              defaultValue={newSched.time}
              onChange={e=>setNewSched(s=>({...s,time:e.target.value}))}
              style={{...st.input,colorScheme:"dark",color:C.textPrimary,background:C.bg,
                WebkitAppearance:"none",appearance:"none",cursor:"pointer"}}/>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"7px",marginBottom:"7px"}}>
            <input value={newSched.subject} onChange={e=>setNewSched(s=>({...s,subject:e.target.value}))} placeholder="Subject / Activity" style={st.input}/>
            <select value={newSched.dur} onChange={e=>setNewSched(s=>({...s,dur:e.target.value}))} style={{...st.input,padding:"9px 12px"}}>
              {["30min","45min","1h","1.5h","2h","2.5h","3h"].map(d=><option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <button onClick={()=>{if(newSched.subject.trim()){const colors=[C.sky,C.teal,C.mint,C.lavender,C.gold,C.accent,C.orange,C.pink];setSchedule(ss=>[...ss,{id:Date.now(),...newSched,col:colors[ss.length%colors.length]}]);setNewSched(s=>({...s,subject:""}));}}} style={st.btn(C.teal)}>Add Session</button>
        </div>
        <button onClick={()=>setSchedule([])} style={{...st.btnOut,fontSize:"11px",padding:"6px 13px",marginTop:"6px"}}>Clear All</button>
      </div>)}

      {/* ── HABITS ── */}
      {planTab==="habits"&&(<div>
        <div style={{display:"flex",flexDirection:"column",gap:"8px",marginBottom:"14px"}}>
          {habits.map(h=>{
            const done=h.days.filter(Boolean).length;
            const pct=Math.round((done/7)*100);
            return(
              <div key={h.id} style={{...st.card(),marginBottom:0}}>
                <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"8px"}}>
                  <span style={{fontSize:"20px"}}>{h.icon}</span>
                  <div style={{flex:1}}><div style={{fontWeight:600,fontSize:"13px"}}>{h.name}</div><div style={{fontSize:"10px",color:C.textSecondary,marginTop:"1px"}}>🔥 {h.streak} day streak · {done}/{h.target} this week</div></div>
                  <button onClick={()=>setHabits(hs=>hs.filter(x=>x.id!==h.id))} style={{background:"none",border:"none",color:C.textMuted,cursor:"pointer",fontSize:"16px"}}>×</button>
                </div>
                <div style={{display:"flex",gap:"4px",marginBottom:"6px"}}>
                  {DAYS_SHORT.map((day,i)=>(
                    <button key={day} onClick={()=>setHabits(hs=>hs.map(x=>x.id===h.id?{...x,days:x.days.map((d,j)=>j===i?d?0:1:d),streak:x.days[i]?Math.max(0,x.streak-1):x.streak+1}:x))}
                      style={{flex:1,padding:"5px 2px",borderRadius:"7px",border:`1px solid ${h.days[i]?C.mint:C.cardBorder}`,background:h.days[i]?`${C.mint}22`:C.bg,cursor:"pointer",fontSize:"10px",color:h.days[i]?C.mint:C.textMuted,fontFamily:"inherit"}}>
                      <div>{day}</div><div style={{marginTop:"2px"}}>{h.days[i]?"✓":"○"}</div>
                    </button>
                  ))}
                </div>
                <div style={{height:"5px",background:C.bg,borderRadius:"3px",overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${C.mint},${C.sky})`,borderRadius:"3px"}}/>
                </div>
                <div style={{fontSize:"9px",color:C.textMuted,marginTop:"3px",textAlign:"right"}}>{pct}% this week</div>
              </div>
            );
          })}
        </div>
        <div style={st.card()}>
          <div style={{fontWeight:600,fontSize:"11px",color:C.mint,marginBottom:"9px"}}>+ Add Habit</div>
          <div style={{display:"grid",gridTemplateColumns:"48px 1fr",gap:"7px",marginBottom:"7px"}}>
            <input value={newHabit.icon} onChange={e=>setNewHabit(h=>({...h,icon:e.target.value}))} style={{...st.input,textAlign:"center",fontSize:"18px"}} maxLength="2"/>
            <input value={newHabit.name} onChange={e=>setNewHabit(h=>({...h,name:e.target.value}))} placeholder="Habit name e.g. Morning Study" style={st.input}/>
          </div>
          <div style={{display:"flex",gap:"6px",alignItems:"center",marginBottom:"7px"}}>
            <span style={{fontSize:"11px",color:C.textSecondary}}>Target:</span>
            {[3,5,7].map(n=><button key={n} onClick={()=>setNewHabit(h=>({...h,target:n}))} style={st.tag(newHabit.target===n,C.mint)}>{n}×/week</button>)}
          </div>
          <button onClick={()=>{if(newHabit.name.trim()){setHabits(hs=>[...hs,{id:Date.now(),...newHabit,streak:0,days:[0,0,0,0,0,0,0]}]);setNewHabit({name:"",icon:"📖",target:7});}}} style={st.btn(C.mint)}>Add Habit</button>
        </div>
        <div style={{...st.card(`${C.gold}44`),background:`${C.gold}08`,marginTop:"2px"}}>
          <div style={{fontWeight:600,fontSize:"11px",color:C.gold,marginBottom:"5px"}}>📊 Weekly Summary</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"7px"}}>
            <div style={{textAlign:"center"}}><div style={{fontSize:"18px",fontWeight:700,color:C.mint}}>{habits.reduce((s,h)=>s+h.days.filter(Boolean).length,0)}</div><div style={{fontSize:"9px",color:C.textSecondary}}>Total Check-ins</div></div>
            <div style={{textAlign:"center"}}><div style={{fontSize:"18px",fontWeight:700,color:C.gold}}>{Math.max(...habits.map(h=>h.streak),0)}</div><div style={{fontSize:"9px",color:C.textSecondary}}>Longest Streak</div></div>
            <div style={{textAlign:"center"}}><div style={{fontSize:"18px",fontWeight:700,color:C.sky}}>{habits.length}</div><div style={{fontSize:"9px",color:C.textSecondary}}>Active Habits</div></div>
          </div>
        </div>
      </div>)}
    </div>);
  };

  // ── COMING SOON ───────────────────────────────────────────────────────────
  const comingSoon=(icon,title,desc,col,features)=>(
    <div style={{textAlign:"center",padding:"60px 20px"}}>
      <div style={{fontSize:"40px",marginBottom:"10px"}}>{icon}</div>
      <h2 style={{fontSize:"21px",fontWeight:700,margin:"0 0 6px"}}>{title}</h2>
      <span style={{fontSize:"10px",padding:"4px 14px",borderRadius:"20px",background:`${col}20`,color:col,fontWeight:600,display:"inline-block",marginBottom:"14px"}}>Coming Soon</span>
      <p style={{color:C.textSecondary,fontSize:"13px",maxWidth:"380px",margin:"0 auto 18px",lineHeight:1.7}}>{desc}</p>
      <div style={{display:"flex",flexDirection:"column",gap:"7px",maxWidth:"320px",margin:"0 auto"}}>
        {features.map(f=><div key={f} style={{background:C.card,border:`1px solid ${C.cardBorder}`,borderRadius:"9px",padding:"9px 13px",fontSize:"12px",color:C.textMuted,textAlign:"left"}}>{f}</div>)}
      </div>
    </div>
  );

  const useMemo2=useMemo;

  
  // ════════════════════════════════════════════════════════════════════════════
  // COMPARE ROLES
  // ════════════════════════════════════════════════════════════════════════════
  const renderCompare=()=>{
    const roleA=compareRoleA;
    const setRoleA=setCompareRoleA;
    const roleB=compareRoleB;
    const setRoleB=setCompareRoleB;
    const careerA=CAREER_DATA.find(c=>c.Career_name===roleA);
    const careerB=CAREER_DATA.find(c=>c.Career_name===roleB);
    const allNames=[...new Set(CAREER_DATA.map(c=>c.Career_name))].sort();
    const Row=({label,a,b})=>{
      const win=(label==="Demand Score"&&a&&b)?parseFloat(a)>parseFloat(b)?"a":parseFloat(b)>parseFloat(a)?"b":"":"";
      return(
        <tr style={{borderBottom:`1.5px solid ${C.cardBorder}`}}>
          <td style={{padding:"10px 14px",color:C.textMuted,fontSize:"13px",fontWeight:600,width:"26%"}}>{label}</td>
          <td style={{padding:"10px 14px",fontSize:"13px",color:win==="a"?C.mint:C.textPrimary,width:"37%",background:win==="a"?"rgba(16,185,129,0.08)":"transparent"}}>{a||"—"}</td>
          <td style={{padding:"10px 14px",fontSize:"13px",color:win==="b"?C.mint:C.textPrimary,width:"37%",background:win==="b"?"rgba(16,185,129,0.08)":"transparent"}}>{b||"—"}</td>
        </tr>
      );
    };
    return(
      <div style={{padding:"24px 20px",maxWidth:"1000px",margin:"0 auto"}}>
        <PageHeader title="⚖️ Compare Career Roles" subtitle="Pick any two careers and see them side by side to make a smarter choice." page="compare" color={C.gold}/>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"16px",marginBottom:"24px"}}>
          {[["A",roleA,setRoleA,"sky"],["B",roleB,setRoleB,"accent"]].map(([label,val,setter,col])=>(
            <div key={label}>
              <div style={{color:C[col],fontSize:"13px",marginBottom:"6px",fontWeight:700}}>Role {label}</div>
              <select value={val} onChange={e=>setter(e.target.value)}
                style={{width:"100%",padding:"10px 12px",background:C.inputBg||C.card,color:C.textPrimary,
                  border:`1px solid ${C.cardBorder}`,borderRadius:"10px",fontSize:"14px"}}>
                <option value="">— Select a career —</option>
                {allNames.map(n=><option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          ))}
        </div>
        {careerA&&careerB?(
          <div style={{background:C.card,border:`1px solid ${C.cardBorder}`,borderRadius:"14px",overflow:"hidden"}}>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead><tr style={{background:C.bg}}>
                <th style={{padding:"12px 14px",color:C.textMuted,fontSize:"11px",textAlign:"left",textTransform:"uppercase",letterSpacing:"0.5px"}}>Category</th>
                <th style={{padding:"12px 14px",color:C.sky,fontSize:"15px",fontWeight:700,textAlign:"left"}}>{roleA}</th>
                <th style={{padding:"12px 14px",color:C.accent,fontSize:"15px",fontWeight:700,textAlign:"left"}}>{roleB}</th>
              </tr></thead>
              <tbody>
                <Row label="Field" a={careerA.Category} b={careerB.Category}/>
                <Row label="Stream" a={careerA.required_stream} b={careerB.required_stream}/>
                <Row label="12th Subjects" a={careerA.required_subjects_12th} b={careerB.required_subjects_12th}/>
                <Row label="Degree" a={careerA.degree} b={careerB.degree}/>
                <Row label="Entrance Exams" a={careerA.entrance_exams} b={careerB.entrance_exams}/>
                <Row label="Govt Jobs" a={careerA.government_jobs} b={careerB.government_jobs}/>
                <Row label="Top Companies" a={careerA.top_companies} b={careerB.top_companies}/>
                <Row label="India Salary" a={careerA.salary_range_india} b={careerB.salary_range_india}/>
                <Row label="Demand Score" a={careerA.demand_score} b={careerB.demand_score}/>
                <Row label="Future Scope" a={careerA.future_scope} b={careerB.future_scope}/>
                <Row label="Study Abroad" a={careerA.study_abroad_courses} b={careerB.study_abroad_courses}/>
                <Row label="PG Options" a={careerA.postgraduate_options} b={careerB.postgraduate_options}/>
                <Row label="Certifications" a={careerA.certifications} b={careerB.certifications}/>
                <Row label="Key Skills" a={careerA.key_skills} b={careerB.key_skills}/>
                <Row label="Career Levels" a={careerA.career_levels} b={careerB.career_levels}/>
              </tbody>
            </table>
          </div>
        ):(
          <div style={{textAlign:"center",padding:"56px 20px",color:C.textMuted}}>
            <div style={{fontSize:"48px",marginBottom:"14px"}}>⚖️</div>
            <p style={{margin:0,fontSize:"15px"}}>Select two career roles above to compare them</p>
          </div>
        )}
      </div>
    );
  };

  // ════════════════════════════════════════════════════════════════════════════
  // TOP COLLEGES
  // ════════════════════════════════════════════════════════════════════════════
  const renderColleges=()=>{
    const catF=collegesCat;
    const setCatF=setCollegesCat;
    const COLLEGES=[
      {n:"IIT Bombay",c:"Engineering",r:1,loc:"Mumbai, MH",exam:"JEE Advanced",note:"#1 engineering institute, top for CS & Mechanical"},
      {n:"IIT Delhi",c:"Engineering",r:2,loc:"New Delhi",exam:"JEE Advanced",note:"Strong CS, Electrical & Management"},
      {n:"IIT Madras",c:"Engineering",r:3,loc:"Chennai, TN",exam:"JEE Advanced",note:"Best for Mechanical, Ocean Engg & AI"},
      {n:"IIT Kharagpur",c:"Engineering",r:4,loc:"Kharagpur, WB",exam:"JEE Advanced",note:"Oldest IIT — diverse programmes incl. Law & MBA"},
      {n:"IIT Kanpur",c:"Engineering",r:5,loc:"Kanpur, UP",exam:"JEE Advanced",note:"Famous for research culture & CS"},
      {n:"NIT Trichy",c:"Engineering",r:1,loc:"Tiruchirappalli, TN",exam:"JEE Main",note:"Best NIT — top placements, strong CS & ECE"},
      {n:"NIT Surathkal",c:"Engineering",r:2,loc:"Mangaluru, KA",exam:"JEE Main",note:"Strong for CS, ECE & Mechanical"},
      {n:"NIT Warangal",c:"Engineering",r:3,loc:"Warangal, TS",exam:"JEE Main",note:"Top NIT in South India"},
      {n:"BITS Pilani",c:"Engineering",r:6,loc:"Pilani, RJ",exam:"BITSAT",note:"Dual degrees, strong industry tie-ups & global placements"},
      {n:"VIT Vellore",c:"Engineering",r:7,loc:"Vellore, TN",exam:"VITEEE",note:"Largest private tech univ, strong CS placements"},
      {n:"AIIMS New Delhi",c:"Medical",r:1,loc:"New Delhi",exam:"NEET UG",note:"India's premier medical institution — top research hospital"},
      {n:"AIIMS Jodhpur",c:"Medical",r:2,loc:"Jodhpur, RJ",exam:"NEET UG",note:"AIIMS expansion campus, highly competitive"},
      {n:"JIPMER Puducherry",c:"Medical",r:3,loc:"Puducherry",exam:"NEET UG",note:"Premier Govt medical college"},
      {n:"CMC Vellore",c:"Medical",r:4,loc:"Vellore, TN",exam:"NEET UG",note:"Best private medical college in India"},
      {n:"MAMC Delhi",c:"Medical",r:5,loc:"New Delhi",exam:"NEET UG",note:"Highest MBBS seats in Delhi Govt colleges"},
      {n:"IIM Ahmedabad",c:"Management",r:1,loc:"Ahmedabad, GJ",exam:"CAT",note:"India's #1 B-school — avg package ₹32L+"},
      {n:"IIM Bangalore",c:"Management",r:2,loc:"Bengaluru, KA",exam:"CAT",note:"Strong finance & consulting track"},
      {n:"IIM Calcutta",c:"Management",r:3,loc:"Kolkata, WB",exam:"CAT",note:"Pioneer B-school, est. 1961"},
      {n:"ISB Hyderabad",c:"Management",r:4,loc:"Hyderabad, TS",exam:"GMAT/GRE",note:"Best 1-year MBA in India — avg ₹34L package"},
      {n:"XLRI Jamshedpur",c:"Management",r:5,loc:"Jamshedpur, JH",exam:"XAT",note:"Best for HR & Business Management via XAT"},
      {n:"NLU Delhi",c:"Law",r:1,loc:"New Delhi",exam:"AILET",note:"India's top law school — separate AILET exam"},
      {n:"NALSAR Hyderabad",c:"Law",r:2,loc:"Hyderabad, TS",exam:"CLAT",note:"Strong human rights & corporate law"},
      {n:"NLU Bangalore",c:"Law",r:3,loc:"Bengaluru, KA",exam:"CLAT",note:"Top CLAT college in South India"},
      {n:"NLU Jodhpur",c:"Law",r:4,loc:"Jodhpur, RJ",exam:"CLAT",note:"Strong IP & corporate law track"},
      {n:"Symbiosis Law School",c:"Law",r:5,loc:"Pune, MH",exam:"SLAT",note:"Top private law college"},
      {n:"NID Ahmedabad",c:"Design",r:1,loc:"Ahmedabad, GJ",exam:"NID entrance",note:"India's premier design institute — most coveted"},
      {n:"IIT Bombay IDC",c:"Design",r:2,loc:"Mumbai, MH",exam:"UCEED/CEED",note:"Industrial Design Centre — world-class"},
      {n:"NIFT Delhi",c:"Design",r:1,loc:"New Delhi",exam:"NIFT entrance",note:"India's top fashion institute — strong industry"},
      {n:"NIFT Mumbai",c:"Design",r:2,loc:"Mumbai, MH",exam:"NIFT entrance",note:"Fashion capital campus"},
      {n:"Pearl Academy Delhi",c:"Design",r:3,loc:"Delhi/Mumbai/Jaipur",exam:"PAT",note:"Good industry placement, international tie-ups"},
      {n:"IISc Bangalore",c:"Sciences",r:1,loc:"Bengaluru, KA",exam:"JEE/KVPY/GATE",note:"India's best research university — PhD pipeline"},
      {n:"TIFR Mumbai",c:"Sciences",r:2,loc:"Mumbai, MH",exam:"TIFR GS",note:"World-class fundamental research — stipend-funded"},
      {n:"St. Xavier's Mumbai",c:"Sciences",r:3,loc:"Mumbai, MH",exam:"Merit + entrance",note:"Premier autonomous science college"},
      {n:"Miranda House Delhi",c:"Sciences",r:4,loc:"New Delhi",exam:"CUET",note:"Top DU college for sciences & arts (NIRF rank #1 arts)"},
      {n:"NCHM Noida",c:"Hospitality",r:1,loc:"Noida, UP",exam:"NCHM JEE",note:"India's premier hotel management institute (Govt)"},
      {n:"IHM Mumbai",c:"Hospitality",r:2,loc:"Mumbai, MH",exam:"NCHM JEE",note:"Best IHM in metro cities"},
      {n:"FTII Pune",c:"Media",r:1,loc:"Pune, MH",exam:"FTII entrance",note:"India's most prestigious film school — alumni: Naseeruddin Shah, Mira Nair"},
      {n:"IIMC New Delhi",c:"Media",r:1,loc:"New Delhi",exam:"IIMC entrance",note:"India's top journalism school"},
      {n:"IIST Thiruvananthapuram",c:"Space & Aerospace",r:1,loc:"Thiruvananthapuram, KL",exam:"JEE Advanced",note:"Only dedicated space university — direct ISRO pipeline"},
      {n:"SPA Delhi",c:"Architecture",r:1,loc:"New Delhi",exam:"NATA + JEE Paper 2",note:"Top architecture school in India"},
      {n:"CEPT University",c:"Architecture",r:2,loc:"Ahmedabad, GJ",exam:"NATA",note:"Strong urban planning & sustainability design"},
    ];
    const cats=["All",...new Set(COLLEGES.map(c=>c.c))].sort();
    const filtered=catF==="All"?COLLEGES:COLLEGES.filter(c=>c.c===catF);
    return(
      <div style={{padding:"24px 20px",maxWidth:"1000px",margin:"0 auto"}}>
        <PageHeader title="🏛 Top Colleges & Universities" subtitle="Ranked institutions across engineering, medical, law, design, management and more." page="colleges" color={C.sky}/>
        <div style={{display:"flex",gap:"8px",flexWrap:"wrap",marginBottom:"20px"}}>
          {cats.map(c=><button key={c} onClick={()=>setCatF(c)}
            style={{padding:"6px 14px",borderRadius:"20px",border:`1px solid ${C.cardBorder}`,
              background:catF===c?C.sky:"transparent",color:catF===c?"#fff":C.textSecondary,
              cursor:"pointer",fontSize:"13px",fontWeight:catF===c?700:400}}>{c}</button>)}
        </div>
        <div style={{display:"grid",gap:"10px"}}>
          {filtered.map((col,i)=>(
            <div key={i} style={{background:C.card,border:`1px solid ${C.cardBorder}`,borderRadius:"12px",
              padding:"14px 18px",display:"flex",gap:"14px",alignItems:"flex-start"}}>
              <div style={{width:"34px",height:"34px",borderRadius:"50%",background:`${C.sky}20`,border:`2px solid ${C.sky}`,
                display:"flex",alignItems:"center",justifyContent:"center",
                color:C.sky,fontWeight:700,fontSize:"13px",flexShrink:0}}>{col.r}</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:700,fontSize:"15px",color:C.textPrimary}}>{col.n}</div>
                <div style={{color:C.textSecondary,fontSize:"12px",margin:"3px 0"}}>
                  📍 {col.loc} &nbsp;·&nbsp; 📝 Exam: <span style={{color:C.gold}}>{col.exam}</span>
                </div>
                <div style={{color:C.mint,fontSize:"12px",marginTop:"4px"}}>✨ {col.note}</div>
              </div>
              <span style={{background:`${C.sky}15`,color:C.sky,padding:"3px 10px",
                borderRadius:"10px",fontSize:"11px",fontWeight:600,flexShrink:0,whiteSpace:"nowrap"}}>{col.c}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ════════════════════════════════════════════════════════════════════════════
  // JOB SIMULATION
  // ════════════════════════════════════════════════════════════════════════════
  const renderSimulation=()=>{
    const sel=simSel;
    const setSel=setSimSel;
    const SIMS={
      "Software Developer":{e:"💻",stress:65,sat:82,wfh:88,
        day:["9:00 AM — Standup: share yesterday's progress, today's tasks, blockers","10:00 AM — Code review: review a teammate's pull request and leave feedback","11:00 AM — Bug fix: trace a production issue through logs and fix it","1:00 PM — Lunch break — maybe a YouTube video or quick walk","2:00 PM — Feature development: design and implement a new component","4:00 PM — Team sync on sprint progress and timeline","5:30 PM — Push code, write tests, update Jira ticket","Optional evenings: side project, tech blog, Leetcode practice"],
        tasks:["Write clean, well-documented code","Debug production issues","Collaborate via Git/GitHub/Jira","Attend agile ceremonies (standup, sprint review)","Mentor juniors, review pull requests"],
        promo:["Junior Dev (0-2 yrs) — ₹4–8 LPA","Developer (2-4 yrs) — ₹8–15 LPA","Senior Dev (4-7 yrs) — ₹15–30 LPA","Tech Lead (7-10 yrs) — ₹25–50 LPA","Engineering Manager (10+ yrs) — ₹40–80 LPA"],
        reality:"Most days involve reading others' code more than writing your own. Debugging is 50% of the job. Strong communication matters as much as coding skills.",
      },
      "Doctor (MBBS)":{e:"🩺",stress:88,sat:86,wfh:5,
        day:["7:30 AM — Ward rounds: check admitted patients, review overnight notes","9:00 AM — OPD begins: 20–30 patients back to back","1:00 PM — Emergency case — drop everything and respond","2:00 PM — Lunch (often interrupted, eat quickly at desk)","3:00 PM — Procedures, minor surgeries or specialist consultations","5:00 PM — Update patient files, prescriptions, referral letters","7:00 PM — Night duty handover or stay for 24-hr shift","On-call nights: sleep interrupted by emergencies at any hour"],
        tasks:["Diagnose and treat patients","Order and interpret lab/imaging investigations","Counsel patients and families sensitively","Coordinate with specialists for complex cases","Maintain accurate, legal medical records"],
        promo:["Intern/Resident (0-3 yrs) — ₹50k–80k/month stipend","Senior Resident (3-5 yrs) — ₹80k–1.2L/month","Consultant (5-10 yrs) — ₹12–30 LPA","Senior Consultant (10+ yrs) — ₹30–80 LPA","HOD/Professor (15+ yrs) — ₹40–1 Cr LPA"],
        reality:"Medicine is deeply rewarding but demanding. Long hours, emotional weight of life-or-death calls, and never-ending upskilling. The patient bond makes it all worthwhile.",
      },
      "Data Scientist":{e:"📊",stress:60,sat:83,wfh:85,
        day:["9:30 AM — Check model performance dashboards for any alerts","10:00 AM — EDA on new dataset in Jupyter — clean and explore","12:00 PM — Meeting with product team to understand the business problem","1:00 PM — Lunch — often informal discussion about a cool ML paper","2:00 PM — Feature engineering and model iteration","4:00 PM — Present findings to stakeholders — numbers into insights","5:30 PM — Write documentation, push code, update experiment tracking","Evenings: Kaggle competitions or reading research papers (optional)"],
        tasks:["Clean and explore large, messy datasets","Build, train and tune ML models","Visualise and communicate insights clearly","Partner with product and engineering teams","Write production-ready, maintainable ML code"],
        promo:["Junior Data Scientist (0-2 yrs) — ₹6–12 LPA","Data Scientist (2-4 yrs) — ₹12–22 LPA","Senior DS (4-7 yrs) — ₹22–40 LPA","Lead DS / ML Manager (7-10 yrs) — ₹35–60 LPA","Head of AI / CDO (10+ yrs) — ₹60 LPA–1.5 Cr"],
        reality:"80% of the work is data cleaning — unglamorous but essential. The 20% modelling is exciting. Business communication is as important as Python skills.",
      },
      "IAS Officer":{e:"🏛",stress:80,sat:89,wfh:10,
        day:["8:00 AM — Review district files and pending cases","10:00 AM — Public grievance hearing — citizens bring problems directly to you","12:00 PM — Meeting with department heads on an infrastructure project","1:30 PM — Field visit: inspect construction quality of a govt road","3:30 PM — Emergency response: flooding reported in a block","5:00 PM — Policy video conference with state officials","7:00 PM — Sign files, write inspection report","Evenings often on-call for district emergencies"],
        tasks:["Administer government schemes and policies","Handle law, order and disaster response","Supervise public infrastructure projects","Bridge the gap between citizens and government","Write policy notes and recommendations"],
        promo:["Probationer/SDM (0-2 yrs) — ₹56,100 base + DA","DM/Collector (3-8 yrs) — ₹67,700 base + HRA/TA","Commissioner/DIG (8-15 yrs) — ₹78,800–₹1.18L","Secretary/Addl. Secretary (15-25 yrs) — ₹1.44L","Chief Secretary/Addl. Secretary GoI (25-35 yrs) — ₹2.25L+"],
        reality:"Extraordinary power and responsibility — you can directly change millions of lives. But postings can be remote, transfers frequent. Political pressure is real. UPSC itself takes 3-5 years of preparation.",
      },
      "Graphic Designer":{e:"🎨",stress:52,sat:78,wfh:80,
        day:["9:30 AM — Check emails: client feedback, new creative brief from marketing","10:00 AM — Revise logo concepts based on last round of feedback","12:00 PM — Brainstorm visual direction for a new campaign with team","1:00 PM — Lunch — scroll Behance/Dribbble for inspiration","2:00 PM — Design social media graphics for next week's content calendar","4:00 PM — Client presentation on Zoom: share screen, explain choices","5:30 PM — Export final files, hand over to developer","6:00 PM — Work on personal portfolio project or illustration"],
        tasks:["Create brand identities and logos","Design digital and print materials","Work with copywriters on campaigns","Present creative concepts to clients","Manage file versions and deliver print-ready assets"],
        promo:["Junior Designer (0-2 yrs) — ₹2.5–5 LPA","Designer (2-4 yrs) — ₹5–10 LPA","Senior Designer (4-7 yrs) — ₹10–18 LPA","Art Director (7-12 yrs) — ₹15–28 LPA","Creative Director (12+ yrs) — ₹25–60 LPA"],
        reality:"Creative freedom balanced with client constraints. You'll hear 'make the logo bigger' more than you'd like. Revisions are part of the job. A strong portfolio beats a degree every time.",
      },
      "Chartered Accountant":{e:"📋",stress:75,sat:80,wfh:60,
        day:["9:00 AM — Review client financial statements, flag discrepancies","10:00 AM — Tax filing: ITR/GST returns for multiple clients","12:00 PM — Client call: explain audit findings and suggest tax planning","1:00 PM — Desk lunch during busy season (Nov–March is peak)","2:00 PM — Prepare audit working papers and trail documentation","4:00 PM — Team discussion on complex accounting treatment (IndAS/IFRS)","5:30 PM — Sign off on client accounts, respond to IT dept notices","7:00 PM — Study for DISA/DIRM (career advancement certifications)"],
        tasks:["Audit financial statements and internal controls","File income tax, GST and TDS returns","Advise clients on tax planning and investments","Manage regulatory compliance and legal filings","Interpret complex accounting standards (IndAS/IFRS)"],
        promo:["CA Article (0-3 yrs during training) — ₹8–15k stipend","Newly Qualified CA — ₹6–12 LPA","Senior CA (3-6 yrs) — ₹12–22 LPA","Manager/Senior Manager (6-12 yrs) — ₹20–40 LPA","Partner (12+ yrs) — ₹40 LPA–1.5 Cr"],
        reality:"CA is one of India's hardest qualifications (~5% pass rate at Final). Nov–March is 12–16 hr workdays. Post-qualification, growth is fast. One of the most respected and well-compensated professions.",
      },
      "Pilot":{e:"✈️",stress:68,sat:88,wfh:0,
        day:["5:00 AM — Pre-flight briefing, weather analysis, flight plan review","6:30 AM — Walk-around aircraft inspection, coordinate with ground crew","7:00 AM — Boarding complete, cockpit pre-flight checklist","8:00 AM — Takeoff (Mumbai–Delhi: 2 hr flight)","10:30 AM — Land, debrief, log flight hours","12:00 PM — Rest at layover hotel or transit to next flight","3:00 PM — Return flight prep and crew briefing","7:00 PM — Land, complete duty log","Pattern: 4-5 days flying, 3-4 days off rotation"],
        tasks:["Complete pre-flight safety checks","Fly safely within DGCA/ICAO regulations","Monitor all flight instruments continuously","Coordinate with ATC throughout flight","Handle emergencies with composure"],
        promo:["First Officer (0-5 yrs) — ₹1.5–4L/month","Senior First Officer (5-8 yrs) — ₹3–6L/month","Captain (8-12 yrs) — ₹5–12L/month","Senior Captain (12-20 yrs) — ₹10–18L/month","Chief Pilot/Fleet Captain (20+ yrs) — ₹15–25L/month"],
        reality:"Flying is thrilling but the lifestyle means irregular hours, time zones and time away from family. CPL costs ₹40–60L to complete. Captain upgrade wait is 8–12 years. The view from the cockpit? Worth every rupee.",
      },
    };
    const simKeys=Object.keys(SIMS);
    const sim=SIMS[sel];
    const Bar=({label,val,col})=>(
      <div style={{marginBottom:"12px"}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}>
          <span style={{color:C.textSecondary,fontSize:"13px"}}>{label}</span>
          <span style={{color:C.textPrimary,fontSize:"13px",fontWeight:700}}>{val}%</span>
        </div>
        <div style={{background:C.cardBorder,borderRadius:"6px",height:"10px"}}>
          <div style={{width:`${val}%`,background:col,borderRadius:"6px",height:"10px",
            transition:"width 0.6s ease"}}/>
        </div>
      </div>
    );
    return(
      <div style={{padding:"24px 20px",maxWidth:"900px",margin:"0 auto"}}>
        <PageHeader title="💼 Job Simulation" subtitle="Step into a career for a day — real tasks, typical schedule and honest salary progression." page="simulation" color={C.teal}/>
        <div style={{display:"flex",gap:"8px",flexWrap:"wrap",marginBottom:"24px"}}>
          {simKeys.map(k=>(
            <button key={k} onClick={()=>setSel(k)}
              style={{padding:"8px 16px",borderRadius:"20px",border:`1px solid ${C.cardBorder}`,
                background:sel===k?C.teal:"transparent",color:sel===k?"#fff":C.textSecondary,
                cursor:"pointer",fontSize:"13px",fontWeight:sel===k?700:400}}>
              {SIMS[k].e} {k}
            </button>
          ))}
        </div>
        {sim?(
          <div style={{display:"grid",gap:"16px"}}>
            <div style={{background:C.card,border:`1px solid ${C.cardBorder}`,borderRadius:"14px",padding:"20px"}}>
              <div style={{fontWeight:700,fontSize:"15px",color:C.teal,marginBottom:"14px"}}>💡 Reality Check</div>
              <p style={{color:C.textPrimary,lineHeight:1.75,margin:"0 0 18px",fontSize:"14px"}}>{sim.reality}</p>
              <Bar label="Work Stress" val={sim.stress} col={sim.stress>80?C.accent:sim.stress>60?C.gold:C.mint}/>
              <Bar label="Job Satisfaction" val={sim.sat} col={C.mint}/>
              <Bar label="Work from Home %" val={sim.wfh} col={C.sky}/>
            </div>
            <div style={{background:C.card,border:`1px solid ${C.cardBorder}`,borderRadius:"14px",padding:"20px"}}>
              <div style={{fontWeight:700,fontSize:"15px",color:C.gold,marginBottom:"14px"}}>🕐 A Typical Work Day</div>
              {sim.day.map((item,i)=>(
                <div key={i} style={{display:"flex",gap:"12px",marginBottom:"10px",alignItems:"flex-start"}}>
                  <div style={{width:"8px",height:"8px",borderRadius:"50%",background:C.gold,
                    flexShrink:0,marginTop:"6px"}}/>
                  <span style={{color:C.textSecondary,fontSize:"13px",lineHeight:1.65}}>{item}</span>
                </div>
              ))}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"16px"}}>
              <div style={{background:C.card,border:`1px solid ${C.cardBorder}`,borderRadius:"14px",padding:"20px"}}>
                <div style={{fontWeight:700,fontSize:"15px",color:C.lavender,marginBottom:"12px"}}>✅ Key Tasks</div>
                {sim.tasks.map((t,i)=>(
                  <div key={i} style={{color:C.textSecondary,fontSize:"13px",marginBottom:"8px",
                    display:"flex",gap:"8px",alignItems:"flex-start"}}>
                    <span style={{color:C.lavender,flexShrink:0}}>→</span>{t}
                  </div>
                ))}
              </div>
              <div style={{background:C.card,border:`1px solid ${C.cardBorder}`,borderRadius:"14px",padding:"20px"}}>
                <div style={{fontWeight:700,fontSize:"15px",color:C.mint,marginBottom:"12px"}}>📈 Promotion Path</div>
                {sim.promo.map((p,i)=>(
                  <div key={i} style={{color:C.textSecondary,fontSize:"12px",marginBottom:"10px",
                    borderLeft:`3px solid ${C.mint}`,paddingLeft:"10px",lineHeight:1.55}}>{p}</div>
                ))}
              </div>
            </div>
          </div>
        ):(
          <div style={{textAlign:"center",padding:"64px 20px",color:C.textMuted}}>
            <div style={{fontSize:"52px",marginBottom:"16px"}}>💼</div>
            <p style={{margin:0,fontSize:"15px"}}>Pick a career above to simulate a day in that role</p>
          </div>
        )}
      </div>
    );
  };

  // ════════════════════════════════════════════════════════════════════════════
  // 5-YEAR JOB MARKET FORECAST
  // ════════════════════════════════════════════════════════════════════════════
  const renderJobMarket5=()=>{
    const FORECAST=[
      {cat:"IT & Computer",trend:35,emerging:["AI/ML Engineer","Prompt Engineer","Cloud Security Specialist","MLOps Engineer","Quantum Computing Researcher"],declining:["Manual Data Entry Operator","Basic HTML Web Dev (no framework)","Legacy COBOL Programmer"],auto:45,outlook:"🚀 Explosive Growth",col:C.sky,note:"AI is transforming every industry. Those who use AI tools will outcompete those who don't. Upskill in LLMs, cloud and data engineering now."},
      {cat:"Healthcare",trend:28,emerging:["Telemedicine Physician","AI Radiology Specialist","Genetic Counsellor","Mental Health Therapist","Health Data Analyst"],declining:["Manual Dispensing Pharmacist (basic)","Traditional Lab Technician (routine tests)"],auto:20,outlook:"📈 Strong Growth",col:C.mint,note:"India's healthcare infrastructure is expanding massively post-COVID. Mental health awareness is creating entirely new roles. Very safe, recession-proof career."},
      {cat:"Engineering",trend:18,emerging:["EV Engineer","Renewable Energy Engineer","Drone Engineer","Smart Infrastructure Specialist","Hydrogen Energy Engineer"],declining:["Petroleum Engineer (long-term decline)","Coal Mining Engineer","Traditional Mechanical (no automation skills)"],auto:35,outlook:"📈 Steady Growth",col:C.teal,note:"Green energy and EVs are reshaping engineering. Oil & gas roles will shrink. Engineers with automation, EV and sustainability skills are in premium demand."},
      {cat:"Business & Finance",trend:22,emerging:["FinTech Product Manager","ESG Analyst","Algorithmic Trader","Revenue Operations Manager","Crypto/Web3 Analyst"],declining:["Bank Teller (routine)","Manual Bookkeeper","Basic Data Entry Accountant"],auto:40,outlook:"📈 Good Growth",col:C.gold,note:"FinTech and AI are disrupting traditional finance. Roles needing human judgement, relationships and strategy will grow. Basic transaction roles will shrink dramatically."},
      {cat:"Media & Creative",trend:15,emerging:["AI Content Strategist","Podcast Producer","AR/VR Content Creator","Brand Community Manager","Short-form Video Producer"],declining:["Print-only Journalist","Traditional TV Anchor (generalist)","Classified Ad Copywriter"],auto:30,outlook:"🔄 Shifting Landscape",col:C.lavender,note:"AI creates content but humans direct the narrative. Pivot to short-form video, interactive media and community building. Creativity is still irreplaceable."},
      {cat:"Education",trend:20,emerging:["EdTech Course Creator","AI Tutor Designer","Learning Experience Designer","SEL Specialist","Corporate L&D Manager"],declining:["Rote-teaching-only School Teacher","Manual Examination Coordinator"],auto:25,outlook:"📈 Steady Growth",col:C.orange,note:"EdTech is the biggest disruption since textbooks. Teachers who blend technology with human mentorship will be more valuable, not less."},
      {cat:"Law & Government",trend:12,emerging:["Cybercrime Lawyer","IP & Technology Lawyer","Environmental Law Specialist","Policy Analyst","Privacy/GDPR Compliance Lawyer"],declining:["Basic Document Review Lawyer","Traditional Process Server"],auto:20,outlook:"🔄 Moderate Change",col:C.accent,note:"LegalTech automates basic contract review but complex strategy, court advocacy and relationship law are safe. Specialise in tech law, IP or cybercrime now."},
      {cat:"Space Science",trend:42,emerging:["Commercial Satellite Engineer","Space Tourism Operator","Planetary Defence Researcher","SpaceTech Startup Founder","Orbital Debris Analyst"],declining:["Traditional Ground-only Support Roles (non-technical)"],auto:22,outlook:"🚀 Explosive Growth",col:"#818cf8",note:"India's space sector is opening to private players. Agnikul, Skyroot and dozens of startups are hiring. The biggest engineering frontier of the next decade."},
      {cat:"Biotech",trend:38,emerging:["CRISPR Gene Editor","mRNA Vaccine Scientist","Computational Biologist","Synthetic Biologist","Precision Medicine Specialist"],declining:["Manual Repetitive Lab Technician"],auto:30,outlook:"🚀 Very High Growth",col:C.teal,note:"Post-COVID, biotech investment tripled in India. Gene editing, personalised medicine and agricultural biotech are the next decade's hottest science sectors."},
      {cat:"Design",trend:25,emerging:["UX Researcher","Motion Designer","3D Environment Artist (Gaming/Metaverse)","Spatial Designer (AR/VR)","Sustainable Product Designer"],declining:["Traditional Print Graphic Designer (no digital skills)"],auto:35,outlook:"📈 Good Growth",col:"#a855f7",note:"As apps and products multiply, UX designers are in chronic shortage. Motion design for social media and 3D for gaming/AR are booming right now."},
      {cat:"Sports / Fitness",trend:30,emerging:["Sports Scientist","Esports Coach","Corporate Wellness Manager","Sports Data Analyst","Mental Performance Coach"],declining:["Traditional Basic Gym Instructor (no certifications)"],auto:15,outlook:"📈 Good Growth",col:C.accent,note:"Esports is a billion-dollar industry. Corporate wellness is now mandatory at large companies. Sports analytics is transforming professional coaching globally."},
      {cat:"Fashion",trend:10,emerging:["Sustainable Fashion Designer","3D Fashion Designer (CLO 3D)","Rental Fashion Curator","Fashion Tech Specialist","Circular Economy Consultant"],declining:["Fast Fashion Designer (no sustainability focus)","Traditional Print Textile Artist (no CAD)"],auto:40,outlook:"🔄 Shifting",col:C.pink,note:"Consumers demand sustainable fashion. 3D sampling and virtual try-on are transforming production. Brands ignoring sustainability will lose market share fast."},
    ];
    return(
      <div style={{padding:"24px 20px",maxWidth:"1000px",margin:"0 auto"}}>
        <PageHeader title="📉 5-Year Job Market Forecast (2025–2030)" subtitle="Projected demand trends, emerging roles and automation risk across all career categories." page="jobmarket5" color={C.accent}/>
        <div style={{background:C.card,border:`1px solid ${C.cardBorder}`,borderRadius:"12px",padding:"14px 18px",marginBottom:"20px"}}>
          <p style={{margin:0,color:C.textSecondary,lineHeight:1.65,fontSize:"13px"}}>
            📌 Based on WEF Future of Jobs Report 2023, NASSCOM talent forecasts, NITI Aayog AI strategy and current Indian hiring data. 
            Trend = projected % change in total job openings by 2030. Automation risk = estimated % of current tasks automatable by AI/robotics.
          </p>
        </div>
        <div style={{display:"grid",gap:"16px"}}>
          {FORECAST.map((f,i)=>(
            <div key={i} style={{background:C.card,border:`1px solid ${C.cardBorder}`,borderRadius:"14px",padding:"20px"}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"10px",flexWrap:"wrap",gap:"8px"}}>
                <div style={{fontWeight:700,fontSize:"16px",color:C.textPrimary}}>{f.cat}</div>
                <div style={{display:"flex",gap:"8px",alignItems:"center",flexWrap:"wrap"}}>
                  <span style={{background:`${f.col}18`,color:f.col,padding:"4px 12px",borderRadius:"12px",fontSize:"12px",fontWeight:700}}>{f.outlook}</span>
                  <span style={{background:`${C.mint}18`,color:C.mint,padding:"4px 10px",borderRadius:"12px",fontSize:"13px",fontWeight:700}}>+{f.trend}% jobs</span>
                </div>
              </div>
              <p style={{color:C.textSecondary,fontSize:"13px",lineHeight:1.65,margin:"0 0 14px"}}>{f.note}</p>
              <div style={{marginBottom:"8px"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:"3px"}}>
                  <span style={{color:C.textMuted,fontSize:"12px"}}>📈 Job Growth Trend</span>
                  <span style={{color:C.mint,fontSize:"12px",fontWeight:700}}>+{f.trend}%</span>
                </div>
                <div style={{background:C.cardBorder,borderRadius:"4px",height:"8px"}}>
                  <div style={{width:`${Math.min(100,f.trend*2)}%`,background:f.col,borderRadius:"4px",height:"8px"}}/>
                </div>
              </div>
              <div style={{marginBottom:"14px"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:"3px"}}>
                  <span style={{color:C.textMuted,fontSize:"12px"}}>⚠️ Automation Risk</span>
                  <span style={{color:f.auto>40?C.accent:f.auto>25?C.gold:C.mint,fontSize:"12px",fontWeight:700}}>{f.auto}%</span>
                </div>
                <div style={{background:C.cardBorder,borderRadius:"4px",height:"8px"}}>
                  <div style={{width:`${f.auto}%`,background:f.auto>40?C.accent:f.auto>25?C.gold:C.mint,borderRadius:"4px",height:"8px"}}/>
                </div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px"}}>
                <div>
                  <div style={{color:C.mint,fontSize:"12px",fontWeight:700,marginBottom:"6px"}}>🚀 Emerging Roles</div>
                  {f.emerging.map((r,j)=><div key={j} style={{color:C.textSecondary,fontSize:"12px",marginBottom:"4px",display:"flex",gap:"6px"}}><span style={{color:C.mint,flexShrink:0}}>+</span>{r}</div>)}
                </div>
                <div>
                  <div style={{color:C.accent,fontSize:"12px",fontWeight:700,marginBottom:"6px"}}>📉 Declining Roles</div>
                  {f.declining.map((r,j)=><div key={j} style={{color:C.textSecondary,fontSize:"12px",marginBottom:"4px",display:"flex",gap:"6px"}}><span style={{color:C.accent,flexShrink:0}}>−</span>{r}</div>)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

const currentAssessmentSnapshot = {
    career_scores: scores, course_scores: courseScores,
    advanced_career_traits: advCareerTraits, advanced_course_traits: advCourseTraits,
    career_results: careerResults.slice(0, 20).map(item => ({ career: item.Career_name, match: item.match })),
    course_results: courseResults.slice(0, 20).map(item => ({ course: item.degree_name, match: item.match })),
    academic_grades: grades, hobbies, subjects,
  };

  const renderSession=()=>{
    if (account?.profile?.role === "company") return <CompanyWorkspace account={account} />;
    if (account?.profile?.role === "admin") return <AdminWorkspace />;
    switch(session){
      case "careerhub": return <StudentCareerHub account={account} assessmentSnapshot={currentAssessmentSnapshot} onNavigate={navTo} />;
      case "home":       return renderHome();
      case "assessment": return renderAssessmentFlow(false);
      case "coursetest": return renderAssessmentFlow(true);
      case "results":    return renderResults();
      case "eligibility": return <EligibilityWorkspace assessmentSnapshot={currentAssessmentSnapshot} />;
      case "advanced":   return <AdvancedAnalysis
          basicCareerScores={scores}
          basicCourseScores={courseScores}
          basicCareerResults={careerResults}
          basicCourseResults={courseResults}
          CAREER_DATA={CAREER_DATA}
          ABROAD_DATA={ABROAD_DATA}
          CAT_META={CAT_META}
          onCareerComplete={(results,traits)=>{setAdvCareerResults(results);setAdvCareerTraits(traits);setAdvResultsTab("career");setSession("advresults");}}
          onCourseComplete={(results,traits)=>{setAdvCourseResults(results);setAdvCourseTraits(traits);setAdvResultsTab("course");setSession("advresults");}}
          onNavigate={navTo}
          isDark={isDark}
          fontSize={fontSize}
        />;
      case "advresults": return renderAdvResults();
      case "dashboard":  return renderDashboard();
      case "explore":    return renderExplore();
      case "pathway":    return renderPathway();
      case "govtjobs":   return renderGovtJobs();
      case "abroad":     return renderAbroad();
      case "jobs":       return renderJobs();
      case "opportunities": return <JobBoard />;
      case "resume":     return renderResume();
      case "planner":    return renderPlanner();
      case "compare":    return renderCompare();
      case "colleges":   return renderColleges();
      case "simulation": return renderSimulation();
      case "jobmarket5": return renderJobMarket5();
      case "internship": return comingSoon("💼","Courses & Internship","Curated courses and internship finder for your career","#94a3b8",["🔍 Listings matching your assessment","📍 Filter by location & stipend","🏢 Top companies","📝 One-click resume + JD match"]);
      case "platform":   return <PlatformStatus C={C} isDark={isDark} />;
      default:           return renderHome();
    }
  };

  return(<div style={{minHeight:"100vh",width:"100%",maxWidth:"100vw",overflowX:"hidden",background:C.bg,color:C.textPrimary,fontFamily:"Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",display:"flex",flexDirection:"column",fontSize:`${fontSize}px`,zoom:"100%",WebkitTextSizeAdjust:"100%"}}>
    <style>{`
      *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;margin:0;padding:0}
      html,body,#root{width:100%;max-width:100vw;overflow-x:hidden;font-family:'Plus Jakarta Sans','DM Sans',system-ui,sans-serif}
      ::-webkit-scrollbar{width:5px;height:5px}
      ::-webkit-scrollbar-track{background:transparent}
      ::-webkit-scrollbar-thumb{background:${isDark?'#3a3a5c':'#c4c4d8'};border-radius:10px}
      input,textarea,button,select{font-family:inherit}
      input[type=range]{width:100%;accent-color:${C.accent}}
      input[type=date],input[type=time],input[type=datetime-local]{color-scheme:${isDark?'dark':'light'};color:${C.textPrimary};background:${C.inputBg||C.bg};border:1.5px solid ${C.cardBorder};border-radius:10px;padding:8px 12px}
      button{transition:all 0.18s ease;letter-spacing:0.01em}
      button:hover{opacity:0.88;transform:translateY(-1px)}
      button:active{transform:translateY(0)}
      img{max-width:100%}
      ::selection{background:${C.accent}44}
    `}</style>
    <div style={{position:"sticky",top:0,zIndex:100,background:C.navBg,borderBottom:`1.5px solid ${C.cardBorder}`,width:"100%",maxWidth:"100vw",backdropFilter:"blur(12px)",WebkitBackdropFilter:"blur(12px)"}}>
      {/* Top bar */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 20px"}}>
        <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
          <button onClick={()=>setSession("home")}
            style={{background:C.accent,color:"#fff",border:"none",
              borderRadius:"10px",padding:"7px 16px",cursor:"pointer",fontWeight:700,fontSize:"13px",
              letterSpacing:"0.01em",transition:"all 0.15s ease"}}>
            ← Home
          </button>
          <span style={{color:C.textPrimary,fontWeight:800,fontSize:"15px",letterSpacing:"-0.02em"}}>
            Career<span style={{color:C.accent}}>Compass</span>
          </span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:"6px"}}>
          <AuthPanel />
          <div style={{display:"flex",alignItems:"center",gap:"4px",background:C.card,border:`1.5px solid ${C.cardBorder}`,borderRadius:"10px",padding:"4px 8px"}}>
            <span style={{color:C.textMuted,fontSize:"10px",fontWeight:600}}>A</span>
            <button onClick={()=>setFontSize(f=>Math.max(12,f-1))}
              style={{background:"transparent",border:"none",color:C.textSecondary,width:"22px",height:"22px",
                cursor:"pointer",fontSize:"16px",lineHeight:1,padding:0,borderRadius:"6px"}}>−</button>
            <button onClick={()=>setFontSize(f=>Math.min(20,f+1))}
              style={{background:"transparent",border:"none",color:C.textSecondary,width:"22px",height:"22px",
                cursor:"pointer",fontSize:"16px",lineHeight:1,padding:0,borderRadius:"6px"}}>+</button>
            <span style={{color:C.textMuted,fontSize:"13px",fontWeight:600}}>A</span>
          </div>
          <button onClick={()=>setIsDark(d=>!d)}
            style={{background:isDark?"rgba(245,245,247,0.12)":"rgba(17,17,30,0.08)",
              color:C.textPrimary,border:`1.5px solid ${C.cardBorder}`,borderRadius:"10px",
              padding:"6px 14px",cursor:"pointer",fontSize:"12px",fontWeight:600,
              display:"flex",alignItems:"center",gap:"5px",whiteSpace:"nowrap"}}>
            {isDark?"☀️ Light mode":"🌙 Dark mode"}
          </button>
        </div>
      </div>
      {/* Nav scroll */}
      <nav style={{background:"transparent",padding:"0 14px 10px",display:"flex",alignItems:"center",gap:"2px",overflowX:"auto",overflowY:"hidden",scrollbarWidth:"none",WebkitOverflowScrolling:"touch",width:"100%",maxWidth:"100vw"}}>
        {SESSIONS.filter(s => isWorkspaceRole ? s.id === "home" : account?.profile?.role === "student" ? true : s.id !== "careerhub").map(s=>(
          <button key={s.id} onClick={()=>{
            if(s.id==="assessment"){setSession("assessment");setStep(-1);}
            else if(s.id==="coursetest"){setSession("coursetest");setCourseStep(-1);}
            else setSession(s.id);
          }} style={{background:session===s.id?C.accent:"transparent",
            color:session===s.id?"#fff":C.textSecondary,
            border:session===s.id?`1.5px solid ${C.accent}`:"1.5px solid transparent",
            borderRadius:"10px",padding:"6px 14px",fontSize:"12.5px",fontWeight:session===s.id?700:500,
            cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap",
            boxShadow:session===s.id?`0 2px 10px ${C.accent}33`:"none",
            letterSpacing:"0.01em"}}>{s.label}
          </button>
        ))}
      </nav>
    </div>
    <main style={{flex:1,padding:"28px 22px",paddingBottom:isWorkspaceRole?28:78,maxWidth:"980px",margin:"0 auto",width:"100%",minWidth:0,overflowX:"hidden",boxSizing:"border-box"}}>
      {renderSession()}
    </main>
    {!isWorkspaceRole && <>
      <button type="button" className="cc-mentor-launcher" aria-haspopup="dialog"
        aria-controls="cc-mentor-dialog" onClick={openMentor}
        style={{background:C.accent,color:isDark?C.bg:"#fff"}}>
        <span aria-hidden="true">🤖</span> AI Mentor
      </button>
      <dialog key={mentorAccountKey} id="cc-mentor-dialog" ref={mentorDialogRef}
        className="cc-mentor-dialog" aria-label="AI Mentor"
        style={{background:C.bg,color:C.textPrimary,borderColor:C.cardBorder,
          "--cc-text":C.textPrimary,"--cc-muted":C.textSecondary,"--cc-card":C.card,
          "--cc-soft":C.inputBg,"--cc-border":C.cardBorder}}>
        <div className="cc-mentor-dialog-header">
          <button type="button" className="cc-mentor-close" aria-label="Close AI Mentor"
            onClick={()=>mentorDialogRef.current?.close()}>×</button>
        </div>
        <div className="cc-mentor-dialog-content">
          {mentorOpenedFor === mentorAccountKey && <AICareerMentor />}
        </div>
      </dialog>
    </>}
  </div>);
}

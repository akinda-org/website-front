export const shariahReport = {
  businessScreening: "Biznes skrinigi",
  financialScreening: "Moliyaviy skrinig",
  pass: "Muvaffaq",
  fail: "Muvaffaq emas",
  businessActivity: "Kompaniya faoliyati",
  interestSecurities: "Foizli qimmatli qog‘ozlar va aktivlar",
  interestDebt: "Foizli qarz",
  compliantLabel: "Shariatga muvofiq",
  compliantRange: "30% dan kam",
  nonCompliantLabel: "Shariatga muvofiq emas",
  nonCompliantRange: "30% dan ko‘p",
  currencyUsd: "Valyuta: USD",
  displayPercent: "Foiz",
  displayCurrency: "Valyuta",
  calculation: "Hisob-kitob",
  detailedReport: "Batafsil hisobot",
  halal: "Halol",
  doubtful: "Shubhali",
  notHalal: "Halol emas",
  halalIncome: "Halol daromad",
  doubtfulRevenue: "Shubhali daromad",
  notHalalIncome: "Halol bo‘lmagan daromad",
  otherIncome: "Boshqa daromadlar",
  grossSales: "Yalpi savdo",
  halalRevenue: "Halol daromad",
  businessActivityDesc:
    "Halol bo‘lmagan va shubhali manbalarning umumiy qiymati **umumiy daromadning (yalpi savdo + boshqa daromadlar) 5% dan oshmasligi kerak**.",
  interestSecuritiesDesc:
    "Foizli qimmatli qog‘ozlar va aktivlarning umumiy summasi **kompaniya bozor kapitalizatsiyasining 30% dan oshmasligi kerak**.",
  interestDebtDesc:
    "Qisqa yoki uzoq muddatli foizli qarz **kompaniya bozor kapitalizatsiyasining 30% dan oshmasligi kerak**.",
  shortTerm: "Qisqa muddatli",
  longTerm: "Uzoq muddatli",
  totalLabel: "Jami",
  formulaTitle: "Halol bo‘lmagan faoliyat foizi =",
  halalSalesIncome: "Halol savdo va daromad",
  doubtfulSalesIncome: "Shubhali savdo va daromad",
  nonHalalSalesIncome: "Halol bo‘lmagan savdo va daromad",
  totalRevenue: "Umumiy daromad",
  totalInterestSecurities: "Foizli qog‘ozlar va aktivlar (jami)",
  totalInterestDebt: "Jami foizli qarz",
  halalRatingTitle: "Halol reyting",
  halalRatingAria: "Halol reyting {{score}} dan 10",
  faq: {
    title: "Tez-tez beriladigan savollar",
    intro:
      "{{company}} ({{symbol}}) bo‘yicha qisqa javoblar. Akinda skrining yorlig‘i: {{statusLabel}}.",
    statusUnknown: "Hali aniqlanmagan",
    q1: "{{symbol}} aksiyasi Shariatga muvofiqmi?",
    a1:
      "Akinda {{company}} ({{symbol}}) ni islom moliyasi mezonlari bo‘yicha tekshiradi. Joriy tasnif: {{statusLabel}}. Skrining ma’lumot xarakterida va fetvo emas; shaxsiy qaror uchun malakali olim bilan maslahat qiling.",
    q2: "Musulmonlar {{company}} aksiyalarini sotib olishlari mumkinmi?",
    a2:
      "Investitsiya masalasi mazhab va aksiya tasnifiga bog‘liq. Akinda {{company}} ({{symbol}}) uchun hozir: {{statusLabel}}. Ma’lumotni mustaqil tekshiring va maslahatchilarga murojaat qiling.",
    q3: "{{company}} ning Shariat holatini qayerda ko‘rish mumkin?",
    a3:
      "{{company}} holatini {{symbol}} sahifasida, yuqoridagi kartochkada va ushbu Shariat hisobotida ko‘rishingiz mumkin. Akinda ilovasida {{symbol}} bo‘yicha qidiruv orqali ham xuddi shu skrining chiqadi.",
    q4: "Nima uchun {{company}} {{statusLabel}} deb tasniflangan?",
    a4:
      "{{company}} ({{symbol}}) yorlig‘i Akinda metodologiyasiga asoslanadi: taqiqlangan daromad ulushi, foizli qarz va aktivlar chegaralar bilan solishtiriladi. {{statusLabel}} natijasi so‘nggi ma’lumotlar vaqtidagi skriningni aks ettiradi.",
    q4Pending: "Nima uchun {{company}} ning Shariat holati hali chiqmayapti?",
    a4Pending:
      "{{company}} ({{symbol}}) skriningi yuklanmoqda yoki ma’lumot kutilmoqda bo‘lishi mumkin. Moliyaviy hisobotlar qayta ishlangach Halol, Shubhali yoki Halol emas ko‘rinadi. Bir necha daqiqadan keyin sahifani yangilang.",
    q5: "{{company}} kabi halol aksiya muvofiqlikni yo‘qotishi mumkinmi?",
    a5:
      "Ha. {{company}} ({{symbol}}) daromad tarkibi, qarz yoki taqiqlangan daromad chegaradan oshsa Haloldan Shubhali yoki Halol emas holatiga o‘tishi mumkin. {{symbol}} ni vaqti-vaqti bilan tekshiring — Akinda yangi hisobotlar bilan yangilanadi.",
  },
} as const;

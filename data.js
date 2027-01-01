// Resultados oficiais da Mega da Virada, conferidos na API da CAIXA em 01/01/2027.
// Fonte: https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena/<concurso>
//
// Para incluir uma nova edição, adicione uma linha no topo da lista: todo o site se recalcula.
//   sena / quina / quadra: [apostas ganhadoras, prêmio por aposta em R$]
//   apostas: combinações de 6 números vendidas (arrecadação ÷ preço da aposta simples no ano)
// Próxima edição, ainda sem resultado. Aparece como "Em breve" na tabela e some
// sozinha quando o concurso dela entrar em RESULTADOS.
const PROXIMA = { edicao: 2026, concurso: 3100, data: "01/01/2027" };

const RESULTADOS = [
    { edicao: 2026, concurso: 3100, data: "01/01/2027", dezenas: [5, 15, 35, 49, 54, 59], sena: [7, 129299651.00], quina: [1927, 20358.90], quadra: [137101, 408.78], apostas: 426620611 },
    { edicao: 2025, concurso: 2955, data: "01/01/2026", dezenas: [9, 13, 21, 32, 33, 59], sena: [6, 181892881.09], quina: [3921, 11931.42], quadra: [308315, 216.76], apostas: 508738620 },
    { edicao: 2024, concurso: 2810, data: "31/12/2024", dezenas: [1, 17, 19, 29, 50, 57], sena: [8, 79435770.67], quina: [2201, 65895.79], quadra: [190779, 1086.04], apostas: 498059361 },
    { edicao: 2023, concurso: 2670, data: "31/12/2023", dezenas: [21, 24, 33, 41, 48, 56], sena: [5, 117778204.25], quina: [1996, 70083.58], quadra: [164379, 1215.71], apostas: 485250550 },
    { edicao: 2022, concurso: 2550, data: "31/12/2022", dezenas: [4, 5, 10, 34, 58, 59], sena: [5, 108393993.26], quina: [2485, 45438.78], quadra: [183921, 877.04], apostas: 435210965 },
    { edicao: 2021, concurso: 2440, data: "31/12/2021", dezenas: [12, 15, 23, 32, 33, 46], sena: [2, 189062363.74], quina: [1712, 50861.33], quadra: [143494, 866.88], apostas: 335612562 },
    { edicao: 2020, concurso: 2330, data: "31/12/2020", dezenas: [17, 20, 22, 35, 41, 42], sena: [2, 162625108.22], quina: [1384, 48978.81], quadra: [105342, 919.27], apostas: 261270901 },
    { edicao: 2019, concurso: 2220, data: "31/12/2019", dezenas: [3, 35, 38, 40, 57, 58], sena: [4, 76053459.66], quina: [1031, 57537.06], quadra: [77055, 1099.78], apostas: 228640467 },
    { edicao: 2018, concurso: 2110, data: "31/12/2018", dezenas: [5, 10, 12, 18, 25, 33], sena: [52, 5818007.36], quina: [7688, 6644.73], quadra: [303857, 240.17], apostas: 253156676 },
    { edicao: 2017, concurso: 2000, data: "31/12/2017", dezenas: [3, 6, 10, 17, 34, 37], sena: [17, 18042279.04], quina: [4862, 10565.03], quadra: [173428, 423.12], apostas: 254556391 },
    { edicao: 2016, concurso: 1890, data: "31/12/2016", dezenas: [5, 11, 22, 24, 51, 53], sena: [6, 36824758.22], quina: [1665, 25481.21], quadra: [124889, 485.30], apostas: 210248379 },
    { edicao: 2015, concurso: 1775, data: "31/12/2015", dezenas: [2, 18, 31, 42, 51, 56], sena: [6, 41088919.05], quina: [827, 43913.49], quadra: [62767, 826.55], apostas: 177232032 },
    { edicao: 2014, concurso: 1665, data: "31/12/2014", dezenas: [1, 5, 11, 16, 20, 56], sena: [4, 65823888.16], quina: [2581, 19764.32], quadra: [168546, 432.36], apostas: 348527264 },
    { edicao: 2013, concurso: 1560, data: "31/12/2013", dezenas: [20, 30, 36, 38, 47, 53], sena: [4, 56169465.02], quina: [1147, 38701.20], quadra: [90376, 701.67], apostas: 379109489 },
    { edicao: 2012, concurso: 1455, data: "31/12/2012", dezenas: [14, 32, 33, 36, 41, 52], sena: [3, 81594699.72], quina: [1368, 27413.18], quadra: [113258, 473.01], apostas: 320274462 },
    { edicao: 2011, concurso: 1350, data: "31/12/2011", dezenas: [3, 4, 29, 36, 45, 55], sena: [5, 35523497.52], quina: [954, 33711.30], quadra: [85582, 536.83], apostas: 274663359 },
    { edicao: 2010, concurso: 1245, data: "31/12/2010", dezenas: [2, 10, 34, 37, 43, 50], sena: [4, 48598800.01], quina: [1561, 17722.09], quadra: [94921, 416.34], apostas: 236262372 },
    { edicao: 2009, concurso: 1140, data: "31/12/2009", dezenas: [10, 27, 40, 46, 49, 58], sena: [2, 72450747.46], quina: [734, 34724.23], quadra: [55988, 650.33], apostas: 217673442 },
];

import { getDiasDeMissa, getDisponiveisDia, getFixedMasses, getDisponiveisOfFixedMass } from './firebase.service.js';

const LIMITE_SERVINDO = 4;
const LIMITE_ESCALACAO = 3;
const MONTHS_THAT_HAVE_31_DAYS = [0, 2, 4, 6, 7, 9, 11];

const getLastDayOfMonth = (monthSelected) => {
    const fevereiro = 1;
    let lastDay = -1;
    if(MONTHS_THAT_HAVE_31_DAYS.includes(monthSelected)) {
        lastDay = 31;
    } else if(monthSelected == fevereiro) {
        lastDay = ehAnoBissexto() ? 29 : 28;
    } else {
        lastDay = 30;
    }
    return lastDay;
};

const ehAnoBissexto = () => {
    const currentYear = new Date().getFullYear();
    return (currentYear % 4 == 0 && currentYear % 100 != 0) || currentYear % 400 == 0;
}

const verifyMonthIfMonthIsFromNextYear = (targetMonth, currentDate) => {
    console.log("target: ", targetMonth);
    console.log("current month: ", currentDate.getMonth());
    return targetMonth < currentDate.getMonth() ? currentDate.getFullYear() + 1
        : currentDate.getFullYear();
};

const getFixedMassesOfDay = (fixedMasses, date) => {
    console.log(fixedMasses[0].date.toDate());
    console.log(typeof(fixedMasses[0].date.toDate()));
    const massOfDay = fixedMasses.find(mass => mass.date.toDate().getDate() == date);
    console.log(`massOfDay: ${massOfDay}`);
    return massOfDay;
};

const buildMissas = async (month) => {
    const utcoffset = 3;
    const missas = [];
    const diasDeMissa = await getDiasDeMissa();
    const fixedMasses = await getFixedMasses();
    console.log(`fixedMasses: ${fixedMasses}`);
    const auxDate = new Date();
    auxDate.setFullYear(verifyMonthIfMonthIsFromNextYear(month, auxDate));
    console.log(`year: ${auxDate.getFullYear()}`);
    auxDate.setDate(1);
    auxDate.setMonth(month);
    let allPerson = new Set();
    for(let date = 1; date <= getLastDayOfMonth(); date++) {

        // case 1: fixed mass
        const fixedMass = getFixedMassesOfDay(fixedMasses, date);
        if(fixedMass != null) {
            console.log(`get fixed mass in day ${date}: ${fixedMass.id}`);
            const horario = {
                hora: fixedMass.date.toDate().getUTCHours() - utcoffset,
                minutos: fixedMass.date.toDate().getMinutes(),
                dia: fixedMass.date.toDate().getDay()
            };
            missas.push({
                dia: date,
                diaDeMissa: {
                    horario
                },
                horario: formatHour(horario),
                escalacao: [],
                disponiveis: await getDisponiveisOfFixedMass(fixedMass)
            });
            continue;
        }

        // case 2: building mass of a day of mass (repeat weekly)
        auxDate.setDate(date);
        console.log(`month deveria ser 10: ${auxDate.getMonth()}`)
        const massDays = howManyMassDays(auxDate, diasDeMissa);
        console.log(`dia ${date} possui ${massDays.length} missas`)
        for(let diaDeMissa of massDays) {
            console.log(diaDeMissa);
            const disponiveis = await getDisponiveisDia(diaDeMissa, month, date);
            allPerson = allPerson.union(new Set(getMembersOfAnswer(disponiveis)));
            missas.push({
                dia: date, 
                horario: formatHour(diaDeMissa.horario),
                diaDeMissa: diaDeMissa,
                escalacao: [],
                disponiveis: disponiveis 
            });
        }
    }

    return [missas, allPerson];
}

function formatHour(horario) {
    return String(horario.hora).padStart(2, '0') + "h" + String(horario.minutos).padStart(2, '0');
}

function getMembersOfAnswer(answer) {
    return answer.map(a => a.servidor.id);
}

function howManyMassDays(auxDate, massDays) {
    const result = [];
    for(let diaDeMissa of massDays) {
        if(diaDeMissa.horario.dia === auxDate.getDay()) {
            console.log(`foi igual o dia ${diaDeMissa.horario.dia} à ${auxDate.getDay()}`)
            console.log(auxDate)
            result.push(diaDeMissa);
        }
    }
    return result;
}

export const schedule = async (month) => {
    let [missas,  allPerson] = await buildMissas(month);
    missas = missas.sort((m1, m2) => m1.disponiveis.length - m2.disponiveis.length);
    const contagem = new Map();
    allPerson.forEach(p => { 
        contagem[p] = 0 
    });
    for(let { disponiveis, escalacao } of missas) {
        fillEscalacao(disponiveis, escalacao, contagem);
    }
    return {
        lineup: missas,
        count: contagem
    };
};

const ehCasal = nome => nome.split(" e ").length > 1;

const contarServindo = (escalacao) => {
    let totalServindo = 0;
    escalacao.forEach(pessoa => {
        totalServindo += ehCasal(pessoa) ? 2 : 1;
    });
    return totalServindo;
};

const getIndiceAleatorio = (lengthPessoas) => {
    return Math.floor(Math.random() * lengthPessoas);
};

function verifyPersonNameInMap(name, map) {
    if(!map[name]) {
        map[name] = 0;
    }
}

const addOrdered = (array, element) => {
    array.push(element);
    array = array.sort();
};

function limiteUltrapassado(person, escalacao, contagemPessoasServindo) {
    const currentPerson = ehCasal(person) ? 2 : 1;
    return (contarServindo(escalacao) + currentPerson > LIMITE_SERVINDO)
            || (contagemPessoasServindo[person] >= LIMITE_ESCALACAO);
}

// By mass
function fillEscalacao(disponiveis, escalacao, contagem) {
    while(disponiveis.length > 0 && contarServindo(escalacao) < LIMITE_SERVINDO) {
        let indiceAleatorio = getIndiceAleatorio(disponiveis);
        const disponibilidade = disponiveis.splice(indiceAleatorio, 1)[0];
        const servidorName = disponibilidade.servidor.id + "";
        verifyPersonNameInMap(servidorName, contagem);
        if(!limiteUltrapassado(servidorName, escalacao, contagem)) {
            contagem[servidorName] += 1;
            addOrdered(escalacao, servidorName);
        }
    }
}

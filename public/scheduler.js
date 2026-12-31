let monthSelected;
let baseUrl;

function mapNumberToDays(dia) {
    const dayInStr = {
        0: 'Domingo',
        1: 'Segunda',
        2: 'Terça',
        3: 'Quarta',
        4: 'Quinta',
        5: 'Sexta',
        6: 'Sábado',
    };
    const date = new Date();
    date.setDate(dia);
    date.setMonth(monthSelected);
    console.log(date);
    console.log(`o dia ${dia} sendo mapeado para dia da semana ${dayInStr[date.getDay()]}`);
    return dayInStr[date.getDay()];
}

const dayInStr = {
        0: 'Domingo',
        1: 'Segunda',
        2: 'Terça',
        3: 'Quarta',
        4: 'Quinta',
        5: 'Sexta',
        6: 'Sábado',
    };

function getMonthFromUrl() {
    const queryString = window.location.search;
    const urlParams = new URLSearchParams(queryString);
    const monthUrl = parseInt(urlParams.get('month'));
    if(isNaN(monthUrl) || monthUrl < 0 || monthUrl > 11) {
        console.error('month undefined');
        alert("Mês indefinido");
        throw new Error("Month selected undefined");
    }
    return monthUrl;
}

async function main() { 
    baseUrl = window.location.origin;
    try {
        monthSelected = getMonthFromUrl();
    } catch(error) {
        console.error('erro ao definir mês:', error);
        showErrorScreen("O mês para qual está sendo feita a escalação não está definido. 😟");
        return;
    }
    console.log('ready to get disponibilidades')
    const data = await fetch(`${baseUrl}/scheduleDisponibilidades?monthSelected=${monthSelected}`)
    const response = await data.json();
    console.log(response);
    showLineup(response.lineup);
    showStats(response.count);
}

function showLineup(lineup) {
    const container = document.getElementById('container');
    lineup = lineup.sort((m1, m2) => {
        const dayDiff = m1.dia - m2.dia;
        if(dayDiff != 0) {
            return dayDiff;
        }
        /*const hora1 = m1.diaDeMissa.horario.hora;
        const hora2 = m2.diaDeMissa.horario.hora;
        const horaDiff = hora1 - hora2;
        if(horaDiff != 0) {
            return horaDiff;
        }*/
        const minutos1 = m1.diaDeMissa.horario.minutos;
        const minutos2 = m2.diaDeMissa.horario.minutos;
        minutos1 - minutos2;
    });
    lineup.forEach(missa => {
        const missaDiv = document.createElement('div');
        const h4 = document.createElement('h4');
        const dayWeek = missa.diaDeMissa.horario.dia;
        if (missa.dia == 1) {
            const diaDebug = missa.diaDeMissa.horario.dia;
            console.log(`dia: ${diaDebug} é na semana o dia ${dayInStr[diaDebug]}`);
        }
        h4.innerText = `${dayInStr[missa.diaDeMissa.horario.dia]} ${missa.dia}/${monthSelected + 1}/2027 ${missa.horario}`;
        const ul = document.createElement('ul');
        missa.escalacao.forEach(escalado => {
            const il = document.createElement('li');
            il.innerText = escalado;
            ul.appendChild(il);
        });
        missaDiv.appendChild(h4);
        missaDiv.appendChild(ul);
        missaDiv.classList.add('missa-div');
        container.appendChild(missaDiv);
    });
}

function showStats(count) {
    const container = document.getElementById('stats');
    const ul = document.createElement('ul');        
    console.log(count);
    for (const [memberName, scheduledTimes] of Object.entries(count)) {
        if (scheduledTimes == 0) {
            const li = document.createElement('li');
            li.innerHTML = `
                <a 
                    href="${baseUrl}/availability?memberName=${memberName}&month=${monthSelected}"
                    target="_blank"
                    class="link"
                >
                    ${memberName}
                <\a>
            `;
            ul.appendChild(li);
        }
    }
    container.appendChild(ul);

    const oneTimeTitle = document.createElement('h4');
    oneTimeTitle.innerText = "Serviram uma vez";
    container.appendChild(oneTimeTitle);

    const ulOnce = document.createElement('ul');
    for (const [memberName, scheduledTimes] of Object.entries(count)) {
        console.log(memberName);
        console.log(scheduledTimes);
        if (scheduledTimes == 1) {
            const li = document.createElement('li');
            li.innerHTML = 
                `<a 
                    href="${baseUrl}/availability?memberName=${memberName}&month=${monthSelected}" 
                    target="_blank"
                    class="link"
                >
                    ${memberName}
                </a>`;
            ulOnce.appendChild(li);
        }
    }
    
    container.appendChild(ulOnce);
    
    const twiceTitle = document.createElement('h4');
    twiceTitle.innerText = "Serviram duas vezes";
    container.appendChild(twiceTitle);
    
    const ulTwice = document.createElement('ul');
    for (const [memberName, scheduledTimes] of Object.entries(count)) {
        console.log(memberName);
        console.log(scheduledTimes);
        if (scheduledTimes == 2) {
            const li = document.createElement('li');
            li.innerHTML = 
                `<a 
                    href="${baseUrl}/availability?memberName=${memberName}&month=${monthSelected}" 
                    target="_blank"
                    class="link"
                >
                    ${memberName}
                </a>`;
            ulTwice.appendChild(li);
        }
    }
    
    container.appendChild(ulTwice);
    
    
    const treeTimeTitle = document.createElement('h4');
    treeTimeTitle.innerText = "Serviram três vezes";
    container.appendChild(treeTimeTitle);
    
    const ulTreeTime = document.createElement('ul');
    for (const [memberName, scheduledTimes] of Object.entries(count)) {
        console.log(memberName);
        console.log(scheduledTimes);
        if (scheduledTimes == 3) {
            const li = document.createElement('li');
            li.innerHTML = 
                `<a 
                    href="${baseUrl}/availability?memberName=${memberName}&month=${monthSelected}" 
                    target="_blank"
                    class="link"
                >
                    ${memberName}
                </a>`;
            ulTreeTime.appendChild(li);
        }
    }
    
    container.appendChild(ulTreeTime);
}

main();

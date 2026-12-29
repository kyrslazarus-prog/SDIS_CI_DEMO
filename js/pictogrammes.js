let pictogrammeSelectionne = null;
let pictogrammePaletteSelectionne = null;
let pictogrammeActif = null; 
let missionActive = null;
let modeMission = null;
let modePicto = null;

/*
null
deplacement
description
*/


const PICTOGRAMMES = {

    commun: [

        {
            code: "SAU",
            icone: "🛟",
            libelle: "Sauvetage",
            descriptible: true,
            estProbleme: true
        },

        {
            code: "SEC",
            icone: "⚠️",
            libelle: "Zone à sécuriser",
            descriptible: true,
            estProbleme: true
        },

        {
            code: "ELE",
            icone: "⚡",
            libelle: "Danger électrique",
            descriptible: true,
            estProbleme: true
        },

        {
            code: "DAN",
            icone: "⛔",
            libelle: "Danger intervenants",
            descriptible: true,
            estProbleme: true
        },

        {
            code: "R+X",
            icone: "🏢",
            libelle: "Niveau",
            descriptible: false,
            estProbleme: false
        }

    ],

    feu: [

        {
            code: "FEU",
            icone: "🔥",
            libelle: "Foyer principal",
            descriptible: true,
            estProbleme: true
        },

        {
            code: "FUM",
            icone: "💨",
            libelle: "Fumées",
            descriptible: true,
            estProbleme: true
        },

        {
            code: "DEV",
            icone: "↗️",
            libelle: "Développement",
            descriptible: true,
            estProbleme: true
        }

    ],

    inondation: [

        {
            code: "EAU",
            icone: "💧",
            libelle: "Présence d'eau",
            descriptible: true,
            estProbleme: true
        },

        {
            code: "DEV",
            icone: "↗️",
            libelle: "Développement",
            descriptible: true,
            estProbleme: true
        }

    ]

};

function obtenirPictogrammes(){

    const type =
        intervention.type
            .toLowerCase();

    return [

        ...PICTOGRAMMES.commun,

        ...(PICTOGRAMMES[type] || [])

    ];

}

function afficherPictogrammes(){

    const container =
        document.getElementById(
            "listePictogrammes"
        );

    if(!container){
        return;
    }

    container.innerHTML = "";

    const liste =
        obtenirPictogrammes();

    liste.forEach(picto => {

        const div =
            document.createElement(
                "div"
            );

        div.className =
            "picto";

        div.dataset.code =
            picto.code;

        div.innerHTML = `

            <div class="picto-icone">
                ${picto.icone}
            </div>

            <div class="picto-code">
                ${picto.code}
            </div>

        `;

        div.addEventListener(
            "click",
            () => {
                selectionnerPictogramme(
                    picto,
                    div
                );
            }
        );

        container.appendChild(div);

    });

}

function selectionnerPictogramme(
    picto,
    element
){

    document
        .querySelectorAll(".picto")
        .forEach(x => {

            x.classList.remove(
                "selectionne"
            );

        });

    element.classList.add(
        "selectionne"
    );

    pictogrammePaletteSelectionne =
        picto;

    console.log(
        "Sélection :",
        picto.code
    );
}

function trouverPictogramme(x, y){

    if(
        !intervention.pictogrammes
        ||
        intervention.pictogrammes.length === 0
    ){
        return null;
    }

    return intervention.pictogrammes.find(p => {

        const dx =
            x - p.x;

        const dy =
            y - p.y;

        const distance =
            Math.sqrt(
                dx * dx +
                dy * dy
            );

        return distance < 40;

    });

}
function decrirePictogramme(){

    if(
        !pictogrammeActif
    ){
        return;
    }

    const description =
        prompt(

            "Description :",

            pictogrammeActif.description || ""

        );

    if(
        description === null
    ){
        return;
    }

    pictogrammeActif.description =
        description;

    sauvegarderIntervention();

}
function trouverMission(x,y){

    if(
        !intervention.missions
    ){
        return null;
    }

    return intervention.missions.find(

        mission =>

            x >= mission.x
            &&
            x <= mission.x + 70

            &&

            y >= mission.y
            &&
            y <= mission.y + 24

    );

}
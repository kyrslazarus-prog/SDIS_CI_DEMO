document.addEventListener(
    "DOMContentLoaded",
    initialiserManagement
);


if(!intervention.validation){

    intervention.validation = {

        problemes : "nonCommence",

        missions : "nonCommence",

        contacts : "nonCommence",

        croquis : "nonCommence",

        observations : "nonCommence"

    };

}


function initialiserManagement(){

     console.log("Management initialisé");

    const numero =
        getInterventionActive();

    const interventions =
        chargerInterventions();

    intervention =
        interventions.find(

            i =>
                Number(i.numero) ===
                Number(numero)

        );

    if(!intervention){

        alert(
            "Intervention introuvable"
        );

        return;
    }

    console.log(
        "Management chargé",
        intervention
    );

    afficherEtatBoutons();
    mettreAJourProgression();

    document
        .getElementById(
            "btnProblemes"
        )
    document
        .getElementById(
            "btnProblemes"
        )
        .addEventListener(
            "click",
            ouvrirProblemes
        );

    document.getElementById("btnMissions")
        .addEventListener(
            "click",
            ouvrirMissions
        );

    document.getElementById("btnContacts")
        .addEventListener(
            "click",
            ouvrirContacts
        );

    document.getElementById("btnCroquis")
        .addEventListener("click", ouvrirCroquis);

    document.getElementById("btnObservations")
        .addEventListener("click", ouvrirObservations);

}
function afficherEtatBoutons(){

    mettreEtatBouton(
        "btnProblemes",
        intervention.validation.problemes
    );

    mettreEtatBouton(
        "btnMissions",
        intervention.validation.missions
    );

    mettreEtatBouton(
        "btnContacts",
        intervention.validation.contacts
    );

    mettreEtatBouton(
        "btnCroquis",
        intervention.validation.croquis
    );

    mettreEtatBouton(
        "btnObservations",
        intervention.validation.observations
    );

}
function mettreEtatBouton(
    id,
    etat
){

    const bouton =
        document.getElementById(id);

    bouton.classList.remove(
        "non-commence",
        "en-cours",
        "termine"
    );

    switch(etat){

        case "enCours":

            bouton.classList.add(
                "en-cours"
            );

            break;

        case "termine":

            bouton.classList.add(
                "termine"
            );

            break;

        default:

            bouton.classList.add(
                "non-commence"
            );

    }

}
function mettreAJourProgression(){

    let total = 5;

    let termine = 0;

    Object.values(
        intervention.validation
    ).forEach(etat => {

        if(
            etat === "termine"
        ){
            termine++;
        }

    });

    const progression =

        Math.round(

            termine
            /
            total
            *
            100

        );

    document.getElementById(
        "pourcentage"
    ).textContent =

        progression + "%";

}
function changerEtat(type){

    intervention.validation[type] =
        "enCours";

    sauvegarderIntervention();

    afficherEtatBoutons();

    mettreAJourProgression();

}

function ouvrirProblemes(){

    if (intervention.validation.problemes === "nonCommence") {
        intervention.validation.problemes = "enCours";
        sauvegarderIntervention();
    }

    window.location.href = "problemes.html";

}
function ouvrirMissions() {

    if (intervention.validation.missions === "nonCommence") {
        intervention.validation.missions = "enCours";
        sauvegarderIntervention();
    }

    window.location.href = "missions.html";
}
function ouvrirContacts() {

    if (intervention.validation.contacts === "nonCommence") {
        intervention.validation.contacts = "enCours";
        sauvegarderIntervention();
    }

    window.location.href = "revision_contacts.html";
}
function ouvrirCroquis() {

    if (intervention.validation.croquis === "nonCommence") {
        intervention.validation.croquis = "enCours";
        sauvegarderIntervention();
    }

    window.location.href = "croquis.html?mode=management";
}
function ouvrirObservations() {

    if (intervention.validation.observations === "nonCommence") {
        intervention.validation.observations = "enCours";
        sauvegarderIntervention();
    }

    window.location.href = "observations.html";
}
 console.log("management.js initialisé");

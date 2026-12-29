/************************************************************
 * CHARGEMENT DE L'INTERVENTION
 ************************************************************/
chargerIntervention()

if(intervention.statut === "terminee"){

    const bandeau =
        document.getElementById(
            "modeManagement"
        );

    if(bandeau){

        bandeau.style.display =
            "block";
    }
}

/************************************************************
 * TYPE D'INTERVENTION
 ************************************************************/
const titreType =
    document.getElementById(
        "typeIntervention"
    );

if(titreType){
    const typesAffichage = {

        feu:
            "🔥 FEU",

        inondation:
            "💧 INONDATION",

        technique:
            "⚙️ TECHNIQUE"

    };

    titreType.textContent =

        typesAffichage[
            intervention.type
        ]

        ||

        intervention.type

        ||

        "Non défini";

}


console.log(
    titreType
);

/************************************************************
 * MISSION
 ************************************************************/
let missionEnCreation = null;

document
    .getElementById(
        "btnAjouterMission"
    )
    .addEventListener(
        "click",
        creerMission
    );

/************************************************************
 * CANVAS
 ************************************************************/
const canvas =
    document.getElementById("dessin");

const ctx =
    canvas.getContext("2d");

let dessin = false;

/************************************************************
 * DESSIN DE LA CROIX
 ************************************************************/

function dessinerCroix() {

    ctx.beginPath();

    ctx.moveTo(0, 0);
    ctx.lineTo(
        canvas.width,
        canvas.height
    );

    ctx.moveTo(
        0,
        canvas.height
    );

    ctx.lineTo(
        canvas.width,
        0
    );

    ctx.lineWidth = 2;
    ctx.strokeStyle = "#444";
    ctx.stroke();
}
function debutDessin(e){
console.log(
    "pointer",
    e.pointerType
);

    canvas.addEventListener(
        "pointercancel",
        finDessin
    );
    dessin = true;

    const pos =
        getCanvasPosition(
            canvas,
            e
        );

    ctx.beginPath();

    ctx.moveTo(
        pos.x,
        pos.y
    );
}
function dessiner(e){

    if(!dessin){
        return;
    }

    ctx.lineWidth = 3;
    ctx.lineCap = "round";

    const pos =
        getCanvasPosition(
            canvas,
            e
        );

    ctx.lineTo(
        pos.x,
        pos.y
    );

    ctx.stroke();
}
function finDessin(){

    dessin = false;

    intervention.dessinCroix =
        canvas.toDataURL(
            "image/png"
        );

    sauvegarderIntervention();
}
/************************************************************
 * INITIALISATION
 ************************************************************/

dessinerCroix();
afficherPictogrammesCroix();

/************************************************************
 * RESTAURATION DU CROQUIS
 ************************************************************/

if (intervention.dessinCroix ) {

    const image = new Image();

    image.onload = () => {

        dessinerCroix();    // dessine la croix

        ctx.drawImage(
            image,
            0,
            0
        );
    };

    image.src =
        intervention.dessinCroix ;
}

/************************************************************
 * DESSIN LIBRE
 ************************************************************/

canvas.addEventListener(
    "mousedown",
    (e) => {

        dessin = true;

        ctx.beginPath();

        ctx.moveTo(
            e.offsetX,
            e.offsetY
        );
    }
);
canvas.addEventListener(
    "mousemove",
    (e) => {

        if (!dessin) return;

        ctx.strokeStyle = "black";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";

        ctx.lineTo(
            e.offsetX,
            e.offsetY
        );

        ctx.stroke();
    }
);
canvas.addEventListener(
    "mouseup",
    () => {

        dessin = false;

        sauvegarderCroquis();
    }
);
canvas.addEventListener(
    "mouseleave",
    () => {

        dessin = false;
    }
);
canvas.addEventListener(
    "click",
    placerPictogramme
);
canvas.addEventListener(
    "click",
    selectionnerPictogrammeCroix
);
/************************************************************
 * Priorite
 ************************************************************/

document
.querySelectorAll(".priorite")
.forEach(btn => {

    btn.addEventListener("click", () => {

        console.log("clic priorité");

    });

});

const prioNord =
    document.getElementById("prioHaut");

const prioEst =
    document.getElementById("prioDroite");

const prioSud =
    document.getElementById("prioBas");

const prioOuest =
    document.getElementById("prioGauche");

/************************************************************
 * SAUVEGARDE DU CROQUIS
 ************************************************************/

function sauvegarderCroquis() {

    intervention.dessinCroix  =
        canvas.toDataURL("image/png");

    sauvegarderIntervention();
}

/************************************************************
 * PRIORITÉS
 ************************************************************/

const valeursPriorite = [
    "?",
    "I",
    "II",
    "III",
    "IV"
];

canvas.addEventListener("pointerdown", debutDessin);
canvas.addEventListener("pointermove", dessiner);
canvas.addEventListener("pointerup", finDessin);
canvas.addEventListener("pointerleave", finDessin);



/************************************************************
 * RESTAURATION DES PRIORITÉS
 ************************************************************/

prioNord.textContent =
    intervention.priorites?.nord || "?";

prioEst.textContent =
    intervention.priorites?.est || "?";

prioSud.textContent =
    intervention.priorites?.sud || "?";

prioOuest.textContent =
    intervention.priorites?.ouest || "?";

/************************************************************
 * GESTION DES CLICS
 ************************************************************/

function gererPriorite(
    bouton,
    direction
) {

    bouton.addEventListener(
        "click",
        () => {

            let index =
                valeursPriorite.indexOf(
                    bouton.textContent
                );

            index++;

            if (
                index >=
                valeursPriorite.length
            ) {
                index = 0;
            }

            bouton.textContent =
                valeursPriorite[index];

            intervention.priorites[
                direction
            ] =
                bouton.textContent;

            sauvegarderIntervention();
        }
    );
}

gererPriorite(
    prioNord,
    "nord"
);

gererPriorite(
    prioEst,
    "est"
);

gererPriorite(
    prioSud,
    "sud"
);

gererPriorite(
    prioOuest,
    "ouest"
);

/************************************************************
 * EFFACEMENT DU CROQUIS
 ************************************************************/
function effacerCanvas() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    dessinerCroix();

    intervention.dessinCroix  = "";

    sauvegarderIntervention();
}


function terminerInterventionCourante(){

    if(
        !confirm(
            "L'intervention est-elle réellement terminée ?"
        )
    ){
        return;
    }

    intervention.statut =
        "terminee";

    intervention.dateFinIntervention =
        new Date().toISOString();

    sauvegarderIntervention();

    alert(
        "Intervention marquée comme terminée."
    );

    window.location.href =
        "../index.html";
}

document
    .getElementById(
        "btnChangerStatutMission"
    )
    .addEventListener(
        "click",
        changerStatutMission
    );
document
    .getElementById(
        "btnDeplacerPicto"
    )
    .addEventListener(
        "click",
        () => {

            modePicto =
                "deplacement";

        }
    );
document
    .getElementById(
        "btnSupprimerPicto"
    )
    .addEventListener(
        "click",
        supprimerPictogrammeActif
    );

document
    .getElementById(
        "btnAnnulerPicto"
    )
    .addEventListener(
        "click",
        annulerSelectionPicto
    );

document
    .getElementById(
        "btnDecrirePicto"
    )
    .addEventListener(
        "click",
        decrirePictogramme
    );
document
    .getElementById(
        "btnChangerStatutMission"
    )
    .addEventListener(
        "click",
        changerStatutMission
    );

document
    .getElementById(
        "btnModifierMission"
    )
    .addEventListener(
        "click",
        modifierMission
    );

document
    .getElementById(
        "btnDeplacerMission"
    )
    .addEventListener(
        "click",
        deplacerMission
    );

document
    .getElementById(
        "btnSupprimerMission"
    )
    .addEventListener(
        "click",
        supprimerMission
    );

document
    .getElementById(
        "btnAnnulerMission"
    )
    .addEventListener(
        "click",
        annulerMission
    );


function annulerSelectionPicto(){

    pictogrammeActif = null;

    modePicto = null;

    document.getElementById(
        "actionsPicto"
    ).style.display =
        "none";

    redessinerCroix();

}
function placerPictogramme(e){

    if (missionEnCreation) {

        const pos = getCanvasPosition(canvas, e);

        // Identifiant unique de la mission
        const idMission = crypto.randomUUID();

        // Date et heure de création
        const dateCreation = new Date().toISOString();

        missionEnCreation.id = idMission;

        missionEnCreation.x = pos.x;
        missionEnCreation.y = pos.y;

        // Historique initial
        missionEnCreation.historique = [
            {
                etat: "prepare",
                date: dateCreation
            }
        ];

        intervention.missions.push(
            missionEnCreation
        );

        missionEnCreation = null;

        sauvegarderIntervention();

        redessinerCroix();

        return;
    }
    if(
        modeMission === "deplacement"
        &&
        missionActive
    ){

        const pos =
            getCanvasPosition(
                canvas,
                e
            );

        missionActive.x =
            pos.x;

        missionActive.y =
            pos.y;

        modeMission =
            null;

        sauvegarderIntervention();

        afficherMissionSelectionnee();

        redessinerCroix();

        return;
    }
    const pos =
        getCanvasPosition(
            canvas,
            e
        );

    // ==============================
    // MODE DEPLACEMENT
    // ==============================

    if(
        modePicto === "deplacement"
        &&
        pictogrammeActif
    ){

        pictogrammeActif.x =
            pos.x;

        pictogrammeActif.y =
            pos.y;

        sauvegarderIntervention();

        redessinerCroix();

        modePicto = null;

        pictogrammeActif = null;

        document.getElementById(
            "actionsPicto"
        ).style.display =
            "none";

        return;
    }

    // ==============================
    // AJOUT D'UN NOUVEAU PICTOGRAMME
    // ==============================

    if(
        !pictogrammePaletteSelectionne
    ){
        return;
    }

    if(
        !intervention.pictogrammes
    ){

        intervention.pictogrammes = [];

    }

    const pictogramme = {

        code:
            pictogrammePaletteSelectionne.code,

        icone:
            pictogrammePaletteSelectionne.icone,

        libelle:
            pictogrammePaletteSelectionne.libelle,

        descriptible:
            pictogrammePaletteSelectionne.descriptible,
            
        estProbleme:
            pictogrammePaletteSelectionne.estProbleme,

        description: 
            "",

        x: pos.x,

        y: pos.y

    };

    // Cas particulier du R+X

    if(
        pictogrammePaletteSelectionne.code
        === "R+X"
    ){

        pictogramme.valeur =
            prompt(
                "Niveau ?\n\nExemples :\nRDC\nR+1\nR+2\nSS-1"
            );

    }

    intervention.pictogrammes.push(
        pictogramme
    );

    sauvegarderIntervention();

    redessinerCroix();

    // Désélection de la palette
    pictogrammePaletteSelectionne =
        null;

    document
        .querySelectorAll(".picto")
        .forEach(x => {

            x.classList.remove(
                "selectionne"
            );

        });

}
function afficherPictogrammesCroix(){

    if(!intervention.pictogrammes){
        return;
    }

    intervention.pictogrammes.forEach(p => {

        ctx.globalAlpha = 1;

        // Gestion spéciale du R+X
        if(
            p.code === "R+X"
            &&
            p.valeur
        ){

            ctx.font = "22px Arial";
            ctx.fillText(
                p.icone + " " + p.valeur,
                p.x,
                p.y
            );

            return;
        }

        // Pictogrammes standards

        p.taille = 48;
        p.Codetaille = p.taille/4;

        ctx.fillStyle = "#000000";
        ctx.font =
            `${p.taille}px Arial`;

        ctx.fillText(
            p.icone,
            p.x,
            p.y
        );

        ctx.textAlign = "center";

        ctx.font =
            `${p.Codetaille}px Arial`;
        ctx.fillStyle = "#000000";
        ctx.fillText(
            p.code,
            p.x + 36,
            p.y + 22
        );

        ctx.textAlign = "start";

    });

}
function redessinerCroix(){

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    dessinerCroix();

    // Halo D'ABORD
    if(pictogrammeActif){

        ctx.beginPath();

        ctx.arc(
            pictogrammeActif.x + 32,
            pictogrammeActif.y - 10,
            40,
            0,
            Math.PI * 2
        );

        ctx.save();
        ctx.fillStyle =
            "rgba(0,102,255,0.10)";

        ctx.fill();
        ctx.restore();

        ctx.strokeStyle =
            "#0066ff";

        ctx.lineWidth = 3;

        ctx.stroke();
    }

    if(missionActive){

        ctx.strokeStyle =
            "#0066ff";

        ctx.lineWidth =
            3;

        ctx.strokeRect(

            missionActive.x - 2,

            missionActive.y - 2,

            74,

            28

        );

    }
    // Pictogrammes ENSUITE

    afficherPictogrammesCroix();
    afficherMissions();

}

function selectionnerPictogrammeCroix(e){

    const pos =
        getCanvasPosition(
            canvas,
            e
        );

    // ==============================
    // RECHERCHE D'UNE MISSION
    // ==============================

    const mission =
        trouverMission(
            pos.x,
            pos.y
        );

    if(mission){

        missionActive =
            mission;

        pictogrammeActif =
            null;

        document.getElementById(
            "actionsMission"
        ).style.display =
            "block";

        document.getElementById(
            "actionsPicto"
        ).style.display =
            "none";

        afficherMissionSelectionnee();

        redessinerCroix();

        return;
    }

    // ==============================
    // SI ON PLACE UN PICTOGRAMME
    // ==============================

    if(
        pictogrammePaletteSelectionne
    ){
        return;
    }

    // ==============================
    // RECHERCHE D'UN PROBLÈME
    // ==============================

    const picto =
        trouverPictogramme(
            pos.x,
            pos.y
        );

    if(!picto){

        pictogrammeActif = null;
        missionActive = null;

        document.getElementById(
            "actionsPicto"
        ).style.display =
            "none";

        document.getElementById(
            "actionsMission"
        ).style.display =
            "none";

        redessinerCroix();

        return;
    }

    pictogrammeActif =
        picto;

    missionActive =
        null;

    document.getElementById(
        "pictoSelectionne"
    ).innerHTML = `

        <strong>

            ${picto.icone}
            ${picto.code}

        </strong>

        <br>

        <small>

            ${picto.libelle}

        </small>

        <br>

        ${picto.description || ""}

    `;

    document.getElementById(
        "actionsPicto"
    ).style.display =
        "block";

    document.getElementById(
        "actionsMission"
    ).style.display =
        "none";

    document.getElementById(
        "btnDecrirePicto"
    ).style.display =

        picto.descriptible
            ? "block"
            : "none";

    redessinerCroix();

}
function supprimerPictogrammeActif(){

    if(!pictogrammeActif){
    return;
    }

    if(
     !confirm(
        `Supprimer ${pictogrammeActif.code} ?`
    )
    ){
        return;
    }

    intervention.pictogrammes =
    intervention.pictogrammes.filter(
        p => p !== pictogrammeActif
        );

    sauvegarderIntervention();

    redessinerCroix();

    pictogrammeActif = null;

    modePicto = null;

    document.getElementById(
        "actionsPicto"
        ).style.display =
        "none";
}
function creerMission() {

    const libelle = prompt("Mission :");

    if (!libelle || !libelle.trim()) {
        return;
    }

    missionEnCreation = {
        type: "mission",
        libelle: libelle.trim(),
        statut: "prepare"
    };
}
function dessinerMission(m){

    const largeur = 70;

    const hauteur = 24;

    const couleur = MISSION_ETATS[m.statut].couleur || "#95a5a6";

    ctx.fillStyle =
        couleur;

    ctx.fillRect(

        m.x,

        m.y,

        largeur,

        hauteur

    );

    ctx.strokeStyle =
        "#000";

    ctx.strokeRect(

        m.x,

        m.y,

        largeur,

        hauteur

    );

    let code =

        m.libelle
         .substring(0,4);

        ctx.fillStyle =
            m.statut === "prepare"
                ? "#000000"
                : "#ffffff";

    ctx.font =
        "bold 12px Arial";

    ctx.textAlign =
        "center";

    ctx.fillText(

        code,

        m.x + largeur/2,

        m.y + 16

    );

    ctx.textAlign =
        "start";

}
function afficherMissions(){

    if(
        !intervention.missions
    ){
        return;
    }

    intervention.missions.forEach(

        mission => {

            dessinerMission(
                mission
            );

        }

    );

}
function afficherMissionSelectionnee() {

    const etat = MISSION_ETATS[missionActive.statut];

    document.getElementById(
        "missionSelectionnee"
    ).innerHTML = `
        <strong>${missionActive.libelle}</strong>

        <br>

        Statut :
        ${etat ? etat.libelle : "Inconnu"}
    `;

    document.getElementById(
        "actionsMission"
    ).style.display = "block";

    document.getElementById(
        "actionsPicto"
    ).style.display = "none";
}
function changerStatutMission() {

    if (!missionActive) {
        return;
    }

    const etatSuivant = obtenirEtatMissionSuivant(
        missionActive.statut
    );

    if (!etatSuivant) {
        return;
    }

    // Initialiser l'historique si nécessaire
    if (!Array.isArray(missionActive.historique)) {
        missionActive.historique = [];
    }

    // Enregistrer le nouvel état
    missionActive.historique.push({
        etat: etatSuivant.id,
        date: new Date().toISOString()
    });

    // Mettre à jour le statut actuel
    missionActive.statut = etatSuivant.id;

    sauvegarderIntervention();
    afficherMissionSelectionnee();
    redessinerCroix();
}
function annulerMission(){

    missionActive = null;

    document.getElementById(
        "actionsMission"
    ).style.display =
        "none";

    redessinerCroix();

}
function supprimerMission(){

    if(!missionActive){
        return;
    }

    intervention.missions =
        intervention.missions.filter(
            m => m !== missionActive
        );

    missionActive = null;

    sauvegarderIntervention();

    redessinerCroix();

}
function modifierMission(){

    if(!missionActive){
        return;
    }

    const nouveauLibelle =
        prompt(
            "Mission :",
            missionActive.libelle
        );

    if(
        nouveauLibelle
    ){

        missionActive.libelle =
            nouveauLibelle;

        sauvegarderIntervention();

        afficherMissionSelectionnee();

        redessinerCroix();

    }

}
function deplacerMission(){

    if(!missionActive){
        return;
    }

    modeMission =
        "deplacement";

}
afficherPictogrammes();

console.log("croix.js chargé");
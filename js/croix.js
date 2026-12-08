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
    document.getElementById("typeIntervention");

if (titreType) {
    titreType.textContent =
        intervention.type || "Non défini";
}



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

    // Pictogrammes ENSUITE

    afficherPictogrammesCroix();

}

function selectionnerPictogrammeCroix(e){
    if(
        pictogrammePaletteSelectionne
    ){
        return;
    }
    const pos =
        getCanvasPosition(
            canvas,
            e
        );

    const picto =
        trouverPictogramme(
            pos.x,
            pos.y
        );

    if(!picto){
        return;
    }

    pictogrammeActif =
        picto;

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

    document
        .getElementById(
            "btnDecrirePicto"
        )
        .style.display =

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

afficherPictogrammes();

console.log("croix.js chargé");
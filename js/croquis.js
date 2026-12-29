chargerIntervention();

const params = new URLSearchParams(window.location.search);

const modeManagement =
    params.get("mode") === "management";
const boutonRetour =
    document.getElementById("btnRetourCroquis");

if (modeManagement) {
    boutonRetour.href = "management.html";
} else {
    boutonRetour.href = "croix-decisionnelle.html";
}
const boutonEffacer =
    document.getElementById("btnEffacerCroquis");

const boutonValider =
    document.getElementById("btnValiderCroquis");

const bandeau =
    document.getElementById("etatRevisionCroquis");

if (modeManagement) {
    boutonEffacer.hidden = true;
    boutonValider.hidden = false;
    bandeau.hidden = false;
    afficherEtatRevisionCroquis();
    afficherInfoCroquis();
    boutonValider.addEventListener(
        "click",
        validerCroquis
    );
}



const titre =
    document.getElementById(
        "titreCroquis"
    );

titre.textContent =
    `Croquis intervention #${intervention.numero}`;

const canvas =
    document.getElementById(
        "croquisCanvas"
    );

const ctx =
    canvas.getContext("2d");

let dessin = false;

if(intervention.dessinCroquis){

    const image =
        new Image();

    image.onload = () => {

        ctx.drawImage(
            image,
            0,
            0
        );

    };

    image.src =
        intervention.dessinCroquis;
}

canvas.addEventListener(
    "pointerdown",
    debutDessin
);

canvas.addEventListener(
    "pointermove",
    dessiner
);

canvas.addEventListener(
    "pointerup",
    finDessin
);

canvas.addEventListener(
    "pointerleave",
    finDessin
);

function debutDessin(e){

    dessin = true;

    ctx.beginPath();

    const pos =
        getCanvasPosition(
            canvas,
            e
        );

    ctx.lineTo(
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

    if(!dessin){

        return;
    }

    dessin = false;

    intervention.dessinCroquis =
        canvasContientDessin(canvas)
            ? canvas.toDataURL("image/png")
            : "";

    afficherInfoCroquis();
    sauvegarderIntervention();
}

function effacerCroquis(){

    if(
        !confirm(
            "Effacer le croquis ?"
        )
    ){
        return;
    }

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    intervention.dessinCroquis = "";

    sauvegarderIntervention();
}
function afficherEtatRevisionCroquis() {

    const etat =
        intervention.validation?.croquis || "nonCommence";

    const etats = {
        nonCommence: {
            classe: "non-commence",
            texte: "Révision non commencée"
        },
        enCours: {
            classe: "en-cours",
            texte: "Révision en cours"
        },
        termine: {
            classe: "termine",
            texte: "Révision validée"
        }
    };

    const affichage = etats[etat] || etats.nonCommence;

    bandeau.classList.remove(
        "non-commence",
        "en-cours",
        "termine"
    );

    bandeau.classList.add(affichage.classe);
    bandeau.textContent = affichage.texte;
}
function validerCroquis() {

    if (!modeManagement) {
        return;
    }

    // Sauvegarder le dessin actuel
    intervention.dessinCroquis =
        canvasContientDessin(canvas)
            ? canvas.toDataURL("image/png")
            : "";

    // Valider la révision
    intervention.validation.croquis = "termine";

    sauvegarderIntervention();

    // Retour au Management
    window.location.href = "management.html";
}
function canvasContientDessin(canvas) {

    const ctx = canvas.getContext("2d");

    const pixels = ctx.getImageData(
        0, 0, canvas.width, canvas.height
    ).data;

    for (let i = 0; i < pixels.length; i += 4) {

        const rouge = pixels[i];
        const vert = pixels[i + 1];
        const bleu = pixels[i + 2];
        const alpha = pixels[i + 3];

        if (
            alpha > 0 &&
            (rouge < 245 || vert < 245 || bleu < 245)
        ) {
            return true;
        }
    }

    return false;
}
function afficherInfoCroquis() {

    const info = document.getElementById(
        "infoCroquisAbsent"
    );

    if (!info) {
        return;
    }

    info.hidden =
        !modeManagement ||
        Boolean(intervention.dessinCroquis);
}
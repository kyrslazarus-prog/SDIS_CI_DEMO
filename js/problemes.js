console.log(
    "problemes.js chargé"
);

document.addEventListener(
    "DOMContentLoaded",
    initialiserProblemes
);

function initialiserProblemes(){

    const numero =
        getInterventionActive();

    const interventions =
        chargerInterventions();

    intervention =
        interventions.find(

            i =>
                Number(i.numero)
                ===
                Number(numero)

        );

    if(!intervention){

        alert(
            "Intervention introuvable"
        );

        return;
    }

    console.log(
        "Problèmes chargés",
        intervention
    );

    afficherEtatRevision();
    afficherProblemes();

    document.getElementById("btnValiderProblemes")
        .addEventListener("click", validerProblemes);

}
function afficherProblemes(){

    const conteneur =
        document.getElementById(
            "listeProblemes"
        );
    const problemes =
        intervention.pictogrammes.filter(
            p => p.estProbleme
        );

    if(
        !intervention.pictogrammes
        ||
        intervention.pictogrammes.length === 0
    ){

        conteneur.innerHTML =

            "Aucun problème enregistré.";

        return;
    }

    let html = "";

    intervention.pictogrammes.forEach((picto, index) => {

        if (picto.estProbleme !== true) {
            return;
        }

        // Déterminer le quadrant du problème
        const quadrant = obtenirQuadrant(
            picto.x,
            picto.y,
            1000,
            700
        );

        // Récupérer la priorité du quadrant
        const priorite =
            intervention.priorites[quadrant] || "?";


        // Rechercher les niveaux du même quadrant
        const niveaux = intervention.pictogrammes.filter(p => {
            if (p.code !== "R+X") {
                return false;
            }

            const quadrantNiveau = obtenirQuadrant(
                p.x,
                p.y,
                1000,
                700
            );

            return quadrantNiveau === quadrant;
        });

        // Préparer le texte des niveaux
        const texteNiveaux = niveaux
            .map(p => p.valeur)
            .filter(v => v !== undefined && v !== null && v !== "")
            .join(", ");



        html += `
            <div class="carteProbleme">

                <h3>
                    ${picto.icone} ${picto.code}
                </h3>

                <div class="priorite">
                    Priorité : ${priorite}
                </div>
                <div class="niveau">
                    <strong>Niveau :</strong>
                    ${texteNiveaux || "Non renseigné"}
                </div>
                <div class="quadrant">
                    <strong>Quadrant :</strong> ${quadrant}
                </div>
                <div class="description">
                    <label for="description-${index}">
                        <strong>Description :</strong>
                    </label>

                    <textarea
                        id="description-${index}"
                        class="descriptionProbleme"
                        data-index="${index}"
                        rows="4"
                    ></textarea>
                </div>
            </div>
        `;
    });


    conteneur.innerHTML = html;
    conteneur.querySelectorAll(
        ".descriptionProbleme"
    ).forEach(champ => {

        const index = Number(champ.dataset.index);

        // Charger la description existante
        champ.value =
            intervention.pictogrammes[index].description || "";

        // Enregistrer la modification
        champ.addEventListener("change", () => {

            intervention.pictogrammes[index].description =
                champ.value;

            console.log(
                "Description modifiée :",
                index,
                champ.value
            );

            sauvegarderIntervention();
        });
    });

}
function validerProblemes() {

    // Enregistrer toutes les descriptions,
    // même si le champ est encore actif.
    document.querySelectorAll(".descriptionProbleme")
        .forEach(champ => {

            const index = Number(champ.dataset.index);

            intervention.pictogrammes[index].description =
                champ.value;
        });

    // Marquer la révision comme terminée
    intervention.validation.problemes = "termine";

    // Sauvegarder l'intervention
    sauvegarderIntervention();

    // Revenir au Management
    window.location.href = "management.html";
}
function afficherEtatRevision() {

    const element = document.getElementById(
        "etatRevisionProblemes"
    );

    const etat = intervention.validation?.problemes
        || "nonCommence";

    element.classList.remove(
        "non-commence",
        "en-cours",
        "termine"
    );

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

    element.classList.add(affichage.classe);
    element.textContent = affichage.texte;
}
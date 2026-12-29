console.log("observations.js chargé");

document.addEventListener(
    "DOMContentLoaded",
    initialiserObservations
);

function initialiserObservations() {

    const numero = getInterventionActive();
    const interventions = chargerInterventions();

    intervention = interventions.find(
        i => Number(i.numero) === Number(numero)
    );

    if (!intervention) {
        alert("Intervention introuvable");
        return;
    }

    afficherTexteSourceProblemes();
    initialiserChampsObservations();
    document.getElementById("btnCopierProblemes")
        .addEventListener("click", copierTextePourIA);
    ``  
    afficherEtatRevisionObservations();

    document.getElementById("btnValiderObservations")
        .addEventListener("click", validerObservations);  
}

function afficherTexteSourceProblemes() {

    const problemes = (intervention.pictogrammes || [])
        .filter(p => p.estProbleme === true);

    const lignes = problemes.map(p => {

        const quadrant = obtenirQuadrant(
            p.x,
            p.y,
            1000,
            700
        );

        const priorite =
            intervention.priorites?.[quadrant] || "?";

        const niveaux = (intervention.pictogrammes || [])
            .filter(n =>
                n.code === "R+X" &&
                obtenirQuadrant(n.x, n.y, 1000, 700) === quadrant
            )
            .map(n => n.valeur)
            .filter(Boolean)
            .join(", ");

        return [
            `Problème : ${p.code} - ${p.libelle || ""}`,
            `Priorité : ${priorite}`,
            `Niveau : ${niveaux || "Non renseigné"}`,
            `Description : ${p.description || "Non renseignée"}`
        ].join("\n");
    });

    const consigne = `
    Tu assistes un commandant d'intervention (CI)
    dans la rédaction d'un rapport d'intervention.

    À partir des informations relevées sur le terrain,
    rédige la section "Constatations générales".

    CONSIGNES :
    - Utilise un ton professionnel, neutre et factuel.
    - Rédige des paragraphes fluides à la troisième personne.
    - Ne produis pas une simple liste de pictogrammes.
    - N'invente aucun fait, aucune cause ni aucune conséquence.
    - Ne transforme pas les problèmes en actions réalisées.
    - Respecte les informations fournies.
    - Si une information est absente ou incertaine, ne la suppose pas.

    CONTEXTE DE L'INTERVENTION :
    Type : ${intervention.type || "Non renseigné"}

    INFORMATIONS RELEVÉES :
    ${lignes.length
        ? lignes.join("\n\n")
        : "Aucun problème enregistré."}

    RÉSULTAT ATTENDU :
    Rédige uniquement la section "Constatations générales",
    prête à être relue et intégrée dans un rapport d'intervention.
    `;

    document.getElementById("texteSourceProblemes").value =
        consigne.trim();
}
function initialiserChampsObservations() {

    // Compatibilité avec les anciennes interventions
    if (!intervention.observations) {
        intervention.observations = {
            constatations: "",
            difficultes: "",
            elementsImportants: ""
        };
    }

    const champs = [
        "constatations",
        "difficultes",
        "elementsImportants"
    ];

    champs.forEach(nom => {

        const champ = document.getElementById(nom);

        champ.value = intervention.observations[nom] || "";

        champ.addEventListener("change", () => {

            intervention.observations[nom] = champ.value;

            sauvegarderIntervention();

            console.log(
                "Observation sauvegardée :",
                nom
            );
        });
    });
}
async function copierTextePourIA() {

    const texte = document.getElementById(
        "texteSourceProblemes"
    ).value;

    if (!texte.trim()) {
        alert("Aucun texte à copier.");
        return;
    }

    try {
        await navigator.clipboard.writeText(texte);

        alert("Texte copié dans le presse-papiers.");

    } catch (erreur) {

        console.error(
            "Erreur lors de la copie :",
            erreur
        );

        alert(
            "Impossible de copier automatiquement le texte."
        );
    }
}
function afficherEtatRevisionObservations() {

    const element = document.getElementById(
        "etatRevisionObservations"
    );

    const etat =
        intervention.validation?.observations || "nonCommence";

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

    element.classList.remove(
        "non-commence",
        "en-cours",
        "termine"
    );

    element.classList.add(affichage.classe);
    element.textContent = affichage.texte;
}
function validerObservations() {

    // Sauvegarder les dernières modifications
    intervention.observations.constatations =
        document.getElementById("constatations").value;

    intervention.observations.difficultes =
        document.getElementById("difficultes").value;

    intervention.observations.elementsImportants =
        document.getElementById("elementsImportants").value;

    // Marquer la révision comme terminée
    intervention.validation.observations = "termine";

    sauvegarderIntervention();

    // Retour au Management
    window.location.href = "management.html";
}
``
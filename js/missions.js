document.addEventListener(
    "DOMContentLoaded",
    initialiserMissions
);

function initialiserMissions() {

    console.log("Initialisation des missions");

    const numero = getInterventionActive();
    const interventions = chargerInterventions();

    intervention = interventions.find(
        i => Number(i.numero) === Number(numero)
    );

    if (!intervention) {
        alert("Intervention introuvable");
        return;
    }

    console.log(
        "Intervention chargée :",
        intervention
    );

    afficherEtatRevisionMissions();
    afficherRevisionMissions();
    afficherChronologieMissions();
    document.getElementById("btnValiderMissions")
        .addEventListener("click", validerMissions);
}
function afficherRevisionMissions() {

    const conteneur = document.getElementById("revisionMissions");

    if (!conteneur) {
        console.error("Zone revisionMissions introuvable");
        return;
    }

    conteneur.innerHTML = "";

    const missions = intervention.missions || [];

    if (missions.length === 0) {
        conteneur.textContent = "Aucune mission enregistrée.";
        return;
    }

    missions.forEach(mission => {

        const quadrant = obtenirQuadrant(
            mission.x,
            mission.y,
            1000,
            700
        );

        const problemes = (intervention.pictogrammes || [])
            .filter(p =>
                p.estProbleme === true &&
                obtenirQuadrant(p.x, p.y, 1000, 700) === quadrant
            );

        const carte = document.createElement("div");
        carte.className = "carteMissionRevision";

        const titre = document.createElement("h3");
        titre.textContent = mission.libelle;

        const etat = MISSION_ETATS[mission.statut];

        const statut = document.createElement("div");
        statut.className = "statutMissionRevision";
        statut.textContent = `Statut : ${etat?.libelle || mission.statut}`;
        statut.style.borderLeft =
            `5px solid ${etat?.couleur || "#999"}`;

        const contexte = document.createElement("div");
        contexte.className = "contexteMissionRevision";

        contexte.textContent = problemes.length
            ? "Problèmes : " + problemes
                .map(p => `${p.code} - ${p.description || p.libelle || ""}`)
                .join(" | ")
            : "Aucun problème identifié dans ce quadrant.";

        const label = document.createElement("label");
        label.textContent = "Description détaillée :";

        const champ = document.createElement("textarea");
        champ.className = "descriptionMission";
        champ.rows = 4;
        champ.value = mission.description || "";

        champ.addEventListener("change", () => {

            mission.description = champ.value;

            sauvegarderIntervention();

            console.log(
                "Description mission sauvegardée :",
                mission.id
            );
        });

        carte.appendChild(titre);
        carte.appendChild(statut);
        carte.appendChild(contexte);
        carte.appendChild(label);
        carte.appendChild(champ);

        conteneur.appendChild(carte);
    });
}
function afficherChronologieMissions() {

    const conteneur =
        document.getElementById("listeMissions");

    const evenements = [];

    // Rassembler les événements de toutes les missions
    (intervention.missions || []).forEach(mission => {

        const quadrant = obtenirQuadrant(
            mission.x,
            mission.y,
            1000,
            700
        );

        const problemesLies = (intervention.pictogrammes || [])
            .filter(p => {

                if (p.estProbleme !== true) {
                    return false;
                }

                return obtenirQuadrant(
                    p.x,
                    p.y,
                    1000,
                    700
                ) === quadrant;
            });

        const contexte = problemesLies.map(p => ({
            code: p.code,
            description: p.description || p.libelle || ""
        }));

        (mission.historique || []).forEach(entree => {
            evenements.push({
                missionId: mission.id,
                libelle: mission.libelle,
                etat: entree.etat,
                date: entree.date,
                quadrant: quadrant,
                contexte: contexte,
                description: mission.description || ""
            });
        });
    });

    // Trier chronologiquement
    evenements.sort((a, b) =>
        new Date(a.date) - new Date(b.date)
    );

    if (evenements.length === 0) {

        conteneur.textContent =
            "Aucun événement de mission enregistré.";

        return;
    }

    conteneur.innerHTML = "";

    evenements.forEach(evenement => {

        const etat =
            MISSION_ETATS[evenement.etat];

        const carte =
            document.createElement("div");

        carte.className = "evenementMission";

        const heure =
            document.createElement("div");

        heure.className = "heureMission";

        heure.textContent =
            new Date(evenement.date)
                .toLocaleTimeString("fr-CH", {
                    hour: "2-digit",
                    minute: "2-digit"
                });

        const details =
            document.createElement("div");

        details.className = "detailsMission";

        const titre =
            document.createElement("strong");

        titre.textContent = evenement.libelle;

        const statut =
            document.createElement("div");

        statut.textContent = etat
            ? etat.libelle
            : evenement.etat;

        statut.style.borderLeft =
            `5px solid ${etat?.couleur || "#999"}`;

        statut.style.paddingLeft = "10px";

        details.appendChild(titre);
        details.appendChild(statut);
        const contexteElement = document.createElement("div");
        contexteElement.className = "contexteMission";

        const problemesTexte = evenement.contexte.length > 0
            ? evenement.contexte
                .map(p => `${p.code} : ${p.description}`)
                .join(" | ")
            : "Aucun problème identifié dans ce quadrant";

        contexteElement.textContent =
            `Problème(s) : ${problemesTexte}`;

        const quadrantElement = document.createElement("div");
        quadrantElement.className = "quadrantMission";
        quadrantElement.textContent =
            `Quadrant : ${evenement.quadrant}`;

        details.appendChild(contexteElement);
        details.appendChild(quadrantElement);
        if (evenement.description.trim()) {

            const descriptionElement =
                document.createElement("div");

            descriptionElement.className =
                "descriptionChronologieMission";

            const titreDescription =
                document.createElement("strong");

            titreDescription.textContent =
                "Complément de révision :";

            const texteDescription =
                document.createElement("div");

            texteDescription.textContent =
                evenement.description;

            descriptionElement.appendChild(titreDescription);
            descriptionElement.appendChild(texteDescription);

            details.appendChild(descriptionElement);
        }    

        carte.appendChild(heure);
        carte.appendChild(details);

        conteneur.appendChild(carte);
    });
}
function afficherEtatRevisionMissions() {

    const element = document.getElementById(
        "etatRevisionMissions"
    );

    const etat =
        intervention.validation?.missions || "nonCommence";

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
function validerMissions() {

    // Sauvegarder les descriptions encore en cours de saisie
    const champs = document.querySelectorAll(
        ".descriptionMission"
    );

    const missions = intervention.missions || [];

    champs.forEach((champ, index) => {

        if (missions[index]) {
            missions[index].description = champ.value;
        }
    });

    // Valider la révision
    intervention.validation.missions = "termine";

    sauvegarderIntervention();

    window.location.href = "management.html";
}
console.log("missions.js chargé");
console.log("contacts.js chargé");

document.addEventListener(
    "DOMContentLoaded",
    initialiserContacts
);

function initialiserContacts() {

    const numero = getInterventionActive();
    const interventions = chargerInterventions();

    intervention = interventions.find(
        i => Number(i.numero) === Number(numero)
    );

    if (!intervention) {
        alert("Intervention introuvable");
        return;
    }

    afficherEtatRevisionContacts();
    afficherContacts();

    document.getElementById("btnValiderContacts")
        .addEventListener("click", validerContacts);

}

function afficherContacts() {

    const conteneur = document.getElementById("listeContacts");
    conteneur.innerHTML = "";

    const contacts = intervention.contacts || [];

    if (contacts.length === 0) {
        conteneur.textContent = "Aucun contact enregistré.";
        return;
    }

    contacts.forEach(contact => {

        const carte = document.createElement("div");
        carte.className = "carteContact";

        const titre = document.createElement("h3");
        titre.textContent = contact.type || "Contact";
        carte.appendChild(titre);

        // Fonction locale pour créer un champ modifiable
        function ajouterChamp(libelle, propriete, type = "text") {

            const groupe = document.createElement("div");
            groupe.className = "champContact";

            const label = document.createElement("label");
            label.textContent = libelle;

            const champ = document.createElement("input");
            champ.type = type;
            champ.value = contact[propriete] || "";

            champ.addEventListener("change", () => {

                contact[propriete] = champ.value;

                if (propriete === "type") {
                    titre.textContent = champ.value || "Contact";
                }

                sauvegarderIntervention();
            });

            groupe.appendChild(label);
            groupe.appendChild(champ);
            carte.appendChild(groupe);
        }
        // Type de contact : menu déroulant
        const groupeType = document.createElement("div");
        groupeType.className = "champContact";

        const labelType = document.createElement("label");
        labelType.textContent = "Type de contact";

        const selectType = document.createElement("select");

        const typesContact = [
            "Victime",
            "Témoin",
            "Requérant",
            "Propriétaire",
            "Locataire",
            "Responsable",
            "Autre"
        ];

        typesContact.forEach(type => {

            const option = document.createElement("option");

            option.value = type;
            option.textContent = type;

            selectType.appendChild(option);
        });

        // Sélectionner le type enregistré
        selectType.value = contact.type || "Victime";

        // Sauvegarder les modifications
        selectType.addEventListener("change", () => {

            contact.type = selectType.value;

            titre.textContent = contact.type;

            sauvegarderIntervention();
        });

        groupeType.appendChild(labelType);
        groupeType.appendChild(selectType);

        carte.appendChild(groupeType);    

        // Informations du contact  
        ajouterChamp("Nom et prénom", "nomPrenom");
        ajouterChamp("Adresse", "adresse");
        ajouterChamp("Téléphone", "telephone", "tel");

        // Commentaire complémentaire
        const groupeCommentaire = document.createElement("div");
        groupeCommentaire.className = "champContact";

        const labelCommentaire = document.createElement("label");
        labelCommentaire.textContent = "Commentaire complémentaire";

        const commentaire = document.createElement("textarea");
        commentaire.rows = 4;
        commentaire.value = contact.commentaire || "";

        commentaire.addEventListener("change", () => {
            contact.commentaire = commentaire.value;
            sauvegarderIntervention();
        });

        groupeCommentaire.appendChild(labelCommentaire);
        groupeCommentaire.appendChild(commentaire);
        carte.appendChild(groupeCommentaire);

        // Note manuscrite conservée en lecture seule
        if (contact.commentaireManuscrit) {

            const sousTitre = document.createElement("strong");
            sousTitre.textContent = "Note manuscrite :";

            const image = document.createElement("img");
            image.src = contact.commentaireManuscrit;
            image.alt = "Note manuscrite du contact";
            image.className = "noteContactImage";

            carte.appendChild(sousTitre);
            carte.appendChild(image);
        }

        conteneur.appendChild(carte);
    });
}
function afficherEtatRevisionContacts() {

    const element = document.getElementById(
        "etatRevisionContacts"
    );

    const etat =
        intervention.validation?.contacts || "nonCommence";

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
function validerContacts() {

    // Enregistrer les dernières modifications
    document.querySelectorAll(".champContact input, .champContact select, .champContact textarea")
        .forEach(champ => {
            champ.dispatchEvent(new Event("change"));
        });

    // Marquer la révision comme terminée
    intervention.validation.contacts = "termine";

    // Sauvegarder
    sauvegarderIntervention();

    // Retour au Management
    window.location.href = "management.html";
}
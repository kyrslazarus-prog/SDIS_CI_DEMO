function RapportIntervention(numero){

    const interventions =
        chargerInterventions();

    const intervention =
        interventions.find(
            x => x.numero == numero
        );

    if(!intervention){
        return;
    }

    genererRapportPDF(
        intervention
    );
}

function ajouterTitre(doc,titre,y){

    doc.setFontSize(14);

    doc.setFont(
        "helvetica",
        "bold"
    );

    doc.text(
        titre,
        105,
        y,
        {align:"center"}
    );

    doc.line(
        20,
        y+2,
        190,
        y+2
    );

    return y + 10;
}

function genererRapportPDF(intervention){

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    const sections = [
        "problemes",
        "missions",
        "contacts",
        "croquis",
        "observations"
    ];

    const managementValide = sections.every(
        section =>
            intervention.validation?.[section] === "termine"
    );

    const rapportDefinitif =
        intervention.statut === "cloturee";

    const statutRapport =
        rapportDefinitif
            ? "DÉFINITIF"
            : "PROVISOIRE";

    let y = 20;

    const pageWidth =
        doc.internal.pageSize.getWidth();

    const centre =
        pageWidth / 2;

    // ==================================================
    // TITRE
    // ==================================================

    doc.setFontSize(18);

    doc.setFont(
        "helvetica",
        "bold"
    );

    doc.text(
        "Rapport d'intervention",
        centre,
        y,
        { align:"center" }
    );

    y += 9;

    doc.setFontSize(11);

    doc.setTextColor(
        rapportDefinitif ? 30 : 180,
        rapportDefinitif ? 120 : 90,
        30
    );

    doc.text(
        statutRapport,
        centre,
        y,
        { align: "center" }
    );

    doc.setTextColor(0);

    y += 6;

    doc.setFontSize(14);

    doc.text(
        intervention.type,
        centre,
        y,
        { align:"center" }
    );

    y += 8;

    doc.setFontSize(10);

    doc.setFont(
        "helvetica",
        "normal"
    );

    doc.text(
        formaterDate(
            intervention.dateOuverture
        ),
        centre,
        y,
        { align:"center" }
    );

    y += 10;

    doc.line(
        20,
        y,
        190,
        y
    );

    y += 15;

    // ==================================================
    // CONSTATATIONS GÉNÉRALES
    // ==================================================

    const constatations =
        intervention.observations?.constatations || "";

    if (constatations.trim()) {

        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);

        doc.text(
            "Constatations générales",
            20,
            y
        );

        y += 10;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);

        const lignes = doc.splitTextToSize(
            constatations,
            pageWidth - 40
        );

        lignes.forEach(ligne => {

            if (y > 275) {
                doc.addPage();
                y = 20;
            }

            doc.text(ligne, 20, y);
            y += 6;
        });

        y += 10;
    }

    // ==================================================
    // PROBLÈMES IDENTIFIÉS
    // ==================================================

    const problemes = (intervention.pictogrammes || [])
        .filter(p => p.estProbleme === true);

    if (problemes.length > 0) {

        // Vérifier la place pour le titre
        if (y > 265) {
            doc.addPage();
            y = 20;
        }

        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(0);

        doc.text("Problèmes identifiés", 20, y);

        y += 12;

        problemes.forEach(picto => {

            // Déterminer le quadrant
            const quadrant = obtenirQuadrant(
                picto.x,
                picto.y,
                1000,
                700
            );

            // Récupérer la priorité
            const priorite =
                intervention.priorites?.[quadrant] || "?";

            // Rechercher les niveaux du quadrant
            const niveaux = (intervention.pictogrammes || [])
                .filter(p =>
                    p.code === "R+X" &&
                    obtenirQuadrant(
                        p.x,
                        p.y,
                        1000,
                        700
                    ) === quadrant
                )
                .map(p => p.valeur)
                .filter(Boolean)
                .join(", ");

            // Préparer la description
            const description =
                picto.description || "Aucune description";

            const lignesDescription = doc.splitTextToSize(
                description,
                pageWidth - 50
            );

            // Fonction locale de saut de page
            function verifierPage(hauteur) {
                if (y + hauteur > 275) {
                    doc.addPage();
                    y = 20;
                }
            }

            // Titre du problème
            verifierPage(20);

            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);

            doc.text(
                `${picto.code} - ${picto.libelle || ""}`,
                20,
                y
            );

            y += 7;

            // Priorité et niveau
            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);

            verifierPage(7);

            doc.text(
                `Priorité : ${priorite}`,
                25,
                y
            );

            y += 6;

            verifierPage(7);

            doc.text(
                `Niveau : ${niveaux || "Non renseigné"}`,
                25,
                y
            );

            y += 8;

            // Description sur plusieurs lignes
            lignesDescription.forEach(ligne => {

                verifierPage(6);

                doc.text(ligne, 25, y);

                y += 6;
            });

            y += 5;

            // Séparation entre problèmes
            verifierPage(8);

            doc.setDrawColor(180);

            doc.line(
                20,
                y,
                pageWidth - 20,
                y
            );

            y += 10;
        });
    }

    // ==================================================
    // SYNTHÈSE DES MISSIONS
    // ==================================================

    const missions = intervention.missions || [];

    if (missions.length > 0) {

        // Vérifier la place pour le titre
        if (y + 20 > 275) {
            doc.addPage();
            y = 20;
        }

        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(0);

        doc.text("Synthèse des missions", 20, y);
        y += 12;

        missions.forEach(mission => {

            const quadrant = obtenirQuadrant(
                mission.x,
                mission.y,
                1000,
                700
            );

            // Problèmes situés dans le même quadrant
            const problemesLies = (intervention.pictogrammes || [])
                .filter(p =>
                    p.estProbleme === true &&
                    obtenirQuadrant(
                        p.x,
                        p.y,
                        1000,
                        700
                    ) === quadrant
                );

            const contexte = problemesLies.length
                ? problemesLies
                    .map(p => p.code)
                    .join(", ")
                : "Aucun problème associé";

            // Libellé de l'état opérationnel
            const etatsMission = {
                prepare: "Préparé",
                ordonne: "Ordonné",
                encours: "En cours",
                termine: "Terminé"
            };

            const statut =
                etatsMission[mission.statut] || mission.statut;

            // Description enrichie pendant le Management
            const description =
                mission.description || "Aucune description";

            const lignesDescription = doc.splitTextToSize(
                description,
                pageWidth - 50
            );

            function verifierPage(hauteur) {
                if (y + hauteur > 275) {
                    doc.addPage();
                    y = 20;
                }
            }

            // Nom de la mission
            verifierPage(20);

            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);

            doc.text(
                mission.libelle || "Mission sans nom",
                20,
                y
            );

            y += 7;

            // Statut
            verifierPage(7);

            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);

            doc.text(
                `Statut : ${statut}`,
                25,
                y
            );

            y += 6;

            // Contexte
            verifierPage(7);

            doc.text(
                `Problèmes associés : ${contexte}`,
                25,
                y
            );

            y += 8;

            // Description détaillée
            lignesDescription.forEach(ligne => {

                verifierPage(6);

                doc.text(ligne, 25, y);
                y += 6;
            });

            y += 5;

            // Séparation entre missions
            verifierPage(8);

            doc.setDrawColor(180);

            doc.line(
                20,
                y,
                pageWidth - 20,
                y
            );

            y += 10;
        });
    }
    // ==================================================
    // CHRONOLOGIE DES MISSIONS
    // ==================================================

    const evenementsMissions = [];

    (intervention.missions || []).forEach(mission => {
        (mission.historique || [])
            .filter(entree => entree.etat !== "prepare")
            .forEach(entree => {

                evenementsMissions.push({
                    date: entree.date,
                    libelle: mission.libelle,
                    etat: entree.etat
                });
            });
    });

    // Trier tous les événements par date
    evenementsMissions.sort(
        (a, b) => new Date(a.date) - new Date(b.date)
    );

    if (evenementsMissions.length > 0) {

        if (y + 20 > 275) {
            doc.addPage();
            y = 20;
        }

        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(0);

        doc.text("Déroulement chronologique des missions", 20, y);

        y += 12;

        const libellesEtats = {
            prepare: "Préparé",
            ordonne: "Ordonné",
            encours: "En cours",
            termine: "Terminé"
        };

        evenementsMissions.forEach(evenement => {

            const date = new Date(evenement.date);

            const heure = date.toLocaleTimeString("fr-CH", {
                hour: "2-digit",
                minute: "2-digit"
            });

            const statut =
                libellesEtats[evenement.etat] || evenement.etat;

            const texte =
                `${heure} - ${evenement.libelle} : ${statut}`;

            const lignes = doc.splitTextToSize(
                texte,
                pageWidth - 40
            );

            const hauteurBloc = lignes.length * 6 + 6;

            // Garder chaque événement sur la même page
            if (y + hauteurBloc > 275) {
                doc.addPage();
                y = 20;
            }

            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);

            lignes.forEach(ligne => {
                doc.text(ligne, 20, y);
                y += 6;
            });
            y += 8;
        });
    }
    // ==================================================
    // OBSERVATIONS COMPLÉMENTAIRES
    // ==================================================

    const observationsComplementaires = [
        {
            titre: "Difficultés rencontrées",
            texte: intervention.observations?.difficultes || ""
        },
        {
            titre: "Éléments importants",
            texte: intervention.observations?.elementsImportants || ""
        }
    ];

    observationsComplementaires.forEach(section => {

        if (!section.texte.trim()) {
            return;
        }

        // Vérifier la place pour le titre
        if (y + 25 > 275) {
            doc.addPage();
            y = 20;
        }

        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(0);

        doc.text(section.titre, 20, y);
        y += 10;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);

        const lignes = doc.splitTextToSize(
            section.texte,
            pageWidth - 40
        );

        lignes.forEach(ligne => {

            if (y + 6 > 275) {
                doc.addPage();
                y = 20;
            }

            doc.text(ligne, 20, y);
            y += 6;
        });

        y += 10;
    });


    // ==================================================
    // CONTACTS
    // ==================================================

    const contacts = intervention.contacts || [];

    if (contacts.length > 0) {

        // Vérifier la place pour le titre
        if (y + 25 > 275) {
            doc.addPage();
            y = 20;
        }

        // Titre de section
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(0);

        doc.text("Contacts", 20, y);
        y += 12;

        // Fonction locale de gestion des pages
        function verifierPageContact(hauteur) {

            if (y + hauteur > 275) {
                doc.addPage();
                y = 20;
            }
        }

        // Afficher un texte sur plusieurs lignes
        function ajouterTexteContact(texte, x = 25, taille = 10) {

            doc.setFontSize(taille);

            const lignes = doc.splitTextToSize(
                String(texte),
                pageWidth - x - 20
            );

            lignes.forEach(ligne => {

                verifierPageContact(6);

                doc.text(ligne, x, y);
                y += 6;
            });
        }

        contacts.forEach(contact => {

            // ==========================================
            // TITRE DU CONTACT
            // ==========================================

            verifierPageContact(25);

            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.setTextColor(0);

            doc.text(
                contact.type || "Contact",
                20,
                y
            );

            y += 8;

            // ==========================================
            // COORDONNÉES
            // ==========================================

            doc.setFont("helvetica", "normal");

            if (contact.nomPrenom) {
                ajouterTexteContact(
                    `Nom : ${contact.nomPrenom}`
                );
            }

            if (contact.adresse) {
                ajouterTexteContact(
                    `Adresse : ${contact.adresse}`
                );
            }

            if (contact.telephone) {
                ajouterTexteContact(
                    `Téléphone : ${contact.telephone}`
                );
            }

            // ==========================================
            // COMMENTAIRE COMPLÉMENTAIRE
            // ==========================================

            if (
                contact.commentaire &&
                contact.commentaire.trim()
            ) {

                verifierPageContact(15);

                y += 4;

                doc.setFont("helvetica", "bold");
                doc.setFontSize(10);

                doc.text("Commentaire :", 25, y);
                y += 7;

                doc.setFont("helvetica", "normal");

                ajouterTexteContact(
                    contact.commentaire,
                    25,
                    10
                );
            }

            // ==========================================
            // NOTE MANUSCRITE
            // ==========================================

            if (
                contact.commentaireManuscrit &&
                contact.commentaireManuscrit.startsWith(
                    "data:image/png"
                )
            ) {

                const imageNote =
                    contact.commentaireManuscrit;

                const dimensions =
                    doc.getImageProperties(imageNote);

                const largeurMax = pageWidth - 50;
                const hauteurMax = 100;

                const ratio = Math.min(
                    largeurMax / dimensions.width,
                    hauteurMax / dimensions.height
                );

                const largeurImage =
                    dimensions.width * ratio;

                const hauteurImage =
                    dimensions.height * ratio;

                // Garder le titre et l'image ensemble
                verifierPageContact(
                    hauteurImage + 18
                );

                y += 4;

                doc.setFont("helvetica", "bold");
                doc.setFontSize(10);

                doc.text(
                    "Note manuscrite :",
                    25,
                    y
                );

                y += 7;

                doc.addImage(
                    imageNote,
                    "PNG",
                    25,
                    y,
                    largeurImage,
                    hauteurImage
                );

                y += hauteurImage + 8;
            }

            // ==========================================
            // SÉPARATION
            // ==========================================

            verifierPageContact(12);

            y += 4;

            doc.setDrawColor(180);

            doc.line(
                20,
                y,
                pageWidth - 20,
                y
            );

            y += 10;
        });
    }
   
    // ==================================================
    // CROQUIS - PAGE DÉDIÉE
    // ==================================================

    if (intervention.dessinCroquis) {

        // Nouvelle page
        doc.addPage();
        y = 20;

        // Titre
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(0);

        doc.text(
            "Croquis de l'intervention",
            centre,
            y,
            { align: "center" }
        );

        y += 15;

        // Dimensions réelles de l'image
        const dimensions = doc.getImageProperties(
            intervention.dessinCroquis
        );

        // Zone disponible sur la page
        const largeurMax = pageWidth - 30;
        const hauteurMax = 230;

        // Calcul du ratio pour conserver les proportions
        const ratio = Math.min(
            largeurMax / dimensions.width,
            hauteurMax / dimensions.height
        );

        const largeurImage = dimensions.width * ratio;
        const hauteurImage = dimensions.height * ratio;

        // Centrage horizontal
        const xImage = (pageWidth - largeurImage) / 2;

        // Ajouter l'image
        doc.addImage(
            intervention.dessinCroquis,
            "PNG",
            xImage,
            y,
            largeurImage,
            hauteurImage
        );

        y += hauteurImage + 10;
    }

    // ==================================================
    // ANNEXE - CROIX DÉCISIONNELLE
    // ==================================================

    if (intervention.dessinCroix) {

        // Nouvelle page dédiée à l'annexe
        doc.addPage();
        y = 20;

        // Titre
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(0);

        doc.text(
            "Annexe - Croix décisionnelle",
            centre,
            y,
            { align: "center" }
        );

        y += 15;

        // Dimensions originales de l'image
        const dimensions = doc.getImageProperties(
            intervention.dessinCroix
        );

        // Espace disponible sur la page
        const largeurMax = pageWidth - 30;
        const hauteurMax = 230;

        // Conserver les proportions
        const ratio = Math.min(
            largeurMax / dimensions.width,
            hauteurMax / dimensions.height
        );

        const largeurImage = dimensions.width * ratio;
        const hauteurImage = dimensions.height * ratio;

        // Centrage horizontal
        const xImage =
            (pageWidth - largeurImage) / 2;

        // Ajouter la croix
        doc.addImage(
            intervention.dessinCroix,
            "PNG",
            xImage,
            y,
            largeurImage,
            hauteurImage
        );
        // ==================================================
        // PRIORITÉS SUR LA CROIX PDF
        // ==================================================

        // Centre de l'image
        const centreX = xImage + largeurImage / 2;
        const centreY = y + hauteurImage / 2;

        // Taille proposée pour les priorités
        const taillePriorite = 9;

        // Espacement autour du centre
        const decalage = 10;

        // Valeurs enregistrées
        const priorites = intervention.priorites || {};

        // Fonction d'affichage
        function dessinerPrioritePDF(valeur, x, yPosition) {

            doc.setFillColor(255, 255, 255);
            doc.setDrawColor(0);
            doc.setLineWidth(0.3);

            doc.circle(
                x,
                yPosition,
                taillePriorite / 2,
                "FD"
            );

            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.setTextColor(0);

            doc.text(
                String(valeur || "?"),
                x,
                yPosition + 1.5,
                { align: "center" }
            );
        }

        // Nord
        dessinerPrioritePDF(
            priorites.nord,
            centreX,
            centreY - decalage
        );

        // Est
        dessinerPrioritePDF(
            priorites.est,
            centreX + decalage,
            centreY
        );

        // Sud
        dessinerPrioritePDF(
            priorites.sud,
            centreX,
            centreY + decalage
        );

        // Ouest
        dessinerPrioritePDF(
            priorites.ouest,
            centreX - decalage,
            centreY
        );
        y += hauteurImage + 10;
    }

    // ==================================================
    // PIED DE PAGE ET PAGINATION
    // ==================================================

    const nombrePages = doc.internal.getNumberOfPages();

    const hauteurPage = doc.internal.pageSize.getHeight();

    for (let page = 1; page <= nombrePages; page++) {

        doc.setPage(page);

        // Ligne de séparation
        doc.setDrawColor(180);
        doc.setLineWidth(0.2);

        doc.line(
            15,
            hauteurPage - 17,
            pageWidth - 15,
            hauteurPage - 17
        );

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(120);

        // Gauche : application et version
        doc.text(
            `${APP_NAME} ${VERSION}`,
            15,
            hauteurPage - 11
        );

        // Centre : numéro d'intervention
        doc.text(
            `Intervention n° ${intervention.numero}`,
            centre,
            hauteurPage - 11,
            { align: "center" }
        );

        // Droite : pagination
        doc.text(
            `Page ${page} / ${nombrePages}`,
            pageWidth - 15,
            hauteurPage - 11,
            { align: "right" }
        );
    }

    doc.save(
        `Intervention_${intervention.numero}.pdf`
    );
}
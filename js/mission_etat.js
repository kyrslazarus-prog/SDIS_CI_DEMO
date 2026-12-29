const MISSION_ETATS = {

    prepare: {
        id: "prepare",
        libelle: "Préparé",
        couleur: "#ffffff",
        sequence: 1,
        description: "Mission préparée, en attente d'ordre."
    },

    ordonne: {
        id: "ordonne",
        libelle: "Ordonné",
        couleur: "#3498db",
        sequence: 2,
        description: "Mission ordonnée, en attente d'exécution."
    },

    encours: {
        id: "encours",
        libelle: "En cours",
        couleur: "#f1c40f",
        sequence: 3,
        description: "Mission en cours d'exécution."
    },

    termine: {
        id: "termine",
        libelle: "Terminé",
        couleur: "#27ae60",
        sequence: 4,
        description: "Mission terminée."
    }

};


function obtenirEtatMissionSuivant(statut) {

    const etatActuel = MISSION_ETATS[statut];

    if (!etatActuel) {
        return null;
    }

    return Object.values(MISSION_ETATS).find(
        etat => etat.sequence === etatActuel.sequence + 1
    ) || null;
}
document.addEventListener(
    "DOMContentLoaded",
    afficherObservations
);


function genererObservations(){

    if(
        !intervention.pictogrammes
    ){
        return [];
    }

    return intervention.pictogrammes
        .filter(
            p => p.description
            && p.description.trim() !== ""
        )
        .map(
            p => ({
                code: p.code,
                texte: p.description
            })
        );

}

function afficherObservations(){

    const container =
        document.getElementById(
            "observationsGenerées"
        );

    const observations =
        genererObservations();

    if(
        observations.length === 0
    ){

        container.innerHTML = `

            <p>
                Aucune observation disponible.
            </p>

        `;

        return;
    }

    let html = "<ul>";

    observations.forEach(o => {

        html += `

            <li>

                <strong>
                    ${o.code}
                </strong>

                :
                ${o.texte}

            </li>

        `;

    });

    html += "</ul>";

    container.innerHTML =
        html;

}
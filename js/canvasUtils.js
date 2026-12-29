function getCanvasPosition(
    canvas,
    event
){

    const rect =
        canvas.getBoundingClientRect();

    return {

        x:
            (event.clientX - rect.left)
            * canvas.width
            / rect.width,

        y:
            (event.clientY - rect.top)
            * canvas.height
            / rect.height
    };
}

function effacerCanvas(
    canvas,
    ctx
){

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );
}

function obtenirQuadrant(x, y, largeur, hauteur) {

    const cx = largeur / 2;
    const cy = hauteur / 2;

    // Coordonnées normalisées par rapport au centre
    const dx = (x - cx) / cx;
    const dy = (y - cy) / cy;

    if (Math.abs(dy) >= Math.abs(dx)) {
        return dy < 0 ? "nord" : "sud";
    }

    return dx < 0 ? "ouest" : "est";
}

console.log("CanvasUtils.js chargé");
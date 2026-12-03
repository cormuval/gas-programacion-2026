function EliminarFilasProg2027() {
    const ID_HOJA_ESTABLECIMIENTOS = "1xVWBfmaSKHajoiw95Vg9Z1KJevPRm_-Ll4XIrYc3cmU";

    // 1. Obtener la lista de establecimientos
    let tablaEstablecimientos = obtenerListaEstablecimientos(ID_HOJA_ESTABLECIMIENTOS);

    // 2. Recorrer la lista
    for (let i = 1; i < tablaEstablecimientos.length; i++) {
        let urlDestino = tablaEstablecimientos[i][5]; // Enlace en la columna F
        
        if (urlDestino && urlDestino.trim() !== "") {
            try {
                let destino = SpreadsheetApp.openByUrl(urlDestino);
                
                // Llamamos a la función utilitaria para eliminar las filas
                eliminarFilasEnHoja(destino, "PROG 2027");
                
                Logger.log("✅ Filas eliminadas en: " + tablaEstablecimientos[i][0]);
            } catch (error) {
                Logger.log("❌ Error en " + tablaEstablecimientos[i][0] + ": " + error.message);
            }
        }
    }
}

// 🔹 Función utilitaria: Elimina filas específicas de abajo hacia arriba
function eliminarFilasEnHoja(destino, nombreHoja) {
    const hojaDestino = destino.getSheetByName(nombreHoja);

    if (!hojaDestino) {
        Logger.log("⚠️ No se encontró la hoja '" + nombreHoja + "' en " + destino.getName());
        return;
    }

    try {
        // MUY IMPORTANTE: Eliminar SIEMPRE desde la fila más alta hacia la más baja.
        
        // 1. Eliminar filas 325 a 328 (Inicio: 325, Cantidad: 4 filas)
        hojaDestino.deleteRows(322, 4);
        
        // 2. Eliminar filas 317 a 320 (Inicio: 317, Cantidad: 4 filas)
        hojaDestino.deleteRows(314, 4);

    } catch (e) {
        Logger.log("⚠️ Error al intentar eliminar filas en " + destino.getName() + ": " + e.message);
    }
}
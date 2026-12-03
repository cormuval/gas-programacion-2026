function MigrarSoloFormulas(nuevosNombres) {
    const ID_PLANTILLA_ORIGEN = "1TxvWlk0cu2mFzB-wCmke2Kj_iFByJYfzN5y1J_18mW0";
    const ID_HOJA_ESTABLECIMIENTOS = "1xVWBfmaSKHajoiw95Vg9Z1KJevPRm_-Ll4XIrYc3cmU";

    let tablaEstablecimientos = obtenerListaEstablecimientos(ID_HOJA_ESTABLECIMIENTOS);
    let origen = SpreadsheetApp.openById(ID_PLANTILLA_ORIGEN);

    // Actualizar los nombres de los establecimientos
    for (let i = 1; i < tablaEstablecimientos.length; i++) {
        let urlDestino = tablaEstablecimientos[i][5];
        
        // Validación para evitar errores si hay filas vacías en la columna de links
        if (urlDestino && urlDestino !== "") {
            let destino = SpreadsheetApp.openByUrl(urlDestino);
            migracionFormulaPob(origen, destino);
            Logger.log(tablaEstablecimientos[i][0] + " ha sido Migrado!");
        }
    }
}

function migracionFormulaPob(origen, destino) {
    // Copiar el rango completo D8:DA81 de la hoja "PoblaSimpleHom" incluyendo fórmulas y valores planos
    copiarDatosYFormulas(origen, destino, "PoblaSimpleHom", "E10:DA73", "E10:DA73");
}

// 🔹 Función utilitaria corregida: Copia FÓRMULAS y DATOS PLANOS entre archivos
function copiarDatosYFormulas(origen, destino, nombreHoja, rangoOrigen, rangoDestino) {
    const hojaOrigen = origen.getSheetByName(nombreHoja);
    const hojaDestino = destino.getSheetByName(nombreHoja);

    if (!hojaOrigen || !hojaDestino) {
        Logger.log("❌ No se encontró la hoja '" + nombreHoja + "' en alguno de los archivos.");
        return;
    }

    const rangoOr = hojaOrigen.getRange(rangoOrigen);
    
    // 1. Obtenemos ambas matrices: los datos planos y las fórmulas
    const valores = rangoOr.getValues();
    const formulas = rangoOr.getFormulas();

    // 2. Creamos un nuevo arreglo para combinar ambos
    const datosFinales = [];

    // 3. Recorremos fila por fila y columna por columna
    for (let f = 0; f < valores.length; f++) {
        let fila = [];
        for (let c = 0; c < valores[f].length; c++) {
            // Si la celda original tiene una fórmula (no está vacía), usamos la fórmula.
            // Si no tiene fórmula, usamos el valor plano.
            if (formulas[f][c] !== "") {
                fila.push(formulas[f][c]);
            } else {
                fila.push(valores[f][c]);
            }
        }
        datosFinales.push(fila);
    }

    // 4. Pegamos el arreglo combinado en el destino usando setValues()
    hojaDestino.getRange(rangoDestino).setValues(datosFinales);

    Logger.log("✅ Datos y fórmulas copiados de " + origen.getName() + " a " + destino.getName());
}
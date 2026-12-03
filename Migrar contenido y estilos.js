function MigrarSoloEncabezados() {
    const ID_PLANTILLA_ORIGEN = "1TxvWlk0cu2mFzB-wCmke2Kj_iFByJYfzN5y1J_18mW0";
    const ID_HOJA_ESTABLECIMIENTOS = "1xVWBfmaSKHajoiw95Vg9Z1KJevPRm_-Ll4XIrYc3cmU";

    let tablaEstablecimientos = obtenerListaEstablecimientos(ID_HOJA_ESTABLECIMIENTOS);
    let origen = SpreadsheetApp.openById(ID_PLANTILLA_ORIGEN);

    const RANGO_ENCABEZADOS = "C4:I4"; 
    const NOMBRE_HOJA = "HORAS PROGRAMAS";

    for (let i = 1; i < tablaEstablecimientos.length; i++) {
        let urlDestino = tablaEstablecimientos[i][5];
        
        if (urlDestino && urlDestino.trim() !== "") {
            try {
                let destino = SpreadsheetApp.openByUrl(urlDestino);
                copiarEncabezadosCompletos(origen, destino, NOMBRE_HOJA, RANGO_ENCABEZADOS);
                Logger.log("✅ Encabezados copiados en: " + tablaEstablecimientos[i][0]);
            } catch (error) {
                Logger.log("❌ Error en " + tablaEstablecimientos[i][0] + ": " + error.message);
            }
        }
    }
}

// 🔹 Función utilitaria: Copia datos, fórmulas, celdas combinadas, colores y texto enriquecido (multicolor)
function copiarEncabezadosCompletos(origen, destino, nombreHoja, rangoA1) {
    const hojaOrigen = origen.getSheetByName(nombreHoja);
    const hojaDestino = destino.getSheetByName(nombreHoja);

    if (!hojaOrigen || !hojaDestino) {
        Logger.log("⚠️ No se encontró la hoja '" + nombreHoja + "' en alguno de los archivos.");
        return;
    }

    const rangoOr = hojaOrigen.getRange(rangoA1);
    const rangoDes = hojaDestino.getRange(rangoA1);
    
    // --- 1. COPIAR DATOS Y FÓRMULAS ---
    const valores = rangoOr.getValues();
    const formulas = rangoOr.getFormulas();
    const richTexts = rangoOr.getRichTextValues();
    const datosFinales = [];

    for (let f = 0; f < valores.length; f++) {
        let fila = [];
        for (let c = 0; c < valores[f].length; c++) {
            if (formulas[f][c] !== "") {
                fila.push(formulas[f][c]);
            } else {
                fila.push(valores[f][c]);
            }
        }
        datosFinales.push(fila);
    }
    rangoDes.setValues(datosFinales);

    // --- 2. COPIAR FORMATO VISUAL GENERAL ---
    rangoDes.setBackgrounds(rangoOr.getBackgrounds());
    rangoDes.setFontColors(rangoOr.getFontColors());
    rangoDes.setFontWeights(rangoOr.getFontWeights());
    rangoDes.setFontSizes(rangoOr.getFontSizes());
    rangoDes.setHorizontalAlignments(rangoOr.getHorizontalAlignments());
    rangoDes.setVerticalAlignments(rangoOr.getVerticalAlignments());
    rangoDes.setWraps(rangoOr.getWraps()); // Mantiene el ajuste de línea del encabezado

    // --- 3. COPIAR TEXTO ENRIQUECIDO (Múltiples colores dentro de una misma celda) ---
    const filaInicio = rangoDes.getRow();
    const colInicio = rangoDes.getColumn();

    for (let f = 0; f < valores.length; f++) {
        for (let c = 0; c < valores[f].length; c++) {
            // Solo se aplica en celdas con texto plano (sin fórmulas ni números) que tengan más de un estilo/color
            if (formulas[f][c] === "" && typeof valores[f][c] === "string" && valores[f][c] !== "") {
                const textoEnriquecido = richTexts[f][c];
                if (textoEnriquecido && textoEnriquecido.getRuns().length > 1) {
                    hojaDestino.getRange(filaInicio + f, colInicio + c).setRichTextValue(textoEnriquecido);
                }
            }
        }
    }

    // --- 4. COPIAR CELDAS COMBINADAS ---
    rangoDes.breakApart();
    const celdasCombinadas = rangoOr.getMergedRanges();
    
    for (let i = 0; i < celdasCombinadas.length; i++) {
        hojaDestino.getRange(celdasCombinadas[i].getA1Notation()).merge();
    }
}
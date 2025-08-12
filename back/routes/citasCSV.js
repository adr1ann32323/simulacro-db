import express from "express";
import multer from "multer";
import csv from "csv-parser";
import fs from "fs";

const router = express.Router();
const upload = multer({ dest: "uploads/" });


//--------------------------------------------------------------------------------------------------------------
router.post("/", upload.single("archivo"), async (req, res) => {
    const tipo = req.body.tipo;
    const archivoCSV = req.file?.path;

    if (!archivoCSV) {
        return res.status(400).json({ error: "No se ha subido ningun archivo CSV" });
    }

    console.log("Archivo CSV recibido:", archivoCSV);
    console.log("Tipo de datos:", tipo);
    const filas = [];

    fs.createReadStream(archivoCSV)
        .pipe(csv())
        .on("data", (data) => {
            console.log("Fila leida:", data);
            filas.push(data);
        })
        .on("end", async () => {
            try {
                if (tipo == "citas") {
                    for (const fila of filas) {
                        const query = `INSERT INTO cita (id_doctor, id_paciente, id_motivo, id_metodo, fecha, hora, ubicacion, estado, descripcion) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
                        const values = [
                            fila.id_doctor,
                            fila.id_paciente,
                            fila.id_motivo,
                            fila.id_metodo,
                            fila.fecha,
                            fila.hora,
                            fila.ubicacion,
                            fila.estado,
                            fila.descripcion,
                        ];
                        await req.app.locals.connection.execute(query, values);

                        console.log("Cita insertada:", fila);
                    }
                }
                res.status(200).json({ mensaje: "Citas insertadas correctamente", total: filas.length });
                
            } catch (error) {
                console.error("❌ Error al insertar citas desde CSV:", error.message);
                res.status(500).json({ error: "Error al insertar citas desde CSV" });
            }
        })
        
});
export default router;

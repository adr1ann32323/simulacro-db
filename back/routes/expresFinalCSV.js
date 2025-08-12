import express from "express";
import multer from "multer";
import csv from "csv-parser";
import fs from "fs";
import { body, validationResult } from "express-validator";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// Reglas de validación para cada cita
const citaValidation = [
    body("id_doctor").isInt().withMessage("id_doctor debe ser un número entero"),
    body("id_paciente").isInt().withMessage("id_paciente debe ser un número entero"),
    body("id_motivo").isInt().withMessage("id_motivo debe ser un número entero"),
    body("id_metodo").isInt().withMessage("id_metodo debe ser un número entero"),
    body("fecha").isISO8601().withMessage("fecha debe tener formato YYYY-MM-DD"),
    body("hora")
        .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
        .withMessage("hora debe ser HH:MM"),
    body("ubicacion").notEmpty().withMessage("ubicacion es obligatoria"),
    body("estado").notEmpty().withMessage("estado es obligatorio"),
    body("descripcion").optional().isString(),
];

// Ruta para importar citas desde CSV
router.post("/", upload.single("archivo"), async (req, res) => {
    const tipo = req.body.tipo;
    const archivoCSV = req.file?.path;

    if (!archivoCSV) {
        return res.status(400).json({ error: "No se ha subido ningún archivo CSV" });
    }

    if (tipo !== "citas") {
        return res.status(400).json({ error: "El tipo debe ser 'citas'" });
    }

    const filas = [];

    fs.createReadStream(archivoCSV)
        .pipe(csv())
        .on("data", (data) => {
            filas.push(data);
        })
        .on("end", async () => {
            try {
                const erroresTotales = [];

                // Validar cada fila del CSV
                // 🔹 VALIDAR CADA FILA CON EL FOR
                for (let i = 0; i < filas.length; i++) {
                    const fakeReq = { body: filas[i] };
                    await Promise.all(citaValidation.map((rule) => rule.run(fakeReq)));
                    const errors = validationResult(fakeReq);

                    if (!errors.isEmpty()) {
                        erroresTotales.push({
                            fila: i + 1,
                            errores: errors.array(),
                        });
                    }
                }

                // 🔹 SI HAY ERRORES DETENEMOS EL FLUJO
                if (erroresTotales.length > 0) {
                    fs.unlinkSync(archivoCSV); // borrar archivo temporal
                    return res.status(400).json({
                        mensaje: "Se encontraron errores en el archivo CSV",
                        errores: erroresTotales,
                    });
                }

                // 🔹 SI NO HAY ERRORES, CONTINUAMOS CON LA INSERCIÓN

                // Insertar citas en la base de datos
                for (const fila of filas) {
                    const query = `
                        INSERT INTO cita (
                            id_doctor, id_paciente, id_motivo, id_metodo,
                            fecha, hora, ubicacion, estado, descripcion
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    `;
                    const values = [
                        fila.id_doctor,
                        fila.id_paciente,
                        fila.id_motivo,
                        fila.id_metodo,
                        fila.fecha,
                        fila.hora,
                        fila.ubicacion,
                        fila.estado,
                        fila.descripcion || null,
                    ];
                    await req.app.locals.connection.execute(query, values);
                }

                fs.unlinkSync(archivoCSV); // borrar archivo temporal
                res.status(200).json({ mensaje: "Citas insertadas correctamente", total: filas.length });
            } catch (error) {
                console.error("❌ Error al insertar citas desde CSV:", error.message);
                res.status(500).json({ error: "Error al insertar citas desde CSV" });
            }
        });
});

export default router;

import express from "express";
import multer from "multer";
import fs from "fs";
import csv from "csv-parser";
import { body, validationResult } from "express-validator";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// Validaciones para una cita
const citaValidation = [
    body("id_doctor").isInt().withMessage("id_doctor debe ser un número entero"),
    body("id_paciente").isInt().withMessage("id_paciente debe ser un número entero"),
    body("id_motivo").isInt().withMessage("id_motivo debe ser un número entero"),
    body("id_metodo").isInt().withMessage("id_metodo debe ser un número entero"),
    body("fecha")
        .matches(/^\d{4}-\d{2}-\d{2}$/)
        .withMessage("fecha debe tener formato YYYY-MM-DD"),
    body("hora")
        .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
        .withMessage("hora debe tener formato HH:MM"),
    body("ubicacion").isString().isLength({ min: 3 }).withMessage("ubicacion inválida"),
    body("estado").isString().isLength({ min: 3 }).withMessage("estado inválido"),
    body("descripcion").optional().isString(),
];

router.post("/upload", upload.single("archivo"), async (req, res) => {
    try {
        const citas = [];

        fs.createReadStream(req.file.path)
            .pipe(csv())
            .on("data", (row) => {
                citas.push(row);
            })
            .on("end", async () => {
                const errores = [];

                // Validar todas las filas
                for (const cita of citas) {
                    await Promise.all(citaValidation.map((rule) => rule.run({ body: cita })));
                    const result = validationResult({ body: cita });
                    if (!result.isEmpty()) {
                        errores.push({ cita, errores: result.array() });
                    }
                }

                // Si hay algún error, no insertar nada
                if (errores.length > 0) {
                    return res.status(400).json({
                        mensaje: "Errores en el CSV",
                        detalles: errores,
                    });
                }
                else if (errores.length == 0){
                    console.log("Todas las citas son válidas");
                    // Si no hay errores, insertar todas las citas
                    const connection = req.app.locals.connection;
                    for (const cita of citas) {
                        await connection.query(
                            "INSERT INTO cita (id_cita, id_doctor, id_paciente, id_motivo, id_metodo, fecha, hora, ubicacion, estado, descripcion) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                            [
                                cita.id_cita,
                                cita.id_doctor,
                                cita.id_paciente,
                                cita.id_motivo,
                                cita.id_metodo,
                                cita.fecha,
                                cita.hora,
                                cita.ubicacion,
                                cita.estado,
                                cita.descripcion || null,
                            ]
                        );
                    }

                    res.json({ mensaje: "Citas cargadas correctamente", cantidad: citas.length });
                }
                
            });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error procesando el archivo" });
    }
});

export default router;

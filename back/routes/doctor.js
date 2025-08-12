// routes/doctor.js
import express from "express";
const router = express.Router();
//--------------------------------------------------------------------------------------------------------------

// GET todos los doctor
router.get("/", async (req, res) => {
    try {
        const [rows] = await req.app.locals.connection.query("SELECT * FROM doctor");
        res.json(rows);
    } catch (error) {
        console.error("❌ Error al obtener doctores:", error.message);
        res.status(500).json({ error: "Error al obtener los doctores" });
    }
});
//--------------------------------------------------------------------------------------------------------------
// POST nuevo doctor
router.post("/", async (req, res) => {
    try {
        const { nombre_doctor } = req.body;
        await req.app.locals.connection.query("INSERT INTO doctor (nombre_doctor) VALUES (?)", [
            nombre_doctor
        ]);
        res.json({ mensaje: "Doctor creado" });
    } catch (error) {
        console.error("❌ Error al insertar doctor:", error.message);
        res.status(500).json({ error: "Error al crear el doctor" });
    }
});
//--------------------------------------------------------------------------------------------------------------

// PUT /doctores/:id → actualizar todos los campos del doctor
router.put("/:id", async (req, res) => {
    const { nombre_doctor } = req.body;
    const { id } = req.params;

    try {
        const [resultado] = await req.app.locals.connection.query(
            "UPDATE doctor SET nombre_doctor = ? WHERE id_doctor = ?",
            [nombre_doctor, id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ error: "Doctor no encontrado" });
        }

        res.json({ mensaje: "Doctor actualizado correctamente" });
    } catch (err) {
        res.status(500).json({ error: "Error al actualizar Doctor" });
    }
});

//--------------------------------------------------------------------------------------------------------------

// DELETE /doctores/:id → eliminar doctor por ID
router.delete("/:id", async (req, res) => {
    const { id } = req.params;

    try {
        const [resultado] = await req.app.locals.connection.query("DELETE FROM doctor WHERE id_doctor = ?", [id]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ error: "Doctor no encontrado" });
        }

        res.json({ mensaje: "Doctor eliminado correctamente" });
    } catch (err) {
        res.status(500).json({ error: "Error al eliminar doctor" });
    }
});
//--------------------------------------------------------------------------------------------------------------

// PATCH /doctores/:id → actualizar parcialmente un doctor
router.patch("/:id", async (req, res) => {
    const { id } = req.params;
    const campos = [];
    const valores = [];

    for (const campo in req.body) {
        campos.push(`${campo} = ?`);
        valores.push(req.body[campo]);
    }

    if (campos.length === 0) {
        return res.status(400).json({ error: "No se enviaron datos para actualizar" });
    }

    valores.push(id); // ID al final para el WHERE

    try {
        const [resultado] = await req.app.locals.connection.query(
            `UPDATE doctor SET ${campos.join(", ")} WHERE id_doctor = ?`,
            valores
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ error: "Doctor no encontrado" });
        }

        res.json({ mensaje: "Doctor actualizado parcialmente" });
    } catch (err) {
        res.status(500).json({ error: "Error al actualizar doctor" });
    }
});

export default router;

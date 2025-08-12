// routes/clientes.js
import express from "express";
const router = express.Router();
//--------------------------------------------------------------------------------------------------------------

// GET todos los clientes
router.get("/", async (req, res) => {
    try {
        const [rows] = await req.app.locals.connection.query("SELECT * FROM paciente");
        res.json(rows);
    } catch (error) {
        console.error("❌ Error al obtener pacientes:", error.message);
        res.status(500).json({ error: "Error al obtener los pacientes" });
    }
});
//--------------------------------------------------------------------------------------------------------------
// POST nuevo paciente
router.post("/", async (req, res) => {
    try {
        const { nombre_paciente, correo_paciente } = req.body;
        await req.app.locals.connection.query(
            "INSERT INTO paciente (nombre_paciente,correo_paciente) VALUES (?, ?)",
            [nombre_paciente, correo_paciente]
        );
        res.json({ mensaje: "Paciente creado" });
    } catch (error) {
        console.error("❌ Error al insertar paciente:", error.message);
        res.status(500).json({ error: "Error al crear el paciente" });
    }
});
//--------------------------------------------------------------------------------------------------------------

// PUT /clientes/:id → actualizar todos los campos del paciente
router.put("/:id", async (req, res) => {
    const { nombre_paciente, correo_paciente } = req.body;
    const { id } = req.params;

    try {
        const [resultado] = await req.app.locals.connection.query(
            "UPDATE paciente SET nombre_paciente = ?, correo_paciente = ? WHERE id_paciente = ?",
            [nombre_paciente, correo_paciente, id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ error: "Cliente no encontrado" });
        }

        res.json({ mensaje: "Cliente actualizado correctamente" });
    } catch (err) {
        res.status(500).json({ error: "Error al actualizar cliente" });
    }
});

//--------------------------------------------------------------------------------------------------------------

// DELETE /clientes/:id → eliminar cliente por ID
router.delete("/:id", async (req, res) => {
    const { id } = req.params;

    try {
        const [resultado] = await req.app.locals.connection.query("DELETE FROM paciente WHERE id_paciente = ?", [id]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ error: "Cliente no encontrado" });
        }

        res.json({ mensaje: "Cliente eliminado correctamente" });
    } catch (err) {
        res.status(500).json({ error: "Error al eliminar cliente" });
    }
});
//--------------------------------------------------------------------------------------------------------------

// PATCH /clientes/:id → actualizar parcialmente un cliente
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
            `UPDATE paciente SET ${campos.join(", ")} WHERE id_paciente = ?`,
            valores
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ error: "Cliente no encontrado" });
        }

        res.json({ mensaje: "Cliente actualizado parcialmente" });
    } catch (err) {
        res.status(500).json({ error: "Error al actualizar cliente" });
    }
});

export default router;

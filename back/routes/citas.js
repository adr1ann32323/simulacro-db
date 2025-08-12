// routes/citas.js
import express from "express";
// Creo una nueva instancia de router de Express para definir las rutas de este módulo
const router = express.Router();
//--------------------------------------------------------------------------------------------------------------

// GET todas las citas
// aqui obtengo todas las citas de la base de datos
router.get("/", async (req, res) => {
    try {
        const [rows] = await req.app.locals.connection.query("SELECT * FROM cita");
        res.json(rows);
    } catch (error) {
        // si hay error lo muestro en consola y mando error al cliente
        console.error("❌ Error al obtener citas:", error.message);
        res.status(500).json({ error: "Error al obtener las citas" });
    }
});
//--------------------------------------------------------------------------------------------------------------

// POST nueva cita
// aqui creo una nueva cita con los datos que me mandan en el body
router.post("/", async (req, res) => {
    try {
        const { id_doctor,id_paciente,id_motivo,id_metodo,fecha,hora,ubicacion,estado,descripcion } = req.body;
        await req.app.locals.connection.query(
            "INSERT INTO cita (id_doctor,id_paciente,id_motivo,id_metodo,fecha,hora,ubicacion,estado,descripcion) VALUES (?,?,?,?,?,?,?,?,?)",
            [id_doctor, id_paciente, id_motivo, id_metodo, fecha, hora, ubicacion, estado, descripcion]
        );
        res.json({ mensaje: "Cita creada" });
    } catch (error) {
        // si falla la insercion muestro el error y mando respuesta de error
        console.error("❌ Error al insertar cita:", error.message);
        res.status(500).json({ error: "Error al crear la cita" });
    }
});
//--------------------------------------------------------------------------------------------------------------

// PUT /citas/:id → actualizar todos los campos de la cita
// aqui actualizo todos los campos de una cita segun el id que me mandan
router.put("/:id", async (req, res) => {
    const { id_doctor, id_paciente, id_motivo, id_metodo, fecha, hora, ubicacion, estado, descripcion } =
        req.body;
    const { id } = req.params;

    try {
        const [resultado] = await req.app.locals.connection.query(
            "UPDATE cita SET id_doctor = ?,id_paciente = ?,id_motivo = ?,id_metodo = ?,fecha = ?,hora = ?,ubicacion = ?,estado = ?,descripcion = ? WHERE id_cita = ?",
            [id_doctor, id_paciente, id_motivo, id_metodo, fecha, hora, ubicacion, estado, descripcion, id]
        );

        // si no se encontro la cita mando error 404
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ error: "cita no encontrada" });
        }

        res.json({ mensaje: "cita actualizada correctamente" });
    } catch (err) {
        // si hay error lo muestro y mando error al cliente
        console.error(err);
        res.status(500).json({ error: "Error al actualizar Cita" + err});
    }
});

//--------------------------------------------------------------------------------------------------------------

// DELETE /citas/:id → eliminar cita por ID
// aqui elimino una cita segun el id que me mandan
router.delete("/:id", async (req, res) => {
    const { id } = req.params;

    try {
        const [resultado] = await req.app.locals.connection.query("DELETE FROM cita WHERE id_cita = ?", [id]);

        // si no se encontro la cita mando error 404
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ error: "cita no encontrada" });
        }

        res.json({ mensaje: "Cita eliminada correctamente" });
    } catch (err) {
        // si hay error mando error al cliente
        res.status(500).json({ error: "Error al eliminar cita" });
    }
});
//--------------------------------------------------------------------------------------------------------------

// PATCH /citas/:id → actualizar parcialmente una cita
// aqui actualizo solo los campos que me mandan en el body para una cita especifica
router.patch("/:id", async (req, res) => {
    const { id } = req.params;
    const campos = [];
    const valores = [];

    // recorro los campos que me mandan y los preparo para el query
    for (const campo in req.body) {
        campos.push(`${campo} = ?`);
        valores.push(req.body[campo]);
    }

    // si no mandan ningun campo mando error
    if (campos.length === 0) {
        return res.status(400).json({ error: "No se enviaron datos para actualizar" });
    }

    valores.push(id); // ID al final para el WHERE

    try {
        const [resultado] = await req.app.locals.connection.query(
            `UPDATE cita SET ${campos.join(", ")} WHERE id_cita = ?`,
            valores
        );

        // si no se encontro la cita mando error 404
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ error: "Cita no encontrada" });
        }

        res.json({ mensaje: "Cita actualizada parcialmente" });
    } catch (err) {
        // si hay error mando error al cliente
        res.status(500).json({ error: "Error al actualizar cita" + err});
    }
});

export default router;

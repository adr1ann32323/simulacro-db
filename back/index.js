// index.js

// importo express para crear el servidor
import express from "express";
// importo cors para permitir peticiones de otros origenes
import cors from "cors";
// importo la funcion para conectar a la base de datos
import conectar from "./db.js";

// importo las rutas de pacientes
import pacientesRoutes from "./routes/pacientes.js";
// importo las rutas de doctores
import doctoresRoutes from "./routes/doctor.js";
// importo las rutas de citas
import citasRoutes from "./routes/citas.js";
// importo las rutas para manejar csv de citas
import citasCSVRoutes from "./routes/citasCSV.js";
// importo las rutas para el csv final de citas
import citasCSVFinalRoutes from "./routes/expresFinalCSV.js";
// importo las rutas de usuarios
import usuariosRoutes from "./routes/usuarios.js";
// importo las rutas para recibir csv desde el front
import frontCSVRoutes from "./routes/recibirCSVFront.js";

// creo la app de express
const app = express();
// uso cors para que no haya problemas con las peticiones
app.use(cors());
// uso express.json para poder leer json en las peticiones
app.use(express.json());

// me conecto a la base de datos y guardo la conexion en locals
const connection = await conectar();
app.locals.connection = connection;

// uso las rutas que importe antes
app.use("/pacientes", pacientesRoutes);
app.use("/doctores", doctoresRoutes);
app.use("/citas", citasRoutes);
app.use("/citasCSV", citasCSVRoutes);
app.use("/citasCSVFinal", citasCSVFinalRoutes);
app.use("/usuarios", usuariosRoutes);
app.use("/frontCSV", frontCSVRoutes);

// levanto el servidor en el puerto 3000
app.listen(3000, () => {
    console.log("🚀 Servidor corriendo en http://localhost:3000");
});

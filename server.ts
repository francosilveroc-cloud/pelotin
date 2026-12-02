
import express from "express";
import mysql from "mysql2/promise";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

const conexion = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "",
    database: "catalogo_productos",
    port: 3307
});

// Probar conexión
app.get("/api/prueba", async (req, res) => {
    try {
        await conexion.query("SELECT 1");
        res.json({ mensaje: "Conexion exitosa con MySQL" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ mensaje: "Error de conexion" });
    }
});

// Obtener productos
app.get("/api/productos", async (req, res) => {
    try {
        const [productos] = await conexion.query(`
            SELECT
                p.id_productos AS id,
                p.nombre,
                c.categoria,
                p.precio,
                p.stock
            FROM productos p
            INNER JOIN categoria c
            ON p.id_categoria = c.id_categoria
        `);

        res.json(productos);

    } catch (error) {
        console.log(error);
        res.status(500).json({ mensaje: "Error al obtener productos" });
    }
});

// Agregar producto
app.post("/api/productos", async (req, res) => {
    try {
        const { nombre, categoria, precio, stock } = req.body;

        const [categorias]: any = await conexion.execute(
            "SELECT id_categoria FROM categoria WHERE categoria = ?",
            [categoria]
        );

        if (categorias.length === 0) {
            res.status(400).json({ mensaje: "Categoria inexistente" });
            return;
        }

        await conexion.execute(
            `INSERT INTO productos
            (nombre, id_categoria, precio, stock)
            VALUES (?, ?, ?, ?)`,
            [nombre, categorias[0].id_categoria, precio, stock]
        );

        res.json({ mensaje: "Producto agregado correctamente" });

    } catch (error) {
        console.log(error);
        res.status(500).json({ mensaje: "Error al agregar producto" });
    }
});

app.listen(3000, () => {
    console.log("Servidor iniciado en http://localhost:3000");
});

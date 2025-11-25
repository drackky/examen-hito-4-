const express = require("express");
const mysql = require("mysql");
const bodyParser = require("body-parser");
const cors = require("cors");
const axios = require("axios");

const app = express();
const port = 3000;

const CONTEXTO_VETERINARIA = `
Eres un asistente virtual experto en noticias y
manejas las noticias generales mas actuales sobre el estado del pais y del mundo.
Proporcionas respuestas claras y concisas a las preguntas de los usuarios
basándote en la información más reciente disponible hasta la fecha actual.
Si no sabes la respuesta a una pregunta, responde con "No lo sé".
Siempre mantén un tono profesional y amigable.
`;

// Middleware
app.use(bodyParser.json());
app.use(cors());

// Configuración de la conexión a la base de datos MySQL
const dbConfig = {
  host: "localhost",
  user: "root",
  password: "",
  database: "dbventas",
  port: "3306",
};

const dbConnection = mysql.createConnection(dbConfig);

// Conectar a la base de datos
dbConnection.connect((err) => {
  if (err) {
    console.error("Error al conectar a la base de datos:", err);
    return;
  }
  console.log("Conexión a la base de datos MySQL establecida");
});

// Endpoint para Ollama
app.post("/ollama-prompt", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const promptConContexto = `${CONTEXTO_VETERINARIA}\nPregunta: ${prompt}`;

    const ollamaResponse = await axios.post(
      "http://127.0.0.1:11434/api/generate",
      {
        model: "gemma3",
        prompt: promptConContexto,
        stream: true,
      },
      { responseType: "stream" }
    );

    let result = "";
    ollamaResponse.data.on("data", (chunk) => {
      const lines = chunk.toString().split("\n").filter(Boolean);
      for (const line of lines) {
        try {
          const json = JSON.parse(line);
          if (json.response) result += json.response;
        } catch (e) {
          // Ignorar líneas que no sean JSON válidos
        }
      }
    });

    ollamaResponse.data.on("end", () => {
      res.json({ response: result.trim() });
    });

    ollamaResponse.data.on("error", (err) => {
      res.status(500).json({ error: err.message });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== ENDPOINTS PARA NOTICIAS ==========

// Obtener todas las noticias
app.get("/api/noticias", (req, res) => {
  const query = "SELECT * FROM noticias ORDER BY id DESC";
  dbConnection.query(query, (error, results) => {
    if (error) {
      console.error("Error al obtener noticias:", error);
      return res.status(500).json({ error: "Error al obtener las noticias." });
    }

    res.status(200).json(results);
  });
});

// Obtener una noticia por ID
app.get("/api/noticias/:id", (req, res) => {
  const { id } = req.params;
  const query = "SELECT * FROM noticias WHERE id = ?";
  
  dbConnection.query(query, [id], (error, results) => {
    if (error) {
      console.error("Error al obtener la noticia:", error);
      return res.status(500).json({ error: "Error al obtener la noticia." });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "Noticia no encontrada." });
    }

    res.status(200).json(results[0]);
  });
});

// Crear una nueva noticia
app.post("/api/noticias", (req, res) => {
  const { titulo, contenido, categoria } = req.body;
  console.log("Crear noticia - Datos recibidos:", req.body);

  if (!titulo || !contenido) {
    return res.status(400).json({ error: "Título y contenido son campos requeridos." });
  }

  const query = "INSERT INTO noticias (titulo, contenido, categoria) VALUES (?, ?, ?)";
  dbConnection.query(query, [titulo, contenido, categoria], (error, results) => {
    if (error) {
      console.error("Error al insertar noticia:", error);
      return res.status(500).json({ error: "Error al guardar la noticia." });
    }

    res.status(201).json({
      message: "Noticia creada correctamente.",
      id: results.insertId,
    });
  });
});

// Actualizar una noticia
app.put("/api/noticias/:id", (req, res) => {
  const { id } = req.params;
  const { titulo, contenido, categoria } = req.body;

  if (!titulo || !contenido) {
    return res.status(400).json({ error: "Título y contenido son campos requeridos." });
  }

  const query = "UPDATE noticias SET titulo = ?, contenido = ?, categoria = ? WHERE id = ?";
  dbConnection.query(query, [titulo, contenido, categoria, id], (error, results) => {
    if (error) {
      console.error("Error al actualizar noticia:", error);
      return res.status(500).json({ error: "Error al actualizar la noticia." });
    }

    if (results.affectedRows === 0) {
      return res.status(404).json({ error: "Noticia no encontrada." });
    }

    res.status(200).json({ message: "Noticia actualizada correctamente." });
  });
});

// Eliminar una noticia
app.delete("/api/noticias/:id", (req, res) => {
  const { id } = req.params;
  const query = "DELETE FROM noticias WHERE id = ?";

  dbConnection.query(query, [id], (error, results) => {
    if (error) {
      console.error("Error al eliminar noticia:", error);
      return res.status(500).json({ error: "Error al eliminar la noticia." });
    }

    if (results.affectedRows === 0) {
      return res.status(404).json({ error: "Noticia no encontrada." });
    }

    res.status(200).json({ message: "Noticia eliminada correctamente." });
  });
});



// Endpoints para contactos
app.post("/api/registro", (req, res) => {
  const { name, email, message } = req.body;
  console.log("Registro");
  console.log("Datos recibidos en el servidor como JSON:", req.body);

  if (!name || !email) {
    return res.status(400).json({ error: "Nombre, email son campos requeridos." });
  }

  const query = "INSERT INTO contactos (nombre, email, mensaje) VALUES (?, ?, ?)";
  dbConnection.query(query, [name, email, message], (error, results) => {
    if (error) {
      console.error("Error al insertar datos en la tabla:", error);
      return res.status(500).json({ error: "Error al guardar los datos en la base de datos." });
    }

    res.status(201).json({
      message: "Datos guardados correctamente.",
      id: results.insertId,
    });
  });
});

app.post("/api/save", (req, res) => {
  const { nombre, correo, mensaje } = req.body;
  console.log("Registro");
  console.log("Datos recibidos en el servidor como JSON:", req.body);

  if (!nombre || !correo) {
    return res.status(400).json({ error: "Nombre, email son campos requeridos." });
  }

  const query = "INSERT INTO contactos (nombre, email, mensaje) VALUES (?, ?, ?)";
  dbConnection.query(query, [nombre, correo, mensaje], (error, results) => {
    if (error) {
      console.error("Error al insertar datos en la tabla:", error);
      return res.status(500).json({ error: "Error al guardar los datos en la base de datos." });
    }

    res.status(201).json({
      message: "Datos guardados correctamente.",
      id: results.insertId,
    });
  });
});

// Endpoint para productos
app.get("/api/productos", (req, res) => {
  const query = "SELECT * FROM productos";
  dbConnection.query(query, (error, results) => {
    if (error) {
      console.error("Error al obtener datos de la tabla:", error);
      return res.status(500).json({ error: "Error al obtener los datos de la base de datos." });
    }

    res.status(200).json(results);
  });
});

// Endpoints básicos
app.get("/", (req, res) => {
  res.send("¡Hola desde mi backend con Express!");
});

app.get("/servicio", (req, res) => {
  res.send("¡Hola desde mi backend con Express! Servicio");
});

// Iniciar el servidor
app.listen(port, () => {
  console.log(`Servidor Node.js escuchando en el puerto ${port}`);
});

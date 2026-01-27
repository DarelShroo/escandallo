const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.send("Express funcionando en Docker 🚀");
});

app.listen(3000, () => {
  console.log("Servidor escuchando en puerto 3000");
});

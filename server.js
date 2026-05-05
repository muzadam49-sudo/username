const express = require("express");
const fetch = require("node-fetch");
const { v4: uuidv4 } = require("uuid");
const low = require("lowdb");
const FileSync = require("lowdb/adapters/FileSync");

const app = express();
const PORT = process.env.PORT || 3000;

const adapter = new FileSync("db.json");
const db = low(adapter);

db.defaults({ users: [], searches: [] }).write();

app.use(express.json());
app.use(express.static("public"));

// REGISTER
app.post("/register", (req, res) => {
  const { username, password } = req.body;

  const user = {
    id: uuidv4(),
    username,
    password,
    premium: false,
    dailyLimit: 5
  };

  db.get("users").push(user).write();
  res.json({ message: "Kayıt başarılı" });
});

// LOGIN
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const user = db.get("users")
    .find({ username, password })
    .value();

  if (!user) return res.status(401).json({ error: "Hatalı giriş" });

  res.json(user);
});

// PREMIUM AKTİF ET
app.post("/premium/:id", (req, res) => {
  db.get("users")
    .find({ id: req.params.id })
    .assign({ premium: true, dailyLimit: 999 })
    .write();

  res.json({ message: "Premium aktif" });
});

// USERNAME CHECK
async function checkUsername(username) {
  const sites = {
    Instagram: `https://www.instagram.com/${username}/`,
    GitHub: `https://github.com/${username}`
  };

  const results = {};

  for (let [name, url] of Object.entries(sites)) {
    try {
      const res = await fetch(url);
      results[name] = res.status === 200 ? "Alınmış ❌" : "Boş ✅";
    } catch {
      results[name] = "Hata ⚠️";
    }
  }

  return results;
}

app.get("/check/:username/:userId", async (req, res) => {
  const user = db.get("users")
    .find({ id: req.params.userId })
    .value();

  if (!user) return res.status(404).json({ error: "User yok" });

  if (user.dailyLimit <= 0) {
    return res.json({ error: "Limit doldu" });
  }

  user.dailyLimit--;
  db.write();

  const result = await checkUsername(req.params.username);

  db.get("searches")
    .push({ username: req.params.username })
    .write();

  res.json(result);
});

// TRENDING
app.get("/trending", (req, res) => {
  const searches = db.get("searches").value();

  const count = {};
  searches.forEach(s => {
    count[s.username] = (count[s.username] || 0) + 1;
  });

  res.json(count);
});

app.listen(PORT, () => console.log("NEXT LEVEL SERVER 🚀"));
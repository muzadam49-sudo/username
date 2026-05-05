async function check() {
  const username = document.getElementById("username").value;
  const resultDiv = document.getElementById("result");
  const loader = document.getElementById("loader");

  resultDiv.innerHTML = "";
  loader.style.display = "block";

  const res = await fetch(`/check/${username}`);
  const data = await res.json();

  loader.style.display = "none";

  for (let site in data) {
    resultDiv.innerHTML += `
      <div class="card">
        <b>${site}</b>: ${data[site]}
      </div>
    `;
  }
}

async function generate() {
  const username = document.getElementById("username").value;
  const res = await fetch(`/generate?name=${username}`);
  const data = await res.json();

  document.getElementById("username").value = data.username;
}
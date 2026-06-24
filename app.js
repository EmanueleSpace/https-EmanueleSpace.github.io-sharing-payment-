let spese = JSON.parse(localStorage.getItem("spese")) || [];

const popup = document.getElementById("popup");
const addButton = document.getElementById("addButton");
const annulla = document.getElementById("annulla");
const salva = document.getElementById("salva");

const saldoDiv = document.getElementById("saldo");
const descrizioneSaldo = document.getElementById("descrizioneSaldo");
const listaSpese = document.getElementById("listaSpese");

const temaButton = document.getElementById("temaButton");

// ===== BACKUP =====
const backupButton = document.getElementById("backupButton");

// ===== RIPRISTINO =====
const restoreButton = document.getElementById("restoreButton");
const restoreFile = document.getElementById("restoreFile");



// ===== TEMA CHIARO / SCURO =====

if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
}

temaButton.onclick = () => {

    document.body.classList.toggle("dark");

    localStorage.setItem(
        "darkMode",
        document.body.classList.contains("dark")
    );

};



// ===== APERTURA / CHIUSURA POPUP =====

addButton.onclick = () => {

    popup.classList.remove("hidden");

};

annulla.onclick = () => {

    chiudiPopup();

};


function chiudiPopup() {

    popup.classList.add("hidden");

    document.getElementById("descrizione").value = "";
    document.getElementById("importo").value = "";

}



// ===== SALVATAGGIO =====

salva.onclick = () => {

    let descrizione = document.getElementById("descrizione").value.trim();

    let pagatore = document.getElementById("pagatore").value;

    let importo = parseFloat(
        document.getElementById("importo").value
    );


    if (descrizione === "") {

        alert("Inserire una descrizione");

        return;

    }


    if (descrizione.length > 50) {

        alert("Massimo 50 caratteri");

        return;

    }


    if (isNaN(importo) || importo <= 0) {

        alert("Importo non valido");

        return;

    }


    let oggi = new Date();

    let data =
        String(oggi.getDate()).padStart(2, '0')
        + "/"
        + String(oggi.getMonth() + 1).padStart(2, '0')
        + "/"
        + oggi.getFullYear();


    let timestamp = Date.now();


    spese.push({

        descrizione,
        pagatore,
        importo,
        data,
        timestamp

    });


    ordinaSpese();

    salvaStorage();

    aggiornaLista();

    chiudiPopup();

};



// ===== ORDINAMENTO DECRESCENTE =====

function ordinaSpese() {

    spese.sort((a, b) => b.timestamp - a.timestamp);

}



// ===== STORAGE =====

function salvaStorage() {

    localStorage.setItem(
        "spese",
        JSON.stringify(spese)
    );

}



// ===== LISTA =====

function aggiornaLista() {

    listaSpese.innerHTML = "";

    let totaleEmanuele = 0;
    let totaleUtente2 = 0;


    spese.forEach((spesa, indice) => {

        if (spesa.pagatore === "Emanuele")
            totaleEmanuele += spesa.importo;
        else
            totaleUtente2 += spesa.importo;


        let segno = spesa.pagatore === "Utente2"
            ? "+"
            : "-";


        let colore = spesa.pagatore === "Utente2"
            ? "positivo"
            : "negativo";


        let div = document.createElement("div");

        div.className = "spesa";


        div.innerHTML = `

            <div class="info">

                <div class="descrizione">
                    ${spesa.descrizione}
                </div>

                <div class="data">
                    ${spesa.data}
                </div>

            </div>

            <div class="importo ${colore}">
                ${segno} ${spesa.importo.toFixed(2)} €
            </div>

        `;


        div.onclick = () => {

            if (confirm("Eliminare definitivamente questa spesa?")) {

                spese.splice(indice, 1);

                salvaStorage();

                aggiornaLista();

            }

        };


        listaSpese.appendChild(div);

    });


    aggiornaSaldo(
        totaleUtente2 - totaleEmanuele
    );

}



// ===== SALDO =====

function aggiornaSaldo(saldo) {

    saldoDiv.innerHTML =
        Math.abs(saldo).toFixed(2) + " €";


    if (saldo < 0) {

        saldoDiv.style.color = "#2e7d32";

        descrizioneSaldo.innerHTML =
            "Utente2 deve a Emanuele";

    }

    else if (saldo > 0) {

        saldoDiv.style.color = "#d32f2f";

        descrizioneSaldo.innerHTML =
            "Emanuele deve a Utente2";

    }

    else {

        saldoDiv.style.color = "#2196F3";

        descrizioneSaldo.innerHTML =
            "Conti in pari";

    }

}



// ===== BACKUP =====

backupButton.onclick = () => {

    let dati = JSON.stringify(spese, null, 2);

    let blob = new Blob(
        [dati],
        { type: "application/json" }
    );

    let a = document.createElement("a");

    a.href = URL.createObjectURL(blob);

    a.download = "sharing-payment-backup.json";

    a.click();

};



// ===== RIPRISTINO =====

restoreButton.onclick = () => {

    restoreFile.click();

};


restoreFile.addEventListener("change", (e) => {

    let file = e.target.files[0];

    if (!file)
        return;

    let reader = new FileReader();

    reader.onload = () => {

        try {

            let dati = JSON.parse(reader.result);

            if (confirm("Sostituire tutte le spese attuali?")) {

                spese = dati;

                ordinaSpese();

                salvaStorage();

                aggiornaLista();

            }

        }
        catch {

            alert("File non valido");

        }

    };

    reader.readAsText(file);

});



// ===== PWA =====

window.addEventListener("load", () => {

    // Se aperto direttamente da file://
    if (location.protocol === "file:") {

        console.log("Modalità locale: service worker disabilitato");

        return;

    }

    if ("serviceWorker" in navigator) {

        navigator.serviceWorker.register("./service-worker.js")
            .then(() => {

                console.log("Service Worker registrato");

            })
            .catch(err => {

                console.log("Service Worker non disponibile", err);

            });

    }

});



// ===== AVVIO =====

ordinaSpese();

aggiornaLista();
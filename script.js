
// =====================================
// SMART CV BUILDER - JAVASCRIPT
// =====================================


// Variables pour gérer la photo
let currentPhotoFile = null;
let currentPhotoURL = null;


// =====================================
// 1. FONCTIONS UTILITAIRES
// =====================================

// Récupérer la valeur d'un champ
function getValue(id) {
    return document.getElementById(id).value.trim();
}

// Récupérer les cases cochées
function getChecked(name) {
    return Array.from(
        document.querySelectorAll(`input[name="${name}"]:checked`)
    ).map(input => input.value);
}

// Récupérer un bouton radio sélectionné
function getRadio(name) {
    const selected = document.querySelector(
        `input[name="${name}"]:checked`
    );

    return selected ? selected.value : "";
}

// Afficher une information dans le CV
function display(id, value, defaultText = "Non renseigné") {
    document.getElementById(id).textContent =
        value || defaultText;
}


// =====================================
// 2. VALIDATION DU FORMULAIRE
// =====================================

// =====================================
// 2. VALIDATION DU FORMULAIRE
// =====================================

const namePattern = /^[\p{L}\s'-]+$/u;

// Afficher / effacer le message sous un champ
function setError(input, message) {
    let span = input.parentElement.querySelector(
        `.error[data-for="${input.id}"]`
    );

    if (!span) {
        span = document.createElement("span");
        span.className = "error";
        span.dataset.for = input.id;
        input.insertAdjacentElement("afterend", span);
    }

    span.textContent = message;
    input.classList.toggle("invalid", message !== "");
}

// Règles de chaque champ : retourne un message d'erreur ou ""
const rules = {

    lastname() {
        const v = getValue("lastname");
        if (v === "") return "Le nom est obligatoire.";
        if (!namePattern.test(v)) return "Le nom doit contenir uniquement des lettres.";
        return "";
    },

    firstname() {
        const v = getValue("firstname");
        if (v === "") return "Le prénom est obligatoire.";
        if (!namePattern.test(v)) return "Le prénom doit contenir uniquement des lettres.";
        return "";
    },

    email() {
        const v = getValue("email");
        if (v === "") return "L'adresse email est obligatoire.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Veuillez saisir une adresse email valide.";
        return "";
    },

    phone() {
        const v = getValue("phone");
        const digits = v.replace(/\D/g, "");
        if (v === "") return "Le numéro de téléphone est obligatoire.";
        if (!/^[+0-9\s().-]+$/.test(v)) return "Le téléphone ne doit contenir que des chiffres.";
        if (digits.length < 8 || digits.length > 15) return "Le téléphone doit contenir entre 8 et 15 chiffres.";
        return "";
    },

    birthdate() {
        const v = getValue("birthdate");
        if (v && new Date(v) > new Date()) return "La date de naissance ne peut pas être dans le futur.";
        return "";
    },

    city() {
        const v = getValue("city");
        if (v && !namePattern.test(v)) return "La ville doit contenir uniquement des lettres.";
        return "";
    },

    nationality() {
        const v = getValue("nationality");
        if (v && !namePattern.test(v)) return "Veuillez saisir une nationalité valide (lettres uniquement).";
        return "";
    },

    linkedin() { return checkURL("linkedin", "Veuillez saisir un lien LinkedIn valide (https://...)."); },

    website()  { return checkURL("website", "Veuillez saisir un site web valide (https://...)."); },

    studyEnd() {
        const s = getValue("studyStart"), e = getValue("studyEnd");
        if (s && e && e < s) return "La date de fin doit être après la date de début.";
        return "";
    },

    workEnd() {
        if (document.getElementById("currentlyWorking").checked) return "";
        const s = getValue("workStart"), e = getValue("workEnd");
        if (s && e && e < s) return "La date de fin doit être après la date de début.";
        return "";
    }
};

function checkURL(id, message) {
    const v = getValue(id);
    if (v === "") return "";
    try {
        const url = new URL(v);
        if (!["http:", "https:"].includes(url.protocol) || !url.hostname.includes(".")) {
            return message;
        }
        return "";
    } catch {
        return message;
    }
}

// Valider un seul champ
function validateField(id) {
    const input = document.getElementById(id);
    const message = rules[id]();
    setError(input, message);
    return message === "";
}

// Valider tout le formulaire
function validateForm() {
    let firstInvalid = null;

    Object.keys(rules).forEach(function (id) {
        if (!validateField(id) && !firstInvalid) {
            firstInvalid = document.getElementById(id);
        }
    });

    if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        firstInvalid.focus();
        return false;
    }
    return true;
}
    // Vérification des liens
    function checkURL(input, message) {

        if (input.value.trim() === "") {
            return;
        }

        try {

            const url = new URL(input.value);

            if (
                !["http:", "https:"].includes(url.protocol) ||
                !url.hostname.includes(".")
            ) {
                throw new Error();
            }

        } catch {

            input.setCustomValidity(message);
        }
    }

    checkURL(
        linkedin,
        "Veuillez saisir un lien LinkedIn valide (https://...)."
    );

    checkURL(
        website,
        "Veuillez saisir un site web valide (https://...)."
    );


    // Vérification des dates de formation
    if (
        studyStart.value &&
        studyEnd.value &&
        studyEnd.value < studyStart.value
    ) {

        studyEnd.setCustomValidity(
            "La date de fin doit être après la date de début."
        );
    }


    // Vérification des dates d'expérience
    const currentlyWorking =
        document.getElementById("currentlyWorking").checked;

    if (
        !currentlyWorking &&
        workStart.value &&
        workEnd.value &&
        workEnd.value < workStart.value
    ) {

        workEnd.setCustomValidity(
            "La date de fin doit être après la date de début."
        );
    }


    // Afficher les erreurs ou autoriser la génération
    return form.reportValidity();
}


// =====================================
// 3. GÉNÉRER LE CV
// =====================================

function generateCV() {

    // 1. Informations personnelles
    const firstname = getValue("firstname");
    const lastname = getValue("lastname");

    const fullName = `${firstname} ${lastname}`.trim();

    display("cv-name", fullName, "Votre nom complet");

    display(
        "cv-job",
        getValue("jobTitle"),
        "Votre titre professionnel"
    );

    const contact = [
        getValue("email"),
        getValue("phone"),
        getValue("address"),
        getValue("city")
    ].filter(Boolean).join(" | ");

    display(
        "cv-contact",
        contact,
        "Email | Téléphone | Adresse"
    );


    // 2. Profil professionnel
    const profile = [
        getValue("profile"),
        getValue("status")
            ? "Situation : " + getValue("status")
            : ""
    ].filter(Boolean).join("\n");

    display("cv-profile", profile);


    // 3. Formation
    const education = [
        getValue("degree"),
        getValue("speciality"),
        getValue("school"),

        getValue("studyStart") || getValue("studyEnd")
            ? "Période : " + [
                getValue("studyStart"),
                getValue("studyEnd")
            ].filter(Boolean).join(" - ")
            : "",

        getValue("certifications")
            ? "Certifications : " + getValue("certifications")
            : ""

    ].filter(Boolean).join("\n");

    display("cv-education", education);


    // 4. Expérience professionnelle
    const workPeriod = [
        getValue("workStart"),

        document.getElementById("currentlyWorking").checked
            ? "Présent"
            : getValue("workEnd")

    ].filter(Boolean).join(" - ");

  const mainExperience = [
        getValue("position"),
        getValue("company"),
        getValue("contract"),
        workPeriod,
        getValue("experience")

    ].filter(Boolean).join("\n");

       // Expériences supplémentaires ajoutées avec le bouton
    const extraExperiences = Array.from(
        document.querySelectorAll(".extra-exp")
    ).map(function(block) {

        const period = [
            block.querySelector(".exp-start").value,
            block.querySelector(".exp-end").value
        ].filter(Boolean).join(" - ");

        return [
            block.querySelector(".exp-position").value.trim(),
            block.querySelector(".exp-company").value.trim(),
            period,
            block.querySelector(".exp-desc").value.trim()
        ].filter(Boolean).join("\n");

    }).filter(Boolean);

    const experience = [mainExperience, ...extraExperiences]
        .filter(Boolean)
        .join("\n\n");

    display("cv-experience", experience);


    // 5. Compétences
    const skills = getChecked("skills");

    if (getValue("otherSkills")) {
        skills.push(getValue("otherSkills"));
    }

    if (getValue("computerLevel")) {
        skills.push(
            "Niveau informatique : " + getValue("computerLevel")
        );
    }

    display("cv-skills", skills.join(" • "));


    // 6. Langues
    const languages = [
        getValue("mainLanguage"),

        getValue("frenchLevel")
            ? "Français : " + getValue("frenchLevel")
            : "",

        getValue("englishLevel")
            ? "Anglais : " + getValue("englishLevel")
            : "",

        getValue("otherLanguages")

    ].filter(Boolean);

    display("cv-languages", languages.join("\n"));


    // 7. Disponibilité
    const availability = [
        getRadio("workType"),
        getRadio("availability")
    ].filter(Boolean).join(" - ");

    display("cv-availability", availability);


    // 8. Centres d'intérêt
    const interests = getChecked("interests");

    if (getValue("otherInterests")) {
        interests.push(getValue("otherInterests"));
    }

    display("cv-interests", interests.join(" • "));


    // 9. Couleur du CV
    const color = getValue("themeColor");

    document.documentElement.style.setProperty(
        "--main-color",
        color
    );


    // 10. Choix du modèle
    const cv = document.getElementById("cv");

    cv.classList.remove("modern", "elegant");

    const template = getValue("template");

    if (template === "modern" || template === "elegant") {
        cv.classList.add(template);
    }


    // 11. Afficher ou cacher la photo
    const photo = document.getElementById("cv-photo");

    const photoFile = document.getElementById("photo").files[0];

    const showPhoto = getRadio("showPhoto");

    if (photoFile && showPhoto === "yes") {

        // Créer une nouvelle URL seulement si la photo change
        if (photoFile !== currentPhotoFile) {

            if (currentPhotoURL) {
                URL.revokeObjectURL(currentPhotoURL);
            }

            currentPhotoURL = URL.createObjectURL(photoFile);
            currentPhotoFile = photoFile;
        }

        photo.src = currentPhotoURL;
        photo.style.display = "inline-block";

    } else {

        if (currentPhotoURL) {
            URL.revokeObjectURL(currentPhotoURL);
        }

        currentPhotoURL = null;
        currentPhotoFile = null;

        photo.removeAttribute("src");
        photo.style.display = "none";
    }
}
// =====================================
// 4. MISE À JOUR AUTOMATIQUE
// =====================================

const form = document.getElementById("cvForm");

form.addEventListener("input", function (event) {

    // Validation live du champ en cours de saisie
    if (rules[event.target.id]) {
        validateField(event.target.id);
    }

    // Les dates dépendent l'une de l'autre
    if (["studyStart", "studyEnd"].includes(event.target.id)) validateField("studyEnd");
    if (["workStart", "workEnd"].includes(event.target.id)) validateField("workEnd");

    generateCV();
});

form.addEventListener("change", function (event) {

    if (event.target.id === "currentlyWorking") validateField("workEnd");

    generateCV();
});


// =====================================
// 5. RÉINITIALISER LE FORMULAIRE
// =====================================

form.addEventListener("reset", function() {

    setTimeout(function() {

        // Réinitialiser les informations
        document.getElementById("cv-name").textContent =
            "Votre nom complet";

        document.getElementById("cv-job").textContent =
            "Votre titre professionnel";

        document.getElementById("cv-contact").textContent =
            "Email | Téléphone | Adresse";


        // Réinitialiser les sections
        const sections = [
            "cv-profile",
            "cv-education",
            "cv-experience",
            "cv-skills",
            "cv-languages",
            "cv-availability",
            "cv-interests"
        ];

        sections.forEach(function(id) {

            document.getElementById(id).textContent =
                "Non renseigné";
        });


        // Réinitialiser la photo
        const photo = document.getElementById("cv-photo");

        if (currentPhotoURL) {
            URL.revokeObjectURL(currentPhotoURL);
        }

        currentPhotoURL = null;
        currentPhotoFile = null;

        photo.removeAttribute("src");
        photo.style.display = "none";


               // Supprimer les expériences supplémentaires
        document.getElementById("extraExperiences").innerHTML = "";
        // Réinitialiser le modèle
        document.getElementById("cv").classList.remove(
            "modern",
            "elegant"
        );


        // Réinitialiser la couleur
        document.documentElement.style.setProperty(
            "--main-color",
            "#263c66"
        );


        // Effacer les messages de validation
             // Effacer les messages d'erreur
        form.querySelectorAll(".error").forEach(span => span.remove());
        form.querySelectorAll(".invalid").forEach(el => el.classList.remove("invalid"));

    }, 0);
});
// =====================================
// 6. EXPÉRIENCES SUPPLÉMENTAIRES
// =====================================

// Ajouter un nouveau bloc d'expérience dans le formulaire
function addExperience() {

    const container = document.getElementById("extraExperiences");

    const block = document.createElement("div");
    block.className = "extra-exp";

    block.innerHTML = `
        <h4>Expérience supplémentaire</h4>

        <label>Poste occupé</label>
        <input type="text" class="exp-position" placeholder="Ex: Stagiaire">

        <label>Nom de l'entreprise</label>
        <input type="text" class="exp-company" placeholder="Nom de l'entreprise">

        <label>Date de début</label>
        <input type="month" class="exp-start">

        <label>Date de fin</label>
        <input type="month" class="exp-end">

        <label>Description des missions</label>
        <textarea class="exp-desc" placeholder="Décrivez vos missions..."></textarea>

        <button type="button" class="remove-exp">Supprimer</button>
    `;

    container.appendChild(block);
}

// Clic sur le bouton "Ajouter une expérience"
document.getElementById("addExperience")
    .addEventListener("click", addExperience);

// Clic sur "Supprimer" (fonctionne pour tous les blocs ajoutés)
document.getElementById("extraExperiences")
    .addEventListener("click", function(event) {

        if (event.target.classList.contains("remove-exp")) {
            event.target.closest(".extra-exp").remove();
            generateCV();
        }
    });

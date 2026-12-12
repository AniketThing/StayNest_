// ==================================
// 1. Image URL & File Preview
// ==================================

const imageInput = document.getElementById("imageUrl");
const previewBox = document.getElementById("previewBox");
const fileInput = document.getElementById("imageFile");
const filePreviewBox = document.getElementById("filePreviewBox");

if (imageInput && previewBox) {

    imageInput.addEventListener("input", function () {

        const url = this.value.trim();

        if (url) {

            const img = document.createElement("img");
            img.src = url;
            img.alt = "Listing Preview";

            img.onload = function () {
                previewBox.innerHTML = "";
                previewBox.appendChild(img);
            };

            img.onerror = function () {
                previewBox.innerHTML =
                    '<i class="fa-regular fa-image"></i><p>Unable to load image</p>';
            };

        } else {

            previewBox.innerHTML =
                '<i class="fa-regular fa-image"></i><p>Image preview will appear here</p>';

        }
    });
}

if (fileInput && filePreviewBox) {

    fileInput.addEventListener("change", function () {

        const file = this.files && this.files[0];

        if (file) {

            const objectUrl = URL.createObjectURL(file);
            const img = document.createElement("img");
            img.src = objectUrl;
            img.alt = "Uploaded Image Preview";

            img.onload = function () {
                filePreviewBox.innerHTML = "";
                filePreviewBox.appendChild(img);
                URL.revokeObjectURL(objectUrl);
            };

        } else {

            filePreviewBox.innerHTML =
                '<i class="fa-regular fa-image"></i><p>Uploaded image preview will appear here</p>';

        }
    });
}


// ==================================
// 2. Bootstrap Form Validation
// ==================================

(() => {
    const forms = document.querySelectorAll(".needs-validation");

    forms.forEach(form => {
        form.addEventListener("submit", event => {
            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }

            form.classList.add("was-validated");
        });
    });
})();
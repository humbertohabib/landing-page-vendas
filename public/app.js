const form = document.querySelector("#lead-form");
const statusElement = document.querySelector("#form-status");

if (form && statusElement) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitButton = form.querySelector('button[type="submit"]');
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    submitButton.disabled = true;
    submitButton.textContent = "Enviando...";
    statusElement.className = "form-status";
    statusElement.textContent = "";

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Nao foi possivel enviar seu cadastro.");
      }

      form.reset();
      statusElement.className = "form-status success";
      statusElement.textContent = "Recebemos seus dados. Agora e so personalizar e colocar sua oferta para rodar.";
    } catch (error) {
      statusElement.textContent = error.message;
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Quero receber contato";
    }
  });
}

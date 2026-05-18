const API_URL = "https://api.green-api.com";

const form = document.querySelector("#apiForm");
const responseField = document.querySelector("#response");
const buttons = document.querySelectorAll("[data-method]");

const getValue = (id) => document.querySelector(`#${id}`).value.trim();

const showResponse = (data, isError = false) => {
  responseField.classList.toggle("is-error", isError);
  responseField.value = typeof data === "string" ? data : JSON.stringify(data, null, 2);
};

const buildUrl = (method) => {
  const idInstance = getValue("idInstance");
  const apiTokenInstance = getValue("apiTokenInstance");

  if (!idInstance || !apiTokenInstance) {
    throw new Error("Введите idInstance и ApiTokenInstance.");
  }

  return `${API_URL}/waInstance${encodeURIComponent(idInstance)}/${method}/${encodeURIComponent(apiTokenInstance)}`;
};

const buildChatId = (phone) => {
  const normalized = phone.replace(/[^\d]/g, "");

  if (!normalized) {
    throw new Error("Введите номер получателя в международном формате без плюса.");
  }

  return `${normalized}@c.us`;
};

const requestGreenApi = async (method, options = {}) => {
  const response = await fetch(buildUrl(method), options);
  const text = await response.text();
  let body = text;

  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = text;
  }

  if (!response.ok) {
    const details = typeof body === "string" ? body : JSON.stringify(body, null, 2);
    throw new Error(`HTTP ${response.status}: ${details}`);
  }

  return body;
};

const methods = {
  getSettings: () => requestGreenApi("getSettings"),

  getStateInstance: () => requestGreenApi("getStateInstance"),

  sendMessage: () => {
    const chatId = buildChatId(getValue("phoneMessage"));
    const message = getValue("messageText");

    if (!message) {
      throw new Error("Введите текст сообщения.");
    }

    return requestGreenApi("sendMessage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatId, message }),
    });
  },

  sendFileByUrl: () => {
    const chatId = buildChatId(getValue("phoneFile"));
    const urlFile = getValue("fileUrl");
    const fileName = getValue("fileName");

    if (!urlFile || !fileName) {
      throw new Error("Введите URL файла и имя файла с расширением.");
    }

    return requestGreenApi("sendFileByUrl", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatId, urlFile, fileName }),
    });
  },
};

const setLoading = (button, isLoading) => {
  button.disabled = isLoading;
  button.textContent = isLoading ? "loading..." : button.dataset.method;
};

buttons.forEach((button) => {
  button.addEventListener("click", async () => {
    const method = button.dataset.method;

    try {
      setLoading(button, true);
      showResponse(`Выполняется ${method}...`);
      const data = await methods[method]();
      showResponse(data);
    } catch (error) {
      showResponse({ error: error.message }, true);
    } finally {
      setLoading(button, false);
    }
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
});

const API = "/api/v1/products";
const FIELDS = ["productName", "category", "price", "quantity"];
const $ = (id) => document.getElementById(id);
const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

// Page state
let allProducts = [];
let currentReport = null;      // { url, title } of the report on screen
let pendingDelete = null;      // product waiting for confirmation
let selectedProduct = null;    // product shown on the delete screen
let latestLoad = 0;

const deleteModal = () => bootstrap.Modal.getOrCreateInstance($("deleteModal"));

/* ---------- Talking to the REST API ---------- */
async function request(url, options = {}) {
    let response;
    try {
        response = await fetch(url, options);
    } catch (e) {
        throw new Error("Cannot reach the server. Check that the application is running.");
    }
    if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        const error = new Error(body.message || `Request failed (${response.status})`);
        error.fields = body.errors;          // field-wise messages from the server
        throw error;
    }
    // DELETE returns 204 No Content, so there is no JSON to read
    return response.status === 204 ? null : response.json();
}

/* ---------- Messages ---------- */
function showToast(message) {
    $("toastMessage").textContent = message;
    bootstrap.Toast.getOrCreateInstance($("toast")).show();
}

function showAlert(message) {
    const alert = document.createElement("div");
    alert.className = "alert alert-danger alert-dismissible";
    alert.setAttribute("role", "alert");
    alert.textContent = message;

    const close = document.createElement("button");
    close.type = "button";
    close.className = "btn-close";
    close.setAttribute("data-bs-dismiss", "alert");
    close.setAttribute("aria-label", "Close");

    alert.appendChild(close);
    $("alertBox").replaceChildren(alert);
    alert.scrollIntoView({ block: "nearest" });
}

const clearAlert = () => $("alertBox").replaceChildren();

/* ---------- Screens (the part of the URL after # chooses one) ---------- */
const VIEWS = { home: "home", add: "form", update: "form", delete: "delete", products: "products", reports: "reports" };

function readRoute() {
    const [name, id] = location.hash.slice(1).split("/");
    return VIEWS[name] ? { name, id } : { name: "home" };
}

async function showRoute() {
    const loadNumber = ++latestLoad;
    const route = readRoute();

    clearAlert();
    document.querySelectorAll(".view").forEach((view) => (view.hidden = view.id !== `view-${VIEWS[route.name]}`));
    window.scrollTo(0, 0);

    if (VIEWS[route.name] === "form") prepareForm(route);
    if (route.name === "delete") {
        selectedProduct = null;
        $("deleteDetails").hidden = true;
    }
    if (route.name === "products") {
        $("searchForm").reset();
        $("tableTitle").textContent = "All products";
        $("rowCount").textContent = "";
        renderMessageRow("productRows", "Loading products...");
    }
    if (route.name === "home") return;

    try {
        const products = await request(API);
        if (loadNumber !== latestLoad) return;      // the user has moved to another screen
        allProducts = products;
        renderCategories(products);

        if (route.name === "products") showProducts(products, "All products");
        if (route.name === "update") await loadForUpdate(route.id, loadNumber);
        if (route.name === "delete") loadForDelete(route.id);
        if (route.name === "reports" && currentReport) await loadReport();
    } catch (e) {
        if (loadNumber !== latestLoad) return;
        if (route.name === "products") renderMessageRow("productRows", "Products could not be loaded.");
        showAlert(e.message);
    }
}

function fillSelect(id, selectedId) {
    const placeholder = new Option(allProducts.length ? "Select a product" : "No products available", "");
    const options = allProducts.map((p) => new Option(`#${p.productId}  ${p.productName}`, p.productId));
    $(id).replaceChildren(placeholder, ...options);
    $(id).value = allProducts.some((p) => String(p.productId) === selectedId) ? selectedId : "";
}

function renderSummary(products) {
    $("statProducts").textContent = products.length;
    $("statUnits").textContent = products.reduce((sum, p) => sum + p.quantity, 0).toLocaleString("en-IN");
    $("statValue").textContent = money.format(products.reduce((sum, p) => sum + p.price * p.quantity, 0));
    $("statLow").textContent = products.filter((p) => p.lowStock).length;
}

function renderCategories(products) {
    const names = [...new Set(products.map((p) => p.category))].sort();
    $("categoryList").replaceChildren(...names.map((name) => new Option(name, name)));
}

/* ---------- Table ---------- */
function element(tag, className = "", text = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;      // textContent keeps user input from running as HTML
    return node;
}

function cell(content, className = "") {
    const td = element("td", className);
    td.append(content);
    return td;
}

function stockStatus(p) {
    if (p.quantity === 0) return { label: "Out of stock", style: "status-out" };
    if (p.lowStock) return { label: "Low stock", style: "status-low" };
    return { label: "In stock", style: "status-ok" };
}

function stockLevel(p, highest) {
    const wrapper = element("div", "stock");
    const track = element("div", "progress");
    track.setAttribute("aria-hidden", "true");
    const bar = element("div", `progress-bar ${p.lowStock ? "bar-low" : "bar-ok"}`);
    bar.style.width = `${(p.quantity / highest) * 100}%`;
    track.appendChild(bar);
    wrapper.append(element("b", "", p.quantity), track);
    return wrapper;
}

function actionButton(label, style, name, onClick) {
    const button = element("button", `btn btn-sm ${style} ms-2`, label);
    button.type = "button";
    button.setAttribute("aria-label", `${label} ${name}`);
    button.addEventListener("click", onClick);
    return button;
}

function renderMessageRow(bodyId, message) {
    const td = element("td", "text-center text-secondary py-4", message);
    td.colSpan = 7;
    const tr = element("tr");
    tr.appendChild(td);
    $(bodyId).replaceChildren(tr);
}

const countText = (n) => `${n} ${n === 1 ? "product" : "products"}`;

function renderTable(bodyId, products, emptyMessage) {
    if (products.length === 0) {
        renderMessageRow(bodyId, emptyMessage);
        return;
    }
    const highest = Math.max(1, ...products.map((p) => p.quantity));
    $(bodyId).replaceChildren(...products.map((p) => {
        const status = stockStatus(p);
        const actions = cell("", "text-end text-nowrap");
        actions.append(
            actionButton("Edit", "btn-outline-warning", p.productName, () => (location.hash = `update/${p.productId}`)),
            actionButton("Delete", "btn-outline-danger", p.productName, () => askDelete(p))
        );
        const tr = element("tr");
        tr.append(
            cell(p.productId, "fw-bold"),
            cell(p.productName),
            cell(element("span", "category-pill", p.category)),
            cell(money.format(p.price), "text-end text-nowrap"),
            cell(stockLevel(p, highest)),
            cell(element("span", `status ${status.style}`, status.label)),
            actions
        );
        return tr;
    }));
}

/* ---------- View and search ---------- */
function showProducts(products, title) {
    $("tableTitle").textContent = title;
    $("rowCount").textContent = countText(products.length);
    renderSummary(allProducts);
    renderTable("productRows", products, "No products yet. Use Add Product to create the first one.");
}

async function searchById(event) {
    event.preventDefault();
    clearAlert();
    const id = $("searchId").value;
    const loadNumber = ++latestLoad;
    try {
        const result = await request(id ? `${API}/${id}` : API);
        if (loadNumber !== latestLoad) return;
        if (!id) allProducts = result;
        showProducts(id ? [result] : result, id ? `Product #${id}` : "All products");
    } catch (e) {
        if (loadNumber !== latestLoad) return;
        $("tableTitle").textContent = `Product #${id}`;
        $("rowCount").textContent = countText(0);
        renderMessageRow("productRows", "No product to show.");
        showAlert(e.message);
    }
}

function showAll() {
    $("searchForm").reset();
    $("searchForm").requestSubmit();
}

/* ---------- Add and update ---------- */
function setFormTitle(first, second, subtitle) {
    $("formTitle").replaceChildren(`${first} `, element("span", "", second));
    $("formTitleSub").textContent = subtitle;
}

function prepareForm(route) {
    const adding = route.name === "add";
    resetForm();
    setFormTitle(adding ? "Add" : "Update", "Product",
        adding ? "Enter the details of the new product" : "Choose a product, edit its details, then save");
    $("updatePicker").hidden = adding;
    $("productForm").hidden = !adding;        // on update, shown after a product is loaded
    $("saveButton").textContent = adding ? "Add product" : "Save changes";
    $("saveButton").disabled = false;
    $("updateSelect").replaceChildren();
}

function fillForm(p) {
    resetForm();
    ["productId", ...FIELDS].forEach((field) => ($(field).value = p[field]));
}

async function loadForUpdate(id, loadNumber) {
    fillSelect("updateSelect", id);
    if (!id) return;
    const product = await request(`${API}/${encodeURIComponent(id)}`);
    if (loadNumber !== latestLoad) return;
    fillForm(product);
    $("productForm").hidden = false;
}

// Reset: empty the form when adding, restore the saved values when updating
async function resetClicked() {
    const id = $("productId").value;
    if (!id) return resetForm();
    try {
        fillForm(await request(`${API}/${id}`));
    } catch (e) {
        showAlert(e.message);
    }
}

function resetForm() {
    $("productForm").reset();
    $("productId").value = "";
    $("formError").classList.add("d-none");
    FIELDS.forEach((field) => {
        $(field).setCustomValidity("");
        $(field).classList.remove("is-invalid", "is-valid");
    });
}

function setFieldError(field, message) {
    $(field).classList.toggle("is-invalid", Boolean(message));
    $(`${field}Error`).textContent = message;
}

// Client-side validation: returns a message, or "" when the value is acceptable
function checkField(field) {
    const input = $(field);
    const value = input.value.trim();
    const label = { productName: "Product name", category: "Category", price: "Price", quantity: "Quantity" }[field];

    if (input.validity.badInput) return `${label} must be a number.`;
    if (!value) return `${label} is required.`;
    if (field === "price") {
        if (Number(value) <= 0) return "Price must be greater than 0.";
        if (input.validity.rangeOverflow) return "Price is too large.";
        if (input.validity.stepMismatch) return "Use at most 2 decimal places.";
    }
    if (field === "quantity") {
        if (Number(value) < 0) return "Quantity cannot be negative.";
        if (!Number.isInteger(Number(value))) return "Quantity must be a whole number.";
        if (input.validity.rangeOverflow) return "Quantity is too large.";
    }
    return "";
}

async function saveProduct(event) {
    event.preventDefault();
    $("formError").classList.add("d-none");

    const errors = FIELDS.map((field) => {
        const message = checkField(field);
        setFieldError(field, message);
        return message;
    });
    if (errors.some(Boolean)) return;

    const id = $("productId").value;
    const product = {                       // keys match ProductDTO
        productName: $("productName").value.trim(),
        category: $("category").value.trim(),
        price: Number($("price").value),
        quantity: Number($("quantity").value)
    };

    const loadNumber = latestLoad;
    $("saveButton").disabled = true;
    try {
        const saved = await request(id ? `${API}/${id}` : API, {
            method: id ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(product)
        });
        showToast(id ? "Changes saved" : "Product added");
        const products = await request(API);
        if (loadNumber !== latestLoad) return;
        allProducts = products;
        renderCategories(products);
        if (id) {
            fillSelect("updateSelect", String(saved.productId));
            fillForm(saved);
        } else {
            resetForm();
            $("productName").focus();
        }
    } catch (e) {
        if (loadNumber !== latestLoad) return;
        if (e.fields) {
            Object.entries(e.fields).forEach(([field, message]) => {
                if (FIELDS.includes(field)) setFieldError(field, message);
            });
        }
        $("formError").textContent = e.message;
        $("formError").classList.remove("d-none");
    } finally {
        $("saveButton").disabled = false;
    }
}

/* ---------- Delete ---------- */
function loadForDelete(id) {
    fillSelect("deleteSelect", id);
    selectedProduct = allProducts.find((p) => String(p.productId) === id) || null;
    $("deleteDetails").hidden = !selectedProduct;
    if (!selectedProduct) {
        if (id) showAlert(`Product not found with id ${id}`);
        return;
    }
    const p = selectedProduct;
    $("detailName").textContent = p.productName;
    const details = {
        "Product ID": p.productId, "Category": p.category, "Price": money.format(p.price),
        "Quantity": p.quantity, "Status": stockStatus(p).label
    };
    $("detailList").replaceChildren(...Object.entries(details).flatMap(([name, value]) =>
        [element("dt", "col-5 col-sm-4", name), element("dd", "col-7 col-sm-8", value)]));
}

function askDelete(product) {
    pendingDelete = product;
    $("deleteMessage").textContent = `Delete "${product.productName}"? This cannot be undone.`;
    deleteModal().show();
}

async function confirmDelete() {
    $("confirmDeleteButton").disabled = true;
    let failure = "";
    try {
        await request(`${API}/${pendingDelete.productId}`, { method: "DELETE" });
        showToast("Product deleted");
    } catch (e) {
        failure = e.message;
    }
    deleteModal().hide();
    $("confirmDeleteButton").disabled = false;

    if (readRoute().name === "delete" && readRoute().id) {
        location.hash = "delete";                 // back to an empty delete screen
    } else {
        await showRoute();                        // reload the current screen
    }
    if (failure) setTimeout(() => showAlert(failure));
}

/* ---------- Reports ---------- */
async function loadReport() {
    const report = currentReport;
    try {
        const products = await request(report.url);
        if (report !== currentReport) return;
        $("reportTitle").textContent = report.title;
        $("reportCount").textContent = countText(products.length);
        renderTable("reportRows", products, "No products match this report.");
        $("reportPanel").hidden = false;
    } catch (e) {
        if (report !== currentReport) return;
        $("reportPanel").hidden = true;
        showAlert(e.message);
    }
}

async function runReport(event) {
    event.preventDefault();
    const form = event.target;
    const input = form.querySelector("input");
    input.value = input.value.trim();
    if (!form.reportValidity()) return;

    const { report, param } = form.dataset;
    const value = input.value;
    const titles = {
        price: `Priced ${money.format(value)} and above`,
        category: `Category: ${value}`,
        "top-stock": `Top ${value} by stock`
    };
    const query = new URLSearchParams({ [param]: value });
    currentReport = { url: `${API}/reports/${report}?${query}`, title: titles[report] };

    clearAlert();
    await loadReport();
    $("reportPanel").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* ---------- Events ---------- */
$("productForm").addEventListener("submit", saveProduct);
$("resetButton").addEventListener("click", resetClicked);
$("searchForm").addEventListener("submit", searchById);
$("showAllButton").addEventListener("click", showAll);
$("updateSelect").addEventListener("change", (e) => (location.hash = e.target.value ? `update/${e.target.value}` : "update"));
$("deleteSelect").addEventListener("change", (e) => (location.hash = e.target.value ? `delete/${e.target.value}` : "delete"));
$("deleteButton").addEventListener("click", () => askDelete(selectedProduct));
$("confirmDeleteButton").addEventListener("click", confirmDelete);
document.querySelectorAll(".report-form").forEach((form) => form.addEventListener("submit", runReport));
FIELDS.forEach((field) => $(field).addEventListener("input", () => setFieldError(field, "")));
window.addEventListener("hashchange", showRoute);

showRoute();

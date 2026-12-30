/**
 * Connects the page to EmployeeStorage and EmployeeService.
 * Login is a fixed classroom check. It is not production security.
 */
const App = (() => {
    const DEMO_USERNAME = "admin";
    const DEMO_PASSWORD = "admin123";
    const SESSION_KEY = "ems.admin.session";

    const pages = {
        dashboard: {
            title: "Dashboard",
            subtitle: "Welcome back, Administrator"
        },
        employees: {
            title: "Employees",
            subtitle: "Search, sort, edit, and remove employee records"
        },
        settings: {
            title: "Settings",
            subtitle: "Demonstration login and browser storage"
        }
    };

    const state = {
        page: "dashboard",
        search: "",
        sort: "stored",
        formMode: "add",
        editingId: null
    };

    let confirmAction = null;
    let lastFocus = null;

    const loginScreen = document.getElementById("login-screen");
    const loginForm = document.getElementById("login-form");
    const loginError = document.getElementById("login-error");
    const app = document.getElementById("app");
    const sidebar = document.getElementById("sidebar");
    const sidebarBackdrop = document.getElementById("sidebar-backdrop");
    const employeeModal = document.getElementById("employee-modal");
    const employeeForm = document.getElementById("employee-form");
    const confirmModal = document.getElementById("confirm-modal");

    function init() {
        document.getElementById("storage-key").textContent = EmployeeStorage.STORAGE_KEY;
        bindEvents();
        showApplication(sessionStorage.getItem(SESSION_KEY) === DEMO_USERNAME);
    }

    function bindEvents() {
        loginForm.addEventListener("submit", handleLogin);

        document.getElementById("logout-button").addEventListener("click", logout);
        document.getElementById("profile-button").addEventListener("click", () => showPage("settings"));
        document.getElementById("menu-toggle").addEventListener("click", toggleSidebar);
        sidebarBackdrop.addEventListener("click", closeSidebar);

        document.querySelectorAll(".nav-link").forEach((button) => {
            button.addEventListener("click", () => showPage(button.dataset.page));
        });

        document.querySelectorAll("[data-open-add]").forEach((button) => {
            button.addEventListener("click", () => openForm("add"));
        });

        document.querySelectorAll("[data-sort]").forEach((button) => {
            button.addEventListener("click", () => {
                state.sort = button.dataset.sort;
                render();
            });
        });

        document.getElementById("header-search").addEventListener("input", (event) => {
            setSearch(event.target.value);
        });
        document.getElementById("employee-search").addEventListener("input", (event) => {
            setSearch(event.target.value);
        });

        document.body.addEventListener("click", (event) => {
            const editButton = event.target.closest("[data-edit]");
            if (editButton) {
                openEdit(Number(editButton.dataset.edit));
                return;
            }

            const deleteButton = event.target.closest("[data-delete]");
            if (deleteButton) {
                requestDelete(Number(deleteButton.dataset.delete));
                return;
            }

            const emptyAction = event.target.closest(".empty-action");
            if (emptyAction) {
                if (emptyAction.dataset.action === "clear-search") {
                    setSearch("");
                } else {
                    openForm("add");
                }
            }
        });

        employeeForm.addEventListener("submit", saveEmployee);
        document.getElementById("close-employee-modal").addEventListener("click", closeForm);
        document.getElementById("cancel-employee-modal").addEventListener("click", closeForm);
        employeeModal.addEventListener("click", (event) => {
            if (event.target === employeeModal) {
                closeForm();
            }
        });

        document.getElementById("confirm-cancel").addEventListener("click", closeConfirm);
        document.getElementById("confirm-ok").addEventListener("click", () => {
            const action = confirmAction;
            closeConfirm();
            if (action) {
                action();
            }
        });
        confirmModal.addEventListener("click", (event) => {
            if (event.target === confirmModal) {
                closeConfirm();
            }
        });

        document.getElementById("clear-data").addEventListener("click", requestClear);
        document.getElementById("restore-data").addEventListener("click", requestRestore);

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                if (!confirmModal.hidden) {
                    closeConfirm();
                } else if (!employeeModal.hidden) {
                    closeForm();
                } else {
                    closeSidebar();
                }
            }
        });
    }

    function handleLogin(event) {
        event.preventDefault();
        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        if (username === DEMO_USERNAME && password === DEMO_PASSWORD) {
            sessionStorage.setItem(SESSION_KEY, DEMO_USERNAME);
            loginError.textContent = "";
            loginForm.reset();
            showApplication(true);
            showToast("Login successful.", "success");
            return;
        }

        loginError.textContent = "Invalid username or password.";
    }

    function logout() {
        sessionStorage.removeItem(SESSION_KEY);
        state.search = "";
        state.sort = "stored";
        state.page = "dashboard";
        closeForm();
        closeConfirm();
        closeSidebar();
        showApplication(false);
    }

    function showApplication(isLoggedIn) {
        loginScreen.hidden = isLoggedIn;
        app.hidden = !isLoggedIn;
        if (isLoggedIn) {
            applyPage();
            render();
        }
    }

    function showPage(page) {
        if (page === "add") {
            state.page = "employees";
            applyPage();
            openForm("add");
            closeSidebar();
            return;
        }

        state.page = page;
        closeForm();
        applyPage();
        closeSidebar();
    }

    function applyPage() {
        document.querySelectorAll(".page").forEach((section) => {
            section.classList.toggle("active", section.id === "page-" + state.page);
        });

        const page = pages[state.page];
        document.getElementById("page-title").textContent = page.title;
        document.getElementById("page-subtitle").textContent = page.subtitle;
        updateNav();
    }

    function updateNav() {
        const activePage = !employeeModal.hidden && state.formMode === "add" ? "add" : state.page;
        document.querySelectorAll(".nav-link").forEach((button) => {
            const active = button.dataset.page === activePage;
            button.classList.toggle("active", active);
            if (active) {
                button.setAttribute("aria-current", "page");
            } else {
                button.removeAttribute("aria-current");
            }
        });
    }

    function toggleSidebar() {
        const open = sidebar.classList.toggle("open");
        sidebarBackdrop.hidden = !open;
    }

    function closeSidebar() {
        sidebar.classList.remove("open");
        sidebarBackdrop.hidden = true;
    }

    function setSearch(value) {
        state.search = value;
        const headerSearch = document.getElementById("header-search");
        const employeeSearch = document.getElementById("employee-search");
        if (headerSearch.value !== value) {
            headerSearch.value = value;
        }
        if (employeeSearch.value !== value) {
            employeeSearch.value = value;
        }
        render();
    }

    function render() {
        const employees = EmployeeStorage.getAll();
        const rows = EmployeeService.visibleEmployees(employees, state.search, state.sort);
        const summary = EmployeeService.stats(employees);

        document.getElementById("stat-total").textContent = String(summary.total);
        document.getElementById("stat-departments").textContent = String(summary.departments);
        document.getElementById("stat-average").textContent = EmployeeService.formatSalary(summary.average);
        document.getElementById("stat-recent").textContent = String(summary.recentlyAdded);
        document.getElementById("settings-count").textContent = String(summary.total);

        renderTable("dashboard", rows, employees.length);
        renderTable("employee", rows, employees.length);
        updateSortButtons();
        updateDepartmentOptions(employees);
    }

    function renderTable(prefix, rows, totalRecords) {
        const tbody = document.getElementById(prefix + "-table");
        const wrap = document.getElementById(prefix + "-table-wrap");
        const empty = document.getElementById(prefix + "-empty");
        const meta = document.getElementById(prefix + "-meta");
        tbody.replaceChildren();

        if (rows.length === 0) {
            wrap.hidden = true;
            empty.hidden = false;
            meta.hidden = true;
            const title = empty.querySelector("h3");
            const text = empty.querySelector("p");
            const action = empty.querySelector(".empty-action");

            if (totalRecords === 0) {
                title.textContent = "No employees yet";
                text.textContent = "Add an employee to start building the directory.";
                action.textContent = "Add Employee";
                action.dataset.action = "add";
            } else {
                title.textContent = "No employees found";
                text.textContent = "No records match \"" + state.search.trim() + "\". Try another ID or name.";
                action.textContent = "Clear search";
                action.dataset.action = "clear-search";
            }
            return;
        }

        wrap.hidden = false;
        empty.hidden = true;
        meta.hidden = false;
        meta.textContent = "Showing " + rows.length + " of " + totalRecords + " employees";

        rows.forEach((employee) => {
            const row = document.createElement("tr");

            row.append(
                cell(String(employee.id)),
                cell(employee.name),
                pillCell(employee.department),
                cell(employee.designation),
                salaryCell(employee.salary),
                actionCell(employee.id)
            );
            tbody.append(row);
        });
    }

    function cell(text) {
        const item = document.createElement("td");
        item.textContent = text;
        return item;
    }

    function pillCell(text) {
        const item = document.createElement("td");
        const pill = document.createElement("span");
        pill.className = "pill";
        pill.textContent = text;
        item.append(pill);
        return item;
    }

    function salaryCell(salary) {
        const item = document.createElement("td");
        item.className = "salary";
        item.textContent = EmployeeService.formatSalary(salary);
        return item;
    }

    function actionCell(id) {
        const item = document.createElement("td");
        const actions = document.createElement("div");
        actions.className = "row-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "mini-button";
        editButton.dataset.edit = String(id);
        editButton.textContent = "Edit";

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "mini-button danger";
        deleteButton.dataset.delete = String(id);
        deleteButton.textContent = "Delete";

        actions.append(editButton, deleteButton);
        item.append(actions);
        return item;
    }

    function updateSortButtons() {
        document.querySelectorAll("[data-sort]").forEach((button) => {
            button.classList.toggle("active", button.dataset.sort === state.sort);
        });
    }

    function updateDepartmentOptions(employees) {
        const list = document.getElementById("department-options");
        list.replaceChildren();
        const names = [...new Set(employees.map((employee) => employee.department))];
        names.forEach((name) => {
            const option = document.createElement("option");
            option.value = name;
            list.append(option);
        });
    }

    function openForm(mode, employee) {
        state.formMode = mode;
        state.editingId = employee ? employee.id : null;
        lastFocus = document.activeElement;
        employeeForm.reset();
        clearFormErrors();

        const title = document.getElementById("employee-modal-title");
        const saveButton = document.getElementById("save-employee");
        if (mode === "edit" && employee) {
            title.textContent = "Edit Employee";
            saveButton.textContent = "Save Changes";
            employeeForm.elements.id.value = employee.id;
            employeeForm.elements.name.value = employee.name;
            employeeForm.elements.department.value = employee.department;
            employeeForm.elements.designation.value = employee.designation;
            employeeForm.elements.salary.value = employee.salary;
        } else {
            title.textContent = "Add Employee";
            saveButton.textContent = "Add Employee";
        }

        employeeModal.hidden = false;
        updateNav();
        employeeForm.elements.id.focus();
    }

    function openEdit(id) {
        const employee = EmployeeStorage.getAll().find((item) => item.id === id);
        if (!employee) {
            showToast("That employee no longer exists.", "error");
            render();
            return;
        }
        openForm("edit", employee);
    }

    function closeForm() {
        if (employeeModal.hidden) {
            return;
        }
        employeeModal.hidden = true;
        clearFormErrors();
        updateNav();
        if (lastFocus && typeof lastFocus.focus === "function") {
            lastFocus.focus();
        }
    }

    function clearFormErrors() {
        employeeForm.querySelectorAll(".field").forEach((field) => field.classList.remove("invalid"));
        employeeForm.querySelectorAll(".field-error").forEach((error) => {
            error.textContent = "";
        });
    }

    function showFormErrors(errors) {
        clearFormErrors();
        Object.keys(errors).forEach((key) => {
            const message = employeeForm.querySelector('[data-error-for="' + key + '"]');
            message.textContent = errors[key];
            message.closest(".field").classList.add("invalid");
        });
    }

    function saveEmployee(event) {
        event.preventDefault();
        const result = EmployeeService.validate({
            id: employeeForm.elements.id.value,
            name: employeeForm.elements.name.value,
            department: employeeForm.elements.department.value,
            designation: employeeForm.elements.designation.value,
            salary: employeeForm.elements.salary.value
        }, EmployeeStorage.getAll(), state.editingId);

        if (!result.valid) {
            showFormErrors(result.errors);
            return;
        }

        if (state.formMode === "edit") {
            const updated = EmployeeStorage.update(state.editingId, result.employee);
            if (!updated) {
                showToast("That employee no longer exists.", "error");
            } else {
                showToast("Employee details updated.", "success");
            }
        } else {
            EmployeeStorage.add({
                ...result.employee,
                source: "user",
                createdAt: new Date().toISOString()
            });
            setSearchQuietly("");
            showToast(result.employee.name + " was added.", "success");
        }

        closeForm();
        render();
    }

    function setSearchQuietly(value) {
        state.search = value;
        document.getElementById("header-search").value = value;
        document.getElementById("employee-search").value = value;
    }

    function requestDelete(id) {
        const employee = EmployeeStorage.getAll().find((item) => item.id === id);
        if (!employee) {
            showToast("That employee was not found.", "error");
            render();
            return;
        }

        openConfirm({
            title: "Delete employee",
            message: "Delete " + employee.name + " (ID " + employee.id + ")? This removes the record from this browser only.",
            confirmLabel: "Delete",
            danger: true,
            onConfirm: () => {
                const removed = EmployeeStorage.remove(id);
                if (removed) {
                    showToast(employee.name + " was deleted.", "success");
                } else {
                    showToast("That employee was not found.", "error");
                }
                render();
            }
        });
    }

    function requestClear() {
        if (EmployeeStorage.getAll().length === 0) {
            showToast("There are no employee records to clear.", "info");
            return;
        }

        openConfirm({
            title: "Clear employee data",
            message: "Remove every employee stored in this browser? Sample records stay gone until you restore them.",
            confirmLabel: "Clear data",
            danger: true,
            onConfirm: () => {
                EmployeeStorage.clearAll();
                showToast("Employee data cleared.", "success");
                render();
            }
        });
    }

    function requestRestore() {
        openConfirm({
            title: "Restore sample employees",
            message: "Replace the current list with the four sample employees?",
            confirmLabel: "Restore samples",
            danger: false,
            onConfirm: () => {
                EmployeeStorage.restoreSamples();
                showToast("Sample employees restored.", "success");
                render();
            }
        });
    }

    function openConfirm(options) {
        confirmAction = options.onConfirm;
        lastFocus = document.activeElement;
        document.getElementById("confirm-title").textContent = options.title;
        document.getElementById("confirm-message").textContent = options.message;
        const confirmButton = document.getElementById("confirm-ok");
        confirmButton.textContent = options.confirmLabel;
        confirmButton.className = options.danger ? "btn btn-danger" : "btn btn-primary";
        confirmModal.hidden = false;
        document.getElementById("confirm-cancel").focus();
    }

    function closeConfirm() {
        confirmModal.hidden = true;
        confirmAction = null;
    }

    function showToast(message, type) {
        const toast = document.createElement("div");
        toast.className = "toast toast-" + type;
        toast.textContent = message;
        const region = document.getElementById("toast-region");
        region.append(toast);
        window.setTimeout(() => toast.remove(), 3200);
    }

    init();
})();

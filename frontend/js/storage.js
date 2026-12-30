/**
 * Browser storage for employee records.
 *
 * This file is the only place that reads and writes saved employees.
 * The records live in localStorage, so a page reload keeps them.
 * A later version can replace these functions with calls to the Java
 * application without changing the page layout.
 */
const EmployeeStorage = (() => {
    const STORAGE_KEY = "ems.employees";
    const INIT_KEY = "ems.initialized";

    function sampleEmployees() {
        const now = Date.now();
        const day = 24 * 60 * 60 * 1000;

        return [
            record(101, "Aarav Sharma", "Engineering", "Software Engineer", 65000, now - 4 * day),
            record(102, "Priya Nair", "HR", "HR Executive", 48000, now - 3 * day),
            record(103, "Rahul Verma", "Finance", "Analyst", 90000, now - 2 * day),
            record(104, "Sneha Iyer", "Marketing", "Marketing Lead", 72000, now - day)
        ];
    }

    function record(id, name, department, designation, salary, time) {
        return {
            id: id,
            name: name,
            department: department,
            designation: designation,
            salary: salary,
            source: "sample",
            createdAt: new Date(time).toISOString()
        };
    }

    function isEmployee(item) {
        return Boolean(item)
            && Number.isInteger(item.id)
            && typeof item.name === "string"
            && typeof item.department === "string"
            && typeof item.designation === "string"
            && typeof item.salary === "number"
            && Number.isFinite(item.salary);
    }

    function read() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            if (!Array.isArray(parsed)) {
                return [];
            }
            return parsed.filter(isEmployee);
        } catch (error) {
            return [];
        }
    }

    function write(employees) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
        localStorage.setItem(INIT_KEY, "true");
    }

    /**
     * Returns the saved list. The first visit in a browser stores sample
     * employees. Clearing the list does not bring those samples back.
     */
    function getAll() {
        if (localStorage.getItem(INIT_KEY) !== "true") {
            const samples = sampleEmployees();
            write(samples);
            return samples;
        }
        return read();
    }

    function add(employee) {
        const employees = getAll();
        employees.push(employee);
        write(employees);
        return employee;
    }

    function update(originalId, employee) {
        const employees = getAll();
        const index = employees.findIndex((item) => item.id === originalId);
        if (index === -1) {
            return null;
        }

        employees[index] = {
            ...employees[index],
            id: employee.id,
            name: employee.name,
            department: employee.department,
            designation: employee.designation,
            salary: employee.salary
        };
        write(employees);
        return employees[index];
    }

    function remove(id) {
        const employees = getAll();
        const remaining = employees.filter((item) => item.id !== id);
        if (remaining.length === employees.length) {
            return false;
        }
        write(remaining);
        return true;
    }

    function clearAll() {
        write([]);
    }

    function restoreSamples() {
        const samples = sampleEmployees();
        write(samples);
        return samples;
    }

    return {
        STORAGE_KEY: STORAGE_KEY,
        getAll: getAll,
        add: add,
        update: update,
        remove: remove,
        clearAll: clearAll,
        restoreSamples: restoreSamples
    };
})();

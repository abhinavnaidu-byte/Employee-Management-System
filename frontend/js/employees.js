/**
 * Employee rules used by the dashboard.
 *
 * These functions do not change the page and do not save data.
 * app.js calls them, then updates the tables and statistic cards.
 * Salary sorting copies the array, so the saved order stays the same.
 */
const EmployeeService = (() => {
    const NAME_PATTERN = /^[A-Za-z][A-Za-z .'-]*$/;
    const TEXT_PATTERN = /[A-Za-z0-9]/;
    const ID_PATTERN = /^[1-9]\d*$/;
    const SALARY_PATTERN = /^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/;

    function validate(input, employees, originalId) {
        const errors = {};
        const idText = String(input.id || "").trim();
        const name = String(input.name || "").trim();
        const department = String(input.department || "").trim();
        const designation = String(input.designation || "").trim();
        const salaryText = String(input.salary || "").trim();

        let id = null;
        if (!idText) {
            errors.id = "Employee ID is required.";
        } else if (!ID_PATTERN.test(idText)) {
            errors.id = "Employee ID must be a whole number greater than 0.";
        } else {
            id = Number(idText);
            const duplicate = employees.some((employee) => employee.id === id && employee.id !== originalId);
            if (duplicate) {
                errors.id = "An employee with this ID already exists.";
            }
        }

        if (!name) {
            errors.name = "Employee name is required.";
        } else if (name.length < 2 || name.length > 60 || !NAME_PATTERN.test(name)) {
            errors.name = "Enter a name using letters, spaces, apostrophes, or hyphens.";
        }

        if (!department) {
            errors.department = "Department is required.";
        } else if (department.length < 2 || department.length > 40 || !TEXT_PATTERN.test(department)) {
            errors.department = "Enter a valid department name.";
        }

        if (!designation) {
            errors.designation = "Designation is required.";
        } else if (designation.length < 2 || designation.length > 40 || !TEXT_PATTERN.test(designation)) {
            errors.designation = "Enter a valid designation.";
        }

        let salary = null;
        if (!salaryText) {
            errors.salary = "Salary is required.";
        } else if (!SALARY_PATTERN.test(salaryText)) {
            errors.salary = "Salary must be a number that is 0 or greater, with up to 2 decimal places.";
        } else {
            salary = Number(salaryText);
            if (salary > 100000000) {
                errors.salary = "Salary must be 100,000,000 or less.";
            }
        }

        return {
            valid: Object.keys(errors).length === 0,
            errors: errors,
            employee: {
                id: id,
                name: name,
                department: department,
                designation: designation,
                salary: salary
            }
        };
    }

    function search(employees, query) {
        const text = String(query || "").trim().toLowerCase();
        if (!text) {
            return employees.slice();
        }

        return employees.filter((employee) => {
            const id = String(employee.id);
            return id.includes(text) || employee.name.toLowerCase().includes(text);
        });
    }

    /**
     * Returns a new array sorted by salary. Ascending is lowest salary first.
     */
    function sortBySalary(employees, direction) {
        const sorted = employees.slice();
        sorted.sort((first, second) => {
            const difference = first.salary - second.salary;
            return direction === "desc" ? -difference : difference;
        });
        return sorted;
    }

    function visibleEmployees(employees, query, sort) {
        const filtered = search(employees, query);
        if (sort === "asc" || sort === "desc") {
            return sortBySalary(filtered, sort);
        }
        return filtered;
    }

    function stats(employees) {
        const total = employees.length;
        const departments = new Set(
            employees.map((employee) => employee.department.trim().toLowerCase())
        ).size;
        const salaryTotal = employees.reduce((sum, employee) => sum + employee.salary, 0);
        const average = total === 0 ? 0 : salaryTotal / total;
        const recentlyAdded = employees.filter((employee) => employee.source === "user").length;

        return {
            total: total,
            departments: departments,
            average: average,
            recentlyAdded: recentlyAdded
        };
    }

    function formatSalary(value) {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    }

    return {
        validate: validate,
        search: search,
        sortBySalary: sortBySalary,
        visibleEmployees: visibleEmployees,
        stats: stats,
        formatSalary: formatSalary
    };
})();

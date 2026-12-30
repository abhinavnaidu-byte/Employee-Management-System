# Employee Management System using Java Collection Framework

A console-based **Employee Management System** built in Java using the **Java Collection Framework (`ArrayList` and `Comparator`)**. Designed as a clean, beginner-friendly, and reliable college Project-Based Learning (PBL) application.

---

## Problem Statement

Organizations need a structured way to store, view, search, remove, and sort employee records without relying on manual paperwork. For academic demonstration and small in-memory workflows, a lightweight console application using Java's dynamic data structures solves this problem cleanly without external database setup.

## Objectives

- Authenticate an administrator before granting access to employee management operations.
- Store and manage employee records dynamically in memory using `ArrayList<Employee>`.
- Provide CRUD-like operations (Add, Display, Search, Delete) with full input validation.
- Sort employee records by salary using Java's Collection Framework (`Collections.sort` with `Comparator`).
- Handle invalid inputs and edge cases gracefully without crashing.

## Features

1. **Admin Login & Logout**:
   - Protects the management menu behind an administrator login screen.
   - Supports logging out to return to the login screen, or exiting directly.
2. **Add Employee**:
   - Captures Employee ID (unique positive integer), Name, Department, Designation, and Salary.
   - Rejects duplicate IDs, empty/invalid names, blank fields, and non-positive/invalid salaries.
3. **Display All Employees**:
   - Prints all registered employees in a clean tabular format.
   - Handles an empty employee list gracefully.
4. **Search Employee by ID**:
   - Searches the `ArrayList<Employee>` using a shared lookup helper and displays full employee details if found.
5. **Delete Employee**:
   - Verifies employee existence by ID and removes the record from the `ArrayList`.
6. **Sort Employees by Salary**:
   - Sorts employee records in ascending salary order using `Collections.sort` and `Comparator.comparingDouble(Employee::getSalary)` and displays the sorted list.
7. **Graceful Exit**:
   - Closes resources cleanly and exits the application on request.

## Technologies Used

- **Language**: Java (JDK 17 or later)
- **Core API**: Java Collection Framework (`java.util.ArrayList`, `java.util.Collections`, `java.util.Comparator`)
- **Input Handling**: `java.util.Scanner`
- **Interface**: Console / Terminal (CLI)
- **Storage**: In-memory (`ArrayList<Employee>`) — no database required

## Java Collection Framework Components Used

| Component | Purpose in Project |
| :--- | :--- |
| `ArrayList<Employee>` | Primary dynamic collection to store, iterate, search, remove, and sort `Employee` objects. |
| Enhanced `for` loop (`for-each`) | Iterating through `employees` for display and ID lookup. |
| `Collections.sort()` + `Comparator` | Sorting employees in ascending order by salary via `Comparator.comparingDouble(Employee::getSalary)`. |

## Project Structure

```text
EMPLOYEE/
├── src/
│   ├── Main.java
│   ├── Employee.java
│   └── EmployeeManagementSystem.java
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── app.js
│   │   ├── employees.js
│   │   └── storage.js
│   └── assets/
│       └── logo.svg
├── README.md
└── .gitignore
```

- **`Main.java`**: Application entry point (`main` method) that instantiates and starts `EmployeeManagementSystem`.
- **`Employee.java`**: Model class encapsulating `employeeId`, `name`, `department`, `designation`, and `salary` with getters, setters, and formatted display methods.
- **`EmployeeManagementSystem.java`**: Core controller maintaining `ArrayList<Employee>`, handling admin authentication, menu loop, input validation, and all employee operations.
- **`frontend/`**: Separate browser dashboard. It does not change the Java console program.

## Compilation and Execution Instructions

Open a terminal in the project root directory (`EMPLOYEE/`).

### Compile

```bash
javac -d out src/*.java
```

*(On Windows PowerShell, if `src/*.java` does not expand in older shells, use `javac -d out src\*.java` or `javac -d out src/Main.java src/Employee.java src/EmployeeManagementSystem.java`.)*

### Run

```bash
java -cp out Main
```

## Admin Login Credentials (Demonstration)

The demonstration credentials are defined as constants at the top of `src/EmployeeManagementSystem.java` (`ADMIN_USERNAME` and `ADMIN_PASSWORD`):

- **Username**: `admin`
- **Password**: `admin123`

To exit directly from the login screen, enter `exit` as the username.

## Sample Menu

```text
========================================
       EMPLOYEE MANAGEMENT SYSTEM
========================================

1. Add Employee
2. Display All Employees
3. Search Employee by ID
4. Delete Employee
5. Sort Employees by Salary
6. Logout
7. Exit

Enter your choice:
```

## Sample Output

```text
========================================
              ADMIN LOGIN
========================================
Enter 'exit' as username to quit.

Username: admin
Password: admin123

Login successful. Welcome, admin!

--- Employee Records ---
--------------------------------------------------------------------------------------
ID       | Name                   | Department       | Designation        |       Salary
--------------------------------------------------------------------------------------
101      | Aarav Sharma           | Engineering      | Software Engineer  |     65000.00
102      | Priya Nair             | HR               | HR Executive       |     48000.00
--------------------------------------------------------------------------------------
Total Employees: 2
```

## Testing

All core workflows and edge cases were verified via automated console input testing:

- Valid and invalid administrator login credentials
- Adding valid employees, rejecting duplicate IDs, and rejecting invalid names/IDs/salaries
- Displaying empty and populated employee lists
- Searching for existing and nonexistent employee IDs
- Deleting existing and nonexistent employee IDs
- Sorting empty and populated employee lists by salary (ascending)
- Invalid/non-numeric menu choices
- Logout (returning to login screen) and Exit

## Web Dashboard

The `frontend/` folder is a browser version of the same employee operations. The Java files in `src/` are unchanged. The website does not call the Java program. Browser records are saved in `localStorage` under the key `ems.employees`. Console records stay in the Java `ArrayList` while that program is running.

The page is built with HTML, CSS, and plain JavaScript. No React, Angular, Vue, Node server, or database is used. Icons are inline SVG images, so the page does not need an icon download during a demonstration.

### Frontend files

| File | Responsibility |
| :--- | :--- |
| `frontend/index.html` | Login screen, sidebar, dashboard, employee table, settings, and the add/edit and confirmation dialogs. |
| `frontend/css/style.css` | Light layout, cards, table, modal, and small-screen sidebar. |
| `frontend/js/storage.js` | Loads, saves, clears, and restores employee records in `localStorage`. This is the file to replace later if a Java backend is added. |
| `frontend/js/employees.js` | Validation, search, salary sorting, and dashboard statistics. |
| `frontend/js/app.js` | Buttons, navigation, login check, notifications, and updating the page. |

### Run the website on Windows

Open PowerShell in the project folder and start a local web server:

```powershell
cd frontend
python -m http.server 5500
```

Then open [http://localhost:5500](http://localhost:5500).

Stop the server with `Ctrl+C`. If Python is not installed, open `frontend/index.html` directly in the browser. A local server is the more reliable option because every browser treats a `file://` page slightly differently.

### Demonstration login

The website uses the same classroom username and password as the console program. They are fixed values in `frontend/js/app.js` (`DEMO_USERNAME` and `DEMO_PASSWORD`).

- **Username**: `admin`
- **Password**: `admin123`

This check only decides whether the dashboard is shown. It is not production security.

The first time the dashboard is opened in a browser, four sample employees are stored. After that, reload keeps whatever is saved. **Settings → Clear employee data** removes them. **Settings → Restore sample employees** puts the four samples back. Logout returns to the login screen and keeps the saved records.

### Dashboard behaviour

- **Total Employees**, **Departments**, and **Average Salary** are calculated from the saved records.
- **Recently Added** counts employees you add yourself. The original sample records are not included in that count.
- Search matches an employee ID or a name. It does not change the statistic cards.
- **Salary: Low to High** and **Salary: High to Low** reorder the table only. **Stored order** shows the saved list again, in the same way new employees are appended.
- Add and edit check that the ID is a unique whole number above 0, the name and job fields are filled in, and the salary is 0 or greater.
- Delete, clear, and restore ask for confirmation before changing the saved list.

### How to test the website

1. Sign in with a wrong password and confirm the dashboard stays closed.
2. Sign in with `admin` / `admin123`.
3. Confirm the four sample employees and the statistic cards.
4. Search for `Priya` and for `102`, then search for a name that does not exist.
5. Sort salaries low to high, then high to low, then return to stored order.
6. Add an employee with a blank name, a duplicate ID, and a negative salary. Confirm the form shows errors.
7. Add a valid employee and confirm the total and **Recently Added** counts change.
8. Edit that employee and confirm the table updates.
9. Delete an employee, choose **Cancel**, then delete again and confirm.
10. Reload the page and confirm the records are still there.
11. Open **Settings**, clear the data, and confirm the empty state. Restore the samples.
12. Log out and confirm the login screen returns.
13. Narrow the browser window and confirm the navigation opens from the menu button.

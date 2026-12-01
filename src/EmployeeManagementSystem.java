import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Scanner;

/**
 * Manages employee records in memory using an ArrayList and handles
 * administrator authentication, menu navigation, and input validation.
 */
public class EmployeeManagementSystem {
    // Predefined demonstration administrator credentials
    private static final String ADMIN_USERNAME = "admin";
    private static final String ADMIN_PASSWORD = "admin123";

    private final ArrayList<Employee> employees;
    private final Scanner scanner;

    /**
     * Initializes the system with an empty ArrayList of employees and a console Scanner.
     */
    public EmployeeManagementSystem() {
        this.employees = new ArrayList<>();
        this.scanner = new Scanner(System.in);
    }

    /**
     * Starts the application lifecycle: login screen followed by the main menu.
     */
    public void start() {
        boolean running = true;

        while (running) {
            boolean loggedIn = handleAdminLogin();
            if (!loggedIn) {
                // User chose to exit from the login screen or input stream ended
                System.out.println("\nExiting Employee Management System. Goodbye!");
                break;
            }

            running = runAdminMenu();
        }

        scanner.close();
    }

    /**
     * Displays the administrator login prompt and validates credentials.
     *
     * @return true if authentication succeeds, false if the user chooses to exit
     */
    private boolean handleAdminLogin() {
        System.out.println("\n========================================");
        System.out.println("              ADMIN LOGIN");
        System.out.println("========================================");
        System.out.println("Enter 'exit' as username to quit.");

        while (true) {
            System.out.print("\nUsername: ");
            if (!scanner.hasNextLine()) {
                return false;
            }
            String username = scanner.nextLine().trim();

            if (username.equalsIgnoreCase("exit")) {
                return false;
            }

            System.out.print("Password: ");
            if (!scanner.hasNextLine()) {
                return false;
            }
            String password = scanner.nextLine();

            if (ADMIN_USERNAME.equals(username) && ADMIN_PASSWORD.equals(password)) {
                System.out.println("\nLogin successful. Welcome, " + ADMIN_USERNAME + "!");
                return true;
            }

            System.out.println("Invalid username or password. Please try again.");
        }
    }

    /**
     * Runs the main employee management menu for an authenticated administrator.
     *
     * @return true if the admin logged out (return to login), false if the admin exited
     */
    private boolean runAdminMenu() {
        while (true) {
            displayMenu();
            if (!scanner.hasNextLine()) {
                return false;
            }

            String input = scanner.nextLine().trim();
            int choice;
            try {
                choice = Integer.parseInt(input);
            } catch (NumberFormatException e) {
                System.out.println("Invalid input. Please enter a number between 1 and 7.");
                continue;
            }

            switch (choice) {
                case 1:
                    addEmployee();
                    break;
                case 2:
                    displayAllEmployees();
                    break;
                case 3:
                    searchEmployeeById();
                    break;
                case 4:
                    deleteEmployee();
                    break;
                case 5:
                    sortEmployeesBySalary();
                    break;
                case 6:
                    System.out.println("\nLogged out successfully.");
                    return true;
                case 7:
                    System.out.println("\nExiting Employee Management System. Goodbye!");
                    return false;
                default:
                    System.out.println("Invalid choice. Please select an option between 1 and 7.");
            }
        }
    }

    private void displayMenu() {
        System.out.println("\n========================================");
        System.out.println("       EMPLOYEE MANAGEMENT SYSTEM");
        System.out.println("========================================");
        System.out.println();
        System.out.println("1. Add Employee");
        System.out.println("2. Display All Employees");
        System.out.println("3. Search Employee by ID");
        System.out.println("4. Delete Employee");
        System.out.println("5. Sort Employees by Salary");
        System.out.println("6. Logout");
        System.out.println("7. Exit");
        System.out.println();
        System.out.print("Enter your choice: ");
    }

    /**
     * Collects validated employee details from the admin and adds the record to the ArrayList.
     */
    private void addEmployee() {
        System.out.println("\n--- Add New Employee ---");

        int id = readPositiveInt("Enter Employee ID: ");
        if (id == -1) {
            return;
        }

        if (findEmployeeById(id) != null) {
            System.out.println("Error: Employee with ID " + id + " already exists. Duplicate IDs are not allowed.");
            return;
        }

        String name = readValidName("Enter Employee Name: ");
        if (name == null) {
            return;
        }

        String department = readNonEmptyText("Enter Department: ");
        if (department == null) {
            return;
        }

        String designation = readNonEmptyText("Enter Designation: ");
        if (designation == null) {
            return;
        }

        double salary = readPositiveSalary("Enter Salary: ");
        if (salary < 0) {
            return;
        }

        Employee newEmployee = new Employee(id, name, department, designation, salary);
        employees.add(newEmployee);
        System.out.println("Employee added successfully! Total employees: " + employees.size());
    }

    /**
     * Displays all employee records stored in the ArrayList in a formatted table.
     */
    private void displayAllEmployees() {
        System.out.println("\n--- Employee Records ---");
        if (employees.isEmpty()) {
            System.out.println("No employee records found.");
            return;
        }

        String separator = "--------------------------------------------------------------------------------------";
        System.out.println(separator);
        System.out.printf("%-8s | %-22s | %-16s | %-18s | %12s%n",
                "ID", "Name", "Department", "Designation", "Salary");
        System.out.println(separator);

        for (Employee emp : employees) {
            System.out.println(emp.toTableRow());
        }
        System.out.println(separator);
        System.out.println("Total Employees: " + employees.size());
    }

    /**
     * Prompts for an employee ID and displays matching employee details if found.
     */
    private void searchEmployeeById() {
        System.out.println("\n--- Search Employee by ID ---");
        if (employees.isEmpty()) {
            System.out.println("No employee records available to search.");
            return;
        }

        int id = readPositiveInt("Enter Employee ID to search: ");
        if (id == -1) {
            return;
        }

        Employee found = findEmployeeById(id);
        if (found == null) {
            System.out.println("Employee with ID " + id + " was not found.");
        } else {
            System.out.println("\nEmployee Found:");
            System.out.println("------------------------------");
            System.out.println(found);
            System.out.println("------------------------------");
        }
    }

    /**
     * Prompts for an employee ID and removes the matching record from the ArrayList.
     */
    private void deleteEmployee() {
        System.out.println("\n--- Delete Employee ---");
        if (employees.isEmpty()) {
            System.out.println("No employee records available to delete.");
            return;
        }

        int id = readPositiveInt("Enter Employee ID to delete: ");
        if (id == -1) {
            return;
        }

        Employee target = findEmployeeById(id);
        if (target == null) {
            System.out.println("Employee with ID " + id + " was not found.");
            return;
        }

        employees.remove(target);
        System.out.println("Employee ID " + target.getEmployeeId() + " (" + target.getName() + ") deleted successfully.");
    }

    /**
     * Sorts the employee ArrayList in ascending order of salary and displays the sorted list.
     */
    private void sortEmployeesBySalary() {
        System.out.println("\n--- Sort Employees by Salary (Ascending) ---");
        if (employees.isEmpty()) {
            System.out.println("No employee records available to sort.");
            return;
        }

        // Sort using Collections.sort and a Comparator comparing Employee salaries
        Collections.sort(employees, Comparator.comparingDouble(Employee::getSalary));
        System.out.println("Employees sorted by salary in ascending order.");
        displayAllEmployees();
    }

    /**
     * Shared lookup helper to find an Employee by ID inside the ArrayList.
     *
     * @param id employee ID to search for
     * @return matching Employee object, or null if not found
     */
    private Employee findEmployeeById(int id) {
        for (Employee emp : employees) {
            if (emp.getEmployeeId() == id) {
                return emp;
            }
        }
        return null;
    }

    /**
     * Reads and validates a positive integer from the console.
     *
     * @return positive integer, or -1 if input stream ends
     */
    private int readPositiveInt(String prompt) {
        while (true) {
            System.out.print(prompt);
            if (!scanner.hasNextLine()) {
                return -1;
            }
            String input = scanner.nextLine().trim();
            try {
                int value = Integer.parseInt(input);
                if (value > 0) {
                    return value;
                }
                System.out.println("Invalid input. Value must be a positive integer.");
            } catch (NumberFormatException e) {
                System.out.println("Invalid input. Please enter a valid integer.");
            }
        }
    }

    /**
     * Reads and validates a non-empty employee name containing alphabetic characters.
     */
    private String readValidName(String prompt) {
        while (true) {
            System.out.print(prompt);
            if (!scanner.hasNextLine()) {
                return null;
            }
            String name = scanner.nextLine().trim();
            if (name.isEmpty()) {
                System.out.println("Invalid input. Name cannot be empty.");
                continue;
            }
            // Require at least one letter and allow standard name punctuation
            if (!name.matches(".*[a-zA-Z].*") || !name.matches("[a-zA-Z .'-]+")) {
                System.out.println("Invalid input. Name must contain letters and valid characters only.");
                continue;
            }
            return name;
        }
    }

    /**
     * Reads and validates a non-empty text field (such as department or designation).
     */
    private String readNonEmptyText(String prompt) {
        while (true) {
            System.out.print(prompt);
            if (!scanner.hasNextLine()) {
                return null;
            }
            String text = scanner.nextLine().trim();
            if (!text.isEmpty()) {
                return text;
            }
            System.out.println("Invalid input. Field cannot be empty.");
        }
    }

    /**
     * Reads and validates a positive finite salary value.
     *
     * @return positive salary, or -1 if input stream ends
     */
    private double readPositiveSalary(String prompt) {
        while (true) {
            System.out.print(prompt);
            if (!scanner.hasNextLine()) {
                return -1;
            }
            String input = scanner.nextLine().trim();
            try {
                double salary = Double.parseDouble(input);
                if (!Double.isNaN(salary) && !Double.isInfinite(salary) && salary > 0) {
                    return salary;
                }
                System.out.println("Invalid input. Salary must be a positive number greater than 0.");
            } catch (NumberFormatException e) {
                System.out.println("Invalid input. Please enter a valid numeric salary.");
            }
        }
    }
}

/**
 * Represents an employee entity with encapsulated personal and job details.
 */
public class Employee {
    private int employeeId;
    private String name;
    private String department;
    private String designation;
    private double salary;

    /**
     * Constructs a new Employee record.
     *
     * @param employeeId  unique positive identifier for the employee
     * @param name        full name of the employee
     * @param department  department where the employee works
     * @param designation job title or role
     * @param salary      monthly or annual salary (positive value)
     */
    public Employee(int employeeId, String name, String department, String designation, double salary) {
        this.employeeId = employeeId;
        this.name = name;
        this.department = department;
        this.designation = designation;
        this.salary = salary;
    }

    public int getEmployeeId() {
        return employeeId;
    }

    public void setEmployeeId(int employeeId) {
        this.employeeId = employeeId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }

    public double getSalary() {
        return salary;
    }

    public void setSalary(double salary) {
        this.salary = salary;
    }

    /**
     * Returns a single-line formatted table row for list display.
     */
    public String toTableRow() {
        return String.format("%-8d | %-22s | %-16s | %-18s | %12.2f",
                employeeId, name, department, designation, salary);
    }

    @Override
    public String toString() {
        return String.format(
                "Employee ID : %d%nName        : %s%nDepartment  : %s%nDesignation : %s%nSalary      : %.2f",
                employeeId, name, department, designation, salary);
    }
}

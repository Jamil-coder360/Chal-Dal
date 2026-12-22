import ManagementPage from "./ManagementPage";

const fields = [
  { name: "name", label: "Customer Name", required: true },
  { name: "email", label: "Email", required: true },
  {
    name: "role",
    label: "Role",
    type: "select",
    options: [
      { value: "user", label: "Customer" },
      { value: "admin", label: "Admin" },
      { value: "sub_admin", label: "Sub Admin" },
      { value: "super_admin", label: "Super Admin" },
    ],
  },
];

const columns = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "role", label: "Role", render: (value) => (value || "customer").replace("_", " ") },
];

const CustomersManagement = () => (
  <ManagementPage
    resource="users"
    title="Customers"
    description="View and manage registered customer accounts."
    fields={fields}
    columns={columns}
    allowCreate={false}
  />
);

export default CustomersManagement;

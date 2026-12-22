import ManagementPage from "./ManagementPage";

const fields = [
  { name: "title", label: "Report Name", required: true },
  {
    name: "type",
    label: "Report Type",
    type: "select",
    required: true,
    options: [
      { value: "Sales", label: "Sales" },
      { value: "Inventory", label: "Inventory" },
      { value: "Customers", label: "Customers" },
      { value: "Revenue", label: "Revenue" },
    ],
  },
  { name: "date", label: "Date", type: "date", required: true },
  { name: "summary", label: "Summary", type: "textarea" },
];

const columns = [
  { key: "title", label: "Report" },
  { key: "type", label: "Type" },
  { key: "date", label: "Date" },
  { key: "summary", label: "Summary" },
];

const ReportsManagement = () => (
  <ManagementPage
    resource="reports"
    fetchPath="/reports/admin/all"
    title="Reports"
    description="Create and review sales, inventory, customer and revenue reports."
    fields={fields}
    columns={columns}
  />
);

export default ReportsManagement;

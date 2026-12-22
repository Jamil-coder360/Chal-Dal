import ManagementPage from "./ManagementPage";

const fields = [
  { name: "product", label: "Product", required: true },
  { name: "customer", label: "Customer", required: true },
  { name: "rating", label: "Rating", type: "number", step: "0.1", required: true },
  { name: "comment", label: "Review", type: "textarea", required: true },
  {
    name: "status",
    label: "Status",
    type: "select",
    required: true,
    options: [
      { value: "Pending", label: "Pending" },
      { value: "Approved", label: "Approved" },
      { value: "Rejected", label: "Rejected" },
    ],
  },
];

const columns = [
  { key: "product", label: "Product" },
  { key: "customer", label: "Customer" },
  { key: "rating", label: "Rating", render: (value) => `${value || "-"} / 5` },
  { key: "status", label: "Status" },
];

const ReviewsManagement = () => (
  <ManagementPage
    resource="reviews"
    title="Reviews"
    description="Moderate product reviews and customer feedback."
    fields={fields}
    columns={columns}
    allowCreate={false}
  />
);

export default ReviewsManagement;


import ManagementPage from "./ManagementPage";

const fields = [
  {
    name: "name",
    label: "Brand Name",
    required: true,
  },
  {
    name: "image",
    label: "Brand Image URL",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
  },
  {
    name: "sortOrder",
    label: "Sort Order",
    type: "number",
  },
  {
    name: "status",
    label: "Active Status",
    type: "checkbox",
  },
];

const columns = [
  {
    key: "name",
    label: "Brand",
  },
  {
    key: "image",
    label: "Image",
    render: (value) =>
      value ? (
        <img
          src={value}
          alt="Brand"
          className="w-10 h-10 rounded-lg object-cover border border-gray_100"
        />
      ) : (
        "-"
      ),
  },
  {
    key: "description",
    label: "Description",
  },
  {
    key: "sortOrder",
    label: "Sort Order",
  },
  {
    key: "status",
    label: "Status",
  },
];

const BrandsManagement = () => (
  <ManagementPage
    resource="brands"
    title="Brands"
    singularTitle="Brand"
    description="Create, update and manage your store brands."
    fields={fields}
    columns={columns}
  />
);

export default BrandsManagement;

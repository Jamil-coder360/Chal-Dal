import ManagementPage from "./ManagementPage";

const fields = [
  { name: "name", label: "Category Name", required: true },
  { name: "slug", label: "Slug", required: true },
  {
  name: "image",
  label: "Icon / Image URL",
  type: "file",
  accept: "image/*",
  multiple: false,
  maxFiles: 1,
  required: false,
},
  { name: "description", label: "Description", type: "textarea" },
];

const columns = [
  { key: "name", label: "Category" },
  { key: "slug", label: "Slug" },
  { key: "image", label: "Icon" },
];

const CategoriesManagement = () => (
  <ManagementPage
    resource="categories"
    title="Categories"
    singularTitle="Category"
    description="Manage the category structure used by the storefront."
    fields={fields}
    columns={columns}
  />
);

export default CategoriesManagement;

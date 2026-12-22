import ManagementPage from "./ManagementPage";
import useAdminResource from "../../../hooks/useAdminResource";

const baseFields = [
  { name: "name", label: "Product Name", required: true },
  { name: "slug", label: "Slug", required: true },
  { name: "price", label: "Price", type: "number", step: "0.01", required: true },
  {
    name: "originalPrice",
    label: "Original Price",
    type: "number",
    step: "0.01",
    omitIfEmpty: true,
  },
  { name: "stock", label: "Stock", type: "number", required: true },
  {
    name: "sale",
    label: "Sale",
    type: "checkbox",
    omitIfUncheckedOnCreate: true,
  },
  {
    name: "subCategoryId",
    label: "Sub-category ID",
    omitIfEmpty: true,
    required: false,
    pattern: "[a-fA-F0-9]{24}",
    title: "Enter a valid 24-character MongoDB ObjectId",
  },
  { name: "flag", label: "Flag" },
  { name: "description", label: "Description", type: "textarea" },
  {
    name: "images",
    label: "Product Images",
    type: "file",
    accept: "image/*",
    multiple: true,
    maxFiles: 5,
  },
];

const columns = [
  { key: "name", label: "Product" },
  { key: "categoryId", label: "Category" },
  { key: "price", label: "Price", render: (value) => `$${Number(value || 0).toFixed(2)}` },
  { key: "stock", label: "Stock" },
  {
    key: "sale",
    label: "Sale",
    render: (value) => (Number(value) > 0 ? "On" : "Off"),
  },
  { key: "status", label: "Status", render: (value) => (value ? "Active" : "Inactive") },
];

const ProductsManagement = () => {
  const { items: brands } = useAdminResource("brands");
  const { items: categories } = useAdminResource("categories");
const brandOptions = brands.map((brand) => ({
  value: brand.id,
  label: brand.name,
}));
  const categoryOptions = categories.map((category) => ({
    id: category.id ?? category._id,
    value: category.name,
    label: category.name,
  }));
  const fields = [
    ...baseFields.slice(0, 5),
    {
      name: "category",
      label: "Category",
      type: "select",
      
      options: categoryOptions,
      required: true,
      getValue: (item) =>
        item.category?.name ??
        categoryOptions.find((option) => option.id === item.categoryId)?.value ??
        "",
    },
    {
      name: "brandId",
      label: "Brand",
      type: "select",
      required: false,
      options: brandOptions,
      omitIfEmpty: true,
    },
    ...baseFields.slice(5),
  ];

  return (
    <ManagementPage
      resource="products"
      title="Products"
      description="Create, update, stock and remove store products."
      fields={fields}
      columns={columns}
    />
  );
};

export default ProductsManagement;

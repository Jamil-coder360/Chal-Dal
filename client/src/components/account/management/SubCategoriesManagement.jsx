
import ManagementPage from "./ManagementPage";
import useAdminResource from "../../../hooks/useAdminResource";

const SubCategoriesManagement = () => {
  const {
    items: categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useAdminResource("categories");

  const fields = [
    {
      name: "name",
      label: "Subcategory Name",
      required: true,
    },
    {
      name: "slug",
      label: "Slug",
    },
    {
      name: "categoryId",
      label: "Parent Category",
      type: "select",
      required: true,
      getValue: (item) =>
        item.categoryId ?? item.category?.id ?? "",
      options: categories.map((category) => ({
        value: category.id ?? category._id,
        label: category.name,
      })),
    },
    {
      name: "image",
      label: "Subcategory Image URL",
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
      label: "Subcategory",
    },
    {
      key: "slug",
      label: "Slug",
    },
    {
      key: "categoryId",
      label: "Category",
      render: (value, item) =>
        item.category?.name ?? value ?? "-",
    },
    {
      key: "image",
      label: "Image",
      render: (value) =>
        value ? (
          <img
            src={value}
            alt="Subcategory"
            className="w-10 h-10 rounded-lg object-cover border border-gray_100"
          />
        ) : (
          "-"
        ),
    },
    {
      key: "status",
      label: "Status",
    },
  ];

  if (categoriesLoading) {
    return (
      <main className="flex-1 min-w-0 bg-white rounded-xl p-8">
        <p className="text-sm text-gray_500">
          Loading categories...
        </p>
      </main>
    );
  }

  return (
    <div className="flex-1 min-w-0">
      {categoriesError && (
        <p className="mb-4 text-sm text-red-500">
          Unable to load categories: {categoriesError}
        </p>
      )}

      <ManagementPage
        resource="subcategories"
        title="Subcategories"
        singularTitle="Subcategory"
        description="Manage subcategories and their parent categories."
        fields={fields}
        columns={columns}
      />
    </div>
  );
};

export default SubCategoriesManagement;

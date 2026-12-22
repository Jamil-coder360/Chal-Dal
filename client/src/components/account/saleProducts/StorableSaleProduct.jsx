import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const SortableSaleProduct = ({ product, onRemove }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: product.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const image = product.images?.[0]?.url;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 rounded-xl border bg-white p-3"
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none text-gray-400"
        aria-label="Drag product"
      >
        ⠿
      </button>

      {image && (
        <img
          src={image}
          alt={product.name}
          className="h-14 w-14 rounded-lg object-cover"
        />
      )}

      <div className="min-w-0 flex-1">
        <h3 className="truncate font-medium">
          {product.name}
        </h3>

        <p className="text-sm text-gray-500">
          ৳{product.price}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onRemove(product.id)}
        className="text-sm text-red-500"
      >
        Remove
      </button>
    </div>
  );
};

export default SortableSaleProduct;
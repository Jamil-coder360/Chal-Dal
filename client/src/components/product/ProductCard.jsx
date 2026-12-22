import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";
import { HiOutlineShoppingBag } from "react-icons/hi";
import { IoMdHeartEmpty } from "react-icons/io";
import { LuEye } from "react-icons/lu";
import { useQuickView } from "../../context/QuickViewContext";
import { Link } from "react-router";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { addToCart } from "../../features/cart/cartSlice";
import { addToWishlist } from "../../features/wish/wishlistSlice";
import { useCartPopup } from "../../context/CartPopupContext";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

const ProductCard = ({ product }) => {
  const dispatch = useAppDispatch();
  const { showQuickView } = useQuickView();
  const {showCartPopup} = useCartPopup();
  const { name, image, images, price, originalPrice, rating, averageRating, reviews, sale } = product;
  const firstImage = images?.[0];

  const primaryImage =
    image ||
    (typeof firstImage === "string"
      ? firstImage
      : firstImage?.url ||
        firstImage?.imageUrl ||
        firstImage?.secure_url ||
        firstImage?.path);

  const imageUrl =
    typeof primaryImage === "string"
      ? primaryImage.replace(/^\.\//, "/")
      : "";

  const displayRating =
    Array.isArray(reviews) && reviews.length > 0
      ? reviews.reduce((sum, review) => sum + Number(review?.rating || 0), 0) /
        reviews.length
      : Number(averageRating ?? rating ?? 0);
  const numericPrice = Number(price ?? 0);
  const numericOriginalPrice = Number(originalPrice ?? 0);
  const discount =
    numericOriginalPrice > numericPrice
      ? Math.round(((numericOriginalPrice - numericPrice) / numericOriginalPrice) * 100)
      : 0;
 const wishlisted = useAppSelector((state) =>
    product ? state.wishlist.items.some((item) => item.id === product.id) : false,
  );
const cartItems = useSelector((state) => state.cart.items);
  const handleAddToCart = (product) => {
      const item = cartItems.find((item) => item.id === product.id);
      if(item && item.quantity >= 5){
    toast.info(`${item.name} has reached the maximum quantity of 5.`);
    return;
  }
    dispatch(addToCart({ ...product, quantity: 1 }));
  showCartPopup(product);
  };
  return (
    <div className="glossy-card relative group rounded-2xl w-full h-[327px]">
      {/* Sale Badge */}
      {sale && discount > 0 && (
        <span className="animate-pulse-soft absolute top-3.5 left-3.5 z-10 bg-gradient-to-r from-success_error to-orange-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md">
          Sale {discount}%
        </span>
      )}

      {/* floating icons */}

      <button
        type="button"
        onClick={() => dispatch(addToWishlist(product))}
        className="absolute top-3.5 right-3.5 z-10 opacity-100 lg:opacity-0 group-hover:opacity-100 p-2 rounded-full bg-white/90 dark:bg-[#102019]/90 border border-gray_100 backdrop-blur-md shadow-md flex items-center justify-center hover:bg-green-500 hover:text-white hover:border-green-500 transition-all duration-300 hover:scale-110 cursor-pointer"
      >
        <IoMdHeartEmpty size={18} className={wishlisted ? "text-red-500" : "text-gray_900"} />
      </button>
      <button
        type="button"
        onClick={() => showQuickView?.(product)}
        className="absolute top-14 right-3.5 z-10 opacity-100 lg:opacity-0 group-hover:opacity-100 p-2 rounded-full bg-white/90 dark:bg-[#102019]/90 border border-gray_100 backdrop-blur-md shadow-md flex items-center justify-center hover:bg-green-500 hover:text-white hover:border-green-500 transition-all duration-300 hover:scale-110 cursor-pointer"
      >
        <LuEye size={18} />
      </button>

      {/* Product Image */}
      <Link to={`/product/${product.id}`}>
        <div className="w-full h-[228px] overflow-hidden bg-white/60 dark:bg-white/5 flex items-center justify-center">
          <img src={imageUrl} alt={name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        </div>
      </Link>

      {/* Product Info */}
      <div className="relative z-10 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <Link to={`/product/${product.id}`}>
              <h3 className="text-[14px] leading-[150%] font-medium text-gray_800 group-hover:text-success_207 truncate transition-colors">
                {name}
              </h3>
            </Link>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[15px] font-semibold text-gray_900">
                ${Number.isFinite(numericPrice) ? numericPrice.toFixed(2) : "0.00"}
              </span>

              {numericOriginalPrice > numericPrice && (
                <span className="text-sm text-gray_400 font-normal line-through">
                  ${numericOriginalPrice.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleAddToCart(product)}
            className="shrink-0 p-2.5 rounded-full bg-gray_50 text-gray_900 flex items-center justify-center hover:bg-green-500 group-hover:bg-success_207 group-hover:text-white transition-all duration-300 hover:scale-105 shadow-sm cursor-pointer"
          >
            <HiOutlineShoppingBag size={18} />
          </button>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1 pt-1.5 text-branding_warm">
          {[1, 2, 3, 4, 5].map((star) => {
            if (displayRating >= star) {
              return <FaStar key={star} size={12} />;
            }

            if (displayRating >= star - 0.5) {
              return <FaStarHalfAlt key={star} size={12} />;
            }

            return <FaRegStar key={star} size={12} />;
          })}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

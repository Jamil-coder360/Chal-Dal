import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import Banner_6 from "../../assets/Bannar-6.png";
import GroceryFilterSections from "./GroceryFilterSections";
import {
  normalizeSaleProducts,
  saleProductApi,
} from "../../services/saleProductApi";
import { productApi } from "../../services/productApi";

const ratings = [5, 4, 3, 2, 1];

function StarRating({ count }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          className={`w-4 h-4 ${i < count ? "text-amber-400" : "text-gray-200"}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function GroceryFilter({
  selectedCategory,
  onCategoryChange,
  priceRange,
  onPriceRangeChange,
  selectedRatings,
  onToggleRating,
  selectedTags,
  onToggleTag,
  tags: propTags,
  loadingTags: propLoadingTags,
}) {
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [localSelectedCategory, setLocalSelectedCategory] =
    useState("fresh-vegetables");
  const [localPriceRange, setLocalPriceRange] = useState([0, 1500]);
  const [localSelectedRatings, setLocalSelectedRatings] = useState([]);
  const [localSelectedTags, setLocalSelectedTags] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [openSections, setOpenSections] = useState({
    categories: true,
    price: true,
    rating: true,
    tags: true,
  });

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingTags, setLoadingTags] = useState(true);
  const [saleProducts, setSaleProducts] = useState([]);
  const [loadingSaleProducts, setLoadingSaleProducts] = useState(true);
  const currentCategory = selectedCategory ?? localSelectedCategory;
  const currentPriceRange = priceRange ?? localPriceRange;
  const currentRatings = selectedRatings ?? localSelectedRatings;
  const currentTags = selectedTags ?? localSelectedTags;
  const changeCategory = onCategoryChange ?? setLocalSelectedCategory;
  const changePriceRange = onPriceRangeChange ?? setLocalPriceRange;
  const changeToggleRating =
    onToggleRating ??
    ((r) => {
      setLocalSelectedRatings((prev) =>
        prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r],
      );
    });
  const changeToggleTag =
    onToggleTag ??
    ((tag) => {
      setLocalSelectedTags((prev) =>
        prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
      );
    });

  const displayTags = propTags !== undefined ? propTags : tags;
  const displayLoadingTags = propLoadingTags !== undefined ? propLoadingTags : loadingTags;

  const toggleSection = (key) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

useEffect(() => {
  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/categories`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }

      const result = await response.json();

      const categoryList = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
          ? result.data
          : [];

      setCategories(categoryList);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      setCategories([]);
    } finally {
      setLoadingCategories(false);
    }
  };

  fetchCategories();
}, []);

// Promise.resolve().then(() => setLoadingCategories(true));
//  fetch(`${import.meta.env.VITE_API_URL}/categories`)
//   .then((res) => res.json())
//   .then((data) => setCategories(data))
//   .catch(() => setCategories([]))
//   .finally(() => setLoadingCategories(false));
  

  useEffect(() => {
    Promise.resolve().then(() => setLoadingTags(true));
    fetch(`${import.meta.env.VITE_API_URL}/products`)
      .then((res) => res.json())
      .then((data) => {
        const uniqueTags = new Set();
        data.forEach((product) => {
          if (Array.isArray(product.tags)) {
            product.tags.forEach((tag) => uniqueTags.add(tag));
          }
        });
        setTags([...uniqueTags].sort());
      })
      .catch(() => setTags([]))
      .finally(() => setLoadingTags(false));
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => setLoadingSaleProducts(true));
    saleProductApi
      .getSelected()
      .then(async (response) => {
        const selected = normalizeSaleProducts(response).slice(0, 4);
        const details = await Promise.all(
          selected.map(async (item) => {
            if (item?.product?.name) return item.product;
            if (typeof item === "object" && item?.name) return item;

            const productId =
              typeof item === "object"
                ? item.productId ?? item.id ?? item._id
                : item;

            if (!productId) return null;

            try {
              const productResponse = await productApi.getById(productId);
              return (
                productResponse?.product ??
                productResponse?.data?.product ??
                productResponse?.data ??
                productResponse
              );
            } catch (requestError) {
              console.error(
                `Unable to load sale product ${productId}:`,
                requestError,
              );
              return null;
            }
          }),
        );

        setSaleProducts(details.filter(Boolean));
      })
      .catch((requestError) => {
        console.error("Unable to load selected sale products:", requestError);
        setSaleProducts([]);
      })
      .finally(() => setLoadingSaleProducts(false));
  }, []);

  const getBgImage = (image) => ({
    backgroundImage: `url(${image})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  });

  return (
    <div className="">
      <div className="w-full lg:max-w-78 ">
        {/* Header */}
        <div className="  pb-6 flex items-center justify-between">
          <button className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white text-sm font-medium px-4 py-2 rounded-full transition-colors">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z"
              />
            </svg>
            Filter
          </button>

          <div
            className="flex sm:hidden cursor-pointer text-black"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X /> : <Menu />}
          </div>
        </div>

        <div className="space-y-1 hidden sm:block">
          <GroceryFilterSections
            categories={categories}
            loadingCategories={loadingCategories}
            currentCategory={currentCategory}
            changeCategory={changeCategory}
            currentPriceRange={currentPriceRange}
            changePriceRange={changePriceRange}
            ratings={ratings}
            currentRatings={currentRatings}
            changeToggleRating={changeToggleRating}
            tags={displayTags}
            loadingTags={displayLoadingTags}
            currentTags={currentTags}
            changeToggleTag={changeToggleTag}
            openSections={openSections}
            toggleSection={toggleSection}
          />

          {/* Promo Banner */}
          <div
            className="rounded-xl overflow-hidden w-78 h-73.75 bg-gray-100 mt-4 relative hidden lg:block"
            style={getBgImage(Banner_6)}
          >
            <div className="px-5 pt-4 pb-2 relative z-10">
              <p className="text-2xl font-bold text-orange-500">
                79%{" "}
                <span className="text-gray-700 font-semibold text-lg">
                  Discount
                </span>
              </p>
              <p className="text-sm text-gray-500">on your first order</p>
              <Link
                to="/shop"
                className="mt-2 text-green-600 font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all"
              >
                Shop Now →
              </Link>
            </div>
          </div>

          {/* Sale Products */}
          <div className="pt-4 mb-10">
            <h3 className="font-bold text-gray-800 text-base mb-3">
              Sale Products
            </h3>
            {loadingSaleProducts ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-20 animate-pulse rounded-xl bg-gray-100"
                  />
                ))}
              </div>
            ) : saleProducts.length === 0 ? (
              <p className="text-sm text-gray-500">No sale products available.</p>
            ) : (
              <div className="space-y-3">
                {saleProducts.map((product) => {
                  const productId =
                    product.id ?? product._id ?? product.productId;
                  const rawImage =
                    product.image ??
                    product.thumbnail ??
                    product.images?.[0]?.url ??
                    product.images?.[0];
                  const imageUrl =
                    typeof rawImage === "string"
                      ? rawImage.replace(/^\.\//, "/")
                      : "";

                  return (
                    <Link
                      key={productId}
                      to={`/product/${productId}`}
                      className="block"
                    >
                      <div className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-white hover:border-green-400 hover:shadow-sm transition-all">
                        <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-gray-100">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate text-gray-800 hover:text-green-600">
                            {product.name}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-sm font-bold text-gray-800">
                              ${Number(product.price ?? 0).toFixed(2)}
                            </span>
                            {product.originalPrice ? (
                              <span className="text-xs text-gray-400 line-through">
                                ${Number(product.originalPrice).toFixed(2)}
                              </span>
                            ) : null}
                          </div>
                          <StarRating count={Math.round(Number(product.rating ?? 0))} />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* mobile filter */}
        {isOpen && (
          <GroceryFilterSections
            categories={categories}
            loadingCategories={loadingCategories}
            currentCategory={currentCategory}
            changeCategory={changeCategory}
            currentPriceRange={currentPriceRange}
            changePriceRange={changePriceRange}
            ratings={ratings}
            currentRatings={currentRatings}
            changeToggleRating={changeToggleRating}
            tags={displayTags}
            loadingTags={displayLoadingTags}
            currentTags={currentTags}
            changeToggleTag={changeToggleTag}
            openSections={openSections}
            toggleSection={toggleSection}
          />
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import Section from "../components/global/Section";
import Container from "../components/global/Container";
import DetailRight from "../components/product/Detailright";
import PageHading from "../components/global/PageHading";
import ProductDes from "../components/product/ProductDes";
import ProductCard from "../components/product/ProductCard";
import { useParams } from "react-router";
import ProductLoading from "../components/product/ProductLoading";
import { productApi } from "../services/productApi";

const ProductDetailPage = () => {
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingRelated, setLoadingRelated] = useState(true);
  const [error, setError] = useState("");
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState("");
  const [selectedImage, setSelectedImage] = useState("");

  const { id } = useParams();

  const productImages = product?.images?.length
    ? product.images
        .map((image) =>
          typeof image === "string"
            ? image
            : image?.url ||
              image?.imageUrl ||
              image?.secure_url ||
              image?.path ||
              image?.image,
        )
        .filter(Boolean)
    : product?.image
      ? [product.image]
      : [];

  const mainImage = selectedImage || productImages[0] || "";

  // Get category/subcategory names
  const getRelationName = (value) => {
    if (!value) return "";

    if (typeof value === "string") return value;

    return value.name || "";
  };

  // Fetch Product Details
  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await productApi.getById(id);

        const productData =
          response?.product ??
          response?.data?.product ??
          response?.data ??
          response;

        setProduct(productData);
      } catch (error) {
        console.error("Product fetch error:", error);
        setError(error.message || "Failed to load product");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (!id) return;

    const fetchReviews = async () => {
      try {
        setReviewsLoading(true);
        setReviewsError("");
        const response = await productApi.getReviews(id);
        const reviewData = response.data ?? response;
        setReviews(Array.isArray(reviewData) ? reviewData : []);
      } catch (requestError) {
        setReviews([]);
        setReviewsError(
          requestError.message || "Failed to load customer feedback",
        );
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchReviews();
  }, [id]);

  // Fetch Related Products
  useEffect(() => {
    if (!id) return;

    const fetchRelatedProducts = async () => {
      try {
        setLoadingRelated(true);

        const response = await productApi.getRelated(id);

        const products = response.data ?? response;

        setRelatedProducts(Array.isArray(products) ? products : []);
      } catch (error) {
        console.error("Related products fetch error:", error);
        setRelatedProducts([]);
      } finally {
        setLoadingRelated(false);
      }
    };

    fetchRelatedProducts();
  }, [id]);

  useEffect(() => {
    setSelectedImage(productImages[0] || "");
  }, [product]);

  if (loading) {
    return (
      <Section className="px-5 lg:px-0">
        <Container>
          <ProductLoading />
        </Container>
      </Section>
    );
  }

  if (error || !product) {
    return (
      <Section className="px-5 lg:px-0">
        <Container>
          <div className="py-20 text-center text-red-500">
            {error || "Product not found"}
          </div>
        </Container>
      </Section>
    );
  }

  return (
    <>
      <PageHading
        pagename={product.name || "Product Detail"}
        mainname={getRelationName(product.category) || "Category"}
        subname={getRelationName(product.subCategory) || "Products"}
      />

      <Section className="px-5 lg:px-0">
        <Container className="bg-white">
          <div>
            <div className="grid grid-cols-1 lg:grid-cols-[648px_auto] gap-6 lg:py-10 relative">
              {/* Product Images */}
              <div className="grid grid-cols-[80px_auto] gap-3 items-center justify-between">
                {/* Thumbnail Images */}
                {/* Thumbnail Images */}
                <div className="flex flex-col gap-4">
                  {productImages.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setSelectedImage(image)}
                      className={`h-20 w-20 overflow-hidden rounded border-2 transition ${
                        selectedImage === image
                          ? "border-green-500"
                          : "border-gray-200"
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${product.name} ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>

                {/* Main Image */}
                <div className="w-full lg:w-[556px] h-[320px] sm:h-[420px] lg:h-[556px] overflow-hidden">
                  {mainImage && (
                    <img
                      src={mainImage}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              </div>

              {/* Product Information */}
              <div>
                <DetailRight product={product} reviews={reviews} />
              </div>
            </div>

            {/* Product Description */}
            <div>
              <ProductDes
                product={product}
                reviews={reviews}
                reviewsLoading={reviewsLoading}
                reviewsError={reviewsError}
                onReviewCreated={(review) =>
                  setReviews((current) =>
                    review.status === "approved"
                      ? [review, ...current]
                      : current,
                  )
                }
              />
            </div>

            {/* Related Products */}
            <div className="py-20">
              <h3 className="font-semibold text-[32px] leading-[120%] text-gray_900 text-center mb-8">
                Related Products
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                {loadingRelated
                  ? Array.from({ length: 4 }).map((_, index) => (
                      <ProductLoading key={index} />
                    ))
                  : relatedProducts.map((item) => (
                      <ProductCard key={item.id} product={item} />
                    ))}
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
};

export default ProductDetailPage;
